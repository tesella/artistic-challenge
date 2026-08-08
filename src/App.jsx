import { useEffect, useState } from 'react'
import { INTERESTS, generateChallenge } from './challenges'
import { applyTheme, loadTheme, saveTheme, systemTheme } from './theme'
import {
  currentStreak,
  formatToday,
  loadStreak,
  recordToday,
  todayKey,
} from './streak'
import Timer from './Timer'
import './App.css'

function formatDuration(ms) {
  const mins = Math.round(ms / 60000)
  if (mins < 1) return 'under a minute'
  return `${mins} min`
}

export default function App() {
  const [selected, setSelected] = useState([])
  const [challenge, setChallenge] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [done, setDone] = useState(null)
  const [streak, setStreak] = useState(() => currentStreak(loadStreak()))
  const [theme, setTheme] = useState(loadTheme)
  const [system, setSystem] = useState(systemTheme)

  const today = formatToday()
  const resolved = theme === 'system' ? system : theme

  useEffect(() => {
    applyTheme(theme)
    saveTheme(theme)
  }, [theme])

  // Track the OS setting live, so someone flipping their system appearance
  // while on 'system' doesn't have to reload.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => setSystem(e.matches ? 'dark' : 'light')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggleTheme = () => setTheme(resolved === 'dark' ? 'light' : 'dark')

  const toggle = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const roll = () => {
    setChallenge(generateChallenge(selected))
    setDone(null)
    setElapsed(0)
  }

  const finish = () => {
    setStreak(recordToday(streak, todayKey()))
    setDone({ ms: elapsed })
  }

  const reset = () => {
    setSelected([])
    setChallenge(null)
    setDone(null)
    setElapsed(0)
  }

  return (
    <main className="app">
      <header className="header">
        <div className="header-top">
          <p className="date">{today}</p>
          <div className="header-right">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolved === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${resolved === 'dark' ? 'light' : 'dark'} mode`}
            >
              <span aria-hidden="true">{resolved === 'dark' ? '☀️' : '🌙'}</span>
            </button>
            {streak.count > 0 && (
              <p className="streak" title={`Best: ${streak.best} days`}>
                <span aria-hidden="true">🔥</span> {streak.count} day
                {streak.count === 1 ? '' : 's'} in a row
              </p>
            )}
          </div>
        </div>
        <h1>What should I draw?</h1>
        <p className="sub">
          Pick what you're drawn to. We'll hand you something to make.
        </p>
      </header>

      <section className="picker">
        {INTERESTS.map((interest) => {
          const on = selected.includes(interest.id)
          return (
            <button
              key={interest.id}
              type="button"
              className={`chip f-${interest.family}${on ? ' chip-on' : ''}`}
              aria-pressed={on}
              onClick={() => toggle(interest.id)}
            >
              <span className="chip-emoji" aria-hidden="true">
                {interest.emoji}
              </span>
              {interest.label}
            </button>
          )
        })}
      </section>

      <div className="actions">
        <button
          type="button"
          className="primary"
          onClick={roll}
          disabled={selected.length === 0}
        >
          {challenge ? 'Give me another' : 'Give me a challenge'}
        </button>
        {(selected.length > 0 || challenge) && (
          <button type="button" className="ghost" onClick={reset}>
            Start over
          </button>
        )}
      </div>

      {selected.length === 0 && !challenge && (
        <p className="hint">Choose at least one to get started.</p>
      )}

      {challenge && (
        <article className={`card f-${challenge.family}`} aria-live="polite">
          <div className="card-tag">
            <span aria-hidden="true">{challenge.emoji}</span> {challenge.interest}
          </div>
          <h2 className="card-subject">Draw {challenge.subject}.</h2>

          <div className="card-foot">
            <Timer onElapsed={setElapsed} />
            {done ? (
              <p className="done-note">
                Logged — {formatDuration(done.ms)}. See you tomorrow.
              </p>
            ) : (
              <button type="button" className="pill pill-solid" onClick={finish}>
                I finished this
              </button>
            )}
          </div>
        </article>
      )}
    </main>
  )
}
