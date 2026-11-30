import { useEffect, useState } from "react"
import { Lightbulb } from "lucide-react"
import { useI18n } from "../lib/i18n"

export default function Tips() {
  const { t, raw } = useI18n()
  const tips = raw<string[]>("tips")
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % tips.length), 7000)
    return () => clearInterval(id)
  }, [i, tips.length])

  return (
    <div className="t-surface rounded-2xl border t-line p-6">
      <p className="flex items-center gap-2 text-sm font-bold text-blood"><Lightbulb className="size-4" /> {t("tips.title")}</p>
      <p key={i} className="pop-in mt-3 min-h-[4.5rem] text-sm leading-relaxed">{tips[i]}</p>
      <div className="mt-3 flex gap-1.5">
        {tips.map((_, k) => (
          <button key={k} onClick={() => setI(k)} aria-label={`${k + 1}`}
            className={`t-focus h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-blood" : "t-surface2 w-1.5 hover:opacity-70"}`} />
        ))}
      </div>
    </div>
  )
}