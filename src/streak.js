// Streak tracking. There is no auth in this app yet, so a "user" is really a
// browser — state lives in localStorage under one key.

const KEY = 'artistic-challenge:streak'

const EMPTY = { count: 0, best: 0, lastDate: null }

// Local calendar date as YYYY-MM-DD. Deliberately not toISOString(), which
// converts to UTC and would roll the day over at the wrong moment for anyone
// not on UTC.
export function todayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function daysBetween(fromKey, toKey) {
  const [y1, m1, d1] = fromKey.split('-').map(Number)
  const [y2, m2, d2] = toKey.split('-').map(Number)
  // UTC math on plain date parts, so DST shifts can't produce a 23h "day".
  const a = Date.UTC(y1, m1 - 1, d1)
  const b = Date.UTC(y2, m2 - 1, d2)
  return Math.round((b - a) / 86400000)
}

export function loadStreak() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw)
    return {
      count: Number(parsed.count) || 0,
      best: Number(parsed.best) || 0,
      lastDate: parsed.lastDate ?? null,
    }
  } catch {
    return EMPTY
  }
}

function save(streak) {
  try {
    localStorage.setItem(KEY, JSON.stringify(streak))
  } catch {
    // Private mode / storage disabled — the streak just won't persist.
  }
  return streak
}

// What the streak looks like right now, without recording anything: a streak
// whose last entry is older than yesterday has already lapsed.
export function currentStreak(streak, today = todayKey()) {
  if (!streak.lastDate) return streak
  const gap = daysBetween(streak.lastDate, today)
  if (gap > 1) return { ...streak, count: 0 }
  return streak
}

// Call when the artist finishes a challenge. Same day is a no-op, the day
// after extends the streak, any longer gap starts over at 1.
export function recordToday(streak, today = todayKey()) {
  if (streak.lastDate === today) return streak

  const gap = streak.lastDate ? daysBetween(streak.lastDate, today) : null
  const count = gap === 1 ? streak.count + 1 : 1

  return save({
    count,
    best: Math.max(count, streak.best),
    lastDate: today,
  })
}

export function formatToday(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}
