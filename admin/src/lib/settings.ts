export type Settings = { total: number; depts: Record<string, number> }
const KEY = "cyberquiz_settings"

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      return { total: Number(s.total) || 0, depts: s.depts || {} }
    }
  } catch { /* ignore */ }
  return { total: 0, depts: {} }
}

export function saveSettings(s: Settings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ }
}