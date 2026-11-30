import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, Check, Clock, Flag, ListChecks, Send, ShieldCheck, WifiOff } from "lucide-react"
import { api, ApiError } from "../lib/api"
import type { QuizQuestion } from "../lib/api"
import MediaView, { preloadMedia } from "../components/Media"
import { LangSwitch, ThemeSwitch } from "../components/Toggles"
import { useAntiCheat } from "../lib/hooks"
import { useI18n } from "../lib/i18n"
import { useLang } from "../lib/useLang"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const pad = (n: number) => String(n).padStart(2, "0")
const fmt = (s: number) => (s >= 3600 ? `${pad(Math.floor(s / 3600))}:` : "") + `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
const WARN_AT = [300, 120, 60]

/** Vaqt tugaganda: server o'zi avtomatik yakunlaydi (result chaqirilganda). */
async function autoFinish() {
  for (let i = 0; i < 6; i++) {
    try { await api.result(); return } catch { await sleep(1000) }
  }
  await api.submit().catch(() => undefined)
}

/** Taymer halqasi */
function Ring({ pct, children }: { pct: number; children: React.ReactNode }) {
  const R = 54, C = 2 * Math.PI * R
  return (
    <div className="relative mx-auto size-44">
      <svg viewBox="0 0 128 128" className="size-full -rotate-90">
        <circle cx="64" cy="64" r={R} fill="none" strokeWidth="8" style={{ stroke: "var(--ring-bg)" }} />
        <circle cx="64" cy="64" r={R} fill="none" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, Math.max(0, pct)))}
          style={{ stroke: "var(--ring)", transition: "stroke-dashoffset 1s linear" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

export default function Quiz() {
  const nav = useNavigate()
  const location = useLocation()
  const attemptStarted = Boolean(location.state?.attemptStarted)
  const { t } = useI18n()
  const lang = useLang()
  const [qs, setQs] = useState<QuizQuestion[]>([])
  const [endsAt, setEndsAt] = useState(0)
  const [left, setLeft] = useState<number | null>(null)
  const [idx, setIdx] = useState(0)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState("")
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [save, setSave] = useState<"idle" | "saving" | "saved">("idle")
  const [toast, setToast] = useState("")
  const [online, setOnline] = useState(() => navigator.onLine)
  const [spent, setSpent] = useState<Record<string, number>>({})
  const [flags, setFlags] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("cq-flags") || "[]") } catch { return [] } })
  const done = useRef(false)
  const total = useRef(0)
  const warned = useRef<Set<number>>(new Set())

  const finish = useCallback(async (auto: boolean) => {
    if (done.current) return
    done.current = true
    setBusy(true)
    try { if (auto) await autoFinish(); else await api.submit() } catch { /* natija sahifasi holatni aniqlaydi */ }
    nav("/result", { replace: true })
  }, [nav])


  useEffect(() => {
    let cancelled = false

    async function loadQuiz() {
      try {
        // Har kirishda local test UI holatlarini reset qilish
        done.current = false
        total.current = 0
        warned.current.clear()

        setQs([])
        setIdx(0)
        setLeft(null)
        setEndsAt(0)
        setSpent({})
        setToast("")
        setErr("")
        setConfirm(false)
        setBusy(false)
        setSave("idle")
        setLoading(true)

        // Oldingi flaglarni tozalash
        localStorage.removeItem("cq-flags")
        setFlags([])

        // HonestyDialog orqali attempt allaqachon ochilgan bo'lsa,
        // yana api.start() qilmaymiz.
        if (attemptStarted) {
          nav("/quiz", { replace: true, state: null })
        } else {
          // F5 yoki sahifaga to'g'ridan-to'g'ri qayta kirishda
          // yangi attempt boshlanadi.
          await api.start()
        }

        const r = await api.questions(lang)

        if (cancelled) return

        setQs(r.questions)
        setEndsAt(new Date(r.ends_at).getTime())
        setIdx(0)
      } catch (e) {
        if (cancelled) return

        if (e instanceof ApiError && e.status === 401) {
          nav("/login", { replace: true })
        } else if (e instanceof ApiError && e.status === 409) {
          nav("/result", { replace: true })
        } else if (e instanceof ApiError && e.status === 404) {
          nav("/test", { replace: true })
        } else {
          setErr(e instanceof Error ? e.message : "Xatolik yuz berdi")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadQuiz()

    return () => {
      cancelled = true
    }
  }, [nav, lang])


  useEffect(() => {
    if (!endsAt) return
    const tick = () => {
      const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) void finish(true)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [endsAt, finish])


  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener("online", on); window.addEventListener("offline", off)
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off) }
  }, [])

  // vaqt ogohlantirishlari: 5, 2, 1 daqiqa
  useEffect(() => {
    if (left === null || left <= 0) return
    const th = WARN_AT.filter((x) => left <= x).sort((a, b) => a - b)[0]
    if (th === undefined || warned.current.has(th)) return
    WARN_AT.filter((x) => x >= th).forEach((x) => warned.current.add(x))
    setToast(t("qz.minLeft").replace("{n}", String(Math.ceil(th / 60))))
    const id = setTimeout(() => setToast(""), 5000)
    return () => clearTimeout(id)
  }, [left]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { try { localStorage.setItem("cq-flags", JSON.stringify(flags)) } catch { /* ignore */ } }, [flags])

  // Media'ni oldindan yuklash
  useEffect(() => { if (qs.length) preloadMedia(qs.slice(idx, idx + 4)) }, [qs, idx])
  useEffect(() => {
    if (!qs.length) return
    const id = setTimeout(() => preloadMedia(qs), 1500)
    return () => clearTimeout(id)
  }, [qs.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const cur = qs[idx]
  const curId = cur ? String(cur.question_id) : ""
  const answered = useMemo(() => qs.filter((q) => q.selected).length, [qs])
  const allDone = qs.length > 0 && answered === qs.length
  const guard = useAntiCheat(!loading && !!cur)

  // joriy savolga ketgan vaqt
  useEffect(() => {
    if (!curId) return
    const id = setInterval(() => setSpent((s) => ({ ...s, [curId]: (s[curId] || 0) + 1 })), 1000)
    return () => clearInterval(id)
  }, [curId])

  async function choose(opt: string) {
    if (!cur || done.current) return
    const id = cur.question_id
    const prev = cur.selected
    setQs((l) => l.map((q) => (q.question_id === id ? { ...q, selected: opt } : q)))
    setErr(""); setSave("saving")
    try {
      await api.answer(id, opt)
      setSave("saved"); setTimeout(() => setSave("idle"), 1800)
    } catch (e) {
      setSave("idle")
      if (e instanceof ApiError && e.status === 409) { void finish(true); return }
      setQs((l) => l.map((q) => (q.question_id === id ? { ...q, selected: prev } : q)))
      setErr(t("qz.saveErr"))
    }
  }

  const toggleFlag = () => { if (curId) setFlags((f) => (f.includes(curId) ? f.filter((x) => x !== curId) : [...f, curId])) }
  const jump = () => { for (let k = 1; k <= qs.length; k++) { const j = (idx + k) % qs.length; if (!qs[j].selected) { setIdx(j); return } } }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirm || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === "ArrowRight") setIdx((i) => Math.min(i + 1, qs.length - 1))
      else if (e.key === "ArrowLeft") setIdx((i) => Math.max(i - 1, 0))
      else if (/^[a-dA-D]$/.test(e.key)) void choose(e.key.toUpperCase())
      else if (e.key === "f" || e.key === "F") toggleFlag()
      else if (e.key === "n" || e.key === "N") jump()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  if (loading) return <div className="t-bg grid min-h-screen place-items-center"><div className="size-10 animate-spin rounded-full border-4" style={{ borderColor: "var(--line)", borderTopColor: "#e11d2e" }} /></div>
  if (!cur) return <div className="t-bg t-fg grid min-h-screen place-items-center p-6 text-center"><p>{err || t("qz.none")}</p></div>

  if (left !== null && !total.current) total.current = Math.max(1200, left)
  const pct = left !== null && total.current ? left / total.current : 1
  const danger = left !== null && left <= 120
  const unanswered = qs.length - answered
  const pace = unanswered > 0 && left !== null ? Math.round(left / unanswered) : 0
  const isFlag = flags.includes(curId)
  const flaggedCount = qs.filter((q) => flags.includes(String(q.question_id))).length

  return (
    <div className="t-bg t-fg min-h-screen select-none">
      <header className="t-glass t-line sticky top-0 z-30 border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <span className="grid size-9 place-items-center rounded-xl bg-blood text-white"><ShieldCheck className="size-5" /></span>
          <h1 className="hidden font-bold md:block">{t("qz.title")}</h1>
          <div className="ml-auto flex items-center gap-2">
            {guard.strikes > 0 && <span className="rounded-xl bg-blood px-3 py-1.5 text-xs font-bold text-white">{t("qz.warn")}: {guard.strikes}</span>}
            <span className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-base font-bold tabular-nums ${danger ? "animate-pulse bg-blood text-white" : "bg-[#0b0b0e] text-white"}`}>
              <Clock className="size-4" /> {left !== null ? fmt(left) : "--:--"}
            </span>
            <LangSwitch /><ThemeSwitch />
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 px-4 pb-3">
          {qs.map((q, i) => (
            <button key={q.question_id} onClick={() => setIdx(i)} aria-label={`${t("qz.q")} ${i + 1}`} className="group flex-1 py-1">
              <span className={`block h-1.5 rounded-full transition ${i === idx ? "bg-[var(--fg)]" : flags.includes(String(q.question_id)) ? "bg-amber-400" : q.selected ? "bg-blood" : "t-surface2 group-hover:opacity-70"}`} />
            </button>
          ))}
        </div>
      </header>

      {!online && <div className="fixed inset-x-0 top-28 z-50 mx-auto flex w-fit max-w-[92vw] items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-bold text-black shadow-2xl"><WifiOff className="size-4" /> {t("qz.offline")}</div>}
      {toast && <div className="pop-in fixed inset-x-0 top-28 z-40 mx-auto w-fit max-w-[92vw] rounded-2xl bg-[#0b0b0e] px-5 py-3 text-sm font-bold text-white shadow-2xl ring-2 ring-blood"><Clock className="mr-2 inline size-4 text-blood" />{toast}</div>}
      {guard.notice && <div className="pop-in fixed inset-x-0 top-44 z-40 mx-auto w-fit max-w-[92vw] rounded-2xl bg-blood px-5 py-3 text-sm font-semibold text-white shadow-2xl">⚠ {guard.notice}</div>}

      <div className="mx-auto grid max-w-6xl gap-5 p-4 lg:grid-cols-[1fr_300px]">
        {/* SAVOL: har doim oq blok */}
        <section className="scope-light rounded-2xl border t-line p-5 shadow-xl shadow-black/10 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-blood">{t("qz.q")} {idx + 1} <span className="t-mute">/ {qs.length}</span></h2>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="t-mute font-mono tabular-nums" title={t("qz.perQ")}>{t("qz.perQ")}: {fmt(spent[curId] || 0)}</span>
              <span className={`transition-opacity ${save === "idle" ? "opacity-0" : "opacity-100"} ${save === "saved" ? "text-emerald-600" : "t-mute"}`}>{save === "saving" ? t("qz.saving") : `✓ ${t("qz.saved")}`}</span>
              <button onClick={toggleFlag} aria-pressed={isFlag} className={`t-focus flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${isFlag ? "bg-amber-400 text-black" : "t-surface2 hover:text-blood"}`}><Flag className="size-3.5" /> {t("qz.flag")}</button>
            </div>
          </div>

          <div key={cur.question_id} className="pop-in">
            <MediaView type={cur.media_type} url={cur.media_url} />
            <p className="text-lg font-medium leading-relaxed sm:text-xl">{cur.text}</p>
            <div className="mt-6 space-y-3">
              {Object.entries(cur.options).map(([k, v]) => {
                const on = cur.selected === k
                return (
                  <button key={k} onClick={() => choose(k)} aria-pressed={on}
                    className={`t-focus flex w-full items-center gap-4 rounded-2xl border-2 px-4 py-3.5 text-left transition ${on ? "border-blood bg-blood/10" : "t-line hover:border-blood/50"}`}>
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg font-mono text-sm font-bold transition ${on ? "bg-blood text-white" : "t-surface2 t-mute"}`}>{on ? <Check className="size-4" /> : k}</span>
                    <span className="flex-1">{v}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {err && <p role="alert" className="mt-4 rounded-xl bg-blood/10 px-4 py-3 text-sm text-blood">{err}</p>}
          {allDone && <p className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-600">{t("qz.ready")}</p>}

          <div className="mt-8 flex items-center justify-between gap-3">
            <button onClick={() => setIdx((i) => Math.max(i - 1, 0))} disabled={idx === 0}
              className="t-surface2 t-focus flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition hover:text-blood disabled:opacity-40"><ArrowLeft className="size-4" /> {t("qz.prev")}</button>
            <div className="flex items-center gap-3">
              <button onClick={() => setIdx((i) => Math.min(i + 1, qs.length - 1))} disabled={idx === qs.length - 1}
                className={`t-focus flex items-center gap-2 rounded-xl px-6 py-3 font-bold transition disabled:opacity-40 ${allDone ? "t-surface2 hover:text-blood" : "bg-blood text-white hover:brightness-110"}`}>{t("qz.next")} <ArrowRight className="size-4" /></button>
              {allDone && (
                <button onClick={() => setConfirm(true)} className="pop-in t-focus flex items-center gap-2 rounded-xl bg-[#0b0b0e] px-6 py-3 font-bold text-white shadow-lg ring-2 ring-blood transition hover:brightness-125">
                  <Send className="size-4" /> {t("qz.send")}
                </button>
              )}
            </div>
          </div>
          <p className="t-mute mt-4 hidden text-xs sm:block">{t("qz.keys")}</p>
        </section>

        {/* O'NG PANEL */}
        <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
          <div className={`timer-block hidden rounded-2xl p-6 text-center lg:block ${danger ? "danger" : ""}`}>
            <p className="text-sm font-bold opacity-80">{t("qz.left")}</p>
            <div className="mt-3">
              <Ring pct={pct}><span className="font-mono text-4xl font-extrabold tabular-nums">{left !== null ? fmt(left) : "--:--"}</span></Ring>
            </div>
            {pace > 0 && <p className="mt-3 text-xs font-semibold opacity-80">{t("qz.pace")} {fmt(pace)}</p>}
          </div>

          <div className="t-surface rounded-2xl border t-line p-5">
            <div className="flex items-center justify-between"><p className="font-bold">{t("qz.qs")}</p><span className="t-mute text-xs">{answered}/{qs.length}</span></div>
            <div className="t-surface2 mt-3 h-1.5 overflow-hidden rounded-full"><div className="h-full rounded-full bg-blood transition-all" style={{ width: `${(answered / qs.length) * 100}%` }} /></div>
            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
              {qs.map((q, i) => {
                const fl = flags.includes(String(q.question_id))
                return (
                  <button key={q.question_id} onClick={() => setIdx(i)}
                    className={`t-focus relative grid h-9 place-items-center rounded-lg text-sm font-bold transition ${i === idx ? "ring-2 ring-[var(--fg)] ring-offset-2 ring-offset-[var(--surface)] " : ""}${q.selected ? "bg-blood text-white" : "t-surface2 t-mute hover:text-blood"}`}>
                    {i + 1}
                    {fl && <Flag className="absolute -right-1 -top-1 size-3.5 fill-amber-400 text-amber-500" />}
                  </button>
                )
              })}
            </div>
            <div className="t-mute mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
              <span className="flex items-center gap-1.5"><i className="size-3 rounded bg-blood" /> {t("qz.given")}</span>
              <span className="flex items-center gap-1.5"><i className="t-surface2 size-3 rounded" /> {t("qz.empty")}</span>
              <span className="flex items-center gap-1.5"><Flag className="size-3 fill-amber-400 text-amber-500" /> {t("qz.flagged")}: {flaggedCount}</span>
            </div>
            <button onClick={jump} disabled={unanswered === 0} className="t-surface2 t-focus mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition hover:text-blood disabled:opacity-40"><ListChecks className="size-4" /> {t("qz.jump")}</button>
          </div>
        </aside>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setConfirm(false)}>
          <div role="dialog" aria-modal="true" className="pop-in scope-light w-full max-w-sm rounded-3xl border t-line p-7 text-center" onClick={(e) => e.stopPropagation()}>
            <span className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-blood text-white"><Send className="size-5" /></span>
            <h3 className="text-xl font-extrabold">{t("qz.confTitle")}</h3>
            <p className="t-mute mt-2 text-sm">{t("qz.confNote")}</p>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[[`${answered}/${qs.length}`, t("qz.given")], [String(flaggedCount), t("qz.flagged")], [left !== null ? fmt(left) : "--", t("qz.left")]].map(([v, l]) => (
                <div key={l} className="t-surface2 rounded-xl p-3"><p className="font-mono text-lg font-extrabold">{v}</p><p className="t-mute text-[10px]">{l}</p></div>
              ))}
            </div>
            {flaggedCount > 0 && <p className="mt-4 rounded-xl bg-amber-400/20 px-3 py-2 text-xs font-semibold text-amber-700">{t("qz.confFlag")}</p>}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button onClick={() => setConfirm(false)} className="t-surface2 t-focus rounded-xl py-3 font-semibold transition hover:text-blood">{t("qz.back")}</button>
              <button onClick={() => finish(false)} disabled={busy} className="t-focus rounded-xl bg-blood py-3 font-bold text-white transition hover:brightness-110 disabled:opacity-50">{busy ? "..." : t("qz.submit")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}