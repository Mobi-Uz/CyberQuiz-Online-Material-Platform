import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ArrowDown, Check, Clock, Crown, Download, Lock, Medal, Radio, Search, Share2, Sparkles, Star, Trophy, Users } from "lucide-react"
import { useNavigate } from "react-router-dom"
import AppShell from "../components/AppShell"
import { DiceAvatar, getStableAvatarSeed } from "../components/Avatar"
import { useI18n } from "../lib/i18n"
import { api, ApiError, type LeaderboardRow, type LeaderboardResponse } from "../lib/api"

const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
const avatarOf = (r: LeaderboardRow) => (r as { avatar?: string }).avatar || "bottts"
const seedOf = (r: LeaderboardRow) => getStableAvatarSeed({ full_name: r.full_name })
const pctOf = (r: LeaderboardRow) => (r.total_questions ? Math.round((r.correct_count / r.total_questions) * 100) : 0)
const PAGE = 15
type Sort = "place" | "score" | "time" | "name"

function Podium({ rows }: { rows: LeaderboardRow[] }) {
  const order = [rows[1], rows[0], rows[2]] // 2-1-3
  const place = [2, 1, 3]
  const pedestal = ["h-20", "h-32", "h-14"]
  const tone = ["from-neutral-300 to-neutral-400 text-black", "from-amber-300 to-amber-500 text-black", "from-orange-300 to-orange-500 text-black"]
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-3 sm:gap-6">
      {order.map((r, i) => r ? (
        <div key={r.id} className="pop-in flex flex-col items-center text-center" style={{ animationDelay: `${i * 130}ms` }}>
          <div className="relative">
            {place[i] === 1 && <Crown className="absolute -top-7 left-1/2 size-7 -translate-x-1/2 fill-amber-400 text-amber-500" />}
            <DiceAvatar seed={seedOf(r)} style={avatarOf(r)} className={`border-4 ${place[i] === 1 ? "size-20 border-amber-400 sm:size-24" : "t-line size-14 sm:size-16"} ${r.is_me ? "ring-4 ring-blood" : ""}`} />
          </div>
          <p className="mt-2 max-w-full truncate text-sm font-extrabold">{r.full_name}</p>
          <p className="t-mute max-w-full truncate text-[11px]">{r.department}</p>
          <p className="mt-1 font-mono text-lg font-black tabular-nums text-blood">{r.correct_count}<span className="t-mute text-xs">/{r.total_questions}</span></p>
          <p className="t-mute font-mono text-[11px]">{fmtTime(r.duration_seconds)}</p>
          <div className={`mt-3 grid w-full place-items-start justify-items-center rounded-t-2xl bg-gradient-to-b pt-3 ${tone[i]} ${pedestal[i]}`}>
            <span className="text-2xl font-black">{place[i]}</span>
          </div>
        </div>
      ) : <div key={i} />)}
    </div>
  )
}

export default function Leaderboard() {
  const nav = useNavigate()
  const { t } = useI18n()
  const [data, setData] = useState<LeaderboardRow[]>([])
  const [stats, setStats] = useState<LeaderboardResponse["stats"] | null>(null)
  const [neighbors, setNeighbors] = useState<LeaderboardRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<{ msg: string; kind: "locked" | "other" } | null>(null)
  const [q, setQ] = useState("")
  const [dept, setDept] = useState("")
  const [sort, setSort] = useState<Sort>("place")
  const [limit, setLimit] = useState(PAGE)
  const [copied, setCopied] = useState(false)
  const [updated, setUpdated] = useState<Date | null>(null)
  const [myVisible, setMyVisible] = useState(true)
  const myRow = useRef<HTMLTableRowElement>(null)

  const load = useCallback((silent = false) =>
    api.leaderboard()
      .then((r) => { setData(r.rating); setStats(r.stats); setNeighbors(r.my_neighbors); setUpdated(new Date()); setError(null) })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 403) setError({ msg: e.message, kind: "locked" })
        else if (e instanceof ApiError && e.status === 401) nav("/login", { replace: true })
        else if (!silent) setError({ msg: e.message, kind: "other" })
      })
      .finally(() => { if (!silent) setLoading(false) }), [nav])

  useEffect(() => {
    void load()
    const id = setInterval(() => void load(true), 30000)
    return () => clearInterval(id)
  }, [load])

  const depts = useMemo(() => [...new Set(data.map((r) => r.department))], [data])
  const deptStats = useMemo(() => {
    const m = new Map<string, { sum: number; n: number }>()
    data.forEach((r) => { const c = m.get(r.department) ?? { sum: 0, n: 0 }; m.set(r.department, { sum: c.sum + pctOf(r), n: c.n + 1 }) })
    return [...m.entries()].map(([name, v]) => ({ name, avg: Math.round(v.sum / v.n), n: v.n })).sort((a, b) => b.avg - a.avg)
  }, [data])

  const filtered = useMemo(() => {
    const f = data.filter((r) => (!dept || r.department === dept) && `${r.full_name} ${r.department}`.toLowerCase().includes(q.toLowerCase()))
    if (sort === "score") return [...f].sort((a, b) => b.correct_count - a.correct_count || a.duration_seconds - b.duration_seconds)
    if (sort === "time") return [...f].sort((a, b) => a.duration_seconds - b.duration_seconds)
    if (sort === "name") return [...f].sort((a, b) => a.full_name.localeCompare(b.full_name))
    return f
  }, [data, dept, q, sort])

  const mine = data.find((r) => r.is_me)
  const myIndex = filtered.findIndex((r) => r.is_me)
  const myPct = mine ? pctOf(mine) : null
  const ahead = mine && data.length > 1 ? Math.round(((data.length - mine.place) / data.length) * 100) : null

  // o'z qatorim ekranda ko'rinmasa, pastda "o'rnimga o'tish" tugmasi chiqadi
  useEffect(() => {
    const el = myRow.current
    if (!el) { setMyVisible(false); return }
    const io = new IntersectionObserver(([e]) => setMyVisible(e.isIntersecting), { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [filtered, limit])

  const jump = () => {
    if (myIndex >= limit) setLimit(myIndex + 1)
    setTimeout(() => myRow.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 60)
  }

  async function share() { try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ } }
  function exportCsv() {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
    const rows = [["#", t("lb.name"), t("lb.dept"), t("lb.score"), t("lb.time")], ...filtered.map((r) => [r.place, r.full_name, r.department, `${r.correct_count}/${r.total_questions}`, fmtTime(r.duration_seconds)])]
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8" })
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "leaderboard.csv"; a.click(); URL.revokeObjectURL(a.href)
  }

  if (loading) return <AppShell><div className="grid min-h-[60vh] place-items-center"><div className="size-12 animate-spin rounded-full border-4" style={{ borderColor: "var(--line)", borderTopColor: "#e11d2e" }} /></div></AppShell>

  if (error?.kind === "locked") return (
    <AppShell>
      <div className="t-surface t-line mx-auto flex max-w-lg flex-col items-center rounded-3xl border p-10 text-center shadow-xl">
        <span className="mb-5 grid size-20 animate-pulse place-items-center rounded-full bg-blood/10 text-blood"><Lock className="size-10" /></span>
        <h1 className="text-3xl font-extrabold tracking-tight">{t("lb.lockedTitle")}</h1>
        <p className="t-mute mt-3 text-sm leading-relaxed">{t("lb.lockedSub")}</p>
        <button onClick={() => nav("/test")} className="t-focus mt-8 rounded-xl bg-blood px-8 py-3.5 font-bold text-white shadow-lg shadow-blood/30 transition hover:scale-105 hover:brightness-110">{t("lb.lockedBtn")}</button>
      </div>
    </AppShell>
  )
  if (error) return <AppShell><p className="t-mute mx-auto max-w-lg py-20 text-center">{error.msg}</p></AppShell>

  const cards = stats ? [
    { icon: Users, color: "text-blood", v: String(stats.total_participants), label: t("lb.stats.participants") },
    { icon: Star, color: "text-amber-500", v: `${stats.avg_score}%`, label: t("lb.stats.avgScore") },
    { icon: Clock, color: "text-sky-500", v: fmtTime(stats.avg_time), label: t("lb.stats.avgTime") },
    { icon: Medal, color: "text-emerald-500", v: `${stats.max_score}%`, label: t("lb.stats.bestScore") },
  ] : []
  const medal = ["bg-amber-400 text-black", "bg-neutral-300 text-black", "bg-orange-400 text-black"]
  const sorts: [Sort, string][] = [["place", t("lb.sortPlace")], ["score", t("lb.sortScore")], ["time", t("lb.sortTime")], ["name", t("lb.sortName")]]

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-8 pb-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight sm:text-4xl"><Trophy className="size-9 text-blood" /> {t("lb.title")}</h1>
            <p className="t-mute mt-2 flex flex-wrap items-center gap-3 text-sm">
              {t("lb.sub")}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blood/10 px-2.5 py-1 font-mono text-[10px] font-bold text-blood"><Radio className="size-3 animate-pulse" /> LIVE{updated && ` · ${updated.toLocaleTimeString().slice(0, 5)}`}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={share} className="t-surface2 t-focus flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition hover:text-blood">{copied ? <Check className="size-4 text-emerald-500" /> : <Share2 className="size-4" />}{copied ? t("lb.copied") : t("lb.share")}</button>
            <button onClick={exportCsv} className="t-surface2 t-focus flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition hover:text-blood"><Download className="size-4" /> CSV</button>
          </div>
        </header>

        {/* mening o'rnim: qora blok */}
        {mine && (
          <div className="rise flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-[#0b0b0e] p-6 text-white ring-2 ring-blood">
            <div className="flex items-center gap-4">
              <DiceAvatar seed={seedOf(mine)} style={avatarOf(mine)} className="size-14 ring-2 ring-blood" />
              <div><p className="text-xs text-neutral-400">{t("lb.myPlace")}</p><p className="text-xl font-extrabold">{mine.full_name}</p><p className="text-xs text-neutral-400">{mine.department}</p></div>
            </div>
            <div className="flex items-center gap-7 font-mono">
              <div className="text-center"><p className="text-4xl font-extrabold text-blood">#{mine.place}</p><p className="text-[11px] text-neutral-400">/ {data.length}</p></div>
              <div className="text-center"><p className="text-2xl font-bold">{mine.correct_count}<span className="text-sm text-neutral-500">/{mine.total_questions}</span></p><p className="text-[11px] text-neutral-400">{fmtTime(mine.duration_seconds)}</p></div>
            </div>
          </div>
        )}

        {cards.length > 0 && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {cards.map(({ icon: I, color, v, label }, i) => (
              <div key={label} className="t-surface t-line rise rounded-2xl border p-4" style={{ animationDelay: `${i * 70}ms` }}><I className={`mb-2 size-6 ${color}`} /><p className="text-2xl font-extrabold tabular-nums">{v}</p><p className="t-mute text-xs">{label}</p></div>
            ))}
          </div>
        )}

        {data.length >= 3 && (
          <section className="t-surface t-line rounded-3xl border bg-gradient-to-b from-blood/5 to-transparent px-4 pt-10 sm:px-10">
            <h2 className="mb-12 flex items-center justify-center gap-2 text-center text-xl font-extrabold"><Sparkles className="size-5 text-amber-500" /> {t("lb.podium")}</h2>
            <Podium rows={data.slice(0, 3)} />
          </section>
        )}

        {mine && stats && myPct !== null && (
          <section className="t-surface t-line rounded-2xl border border-l-4 border-l-blood p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold">{t("lb.myNeighbors")}</h3>
              {ahead !== null && <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-500">{t("lb.ahead").replace("{n}", String(ahead))}</span>}
            </div>
            <div className="mt-4 space-y-3">
              {[{ l: t("lb.me"), v: myPct, c: "bg-blood" }, { l: t("lb.stats.avgScore"), v: Math.round(stats.avg_score), c: "bg-amber-500" }, { l: t("lb.stats.bestScore"), v: Math.round(stats.max_score), c: "bg-emerald-500" }].map((b) => (
                <div key={b.l} className="flex items-center gap-3 text-xs"><span className="t-mute w-28 shrink-0 truncate">{b.l}</span><div className="t-surface2 h-2.5 flex-1 overflow-hidden rounded-full"><div className={`grow h-full rounded-full ${b.c}`} style={{ width: `${b.v}%` }} /></div><span className="w-10 text-right font-mono font-bold">{b.v}%</span></div>
              ))}
            </div>
            {neighbors.length > 0 && (
              <div className="t-line mt-5 flex flex-wrap gap-3 border-t pt-4">
                {neighbors.map((r) => (
                  <div key={r.id} className={`flex min-w-[140px] flex-1 items-center gap-3 rounded-xl border p-3 ${r.is_me ? "border-blood bg-blood/10" : "t-surface2 t-line"}`}>
                    <DiceAvatar seed={seedOf(r)} style={avatarOf(r)} className="size-9" />
                    <div className="min-w-0"><p className="truncate text-xs font-bold">{r.full_name}</p><p className="t-mute text-[10px]">#{r.place} · <span className="font-mono">{r.correct_count}/{r.total_questions}</span></p></div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* bo'limlar kesimi */}
        {deptStats.length > 1 && (
          <section className="t-surface t-line rounded-2xl border p-6">
            <h3 className="font-bold">{t("lb.deptT")}</h3>
            <p className="t-mute mb-5 text-xs">{t("lb.deptSub")}</p>
            <div className="space-y-3">
              {deptStats.map((d, i) => (
                <button key={d.name} onClick={() => { setDept(dept === d.name ? "" : d.name); setLimit(PAGE) }} aria-pressed={dept === d.name} className="t-focus block w-full text-left">
                  <div className="mb-1 flex justify-between text-sm"><span className={`font-semibold ${dept === d.name ? "text-blood" : ""}`}>{d.name} <span className="t-mute text-xs">· {d.n} {t("lb.people")}</span></span><span className="font-mono font-bold">{d.avg}%</span></div>
                  <div className="t-surface2 h-2 overflow-hidden rounded-full"><div className="grow h-full rounded-full" style={{ width: `${d.avg}%`, background: i === 0 ? "#e11d2e" : "var(--mute)", animationDelay: `${i * 80}ms` }} /></div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* filtrlar */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="t-surface t-line relative min-w-[220px] flex-1 rounded-xl border">
              <Search className="t-mute absolute left-3 top-1/2 size-4 -translate-y-1/2" />
              <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} placeholder={t("lb.search")} className="t-focus h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm outline-none" />
            </label>
            <div className="t-surface2 flex rounded-xl p-1 text-xs font-bold" role="group" aria-label={t("lb.sort")}>
              {sorts.map(([k, l]) => <button key={k} onClick={() => setSort(k)} aria-pressed={sort === k} className={`t-focus rounded-lg px-3 py-2 transition ${sort === k ? "bg-blood text-white" : "t-mute hover:text-blood"}`}>{l}</button>)}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {["", ...depts].map((d) => <button key={d || "all"} onClick={() => { setDept(d); setLimit(PAGE) }} className={`t-focus rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${dept === d ? "bg-blood text-white shadow-md shadow-blood/30" : "t-surface2 t-mute hover:text-blood"}`}>{d || t("lb.all")}</button>)}
          </div>
        </div>

        <div className="t-surface t-line overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[580px] text-left text-sm">
            <thead className="t-mute t-line t-surface2 border-b text-xs"><tr><th className="w-14 p-4">#</th><th>{t("lb.name")}</th><th>{t("lb.dept")}</th><th>{t("lb.score")}</th><th className="pr-4 text-right">{t("lb.time")}</th></tr></thead>
            <tbody>
              {filtered.slice(0, limit).map((r) => (
                <tr key={r.id} ref={r.is_me ? myRow : undefined} className={`t-line border-b transition last:border-0 hover:bg-blood/5 ${r.is_me ? "border-l-4 border-l-blood bg-blood/10 font-semibold" : ""}`}>
                  <td className="p-4">{r.place <= 3 ? <span className={`grid size-7 place-items-center rounded-full text-xs font-black ${medal[r.place - 1]}`}>{r.place}</span> : <span className="font-mono font-semibold">{r.place}</span>}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <DiceAvatar seed={seedOf(r)} style={avatarOf(r)} className="size-8" />
                      <span className="font-semibold">{r.full_name}</span>
                      {r.is_me && <span className="rounded bg-blood px-1.5 py-0.5 text-[10px] font-bold text-white">{t("lb.you")}</span>}
                    </div>
                  </td>
                  <td className="t-mute">{r.department}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="font-mono"><b className="text-emerald-500">{r.correct_count}</b><span className="t-mute">/{r.total_questions}</span></span>
                      <span className="t-surface2 hidden h-1.5 w-14 overflow-hidden rounded-full sm:block"><span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pctOf(r)}%` }} /></span>
                    </div>
                  </td>
                  <td className="pr-4 text-right font-mono tabular-nums">{fmtTime(r.duration_seconds)}</td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={5} className="t-mute p-10 text-center">{t("lb.empty")}</td></tr>}
            </tbody>
          </table>
        </div>
        {filtered.length > limit && <div className="text-center"><button onClick={() => setLimit(limit + PAGE)} className="t-surface2 t-focus rounded-xl px-6 py-3 text-sm font-bold transition hover:text-blood">{t("lb.more")} ({filtered.length - limit})</button></div>}
      </div>

      {/* suzuvchi "o'rnimga o'tish" */}
      {mine && myIndex !== -1 && !myVisible && (
        <button onClick={jump} className="pop-in t-focus fixed bottom-20 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0b0b0e] px-5 py-3 text-sm font-bold text-white shadow-2xl ring-2 ring-blood transition hover:scale-105 lg:bottom-8" aria-label={t("lb.jump")}>
          <ArrowDown className="size-4 text-blood" /> {t("lb.jump")} <span className="font-mono text-blood">#{mine.place}</span>
        </button>
      )}
    </AppShell>
  )
}