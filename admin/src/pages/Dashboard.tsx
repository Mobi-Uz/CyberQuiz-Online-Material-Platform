import { useEffect, useMemo, useState } from "react"
import { api, fmtDate, fmtTime } from "@/lib/api"
import { useI18n, weekdayShort } from "@/lib/i18n"
import { useLoad } from "@/lib/hooks"
import { Panel, ErrorBox, StatusBadge, Avatar, ScoreBar, ExportMenu } from "@/components/ui-bits"
import AttemptDialog from "@/components/AttemptDialog"
import type { Page } from "@/components/Layout"
import { loadSettings } from "@/lib/settings"
import { Button } from "@/components/ui/button"
import { Users, CheckCircle2, Percent, Timer, Eye, Medal, Award, RefreshCw, Zap, Flame } from "lucide-react"

type Period = "all" | "today" | "week"
const periods: [Period, string][] = [["all", "Hammasi"], ["today", "Bugun"], ["week", "So'nggi 7 kun"]]

function LineChart({ data }: { data: number[] }) {
  const w = 600, h = 200, p = 24
  if (data.length < 2)
    return <div className="grid h-52 place-items-center text-sm text-neutral-400">Grafik uchun kamida 2 ta natija kerak</div>
  const y = (v: number) => h - p - (v / 100) * (h - 2 * p)
  const pts = data.map((v, i) => [p + (i * (w - 2 * p)) / (data.length - 1), y(v)])
  const line = pts.map(([a, b]) => `${a},${b}`).join(" ")
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-52 w-full">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f97316" stopOpacity=".3" /><stop offset="100%" stopColor="#f97316" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}><line x1={p} x2={w - p} y1={y(v)} y2={y(v)} stroke="#eee" /><text x="0" y={y(v) + 3} fontSize="9" fill="#999">{v}</text></g>
      ))}
      <polygon points={`${p},${h - p} ${line} ${w - p},${h - p}`} fill="url(#g)" />
      <polyline points={line} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map(([a, b], i) => <circle key={i} cx={a} cy={b} r="3.5" fill="#fff" stroke="#f97316" strokeWidth="2" />)}
    </svg>
  )
}

function Donut({ parts }: { parts: { label: string; n: number; color: string }[] }) {
  const { t } = useI18n()
  const total = parts.reduce((s, p) => s + p.n, 0)
  const r = 40, c = 2 * Math.PI * r
  let off = 0
  return (
    <div className="flex items-center gap-5">
      <div className="relative size-32 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="#f3f4f6" strokeWidth="14" />
          {total > 0 && parts.map((p) => {
            const len = (p.n / total) * c
            const el = <circle key={p.label} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} />
            off += len
            return el
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-2xl font-bold">{total}</p><p className="text-[10px] text-neutral-500">{t("jami")}</p></div></div>
      </div>
      <ul className="space-y-2 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: p.color }} />{p.label}<b className="ml-1">{p.n}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Dashboard({ go }: { go: (p: Page) => void }) {
  const { t, lang } = useI18n()
  const res = useLoad(api.results)
  const qs = useLoad(api.questionStats)
  const [period, setPeriod] = useState<Period>("all")
  const [openId, setOpenId] = useState<number | null>(null)
  const { reload: reloadRes } = res
  const { reload: reloadQs } = qs

  // Har 30 soniyada avtomatik yangilash
  useEffect(() => {
    const t = setInterval(() => { reloadRes(); reloadQs() }, 30000)
    return () => clearInterval(t)
  }, [reloadRes, reloadQs])

  const all = useMemo(() => {
    const src = res.data ?? []
    if (period === "all") return src
    const from = new Date()
    from.setHours(0, 0, 0, 0)
    if (period === "week") from.setDate(from.getDate() - 6)
    return src.filter((a) => a.started_at && new Date(a.started_at) >= from)
  }, [res.data, period])

  const done = useMemo(() => all.filter((a) => a.status !== "in_progress"), [all])
  const inProg = all.length - done.length
  const autoSub = done.filter((a) => a.status === "auto_submitted").length
  const settings = loadSettings()
  const partPct = settings.total ? Math.min(100, Math.round(((res.data ?? []).length / settings.total) * 100)) : null
  const avg = done.length ? Math.round(done.reduce((s, a) => s + a.score_percent, 0) / done.length) : 0
  const avgTime = done.length ? Math.round(done.reduce((s, a) => s + a.duration_seconds, 0) / done.length) : 0
  const chart = [...done].reverse().map((a) => a.score_percent)
  const top = [...done].sort((a, b) => b.correct_count - a.correct_count || a.duration_seconds - b.duration_seconds || b.score_percent - a.score_percent).slice(0, 5)
  const fastest = done.length ? [...done].sort((a, b) => a.duration_seconds - b.duration_seconds)[0] : null
  const best = top[0]

  const buckets = useMemo(() => {
    const b = [0, 0, 0, 0, 0]
    done.forEach((a) => b[Math.min(4, Math.floor(a.score_percent / 20))]++)
    return b
  }, [done])
  const maxB = Math.max(...buckets, 1)

  const days = useMemo(() => {
    const out: { label: string; n: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i)
      const next = new Date(d); next.setDate(d.getDate() + 1)
      out.push({
        label: weekdayShort(d.getDay()),
        n: (res.data ?? []).filter((a) => a.started_at && new Date(a.started_at) >= d && new Date(a.started_at) < next).length,
      })
    }
    return out
  }, [res.data, lang])
  const maxD = Math.max(...days.map((d) => d.n), 1)

  const depts = useMemo(() => {
    const m = new Map<string, { n: number; sum: number }>()
    done.forEach((a) => {
      const k = a.department.trim()
      const c = m.get(k) ?? { n: 0, sum: 0 }
      m.set(k, { n: c.n + 1, sum: c.sum + a.score_percent })
    })
    return [...m].map(([name, c]) => ({ name, n: c.n, avg: Math.round(c.sum / c.n) })).sort((a, b) => b.avg - a.avg).slice(0, 6)
  }, [done])

  const hardest = (qs.data ?? []).slice(0, 5)

  const stats = [
    { icon: Users, label: t("Ishtirokchilar"), sub: t("Test boshlaganlar"), v: all.length },
    { icon: CheckCircle2, label: t("Yakunlaganlar"), sub: `${all.length ? Math.round((done.length / all.length) * 100) : 0}% ${t("ishtirokchilar")}`, v: done.length },
    { icon: Award, label: t("Qatnashish"), sub: settings.total ? `${(res.data ?? []).length} / ${settings.total} ${t("xodim")}` : t("Sozlamalarda xodimlar sonini kiriting"), v: partPct === null ? "—" : `${partPct}%` },
    { icon: Percent, label: t("O'rtacha natija"), sub: t("Yakunlanganlar bo'yicha"), v: `${avg}%` },
    { icon: Timer, label: t("O'rtacha vaqt"), sub: t("daqiqa:soniya"), v: fmtTime(avgTime) },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {periods.map(([id, label]) => (
            <button key={id} onClick={() => setPeriod(id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${period === id ? "bg-orange-500 text-white" : "bg-white text-neutral-600 hover:bg-orange-100"}`}>
              {t(label)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl bg-white" onClick={() => { reloadRes(); reloadQs() }}>
            <RefreshCw className={`mr-2 size-4 ${res.loading ? "animate-spin" : ""}`} /> {t("Yangilash")}
          </Button>
          <ExportMenu />
        </div>
      </div>
      <ErrorBox msg={t(res.error)} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ icon: I, label, sub, v }) => (
          <Panel key={label}>
            <div className="mb-3 grid size-10 place-items-center rounded-2xl bg-orange-100 text-orange-600"><I className="size-5" /></div>
            <p className="text-sm font-semibold">{label}</p>
            <p className="text-xs text-neutral-500">{sub}</p>
            <p className="mt-2 text-3xl font-bold text-orange-500">{res.loading && !res.data ? "…" : v}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="flex items-center gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-yellow-100 text-yellow-600"><Flame className="size-6" /></div>
          <div className="min-w-0">
            <p className="text-xs text-neutral-500">{t("Eng yaxshi natija")}</p>
            <p className="truncate font-bold">{best ? best.full_name : "—"}</p>
            <p className="text-xs text-neutral-500">{best ? `${best.correct_count}/${best.total_questions ?? 20} · ${best.department}` : t("Natija yo'q")}</p>
          </div>
        </Panel>
        <Panel className="flex items-center gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-100 text-blue-600"><Zap className="size-6" /></div>
          <div className="min-w-0">
            <p className="text-xs text-neutral-500">{t("Eng tez topshirgan")}</p>
            <p className="truncate font-bold">{fastest ? fastest.full_name : "—"}</p>
            <p className="text-xs text-neutral-500">{fastest ? `${fmtTime(fastest.duration_seconds)} ${t("daqiqa")} · ${fastest.score_percent}%` : t("Natija yo'q")}</p>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold">{t("Natijalar dinamikasi (%)")}</h3>
          </div>
          <LineChart data={chart} />
        </Panel>
        <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-orange-700 p-5 text-white shadow-sm">
          <div className="flex items-center gap-2 font-bold"><Medal className="size-5" /> {t("Top 5 reyting")}</div>
          <ol className="mt-4 space-y-2">
            {top.map((r, i) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl bg-white/15 px-3 py-2 text-sm">
                <span className="truncate"><b>{i + 1}.</b> {r.full_name}</span>
                <span className="font-semibold">{r.correct_count}/{r.total_questions ?? 20}</span>
              </li>
            ))}
            {!top.length && <p className="text-sm text-white/80">{t("Hozircha natija yo'q")}</p>}
          </ol>
          <Button onClick={() => go("rating")} className="mt-4 rounded-xl bg-white text-orange-600 hover:bg-orange-50">{t("To'liq reyting")}</Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <h3 className="mb-4 font-bold">{t("Holatlar nisbati")}</h3>
          <Donut parts={[
            { label: t("Yakunlagan"), n: done.length - autoSub, color: "#22c55e" },
            { label: t("Vaqt tugagan"), n: autoSub, color: "#f97316" },
            { label: t("Jarayonda"), n: inProg, color: "#3b82f6" },
          ]} />
        </Panel>
        <Panel>
          <h3 className="mb-4 font-bold">{t("Natijalar taqsimoti (%)")}</h3>
          <div className="flex h-36 items-end gap-3">
            {buckets.map((n, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs font-semibold">{n}</span>
                <div className="w-full rounded-t-xl bg-orange-500" style={{ height: `${(n / maxB) * 75}%`, minHeight: 4, opacity: 0.4 + i * 0.15 }} />
                <span className="text-[11px] text-neutral-500">{i * 20}–{i * 20 + 20}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <h3 className="mb-4 font-bold">{t("So'nggi 7 kun faolligi")}</h3>
          <div className="flex h-36 items-end gap-2">
            {days.map((d, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs font-semibold">{d.n}</span>
                <div className="w-full rounded-t-xl bg-orange-400" style={{ height: `${(d.n / maxD) * 75}%`, minHeight: 4 }} />
                <span className="text-[11px] text-neutral-500">{d.label}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h3 className="mb-4 font-bold">{t("Bo'limlar bo'yicha o'rtacha natija")}</h3>
          <div className="space-y-3">
            {depts.map((d) => (
              <div key={d.name}>
                <div className="mb-1 flex justify-between text-sm"><span className="font-medium">{d.name} <span className="text-xs text-neutral-400">({t("{n} kishi", { n: d.n })})</span></span><span className="font-semibold">{d.avg}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-orange-500" style={{ width: `${d.avg}%` }} /></div>
              </div>
            ))}
            {!depts.length && <p className="py-6 text-center text-sm text-neutral-400">{t(t("Ma'lumot yo'q"))}</p>}
          </div>
        </Panel>
        <Panel>
          <h3 className="mb-4 font-bold">{t("Eng qiyin savollar")}</h3>
          <div className="space-y-3">
            {hardest.map((q) => (
              <div key={q.id}>
                <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate font-medium">{q.text}</span><span className="shrink-0 font-semibold text-red-500">{q.accuracy}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-red-400" style={{ width: `${q.accuracy}%` }} /></div>
                <p className="mt-0.5 text-[11px] text-neutral-400">{t("{c}/{a} ta to'g'ri javob", { c: q.correct, a: q.answered })}</p>
              </div>
            ))}
            {!hardest.length && (
              <p className="py-6 text-center text-sm text-neutral-400">
                {qs.error ? t("Backendga /question-stats endpointini qo'shing") : t("Ma'lumot yo'q")}
              </p>
            )}
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold">{t("So'nggi natijalar")}</h3>
          <Button onClick={() => go("results")} className="rounded-xl bg-orange-500 hover:bg-orange-600">{t("Hammasi")}</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-neutral-500">
                {["Xodim", "Bo'lim", "Natija", "Vaqt", "Sana", "Holat", ""].map((h) => <th key={h} className="py-2 pr-4 font-medium">{t(h)}</th>)}
              </tr>
            </thead>
            <tbody>
              {all.slice(0, 7).map((a) => (
                <tr key={a.id} className="border-b last:border-0 hover:bg-orange-50/50">
                  <td className="py-3 pr-4"><div className="flex items-center gap-3"><Avatar name={a.full_name} /><span className="font-medium">{a.full_name}</span></div></td>
                  <td className="pr-4">{a.department}</td>
                  <td className="pr-4"><ScoreBar v={a.score_percent} /></td>
                  <td className="pr-4">{fmtTime(a.duration_seconds)}</td>
                  <td className="pr-4">{fmtDate(a.submitted_at)}</td>
                  <td className="pr-4"><StatusBadge status={a.status} /></td>
                  <td><button onClick={() => setOpenId(a.id)} className="text-neutral-600 hover:text-orange-500"><Eye className="size-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!res.loading && !all.length && <p className="py-8 text-center text-sm text-neutral-400">{t("Tanlangan davrda natijalar yo'q")}</p>}
        </div>
      </Panel>
      <AttemptDialog id={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}