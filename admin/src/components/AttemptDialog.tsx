import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { api, fmtDate, fmtTime, type Detail, type Result } from "@/lib/api"
import { ScoreText, StatusBadge } from "@/components/ui-bits"
import { useI18n } from "@/lib/i18n"
import { MediaThumb } from "@/components/Media"
import { FileText } from "lucide-react"

export default function AttemptDialog({ id, onClose }: { id: number | null; onClose: () => void }) {
  const { t, lang } = useI18n()
  const [data, setData] = useState<{ attempt: Result; details: Detail[] } | null>(null)
  const [err, setErr] = useState("")

  useEffect(() => {
    setData(null); setErr("")
    if (id) api.attempt(id).then(setData).catch((e) => setErr(e.message))
  }, [id])

  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between gap-3 pr-8">
            <DialogTitle>{data ? data.attempt.full_name : t("Yuklanmoqda...")}</DialogTitle>
            {id && data && (
              <a href={api.attemptPdfUrl(id, lang)} className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-600">
                <FileText className="size-4" /> PDF
              </a>
            )}
          </div>
        </DialogHeader>
        {err && <p className="text-sm text-red-600">{t(err)}</p>}
        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-neutral-50 p-4 text-sm sm:grid-cols-4">
              <div><p className="text-neutral-500">{t("Bo'lim")}</p><p className="font-medium">{data.attempt.department}</p></div>
              <div><p className="text-neutral-500">{t("Natija")}</p><p><ScoreText v={data.attempt.score_percent} /> ({data.attempt.correct_count}/{data.details.length})</p></div>
              <div><p className="text-neutral-500">{t("Vaqt")}</p><p className="font-medium">{fmtTime(data.attempt.duration_seconds)}</p></div>
              <div><p className="text-neutral-500">{t("Holat")}</p><StatusBadge status={data.attempt.status} /></div>
              <div className="col-span-2 sm:col-span-4 text-xs text-neutral-500">
                {t("Boshlangan")}: {fmtDate(data.attempt.started_at)} · {t("Yuborilgan")}: {fmtDate(data.attempt.submitted_at)}
              </div>
            </div>
            <ol className="space-y-3">
              {data.details.map((d) => (
                <li key={d.order} className="rounded-2xl border p-3">
                  <p className="mb-2 text-sm font-semibold">{d.order}. {d.question}</p>
                  {d.media_url && d.media_type && <MediaThumb type={d.media_type} url={d.media_url} className="mb-2 h-28 w-48 rounded-xl" />}
                  <div className="grid gap-1 text-sm">
                    {Object.entries(d.options).map(([k, v]) => {
                      const correct = k === d.correct_option
                      const wrong = k === d.selected_option && !correct
                      return (
                        <div key={k} className={`rounded-lg px-3 py-1.5 ${
                          correct ? "bg-green-100 text-green-800" : wrong ? "bg-red-100 text-red-800" : "bg-neutral-50"
                        }`}>
                          <b>{k}.</b> {v}
                          {correct && " ✓"}
                          {k === d.selected_option && ` (${t("tanlangan")})`}
                        </div>
                      )
                    })}
                  </div>
                  {d.selected_option === null && <p className="mt-2 text-xs text-orange-600">{t("Javob berilmagan")}</p>}
                </li>
              ))}
            </ol>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}