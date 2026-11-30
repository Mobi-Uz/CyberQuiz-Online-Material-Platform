import { useEffect, useMemo, useRef, useState } from "react"
import { Flame, Timer, Users } from "lucide-react"
import { useLang } from "../lib/useLang"
import { ARENA } from "../lib/platform"

type Player = { id: string; name: string; score: number; you?: boolean }
const ROW = 54
const INITIAL: Player[] = [
  { id: "a", name: "Aziza K.", score: 640 }, { id: "b", name: "Bobur T.", score: 605 }, { id: "c", name: "Madina S.", score: 560 },
  { id: "d", name: "Jasur R.", score: 515 }, { id: "e", name: "Nilufar A.", score: 470 }, { id: "f", name: "Sardor M.", score: 420 },
  { id: "you", name: "", score: 300, you: true },
]
const PALETTE = ["bg-rose-500", "bg-orange-500", "bg-amber-500", "bg-emerald-500", "bg-sky-500", "bg-violet-500"]
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`

/** Hero: jonli reyting. Mehmon tezkor savollarga javob berib, qatorini yuqoriga ko'taradi. */
export default function ArenaHero() {
  const lang = useLang()
  const [players, setPlayers] = useState<Player[]>(INITIAL)
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [streak, setStreak] = useState(0)
  const [gain, setGain] = useState<{ n: number; k: number } | null>(null)
  const [count, setCount] = useState(128)
  const [secs, setSecs] = useState(14 * 60 + 41)
  const timer = useRef(0)

  const questions = ARENA.questions
  const done = qi >= questions.length
  const order = useMemo(() => [...players].sort((a, b) => b.score - a.score), [players])
  const rankOf = (id: string) => order.findIndex((p) => p.id === id)
  const top = order[0].score

  useEffect(() => {
    const id = setInterval(() => {
      setPlayers((ps) => ps.map((p) => (p.you || Math.random() > 0.55 ? p : { ...p, score: p.score + 8 + Math.floor(Math.random() * 26) })))
      if (Math.random() < 0.4) setCount((c) => c + 1)
    }, 1300)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    const id = setInterval(() => setSecs((s) => (s <= 1 ? 15 * 60 : s - 1)), 1000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function answer(i: number) {
    if (picked !== null || done) return
    setPicked(i)
    if (i === questions[qi].ok) {
      const pts = 100 + streak * 20
      setStreak((s) => s + 1)
      setPlayers((ps) => ps.map((p) => (p.you ? { ...p, score: p.score + pts } : p)))
      setGain({ n: pts, k: Date.now() })
    } else setStreak(0)
    timer.current = window.setTimeout(() => { setPicked(null); setQi((x) => x + 1) }, 1400)
  }
  function reset() { setPlayers(INITIAL); setQi(0); setPicked(null); setStreak(0); setGain(null) }

  const q = questions[Math.min(qi, questions.length - 1)]

  return (
    <div className="relative">
      <div className="qx-glow pointer-events-none absolute -inset-10 -z-10" />
      <div className="t-surface overflow-hidden rounded-3xl border t-line shadow-2xl shadow-black/10">
        {/* sarlavha */}
        <div className="t-line flex items-center justify-between gap-3 border-b px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="qx-live size-2.5 rounded-full bg-blood" />
            <span className="font-mono text-[11px] font-bold tracking-widest text-blood">{ARENA.live[lang]}</span>
            <span className="text-sm font-bold">{ARENA.board[lang]}</span>
          </div>
          <div className="t-mute flex items-center gap-4 font-mono text-xs">
            <span className="flex items-center gap-1.5"><Users className="size-3.5" /> {count} {ARENA.people[lang]}</span>
            <span className="flex items-center gap-1.5"><Timer className="size-3.5" /> {mmss(secs)}</span>
          </div>
        </div>

        {/* reyting qatorlari */}
        <div className="relative mx-4 my-4" style={{ height: ROW * players.length }}>
          {players.map((p) => {
            const rank = rankOf(p.id)
            const name = p.you ? ARENA.you[lang] : p.name
            return (
              <div key={p.id} className={`qx-row absolute inset-x-0 top-0 flex items-center gap-3 rounded-xl px-3 ${p.you ? "bg-blood/10 ring-1 ring-blood/40" : "t-surface2"}`}
                style={{ height: ROW - 6, transform: `translateY(${rank * ROW}px)` }}>
                <span className={`w-5 text-center font-mono text-sm font-bold ${rank === 0 ? "text-blood" : "t-mute"}`}>{rank + 1}</span>
                <span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-black text-white ${p.you ? "bg-blood" : PALETTE[p.id.charCodeAt(0) % PALETTE.length]}`}>{name[0]}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{name}</p>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-current/10"><div className={`h-full rounded-full transition-all duration-700 ${p.you ? "bg-blood" : "bg-current opacity-40"}`} style={{ width: `${(p.score / top) * 100}%` }} /></div>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums">{p.score}</span>
                {p.you && gain && <span key={gain.k} className="qx-gain absolute -top-3 right-3 rounded-full bg-blood px-2 py-0.5 font-mono text-[11px] font-bold text-white">+{gain.n}</span>}
              </div>
            )
          })}
        </div>

        {/* tezkor savol */}
        <div className="t-line t-surface2 border-t p-5">
          {!done ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-blood">{ARENA.quick[lang]} · {qi + 1}/{questions.length}</p>
                {streak > 0 && <span className="flex items-center gap-1 text-xs font-bold text-blood"><Flame className="size-3.5" /> {ARENA.streak[lang]} ×{streak}</span>}
              </div>
              <p className="mt-2 font-bold">{q.q[lang]}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {q.opts.map((o, i) => {
                  const show = picked !== null
                  const good = show && i === q.ok
                  const bad = show && i === picked && i !== q.ok
                  return (
                    <button key={i} onClick={() => answer(i)} disabled={show}
                      className={`t-focus rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${good ? "border-emerald-500 bg-emerald-500/10 text-emerald-500" : bad ? "border-blood bg-blood/10 text-blood" : "t-surface t-line hover:border-blood"}`}>
                      {o[lang]}
                    </button>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-bold">{ARENA.finish[lang].replace("{n}", String(rankOf("you") + 1))}</p>
              <button onClick={reset} className="t-focus rounded-xl bg-blood px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">{ARENA.again[lang]}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}