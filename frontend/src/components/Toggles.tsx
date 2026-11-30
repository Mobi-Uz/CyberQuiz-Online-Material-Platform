import { Moon, Sun } from "lucide-react"
import { useI18n, type Lang } from "../lib/i18n"
import { useTheme } from "../lib/theme"

export function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="t-surface2 flex rounded-lg p-0.5 text-xs font-bold" role="group" aria-label="Language">
      {(["uz", "ru"] as Lang[]).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`t-focus rounded-md px-2.5 py-1 uppercase transition ${lang === l ? "bg-blood text-white" : "t-mute hover:opacity-80"}`}>{l}</button>
      ))}
    </div>
  )
}

export function ThemeSwitch() {
  const { dark, toggle } = useTheme()
  return (
    <button onClick={toggle} aria-label="Theme" className="t-surface2 t-mute t-focus grid size-8 place-items-center rounded-lg transition hover:opacity-80">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  )
}