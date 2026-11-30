import { useEffect, useMemo, useState } from "react"
import { Check, RotateCcw, Search, Shuffle, Trash2 } from "lucide-react"
import AppShell from "../components/AppShell"
import { DiceAvatar, AVATAR_STYLES, getStableAvatarSeed, preloadAvatars } from "../components/Avatar"
import { LangSwitch, ThemeSwitch } from "../components/Toggles"
import { useAuth } from "../lib/auth"
import { useI18n } from "../lib/i18n"
import { useTheme } from "../lib/theme"
import { api } from "../lib/api"

const STYLE_NAMES: Record<string, string> = {
  adventurer: "Adventurer", "adventurer-neutral": "Adventurer Neutral", avataaars: "Avataaars", "avataaars-neutral": "Avataaars Neutral",
  "big-ears": "Big Ears", "big-ears-neutral": "Big Ears Neutral", "big-ears-plus": "Big Ears Plus", "big-smile": "Big Smile",
  bottts: "Robot", "bottts-neutral": "Robot Neutral", croodles: "Croodles", "croodles-neutral": "Croodles Neutral",
  "fun-emoji": "Funny Emoji", thumbs: "Thumbs", "toy-face": "Toy Face", lorelei: "Lorelei", "lorelei-neutral": "Lorelei Neutral",
  micah: "Micah", miniavs: "Mini Avatars", notionists: "Notionists", "notionists-neutral": "Notionists Neutral", "open-peeps": "Open Peeps",
  personas: "Personas", "pixel-art": "Pixel Art", "pixel-art-neutral": "Pixel Neutral", identicon: "Identicon", initials: "Initials",
  rings: "Rings", shapes: "Shapes", glass: "Glass",
}

function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={`t-focus relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-blood" : "t-surface2"}`}>
      <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  )
}

export default function Settings() {
  const { me, setMe } = useAuth()
  const { t } = useI18n()
  const { calm, toggleCalm } = useTheme()
  const user = me?.user

  const [selectedStyle, setSelectedStyle] = useState("bottts")
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [filter, setFilter] = useState("")
  const [cleared, setCleared] = useState(false)

  useEffect(() => { if (user?.avatar) setSelectedStyle(user.avatar) }, [user?.avatar])
  const avatarSeed = user ? getStableAvatarSeed(user) : "cyberquiz"
  useEffect(() => { preloadAvatars(avatarSeed, AVATAR_STYLES) }, [avatarSeed])

  const styles = useMemo(() => AVATAR_STYLES.filter((s) => `${s} ${STYLE_NAMES[s] ?? ""}`.toLowerCase().includes(filter.toLowerCase())), [filter])

  if (!me || !user) return null

  const currentAvatar = user.avatar || "bottts"
  const hasChanged = selectedStyle !== currentAvatar

  const handleSave = async () => {
    if (!hasChanged || saving) return
    setSaving(true); setMessage(null)
    try {
      await api.updateProfile({ avatar: selectedStyle })
      setMe({ ...me, user: { ...user, avatar: selectedStyle } })
      setMessage({ ok: true, text: t("st.ok") })
    } catch (error) {
      console.error("Avatar save error:", error)
      setMessage({ ok: false, text: t("st.fail") })
    } finally { setSaving(false) }
  }

  const random = () => {
    let next = selectedStyle
    while (next === selectedStyle && AVATAR_STYLES.length > 1) next = AVATAR_STYLES[Math.floor(Math.random() * AVATAR_STYLES.length)]
    setSelectedStyle(next); setMessage(null)
  }

  const clearLocal = () => {
    try { Object.keys(localStorage).filter((k) => ["cq-flags", "cq-prep", "cq-read"].includes(k)).forEach((k) => localStorage.removeItem(k)) } catch { /* ignore */ }
    setCleared(true); setTimeout(() => setCleared(false), 2500)
  }

  const info: [string, string][] = [[t("st.name"), user.full_name], [t("st.dept"), user.department], [t("st.email"), user.email]]

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t("st.title")}</h1>
          <p className="t-mute mt-2 text-sm">{t("st.sub")}</p>
        </header>

        {/* Profil kartasi: qora blok */}
        <section className="relative overflow-hidden rounded-3xl bg-[#0b0b0e] p-6 text-white sm:p-8">
          <div className="wire absolute inset-x-0 bottom-0 h-32 opacity-70" aria-hidden />
          <div className="absolute -right-16 -top-16 size-56 rounded-full bg-blood/30 blur-3xl" aria-hidden />
          <div className="relative flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-full bg-blood/40 blur-2xl" />
              <DiceAvatar seed={avatarSeed} style={selectedStyle} className="relative size-28 border-4 border-white shadow-xl" />
              <span className="absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full bg-blood text-white ring-4 ring-[#0b0b0e]"><Check className="size-4" /></span>
            </div>
            <dl className="grid w-full flex-1 gap-3 text-center sm:text-left">
              {info.map(([label, value]) => (<div key={label}><dt className="text-xs text-neutral-400">{label}</dt><dd className="truncate font-semibold">{value}</dd></div>))}
            </dl>
          </div>
        </section>

        {/* Ko'rinish */}
        <section className="t-surface t-line rounded-3xl border p-6 sm:p-8">
          <h2 className="text-lg font-bold">{t("st.look")}</h2>
          <p className="t-mute mt-1 text-sm">{t("st.lookSub")}</p>
          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between gap-4"><span className="text-sm font-semibold">{t("st.lang")}</span><LangSwitch /></div>
            <div className="flex items-center justify-between gap-4"><span className="text-sm font-semibold">{t("st.theme")}</span><ThemeSwitch /></div>
            <div className="flex items-center justify-between gap-4">
              <div><p className="text-sm font-semibold">{t("st.calm")}</p><p className="t-mute text-xs">{t("st.calmSub")}</p></div>
              <Switch on={calm} onChange={toggleCalm} label={t("st.calm")} />
            </div>
          </div>
        </section>

        {/* Avatar */}
        <section className="t-surface t-line overflow-hidden rounded-3xl border">
          <div className="p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-lg font-bold">{t("st.avatar")}</h2><p className="t-mute mt-1 text-sm">{t("st.avatarSub")}</p></div>
              <div className="flex items-center gap-2">
                <button onClick={random} type="button" className="t-surface2 t-focus flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition hover:text-blood"><Shuffle className="size-3.5" /> {t("st.random")}</button>
                <span className="t-surface2 rounded-lg px-3 py-1.5 text-xs font-semibold">{styles.length}/{AVATAR_STYLES.length} {t("st.styles")}</span>
              </div>
            </div>

            <label className="t-surface2 relative mb-5 block rounded-xl">
              <Search className="t-mute absolute left-3 top-1/2 size-4 -translate-y-1/2" />
              <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t("st.filter")} className="t-focus h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm outline-none" />
            </label>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {styles.map((style) => {
                const active = selectedStyle === style
                return (
                  <button key={style} type="button" onClick={() => { setSelectedStyle(style); setMessage(null) }} aria-pressed={active}
                    className={`group t-focus relative flex flex-col items-center gap-2 rounded-2xl border p-3 transition-all duration-200 ${active ? "border-blood bg-blood/5 shadow-md shadow-blood/10" : "t-line hover:border-blood/50 hover:bg-blood/5"}`}>
                    <DiceAvatar seed={avatarSeed} style={style} className="size-16 transition-transform duration-200 group-hover:scale-105 sm:size-20" />
                    <span className={`w-full truncate text-center text-[11px] font-semibold ${active ? "text-blood" : "t-mute"}`}>{STYLE_NAMES[style] || style}</span>
                    {active && <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-blood text-white"><Check className="size-3" /></span>}
                  </button>
                )
              })}
              {styles.length === 0 && <p className="t-mute col-span-full py-8 text-center text-sm">{t("st.none")}</p>}
            </div>
          </div>

          <div className="t-line border-t p-6 sm:p-8">
            {message && <div role="status" className={`mb-4 rounded-xl border p-3 text-sm ${message.ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" : "border-blood/20 bg-blood/10 text-blood"}`}>{message.text}</div>}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="t-mute text-sm">{hasChanged ? t("st.ready") : t("st.same")}</p>
              <div className="flex gap-2">
                {hasChanged && <button type="button" onClick={() => setSelectedStyle(currentAvatar)} className="t-surface2 t-focus flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition hover:text-blood"><RotateCcw className="size-4" /> {t("st.reset")}</button>}
                <button type="button" onClick={handleSave} disabled={saving || !hasChanged} className="t-focus rounded-xl bg-blood px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blood/20 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">
                  {saving ? t("st.saving") : hasChanged ? t("st.save") : t("st.saved")}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Ma'lumotlar */}
        <section className="t-surface t-line rounded-3xl border p-6 sm:p-8">
          <h2 className="text-lg font-bold">{t("st.data")}</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-md"><p className="text-sm font-semibold">{t("st.clear")}</p><p className="t-mute text-xs leading-relaxed">{t("st.clearSub")}</p></div>
            <button onClick={clearLocal} className="t-line t-focus flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:border-blood hover:text-blood">
              {cleared ? <Check className="size-4 text-emerald-500" /> : <Trash2 className="size-4" />} {cleared ? t("st.cleared") : t("st.clear")}
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  )
}