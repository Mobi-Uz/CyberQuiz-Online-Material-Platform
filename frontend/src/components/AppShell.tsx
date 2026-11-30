import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { BookOpen, ChevronDown, CornerDownLeft, Globe, LayoutDashboard, LogOut, Moon, Search, Settings as SettingsIcon, ShieldCheck, Trophy } from "lucide-react"
import { useAuth } from "../lib/auth"
import { useI18n } from "../lib/i18n"
import { useTheme } from "../lib/theme"
import Logo from "./Logo"
import { LangSwitch, ThemeSwitch } from "./Toggles"
import { DiceAvatar, getStableAvatarSeed, DEFAULT_AVATAR } from "./Avatar"

const NAV = [
  { to: "/test", icon: ShieldCheck, key: "app.test" },
  { to: "/leaderboard", icon: Trophy, key: "app.rank" },
  { to: "/academy", icon: BookOpen, key: "app.academy" },
]


type Cmd = { id: string; label: string; icon: LucideIcon; group: string; run: () => void }

/** Ctrl/⌘ + K buyruqlar paneli */
function Palette({ open, onClose, items }: { open: boolean; onClose: () => void; items: Cmd[] }) {
  const { t } = useI18n()
  const [q, setQ] = useState("")
  const [i, setI] = useState(0)
  const ref = useRef<HTMLInputElement>(null)
  const list = useMemo(() => items.filter((x) => x.label.toLowerCase().includes(q.toLowerCase())), [items, q])
  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => ref.current?.focus(), 0) } }, [open])
  useEffect(() => setI(0), [q])
  if (!open) return null
  const run = (c?: Cmd) => { if (!c) return; onClose(); c.run() }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(x + 1, list.length - 1)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(x - 1, 0)) }
    else if (e.key === "Enter") { e.preventDefault(); run(list[i]) }
    else if (e.key === "Escape") onClose()
  }
  const groups = [...new Set(list.map((x) => x.group))]
  return (
    <div className="fixed inset-0 z-[60] grid items-start justify-items-center bg-black/60 p-4 pt-[14vh] backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} onKeyDown={onKey} className="pop-in t-surface t-line w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl">
        <div className="t-line flex items-center gap-3 border-b px-4">
          <Search className="t-mute size-4" />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("cmd.placeholder")} className="h-14 flex-1 bg-transparent text-sm outline-none" />
          <kbd className="t-surface2 t-mute rounded px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {list.length === 0 && <p className="t-mute p-6 text-center text-sm">{t("cmd.empty")}</p>}
          {groups.map((g) => (
            <div key={g}>
              <p className="t-mute px-3 pb-1 pt-2 text-[11px] font-bold">{g}</p>
              {list.filter((x) => x.group === g).map((c) => {
                const idx = list.indexOf(c)
                const I = c.icon
                return (
                  <button key={c.id} onMouseEnter={() => setI(idx)} onClick={() => run(c)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${idx === i ? "bg-blood text-white" : ""}`}>
                    <I className="size-4" /><span className="flex-1">{c.label}</span>{idx === i && <CornerDownLeft className="size-3.5 opacity-80" />}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  const nav = useNavigate()
  const { me, logout } = useAuth()
  const { t, lang, setLang } = useI18n()
  const { toggle: toggleTheme } = useTheme()
  const user = me?.user
  const [profileOpen, setProfileOpen] = useState(false)
  const [palette, setPalette] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const doLogout = () => { nav("/", { replace: true }); void logout() }

  // profil menyusi: tashqariga bosilsa yoki Esc bosilsa yopiladi
  useEffect(() => {
    if (!profileOpen) return
    const down = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setProfileOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setProfileOpen(false) }
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key)
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key) }
  }, [profileOpen])

  // Ctrl/⌘ + K
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p) } }
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [])

  const avatarSeed = user ? getStableAvatarSeed(user) : "cyberquiz"
  const avatarStyle = user?.avatar || DEFAULT_AVATAR

  const cmds: Cmd[] = [
    { id: "home", label: t("app.home"), icon: LayoutDashboard, group: t("cmd.pages"), run: () => nav("/") },
    ...NAV.map((n) => ({ id: n.to, label: t(n.key), icon: n.icon, group: t("cmd.pages"), run: () => nav(n.to) })),
    { id: "settings", label: t("st.title"), icon: SettingsIcon, group: t("cmd.pages"), run: () => nav("/settings") },
    { id: "theme", label: t("cmd.theme"), icon: Moon, group: t("cmd.actions"), run: toggleTheme },
    { id: "lang", label: t("cmd.lang"), icon: Globe, group: t("cmd.actions"), run: () => setLang(lang === "uz" ? "ru" : "uz") },
    { id: "logout", label: t("app.logout"), icon: LogOut, group: t("cmd.actions"), run: doLogout },
  ]

  return (
    <div className="t-bg t-fg min-h-screen lg:flex">
      {/* Sidebar */}
      <aside className="t-surface t-line hidden w-64 shrink-0 flex-col border-r p-5 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Link to="/"><Logo /></Link>

        {user && (
          <div ref={menuRef} className="relative mt-7">
            <button onClick={() => setProfileOpen((p) => !p)} aria-expanded={profileOpen} className="t-surface2 t-focus flex w-full items-center gap-3 rounded-2xl p-3 transition hover:bg-blood/10">
              <DiceAvatar seed={avatarSeed} style={avatarStyle} className="size-10" />
              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-bold">{user.full_name}</p>
                <p className="t-mute truncate text-xs">{user.department}</p>
              </div>
              <ChevronDown className={`size-4 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
            </button>
            {profileOpen && (
              <div className="t-surface t-line pop-in absolute inset-x-0 top-full z-50 mt-2 rounded-xl border p-1 shadow-lg">
                <button onClick={() => { nav("/settings"); setProfileOpen(false) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-blood/10 hover:text-blood"><SettingsIcon className="size-4" /> {t("st.title")}</button>
                <button onClick={doLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-blood hover:bg-blood/10"><LogOut className="size-4" /> {t("app.logout")}</button>
              </div>
            )}
          </div>
        )}

        <nav className="mt-6 space-y-1 text-sm font-semibold">
          <NavLink to="/" end className="t-mute t-focus flex items-center gap-3 rounded-xl px-4 py-3 transition hover:bg-blood/10 hover:text-blood"><LayoutDashboard className="size-5" /> {t("app.home")}</NavLink>
          {NAV.map(({ to, icon: Icon, key }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `t-focus flex items-center gap-3 rounded-xl px-4 py-3 transition ${isActive ? "bg-blood text-white shadow-lg shadow-blood/25" : "t-mute hover:bg-blood/10 hover:text-blood"}`}>
              <Icon className="size-5" /> {t(key)}
            </NavLink>
          ))}
          <NavLink to="/settings" className={({ isActive }) => `t-focus flex items-center gap-3 rounded-xl px-4 py-3 transition ${isActive ? "bg-blood text-white shadow-lg shadow-blood/25" : "t-mute hover:bg-blood/10 hover:text-blood"}`}>
            <SettingsIcon className="size-5" /> {t("st.title")}
          </NavLink>
        </nav>


        <button onClick={doLogout} className="t-mute t-line t-focus mt-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:border-blood hover:text-blood">
          <LogOut className="size-5" /> {t("app.logout")}
        </button>
        <p className="t-mute mt-4 font-mono text-xs">by <span className="t-fg">DostonCoder</span> <span className="text-blood">//</span> Zero_Trace</p>
      </aside>

      {/* Main */}
      <div className="min-w-0 flex-1">
        <header className="t-glass t-line sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-8">
          <div className="lg:hidden"><Link to="/"><Logo /></Link></div>
          <button onClick={() => setPalette(true)} className="t-surface2 t-mute t-focus hidden h-9 w-72 items-center gap-3 rounded-xl px-3 text-sm transition hover:text-blood lg:flex">
            <Search className="size-4" /> <span className="flex-1 text-left">{t("cmd.open")}…</span><kbd className="t-surface t-line rounded border px-1.5 font-mono text-[10px]">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setPalette(true)} aria-label={t("cmd.open")} className="t-surface2 t-mute t-focus grid size-8 place-items-center rounded-lg hover:text-blood lg:hidden"><Search className="size-4" /></button>
            <LangSwitch />
            <ThemeSwitch />
            {user && <Link to="/settings" aria-label={t("st.title")} className="lg:hidden"><DiceAvatar seed={avatarSeed} style={avatarStyle} className="size-8 ring-2 ring-blood" /></Link>}
          </div>
        </header>

        <main className="p-4 pb-24 sm:p-8 lg:pb-8">{children}</main>
      </div>

      {/* Mobil pastki navigatsiya */}
      <nav className="t-glass t-line fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t lg:hidden">
        {[...NAV, { to: "/settings", icon: SettingsIcon, key: "st.title" }].map(({ to, icon: Icon, key }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${isActive ? "text-blood" : "t-mute"}`}>
            <Icon className="size-5" /> {t(key)}
          </NavLink>
        ))}
      </nav>

      <Palette open={palette} onClose={() => setPalette(false)} items={cmds} />
    </div>
  )
}