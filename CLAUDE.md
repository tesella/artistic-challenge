# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server at http://localhost:5173
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the built `dist/`
- `npm run lint` — oxlint (not ESLint; config lives in `package.json`/oxlint defaults)

There is no test runner configured yet. The two pieces worth testing are already
written to be testable without a DOM: `generateChallenge` takes an injectable
`random`, and every function in `src/streak.js` takes an explicit date key.

## Architecture

A single-page React app (Vite, no router, no state library, no CSS framework).

- `src/challenges.js` — all content and the generation logic. `INTERESTS` is the
  source of truth: each entry has an `id`, display `label`/`emoji`, a pastel
  `family`, and its own `subjects` pool. `generateChallenge(selectedIds, random)`
  filters to the artist's picks, chooses one interest, and returns a subject from
  it. Returns `null` when nothing is selected.
- `src/streak.js` — daily streak, persisted in `localStorage` under one key.
  There is no auth, so a "user" is really a browser. Dates are local calendar
  keys (`YYYY-MM-DD`) — deliberately not `toISOString()`, which would roll the
  day over at UTC midnight. `currentStreak` is the read path (shows a lapsed
  streak as 0 without writing); `recordToday` is the write path, called when the
  artist marks a challenge finished.
- `src/Timer.jsx` — opt-in stopwatch. Measures against a `Date.now()` baseline
  rather than counting interval ticks, so throttled background tabs stay
  accurate. Reports elapsed ms upward so a finished challenge can be logged with
  its duration.
- `src/theme.js` — light/dark preference, persisted in `localStorage`. Three
  states: `light`, `dark`, or `system` (nothing stored, follow the OS). An
  explicit choice is stamped on `<html>` as `data-theme`. An inline script in
  `index.html` applies the stored value before first paint — without it a saved
  choice that differs from the OS flashes the wrong theme while React boots, so
  keep that script in sync with the storage key.
- `src/App.jsx` — the only stateful component; owns `selected`, `challenge`,
  `elapsed`, `done`, `streak`, and `theme`.
- `src/index.css` / `src/App.css` — `index.css` owns the global tokens (`--bg`,
  `--ink`, `--muted`, the background washes); `App.css` owns the eight pastel
  families (`.f-sage`, `.f-sky`, …), each setting `--tint` / `--tint-line` /
  `--tint-ink`. Everything else consumes those variables only — put a literal
  color in a component rule and dark mode breaks.

  Every dark value is declared **twice**, and both copies must be updated
  together: once under `@media (prefers-color-scheme: dark)` scoped to
  `:root:not([data-theme='light'])` (the OS default, which an explicit light
  choice opts out of), and once under `:root[data-theme='dark']` (the explicit
  choice, which must win even when the OS says light).

## Adding content

Adding a category means appending one object to `INTERESTS` with a `family` that
matches an existing `.f-*` class. The picker, the filtering, and the generator
all read from that array, so no component changes are needed.
