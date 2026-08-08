// Theme preference. Three states: 'light', 'dark', or 'system' (no explicit
// choice — follow the OS). Only an explicit choice is persisted.

const KEY = 'artistic-challenge:theme'

export function loadTheme() {
  try {
    const stored = localStorage.getItem(KEY)
    return stored === 'light' || stored === 'dark' ? stored : 'system'
  } catch {
    return 'system'
  }
}

export function saveTheme(theme) {
  try {
    if (theme === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, theme)
  } catch {
    // Storage disabled — the choice just won't survive a reload.
  }
}

export function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

// What the page actually renders as.
export function resolveTheme(theme) {
  return theme === 'system' ? systemTheme() : theme
}

// Stamps the choice on <html>. The CSS reads [data-theme] to override the
// prefers-color-scheme default; 'system' clears it so the media query wins.
export function applyTheme(theme) {
  const root = document.documentElement
  if (theme === 'system') delete root.dataset.theme
  else root.dataset.theme = theme
}
