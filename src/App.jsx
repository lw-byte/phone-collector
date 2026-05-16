import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

const WORK_TIME = 25 * 60
const BREAK_TIME = 5 * 60
const SVG_CIRCUMFERENCE = 2 * Math.PI * 90

function App() {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME)
  const [isRunning, setIsRunning] = useState(false)
  const [isWorkPhase, setIsWorkPhase] = useState(true)
  const [pomodoros, setPomodoros] = useState(0)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => t - 1)
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [isRunning, timeLeft > 0])

  useEffect(() => {
    if (timeLeft === 0) {
      setIsRunning(false)
      if (isWorkPhase) {
        setPomodoros(p => p + 1)
        setTimeLeft(BREAK_TIME)
        setIsWorkPhase(false)
      } else {
        setTimeLeft(WORK_TIME)
        setIsWorkPhase(true)
      }
    }
  }, [timeLeft, isWorkPhase])

  const toggleTimer = useCallback(() => setIsRunning(v => !v), [])

  const resetTimer = useCallback(() => {
    setIsRunning(false)
    setTimeLeft(isWorkPhase ? WORK_TIME : BREAK_TIME)
  }, [isWorkPhase])

  const setPhase = useCallback((work) => {
    setIsRunning(false)
    setTimeLeft(work ? WORK_TIME : BREAK_TIME)
    setIsWorkPhase(work)
  }, [])

  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }, [])

  const progress = isWorkPhase
    ? (WORK_TIME - timeLeft) / WORK_TIME
    : (BREAK_TIME - timeLeft) / BREAK_TIME

  return (
    <div className={`app ${isWorkPhase ? 'work' : 'break'}`}>
      <div className="bg-pattern"></div>

      <div className="container">
        <header className="header">
          <h1 className="title">
            {isWorkPhase ? '🍅 专注时间' : '☕ 休息时间'}
          </h1>
          <div className="pomodoro-count">
            {Array.from({ length: pomodoros }).map((_, i) => (
              <span key={i} className="tomato">🍅</span>
            ))}
          </div>
        </header>

        <div className="timer-ring">
          <svg className="timer-svg" viewBox="0 0 200 200">
            <circle
              className="timer-bg"
              cx="100"
              cy="100"
              r="90"
            />
            <circle
              className="timer-progress"
              cx="100"
              cy="100"
              r="90"
              style={{
                strokeDasharray: SVG_CIRCUMFERENCE,
                strokeDashoffset: SVG_CIRCUMFERENCE * (1 - progress)
              }}
            />
          </svg>
          <div className="timer-display">
            <span className="time">{formatTime(timeLeft)}</span>
            <span className="phase">
              {isWorkPhase ? '专注' : '休息'}
            </span>
          </div>
        </div>

        <div className="controls">
          <button
            className={`btn btn-start ${isRunning ? 'running' : ''}`}
            onClick={toggleTimer}
          >
            {isRunning ? '⏸ 暂停' : '▶ 开始'}
          </button>
          <button className="btn btn-reset" onClick={resetTimer}>
            ↻ 重置
          </button>
        </div>

        <div className="phase-switch">
          <button
            className={`phase-btn ${isWorkPhase ? 'active' : ''}`}
            onClick={() => setPhase(true)}
          >
            🍅 专注 25分钟
          </button>
          <button
            className={`phase-btn ${!isWorkPhase ? 'active' : ''}`}
            onClick={() => setPhase(false)}
          >
            ☕ 休息 5分钟
          </button>
        </div>

        <div className="stats">
          <div className="stat">
            <span className="stat-value">{pomodoros}</span>
            <span className="stat-label">已完成番茄</span>
          </div>
          <div className="stat">
            <span className="stat-value">{pomodoros * 25}</span>
            <span className="stat-label">专注分钟数</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App