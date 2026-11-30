import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

type Ctx = { dark: boolean; toggle: () => void; calm: boolean; toggleCalm: () => void }
const C = createContext<Ctx>({ dark: true, toggle: () => {}, calm: false, toggleCalm: () => {} })
export const useTheme = () => useContext(C)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => {
    try {
      const s = localStorage.getItem("cq-theme")
      if (s) return s === "dark"
    } catch { /* ignore */ }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true
  })
  const [calm, setCalm] = useState(() => { try { return localStorage.getItem("cq-calm") === "1" } catch { return false } })

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    try { localStorage.setItem("cq-theme", dark ? "dark" : "light") } catch { /* ignore */ }
  }, [dark])
  useEffect(() => {
    document.documentElement.classList.toggle("no-motion", calm)
    try { localStorage.setItem("cq-calm", calm ? "1" : "0") } catch { /* ignore */ }
  }, [calm])

  return <C.Provider value={{ dark, toggle: () => setDark((d) => !d), calm, toggleCalm: () => setCalm((c) => !c) }}>{children}</C.Provider>
}