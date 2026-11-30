import type { ReactNode } from "react"
import { useState } from "react"
import { api } from "@/lib/api"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Download, ChevronDown, FileSpreadsheet, FileText } from "lucide-react"

export const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-3xl bg-white p-5 shadow-sm ${className}`}>{children}</div>
)

export function StatusBadge({ status }: { status: string }) {
  const { t } = useI18n()
  const map: Record<string, [string, string]> = {
    submitted: ["Yakunlangan", "bg-green-100 text-green-700"],
    auto_submitted: ["Vaqt tugadi", "bg-orange-100 text-orange-700"],
    in_progress: ["Jarayonda", "bg-blue-100 text-blue-700"],
  }
  const [label, cls] = map[status] ?? [status, "bg-neutral-100 text-neutral-600"]
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{t(label)}</span>
}

export const ScoreText = ({ v }: { v: number }) => (
  <span className={`font-semibold ${v >= 70 ? "text-green-600" : v >= 50 ? "text-orange-500" : "text-red-500"}`}>{v}%</span>
)

export const ScoreBar = ({ v }: { v: number }) => (
  <div className="flex items-center gap-2">
    <div className="h-2 w-20 overflow-hidden rounded-full bg-neutral-100">
      <div className={`h-full rounded-full ${v >= 70 ? "bg-green-500" : v >= 50 ? "bg-orange-500" : "bg-red-500"}`} style={{ width: `${v}%` }} />
    </div>
    <ScoreText v={v} />
  </div>
)

export const Avatar = ({ name }: { name: string }) => (
  <div className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">
    {name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
  </div>
)

export const ErrorBox = ({ msg }: { msg: string }) =>
  msg ? <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">{msg}</div> : null

export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useI18n()
  return (
    <div className={`flex rounded-full bg-neutral-100 p-1 text-xs font-semibold ${className}`}>
      {(["uz", "ru"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)}
          className={`rounded-full px-3 py-1 transition ${lang === l ? "bg-orange-500 text-white" : "text-neutral-600 hover:text-orange-600"}`}>
          {l === "uz" ? "O'zbekcha" : "Русский"}
        </button>
      ))}
    </div>
  )
}

export const DIFF: Record<string, [string, string]> = {
  easy: ["Oson", "bg-green-100 text-green-700"],
  medium: ["O'rta", "bg-yellow-100 text-yellow-700"],
  hard: ["Qiyin", "bg-red-100 text-red-700"],
}

export function DiffBadge({ d }: { d: string }) {
  const { t } = useI18n()
  const [label, cls] = DIFF[d] ?? [d, "bg-neutral-100 text-neutral-600"]
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{t(label)}</span>
}

export function ExportMenu({ kind = "results", excel = true }: { kind?: "results" | "rating"; excel?: boolean }) {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const item = "flex items-center gap-3 px-4 py-3 text-sm hover:bg-orange-50"
  return (
    <div className="relative">
      <Button onClick={() => setOpen(!open)} className="rounded-xl bg-orange-500 hover:bg-orange-600">
        <Download className="mr-2 size-4" /> {t("Yuklab olish")} <ChevronDown className="ml-2 size-4" />
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border bg-white shadow-lg">
            {excel && (
              <a href={api.exportUrl} onClick={() => setOpen(false)} className={item}>
                <FileSpreadsheet className="size-4 text-green-600" /> Excel (.xlsx)
              </a>
            )}
            <a href={api.exportPdfUrl(kind, lang)} onClick={() => setOpen(false)} className={item}>
              <FileText className="size-4 text-red-500" /> PDF (.pdf)
            </a>
          </div>
        </>
      )}
    </div>
  )
}