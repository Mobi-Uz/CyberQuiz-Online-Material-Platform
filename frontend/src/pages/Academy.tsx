import { useEffect, useMemo, useState } from "react"
import { Check, ChevronDown, Clock, PartyPopper, Search, X } from "lucide-react"
import AppShell from "../components/AppShell"
import { useI18n } from "../lib/i18n"

type Topic = { t: string; d: string; do: string[]; dont: string[] }
type Filter = "all" | "unread" | "read"

function Ring({ pct }: { pct: number }) {
  const C = 2 * Math.PI * 28
  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90">
        <circle cx="32" cy="32" r="28" fill="none" strokeWidth="6" style={{ stroke: "var(--surface2)" }} />
        <circle cx="32" cy="32" r="28" fill="none" strokeWidth="6" strokeLinecap="round" stroke="#e11d2e" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} style={{ transition: "stroke-dashoffset .6s ease" }} />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-mono text-sm font-extrabold">{pct}%</span>
    </div>
  )
}

export default function Academy() {
  const { t, raw } = useI18n()
  const topics = raw<Topic[]>("topics")
  const [open, setOpen] = useState<number[]>([0])
  const [q, setQ] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [read, setRead] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem("cq-read") || "[]") } catch { return [] } })
  useEffect(() => { try { localStorage.setItem("cq-read", JSON.stringify(read)) } catch { /* ignore */ } }, [read])

  const toggle = (i: number) => setRead((r) => (r.includes(i) ? r.filter((x) => x !== i) : [...r, i]))
  const flip = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))
  const pct = Math.round((read.length / topics.length) * 100)
  const mins = (tp: Topic) => Math.max(1, Math.round((tp.do.join(" ").split(" ").length + tp.dont.join(" ").split(" ").length) / 40))

  const visible = useMemo(() => topics.map((tp, i) => ({ tp, i })).filter(({ tp, i }) =>
    (filter === "all" || (filter === "read") === read.includes(i)) && `${tp.t} ${tp.d}`.toLowerCase().includes(q.toLowerCase())), [topics, read, filter, q])

  const nextUnread = topics.findIndex((_, i) => !read.includes(i))
  const goNext = () => { if (nextUnread === -1) return; setFilter("all"); setQ(""); setOpen([nextUnread]); setTimeout(() => document.getElementById(`topic-${nextUnread}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60) }
  const filters: [Filter, string][] = [["all", t("ac.all")], ["unread", t("ac.unread")], ["read", t("ac.read")]]

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex items-center gap-5">
          <Ring pct={pct} />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t("ac.title")}</h1>
            <p className="t-mute mt-1 text-sm">{t("ac.sub")}</p>
            <p className="mt-2 font-mono text-xs font-semibold">{t("ac.progress")}: {read.length}/{topics.length}</p>
          </div>
        </header>

        {pct === 100 ? (
          <div className="rise flex items-center gap-4 rounded-2xl bg-[#0b0b0e] p-5 text-white ring-2 ring-blood">
            <span className="grid size-12 place-items-center rounded-xl bg-blood"><PartyPopper className="size-6" /></span>
            <div><p className="font-extrabold">{t("ac.doneT")}</p><p className="text-sm text-neutral-400">{t("ac.doneD")}</p></div>
          </div>
        ) : (
          <button onClick={goNext} className="t-focus t-surface t-line group flex w-full items-center justify-between rounded-2xl border p-4 text-left transition hover:border-blood">
            <span className="text-sm font-bold">{t("ac.next")}: <span className="text-blood">{topics[nextUnread]?.t}</span></span>
            <ChevronDown className="size-4 -rotate-90 text-blood transition group-hover:translate-x-1" />
          </button>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <label className="t-surface t-line relative min-w-[200px] flex-1 rounded-xl border">
            <Search className="t-mute absolute left-3 top-1/2 size-4 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ac.search")} className="t-focus h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm outline-none" />
          </label>
          <div className="t-surface2 flex rounded-xl p-1 text-xs font-bold" role="group">
            {filters.map(([k, l]) => <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={`t-focus rounded-lg px-3 py-2 transition ${filter === k ? "bg-blood text-white" : "t-mute hover:text-blood"}`}>{l}</button>)}
          </div>
          <button onClick={() => setOpen(open.length ? [] : topics.map((_, i) => i))} className="t-surface2 t-focus rounded-xl px-3 py-2.5 text-xs font-bold transition hover:text-blood">{open.length ? t("ac.collapse") : t("ac.expand")}</button>
        </div>

        <div className="space-y-3">
          {visible.map(({ tp, i }) => {
            const isOpen = open.includes(i)
            const done = read.includes(i)
            return (
              <div key={tp.t} id={`topic-${i}`} className={`t-surface rounded-2xl border transition ${isOpen ? "border-blood" : "t-line"}`}>
                <button onClick={() => flip(i)} aria-expanded={isOpen} className="t-focus flex w-full items-center gap-4 rounded-2xl p-5 text-left">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full transition ${done ? "bg-blood text-white" : "t-surface2 t-mute"}`}><Check className="size-4" /></span>
                  <span className="min-w-0 flex-1"><span className="block font-bold">{tp.t}</span><span className="t-mute block text-sm">{tp.d}</span></span>
                  <span className="t-mute hidden items-center gap-1 text-xs sm:flex"><Clock className="size-3.5" /> {mins(tp)} {t("ac.min")}</span>
                  <ChevronDown className={`t-mute size-5 transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <div className="pop-in t-line grid gap-5 border-t p-5 sm:grid-cols-2">
                    <div className="rounded-xl bg-emerald-500/5 p-4">
                      <p className="mb-3 text-sm font-bold text-emerald-500">{t("ac.do")}</p>
                      <ul className="space-y-2.5 text-sm">{tp.do.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />{x}</li>)}</ul>
                    </div>
                    <div className="rounded-xl bg-blood/5 p-4">
                      <p className="mb-3 text-sm font-bold text-blood">{t("ac.dont")}</p>
                      <ul className="space-y-2.5 text-sm">{tp.dont.map((x) => <li key={x} className="flex gap-2"><X className="mt-0.5 size-4 shrink-0 text-blood" />{x}</li>)}</ul>
                    </div>
                    <button onClick={() => toggle(i)} className={`t-focus rounded-xl px-4 py-2.5 text-sm font-bold transition sm:col-span-2 ${done ? "t-surface2 t-mute" : "bg-blood text-white hover:brightness-110"}`}>{done ? t("ac.marked") : t("ac.mark")}</button>
                  </div>
                )}
              </div>
            )
          })}
          {visible.length === 0 && <p className="t-mute py-10 text-center text-sm">{t("ac.empty")}</p>}
        </div>
      </div>
    </AppShell>
  )
}