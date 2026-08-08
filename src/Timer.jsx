import { useEffect, useRef, useState } from 'react'

function format(ms) {
  const total = Math.floor(ms / 1000)
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

// Opt-in stopwatch. Counts against a wall-clock start rather than accumulating
// interval ticks, so a throttled background tab doesn't lose time.
export default function Timer({ onElapsed }) {
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const baseRef = useRef(0)
  const startedAtRef = useRef(null)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setElapsed(baseRef.current + (Date.now() - startedAtRef.current))
    }, 250)
    return () => clearInterval(id)
  }, [running])

  // Hand the latest reading up so a finished challenge can be logged with it.
  useEffect(() => {
    onElapsed?.(elapsed)
  }, [elapsed, onElapsed])

  const start = () => {
    startedAtRef.current = Date.now()
    setRunning(true)
  }

  const pause = () => {
    baseRef.current += Date.now() - startedAtRef.current
    setElapsed(baseRef.current)
    setRunning(false)
  }

  const reset = () => {
    baseRef.current = 0
    startedAtRef.current = Date.now()
    setElapsed(0)
  }

  return (
    <div className="timer">
      <span className="timer-read" role="timer" aria-live="off">
        {format(elapsed)}
      </span>
      <div className="timer-buttons">
        <button type="button" className="pill" onClick={running ? pause : start}>
          {running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start timer'}
        </button>
        {elapsed > 0 && (
          <button type="button" className="pill pill-quiet" onClick={reset}>
            Reset
          </button>
        )}
      </div>
    </div>
  )
}
