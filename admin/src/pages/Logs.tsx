import { useMemo, useState } from "react"
import { api, fmtDate, type LogEvent } from "@/lib/api"
import { useLoad } from "@/lib/hooks"
import { useI18n } from "@/lib/i18n"
import { Panel, ErrorBox, Avatar } from "@/components/ui-bits"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { LogIn, CheckCircle2, Clock, RefreshCw, Search, Globe } from "lucide-react"

const kinds: Record<LogEvent["type"], [string, string]> = {
  start: ["Testga kirdi", "bg-blue-100 text-blue-700"],
  submit: ["Testni yakunladi", "bg-green-100 text-green-700"],
  auto_submit: ["Vaqt tugadi", "bg-orange-100 text-orange-700"],
}
const tabs = [["all", "Hammasi"], ["start", "Kirganlar"], ["submit", "Yakunlaganlar"], ["auto_submit", "Vaqt tugaganlar"]] as const

function browser(ua: string | null) {
  if (!ua) return "—"
  const b = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "?"
  const o = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : ""
  return o ? `${b} · ${o}` : b
}

export default function Logs() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useLoad(api.logs)
  const [tab, setTab] = useState<string>("all")
  const [q, setQ] = useState("")
  const [limit, setLimit] = useState(20)

  const logs = data ?? []
  const rows = useMemo(() => logs.filter((l) =>
    (tab === "all" || l.type === tab) &&
    (`${l.full_name} ${l.department} ${l.ip ?? ""}`.toLowerCase().includes(q.toLowerCase()))), [logs, tab, q])

  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
  const entries = logs.filter((l) => l.type === "start")
  const todayCount = entries.filter((l) => new Date(l.at) >= todayStart).length
  const uniqueIps = new Set(logs.map((l) => l.ip).filter(Boolean)).size

  const cards = [
    { icon: LogIn, label: t("Jami kirishlar"), v: entries.length },
    { icon: Clock, label: t("Bugun kirganlar"), v: todayCount },
    { icon: CheckCircle2, label: t("Yakunlaganlar"), v: logs.filter((l) => l.type !== "start").length },
    { icon: Globe, label: t("Noyob IP manzillar"), v: uniqueIps },
  ]

  return (
    <div className="space-y-4">
      <ErrorBox msg={error && /404|topilmadi/i.test(error) ? t("Backendga /logs endpointini qo'shing") : t(error)} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ icon: I, label, v }) => (
          <Panel key={label}>
            <div className="mb-3 grid size-10 place-items-center rounded-2xl bg-orange-100 text-orange-600"><I className="size-5" /></div>
            <p className="text-sm font-semibold">{label}</p>
            <p className="mt-1 text-3xl font-bold text-orange-500">{v}</p>
          </Panel>
        ))}
      </div>

      <Panel>
        <div className="mb-4 flex flex-wrap gap-2">
          {tabs.map(([id, label]) => (
            <button key={id} onClick={() => { setTab(id); setLimit(20) }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === id ? "bg-orange-500 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-orange-100"}`}>
              {t(label)}
            </button>
          ))}
        </div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
            <Input placeholder={t("Ism, bo'lim yoki IP...")} value={q} onChange={(e) => setQ(e.target.value)} className="w-72 rounded-xl pl-9" />
          </div>
          <Button variant="outline" onClick={reload} className="rounded-xl">
            <RefreshCw className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`} /> {t("Yangilash")}
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-neutral-500">
                {["Vaqt", "Xodim", "Bo'lim", "Hodisa", "IP manzil", "Qurilma"].map((h) => <th key={h} className="py-2 pr-4 font-medium">{t(h)}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, limit).map((l) => (
                <tr key={`${l.attempt_id}-${l.type}`} className="border-b last:border-0 hover:bg-orange-50/50">
                  <td className="py-3 pr-4 whitespace-nowrap">{fmtDate(l.at)}</td>
                  <td className="pr-4"><div className="flex items-center gap-3"><Avatar name={l.full_name} /><span className="font-medium">{l.full_name}</span></div></td>
                  <td className="pr-4">{l.department}</td>
                  <td className="pr-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${kinds[l.type][1]}`}>{t(kinds[l.type][0])}</span></td>
                  <td className="pr-4 font-mono text-xs">{l.ip ?? "—"}</td>
                  <td className="pr-4 text-neutral-600">{browser(l.user_agent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !rows.length && <p className="py-10 text-center text-sm text-neutral-400">{t("Loglar topilmadi")}</p>}
        </div>
        {rows.length > limit && (
          <div className="mt-4 text-center">
            <Button variant="outline" className="rounded-xl" onClick={() => setLimit(limit + 20)}>{t("Yana ko'rsatish")} ({rows.length - limit})</Button>
          </div>
        )}
      </Panel>
    </div>
  )
}