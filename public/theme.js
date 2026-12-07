// Set the theme before the first paint; src/store/settings.ts takes over later.
try {
  var saved = JSON.parse(localStorage.getItem('qlcv:settings') || '{}')
  var theme = (saved.state && saved.state.theme) || 'system'
  var dark =
    theme === 'dark' ||
    (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
} catch {
  // Without readable settings the light theme is fine.
}
