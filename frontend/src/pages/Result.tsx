import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import type { LucideIcon } from "lucide-react"
import { ArrowRight, BookOpen, CheckCircle2, Clock, Copy, GraduationCap, Lock, LogOut, ShieldCheck, Target, Timer, Trophy, XCircle } from "lucide-react"
import { api, ApiError } from "../lib/api"
import type { Result as ResultData } from "../lib/api"
import { useAuth } from "../lib/auth"
import { useCountUp } from "../lib/hooks"
import { useI18n } from "../lib/i18n"
import Logo from "../components/Logo"
import { LangSwitch, ThemeSwitch } from "../components/Toggles"
import { Splash } from "../components/Protected"

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
const GREEN = "#10b981"

// yuqoridan pastga: 90+, 70+, 50+, qolgani
const TIERS: { min: number; icon: LucideIcon; color: string }[] = [
  { min: 90, icon: Trophy, color: "#f59e0b" },
  { min: 70, icon: ShieldCheck, color: "#e11d2e" },
  { min: 50, icon: Target, color: "#f97316" },
  { min: 0, icon: GraduationCap, color: "#8d8d97" },
]

const R = 84
const C = 2 * Math.PI * R
const TICKS = 60

export default function Result() {
  const nav = useNavigate()
  const { refresh, logout } = useAuth()
  const { t, raw } = useI18n()
  const [r, setR] = useState<ResultData | null>(null)
  const [anim, setAnim] = useState(false)
  const [copied, setCopied] = useState(false)
  const pct = useCountUp(r ? Math.round(r.score_percent) : 0, 1600)

  useEffect(() => {
    api.result()
      .then((d) => { setR(d); void refresh(); setTimeout(() => setAnim(true), 150) })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 409) nav("/quiz", { replace: true })
        else if (e instanceof ApiError && e.status === 401) nav("/login", { replace: true })
        else nav("/test", { replace: true })
      })
  }, [nav, refresh])

  const pieces = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37) % 100, delay: (i % 9) * 0.35, dur: 3.4 + (i % 5) * 0.6, dx: `${((i % 7) - 3) * 24}px`,
    color: ["#e11d2e", "#f59e0b", "#ffffff", "#10b981"][i % 4], size: 6 + (i % 4) * 3,
  })), [])

  if (!r) return <Splash />

  const tiers = raw<{ n: string; d: string }[]>("res.tiers")
  const ti = TIERS.findIndex((x) => r.score_percent >= x.min)
  const tier = TIERS[ti]
  const TierIcon = tier.icon
  const next = ti > 0 ? TIERS[ti - 1] : null
  const need = next ? Math.ceil(next.min - r.score_percent) : 0
  const avg = Math.round(r.duration_seconds / Math.max(1, r.total_questions))
  const doLogout = () => { nav("/", { replace: true }); void logout() }

  const share = async () => {
    const text = `CyberQuiz: ${r.full_name} — ${Math.round(r.score_percent)}% (${r.correct_count}/${r.total_questions}), ${mmss(r.duration_seconds)} · ${tiers[ti].n}`
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ }
  }

  const stats: { icon: LucideIcon; label: string; value: string | number; color: string }[] = [
    { icon: CheckCircle2, label: t("res.correct"), value: r.correct_count, color: GREEN },
    { icon: XCircle, label: t("res.wrong"), value: r.incorrect_count, color: "#e11d2e" },
    { icon: Clock, label: t("res.time"), value: mmss(r.duration_seconds), color: "var(--fg)" },
    { icon: Timer, label: t("res.avg"), value: `${avg} ${t("res.sec")}`, color: "var(--fg)" },
  ]

  return (
    <div className="t-bg t-fg relative isolate min-h-screen overflow-hidden">
      {/* fon nuri */}
      <div className="cq-glow pointer-events-none absolute left-1/2 top-24 -z-10 size-[560px] -translate-x-1/2 rounded-full blur-[130px]" style={{ background: tier.color, opacity: 0.3 }} />

      {r.score_percent >= 70 && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
          {pieces.map((p, i) => (
            <span key={i} className="cq-confetti" style={{ left: `${p.left}%`, width: p.size, height: p.size * 1.6, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, ["--dx" as string]: p.dx }} />
          ))}
        </div>
      )}

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/"><Logo /></Link>
        <div className="flex items-center gap-2"><LangSwitch /><ThemeSwitch /></div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl items-start gap-6 px-6 pb-16 pt-4 lg:grid-cols-[1fr_1.05fr]">
        {/* CHAP: gauge */}
        <section className="t-surface rise rounded-3xl border t-line p-8 text-center shadow-2xl shadow-black/10">
          <p className="t-mute text-sm font-semibold">{t("res.hero")}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{r.full_name}</h1>
          <p className="t-mute text-sm">{r.department}</p>

          <div className="relative mx-auto mt-8 size-72 sm:size-80">
            <svg viewBox="0 0 200 200" className="size-full -rotate-90">
              <defs>
                <linearGradient id="cq-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={tier.color} />
                  <stop offset="100%" stopColor="#e11d2e" />
                </linearGradient>
              </defs>
              {/* tick belgilar: ketma-ket yonadi */}
              {Array.from({ length: TICKS }, (_, i) => {
                const a = (i / TICKS) * 2 * Math.PI
                const lit = (i / TICKS) * 100 < r.score_percent
                return (
                  <line key={i} x1={100 + 94 * Math.cos(a)} y1={100 + 94 * Math.sin(a)} x2={100 + 99 * Math.cos(a)} y2={100 + 99 * Math.sin(a)}
                    strokeWidth="1.6" strokeLinecap="round"
                    style={{ stroke: anim && lit ? tier.color : "var(--line)", transition: "stroke .3s", transitionDelay: `${i * 22}ms` }} />
                )
              })}
              <circle cx="100" cy="100" r={R} fill="none" strokeWidth="12" style={{ stroke: "var(--surface2)" }} />
              <circle cx="100" cy="100" r={R} fill="none" stroke="url(#cq-g)" strokeWidth="12" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={anim ? C * (1 - r.score_percent / 100) : C}
                style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1)", filter: `drop-shadow(0 0 8px ${tier.color}88)` }} />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div>
                <p className="text-7xl font-extrabold tabular-nums tracking-tighter">{pct}<span className="t-mute text-3xl">%</span></p>
                <p className="t-mute mt-1 font-mono text-xs">{r.correct_count} / {r.total_questions} {t("res.of")}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-white"
            style={{ background: tier.color, boxShadow: `0 8px 30px -8px ${tier.color}` }}>
            <TierIcon className="size-4" /> {tiers[ti].n}
          </div>
          <p className="t-mute mx-auto mt-4 max-w-xs text-sm leading-relaxed">{tiers[ti].d}</p>

          {/* keyingi darajagacha */}
          <div className="mt-6 text-left">
            <div className="t-mute mb-1.5 flex justify-between text-xs font-semibold">
              <span>{next ? `${t("res.next")}: ${tiers[ti - 1].n}` : t("res.max")}</span>
              {next && <span className="font-mono">{t("res.need")} {need}%</span>}
            </div>
            <div className="t-surface2 h-2 overflow-hidden rounded-full">
              <div className="h-full rounded-full transition-all duration-[1600ms] ease-out" style={{ width: anim ? `${next ? (r.score_percent / next.min) * 100 : 100}%` : "0%", background: tier.color }} />
            </div>
          </div>
        </section>

        {/* O'NG: tafsilotlar */}
        <div className="space-y-6">
          {r.status === "auto_submitted" && <p className="rise rounded-xl bg-blood/10 px-4 py-3 text-sm font-semibold text-blood">{t("res.auto")}</p>}

          <section className="grid grid-cols-2 gap-4">
            {stats.map(({ icon: I, label, value, color }, i) => (
              <div key={label} className="t-surface rise rounded-2xl border t-line p-5" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
                <I className="size-5" style={{ color }} />
                <p className="mt-3 text-3xl font-extrabold tabular-nums" style={{ color }}>{value}</p>
                <p className="t-mute text-xs">{label}</p>
              </div>
            ))}
          </section>

          {/* javoblar xaritasi */}
          <section className="t-surface rise rounded-2xl border t-line p-6" style={{ animationDelay: ".7s" }}>
            <h2 className="text-sm font-bold">{t("res.map")}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {Array.from({ length: r.total_questions }, (_, i) => {
                const ok = i < r.correct_count
                return (
                  <span key={i} className="grid size-9 place-items-center rounded-lg font-mono text-xs font-bold text-white"
                    style={{ background: ok ? GREEN : "#e11d2e", transform: anim ? "scale(1)" : "scale(0)", opacity: anim ? 1 : 0, transition: "transform .4s cubic-bezier(.2,.9,.3,1.4), opacity .3s", transitionDelay: `${0.9 + i * 0.06}s` }}>
                    {ok ? "✓" : "✕"}
                  </span>
                )
              })}
            </div>
          </section>

          {/* bilimni mustahkamlash */}
          <Link to="/academy" className="t-surface t-focus rise group flex items-center justify-between gap-4 rounded-2xl border t-line p-5 transition hover:border-blood" style={{ animationDelay: ".85s" }}>
            <div className="flex items-center gap-4">
              <span className="grid size-11 place-items-center rounded-xl bg-blood/10 text-blood"><BookOpen className="size-5" /></span>
              <div><p className="font-bold">{t("res.study")}</p><p className="t-mute text-xs">{t("res.studyd")}</p></div>
            </div>
            <ArrowRight className="t-mute size-5 transition group-hover:translate-x-1 group-hover:text-blood" />
          </Link>

          <p className="t-surface2 t-mute rise flex items-center gap-2 rounded-xl px-4 py-3 text-xs" style={{ animationDelay: "1s" }}><Lock className="size-4 shrink-0 text-blood" /> {t("res.saved")}</p>

          <div className="rise flex flex-wrap gap-3" style={{ animationDelay: "1.1s" }}>
            <Link to="/leaderboard" className="t-focus rounded-xl bg-blood px-6 py-3 font-bold text-white transition hover:brightness-110">{t("res.rank")}</Link>
            <Link to="/test" className="t-surface2 t-focus rounded-xl px-6 py-3 font-bold transition hover:text-blood">{t("res.center")}</Link>
            <button onClick={share} className="t-surface2 t-focus flex items-center gap-2 rounded-xl px-5 py-3 font-semibold transition hover:text-blood"><Copy className="size-4" /> {copied ? t("res.copied") : t("res.copy")}</button>
            <button onClick={doLogout} aria-label={t("app.logout")} className="t-mute t-line t-focus flex items-center gap-2 rounded-xl border px-5 py-3 font-semibold transition hover:border-blood hover:text-blood"><LogOut className="size-4" /> {t("app.logout")}</button>
          </div>
        </div>
      </main>

      <p className="t-mute relative z-10 pb-8 text-center font-mono text-xs">by <span className="t-fg">DostonCoder</span> <span className="text-blood">//</span> Zero_Trace</p>
    </div>
  )
}