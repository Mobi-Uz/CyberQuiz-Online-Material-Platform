import { useState } from "react"
import type { ReactNode } from "react"
import { Check, Shuffle } from "lucide-react"
import { useLang } from "../lib/useLang"
import { LEVELS, MIXER, MOCK, PLATFORM, ROLES } from "../lib/platform"

type Cell = "e" | "m" | "h"
const CHIP = { easy: "bg-emerald-500/15 text-emerald-500", medium: "bg-amber-500/15 text-amber-500", hard: "bg-blood/15 text-blood" }

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="t-surface overflow-hidden rounded-2xl border t-line shadow-xl shadow-black/5">
      <div className="t-line t-surface2 flex items-center gap-2 border-b px-4 py-2.5">
        <i className="size-2.5 rounded-full bg-blood" /><i className="size-2.5 rounded-full bg-current opacity-15" /><i className="size-2.5 rounded-full bg-current opacity-15" />
        <span className="t-mute ml-2 text-xs font-semibold">{title}</span>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

function AdminMock() {
  const lang = useLang()
  const rows: { w: string; l: keyof typeof CHIP; on: boolean }[] = [
    { w: "w-4/5", l: "hard", on: true }, { w: "w-3/5", l: "medium", on: true }, { w: "w-2/3", l: "easy", on: false }, { w: "w-5/6", l: "hard", on: true },
  ]
  return (
    <Frame title={MOCK.admin[lang]}>
      <div className="mb-4 flex justify-end"><span className="rounded-lg bg-blood px-3 py-1.5 text-xs font-bold text-white">{MOCK.import[lang]}</span></div>
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={i} className="t-surface2 flex items-center gap-3 rounded-xl p-3">
            <div className="min-w-0 flex-1 space-y-1.5"><div className={`h-2.5 rounded-full bg-current opacity-20 ${r.w}`} /><div className="h-2 w-1/3 rounded-full bg-current opacity-10" /></div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${CHIP[r.l]}`}>{LEVELS[r.l][lang]}</span>
            <span className={`h-5 w-9 rounded-full p-0.5 ${r.on ? "bg-blood" : "bg-current/20"}`}><span className={`block size-4 rounded-full bg-white transition ${r.on ? "translate-x-4" : ""}`} /></span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

function PlayerMock() {
  const lang = useLang()
  return (
    <Frame title={MOCK.player[lang]}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex flex-1 gap-1">{Array.from({ length: 10 }, (_, i) => <i key={i} className={`h-1.5 flex-1 rounded-full ${i < 6 ? "bg-blood" : "bg-current opacity-15"}`} />)}</div>
        <span className="ml-4 rounded-lg bg-blood/10 px-2.5 py-1 font-mono text-xs font-bold text-blood">14:32</span>
      </div>
      <div className="mb-4 space-y-2"><div className="h-3 w-full rounded-full bg-current opacity-20" /><div className="h-3 w-2/3 rounded-full bg-current opacity-20" /></div>
      <div className="space-y-2.5">
        {["A", "B", "C", "D"].map((k, i) => (
          <div key={k} className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 ${i === 1 ? "border-blood bg-blood/10" : "t-line"}`}>
            <span className={`grid size-6 place-items-center rounded-md font-mono text-xs font-bold ${i === 1 ? "bg-blood text-white" : "t-surface2 t-mute"}`}>{i === 1 ? <Check className="size-3.5" /> : k}</span>
            <div className="h-2.5 flex-1 rounded-full bg-current opacity-15" />
          </div>
        ))}
      </div>
    </Frame>
  )
}

function LeadMock() {
  const lang = useLang()
  return (
    <Frame title={MOCK.lead[lang]}>
      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="t-surface2 rounded-xl p-3"><p className="t-mute text-[11px]">{MOCK.avg[lang]}</p><p className="text-2xl font-black text-blood">79%</p></div>
        <div className="t-surface2 rounded-xl p-3"><p className="t-mute text-[11px]">{MOCK.part[lang]}</p><p className="text-2xl font-black">86%</p></div>
      </div>
      <div className="flex h-36 items-end gap-3">
        {MOCK.depts.map((d) => (
          <div key={d.uz} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold">{d.v}</span>
            <div className="w-full rounded-t-lg bg-blood" style={{ height: `${d.v}%`, opacity: 0.45 + d.v / 180 }} />
            <span className="t-mute text-[11px]">{d[lang]}</span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

/** Rollar bo'yicha interaktiv mahsulot sayohati. */
export function RoleTabs() {
  const lang = useLang()
  const [tab, setTab] = useState<"admin" | "player" | "lead">("admin")
  const role = ROLES.find((r) => r.id === tab)!
  return (
    <div>
      <div className="max-w-2xl"><h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{PLATFORM.title[lang]}</h2><p className="t-mute mt-4">{PLATFORM.sub[lang]}</p></div>
      <div className="mt-10 flex flex-wrap gap-2">
        {ROLES.map((r) => (
          <button key={r.id} onClick={() => setTab(r.id)}
            className={`t-focus rounded-full px-5 py-2 text-sm font-bold transition ${tab === r.id ? "bg-blood text-white shadow-lg shadow-blood/25" : "t-surface2 t-mute hover:text-blood"}`}>{r.label[lang]}</button>
        ))}
      </div>
      <div key={tab} className="pop-in mt-8 grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h3 className="text-2xl font-extrabold tracking-tight">{role.title[lang]}</h3>
          <ul className="mt-6 space-y-3.5">
            {role.points.map((p) => (
              <li key={p.uz} className="flex gap-3 text-sm leading-relaxed"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-blood/15 text-blood"><Check className="size-3" /></span><span className="t-mute">{p[lang]}</span></li>
            ))}
          </ul>
        </div>
        {tab === "admin" ? <AdminMock /> : tab === "player" ? <PlayerMock /> : <LeadMock />}
      </div>
    </div>
  )
}

function build(): Cell[] {
  const hard = 10 + Math.floor(Math.random() * 6)
  const medium = Math.floor(Math.random() * 4)
  const cells: Cell[] = [...Array<Cell>(hard).fill("h"), ...Array<Cell>(medium).fill("m"), ...Array<Cell>(20 - hard - medium).fill("e")]
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]] }
  return cells
}

/** Aralashtirish demosi: uchta ishtirokchi, har birida o'zgacha to'plam. */
export function MixerDemo() {
  const lang = useLang()
  const [sets, setSets] = useState<Cell[][]>(() => [build(), build(), build()])
  const style: Record<Cell, string> = { h: "bg-blood", m: "bg-amber-500", e: "bg-current opacity-20" }
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{MIXER.title[lang]}</h2>
        <p className="t-mute mt-4 leading-relaxed">{MIXER.sub[lang]}</p>
        <button onClick={() => setSets([build(), build(), build()])} className="t-focus mt-7 inline-flex items-center gap-2 rounded-xl bg-blood px-6 py-3 text-sm font-bold text-white transition hover:brightness-110">
          <Shuffle className="size-4" /> {MIXER.shuffle[lang]}
        </button>
      </div>
      <div className="t-surface space-y-5 rounded-3xl border t-line p-6">
        {sets.map((cells, n) => (
          <div key={n}>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold">{MIXER.who[lang]} {String.fromCharCode(65 + n)}</span>
              <span className="t-mute font-mono">{cells.filter((c) => c === "h").length} · {cells.filter((c) => c === "m").length} · {cells.filter((c) => c === "e").length}</span>
            </div>
            <div className="grid grid-cols-20 gap-1" style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}>
              {cells.map((c, i) => <i key={i} className={`qx-cell aspect-square rounded ${style[c]}`} />)}
            </div>
          </div>
        ))}
        <div className="t-mute flex flex-wrap gap-4 border-t t-line pt-4 text-xs">
          {(["hard", "medium", "easy"] as const).map((l) => (
            <span key={l} className="flex items-center gap-1.5"><i className={`size-3 rounded ${l === "hard" ? "bg-blood" : l === "medium" ? "bg-amber-500" : "bg-current opacity-20"}`} /> {LEVELS[l][lang]}</span>
          ))}
        </div>
      </div>
    </div>
  )
}