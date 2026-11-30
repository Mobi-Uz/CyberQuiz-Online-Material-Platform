import { ShieldCheck } from "lucide-react"

export default function Logo() {
  return (
    <div className="flex items-center gap-2.5 font-extrabold tracking-tight">
      <span className="grid size-9 place-items-center rounded-xl bg-blood text-white"><ShieldCheck className="size-5" /></span>
      <span className="t-fg text-lg">Cyber<span className="text-blood">Quiz</span></span>
    </div>
  )
}