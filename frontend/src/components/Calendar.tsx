import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { sameDay, startOfDay } from "../lib/date"
import { useI18n } from "../lib/i18n"

export default function Calendar({ selected, onSelect }: { selected: Date; onSelect: (d: Date) => void }) {
  const { t, raw } = useI18n()
  const months = raw<string[]>("months")
  const days = raw<string[]>("daysShort")
  const today = startOfDay(new Date())
  const [view, setView] = useState(new Date(selected.getFullYear(), selected.getMonth(), 1))

  const cells = useMemo(() => {
    const offset = (new Date(view.getFullYear(), view.getMonth(), 1).getDay() + 6) % 7
    return Array.from({ length: 42 }, (_, i) => new Date(view.getFullYear(), view.getMonth(), 1 - offset + i))
  }, [view])

  const move = (n: number) => setView(new Date(view.getFullYear(), view.getMonth() + n, 1))
  const goToday = () => { setView(new Date(today.getFullYear(), today.getMonth(), 1)); onSelect(today) }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold">{months[view.getMonth()]} <span className="t-mute">{view.getFullYear()}</span></h3>
        <div className="flex items-center gap-1">
          <button onClick={goToday} className="t-focus mr-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-blood hover:bg-blood/10">{t("today")}</button>
          <button onClick={() => move(-1)} aria-label="prev" className="t-focus grid size-8 place-items-center rounded-lg hover:bg-blood/10"><ChevronLeft className="size-4" /></button>
          <button onClick={() => move(1)} aria-label="next" className="t-focus grid size-8 place-items-center rounded-lg hover:bg-blood/10"><ChevronRight className="size-4" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {days.map((d) => <div key={d} className="t-mute py-1 font-semibold">{d}</div>)}
        {cells.map((d) => {
          const inMonth = d.getMonth() === view.getMonth()
          const isToday = sameDay(d, today)
          const isSel = sameDay(d, selected)
          const available = inMonth && d >= today
          return (
            <button key={d.toISOString()} onClick={() => onSelect(startOfDay(d))}
              className={`t-focus relative aspect-square rounded-xl text-sm font-medium transition ${
                isSel ? "bg-blood text-white"
                : isToday ? "text-blood ring-2 ring-blood"
                : inMonth ? "hover:bg-blood/10" : "t-mute opacity-40 hover:opacity-70"}`}>
              {d.getDate()}
              {available && !isSel && <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-blood" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}