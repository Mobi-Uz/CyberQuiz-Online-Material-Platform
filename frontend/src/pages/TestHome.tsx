import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import type { LucideIcon } from "lucide-react"
import { ArrowRight, BookOpen, CheckCircle2, Clock, ListChecks, Lock, Settings as Cog, Trophy } from "lucide-react"
import { useAuth } from "../lib/auth"
import { useCountUp } from "../lib/hooks"
import { useI18n } from "../lib/i18n"
import AppShell from "../components/AppShell"
import Tips from "../components/Tips"
import { DiceAvatar, getStableAvatarSeed } from "../components/Avatar"

const pad = (n: number) => String(n).padStart(2, "0")

function LiveClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id) }, [])
  return <span className="font-mono text-3xl font-semibold tabular-nums">{pad(now.getHours())}:{pad(now.getMinutes())}<span className="text-blood">:</span>{pad(now.getSeconds())}</span>
}





function Stat({ icon: I, to, unit, text }: { icon: LucideIcon; to: number; unit: string; text: string }) {
  const v = useCountUp(to)
  return (
    <div className="t-surface rounded-2xl border t-line p-5">
      <I className="size-5 text-blood" />
      <p className="mt-3 text-3xl font-extrabold tabular-nums">{v}<span className="t-mute ml-1.5 text-sm font-semibold">{unit}</span></p>
      <p className="t-mute mt-1 text-xs">{text}</p>
    </div>
  )
}

export default function TestHome() {
  const { me, refresh } = useAuth()
  const { t, raw, date } = useI18n()

  useEffect(() => { void refresh() }, [refresh])
  if (!me) return null

  const { user } = me
  const first = user.full_name.split(" ")[0]
  const hour = new Date().getHours()
  const greet = raw<string[]>("greet")[hour < 12 ? 0 : hour < 18 ? 1 : 2]
  const chip = ["Test yopildi", "bg-emerald-500/15 text-emerald-500"]

  return (
    <AppShell>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
      

          {/* salomlashuv */}
          <header className="t-surface flex flex-wrap items-end justify-between gap-5 rounded-2xl border t-line p-6 sm:p-8">
            <div className="flex items-center gap-5">
              <Link to="/settings" aria-label={t("st.title")} className="group relative shrink-0">
                <DiceAvatar seed={getStableAvatarSeed(user)} style={user.avatar || "bottts"} className="size-16 rounded-full ring-2 ring-blood sm:size-20" />
                <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-[#0b0b0e] text-white opacity-0 transition group-hover:opacity-100"><Cog className="size-3.5" /></span>
              </Link>
              <div>
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${chip[1]}`}><span className="size-1.5 rounded-full bg-current" /> {t(chip[0])}</span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{greet}, {first}</h1>
              <p className="t-mute mt-1 text-sm">{user.department} · {user.email}</p>
              </div>
            </div>
            <div className="text-right"><LiveClock /><p className="t-mute mt-0.5 text-xs">{date(new Date())}</p></div>
          </header>



          {/* Test closed notice */}
          <section className="t-surface rounded-2xl border t-line p-6 sm:p-8">
            <div className="mx-auto max-w-2xl py-8 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                <CheckCircle2 className="size-9" />
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight">{t("test.closed.title")}</h2>
              <p className="t-mute mx-auto mt-3 max-w-lg text-sm leading-7">{t("test.closed.message")}</p>
              <div className="t-surface2 mt-6 inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold">
                <Lock className="size-4 text-blood" />
                {t("test.closed.label")}
              </div>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-3">
            <Stat icon={ListChecks} to={20} unit={t("home.q")} text={t("home.qd")} />
            <Stat icon={Clock} to={20} unit={t("home.min")} text={t("home.md")} />
            <Stat icon={Lock} to={1} unit={t("home.try")} text={t("home.td")} />
          </section>

          {/* tezkor havolalar: yangi sahifalarga */}
          <section>
            <h3 className="mb-3 text-sm font-bold">{t("home.quick")}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Link to="/leaderboard" className="t-surface t-focus group flex items-center justify-between gap-4 rounded-2xl border t-line p-5 transition hover:border-blood">
                <div className="flex items-center gap-4"><span className="grid size-11 place-items-center rounded-xl bg-blood/10 text-blood"><Trophy className="size-5" /></span><div><p className="font-bold">{t("app.rank")}</p><p className="t-mute text-xs">{t("home.rankq")}</p></div></div>
                <ArrowRight className="t-mute size-5 transition group-hover:translate-x-1 group-hover:text-blood" />
              </Link>
              <Link to="/academy" className="t-surface t-focus group flex items-center justify-between gap-4 rounded-2xl border t-line p-5 transition hover:border-blood">
                <div className="flex items-center gap-4"><span className="grid size-11 place-items-center rounded-xl bg-blood/10 text-blood"><BookOpen className="size-5" /></span><div><p className="font-bold">{t("app.academy")}</p><p className="t-mute text-xs">{t("home.acq")}</p></div></div>
                <ArrowRight className="t-mute size-5 transition group-hover:translate-x-1 group-hover:text-blood" />
              </Link>
            </div>
          </section>
        </div>

        <aside className="space-y-6"><Tips /></aside>
      </div>
    </AppShell>
  )
}