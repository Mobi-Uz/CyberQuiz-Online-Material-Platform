import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Bot, Camera, Copy, Eye, ShieldAlert, Users, X } from "lucide-react"
import { api } from "../lib/api"
import { useAuth } from "../lib/auth"
import { useI18n } from "../lib/i18n"

export const RULE_ICONS = [Bot, Camera, Copy, Eye, Users]

export default function HonestyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate()
  const { refresh } = useAuth()
  const { t, raw } = useI18n()
  const rules = raw<{ t: string; d: string }[]>("rules")
  const [ok, setOk] = useState(false)
  const [wait, setWait] = useState(4)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")

  useEffect(() => {
    if (!open) return
    setOk(false); setErr(""); setWait(4)
    const id = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000)
    return () => clearInterval(id)
  }, [open])

  if (!open) return null

  // HonestyDialog.tsx
  async function go() {
    setBusy(true); setErr("")
    try {
      await api.start()
      nav("/quiz", { state: { attemptStarted: true } })
    } catch (e: any) {
      console.error("Start error:", e) // Konsolga chiqarish
      setErr(e instanceof Error ? e.message : t("dlg.err"));
      void refresh()
    }
    finally { setBusy(false) }
  }

  const ready = ok && wait === 0

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" className="pop-in t-surface relative my-6 w-full max-w-lg overflow-hidden rounded-3xl border t-line shadow-2xl">
        <div className="relative border-b t-line p-7">
          <button onClick={onClose} aria-label="close" className="t-surface2 t-focus absolute right-4 top-4 grid size-8 place-items-center rounded-full hover:opacity-80"><X className="size-4" /></button>
          <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-blood text-white"><ShieldAlert className="size-6" /></span>
          <h2 className="text-2xl font-extrabold">{t("rules.title")}</h2>
          <p className="t-mute mt-1 text-sm">{t("rules.sub")}</p>
        </div>

        <div className="p-7">
          <ul className="space-y-3">
            {rules.map((r, i) => {
              const I = RULE_ICONS[i]
              return (
                <li key={r.t} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blood/10 text-blood"><I className="size-5" /></span>
                  <div><p className="text-sm font-bold">{r.t}</p><p className="t-mute text-xs leading-relaxed">{r.d}</p></div>
                </li>
              )
            })}
          </ul>

          <div className="t-surface2 mt-5 rounded-xl border-l-4 border-blood px-4 py-3 text-xs">{t("dlg.warn")}</div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="mt-0.5 size-5 accent-blood" />
            <span>{t("dlg.read")}</span>
          </label>

          {err && <p className="mt-4 rounded-xl bg-blood/10 px-4 py-3 text-sm text-blood">{err}</p>}

          <button onClick={go} disabled={!ready || busy}
            className="t-focus mt-5 h-12 w-full rounded-xl bg-blood font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            {busy ? t("dlg.busy") : wait > 0 ? `${t("dlg.wait")} (${wait})` : t("dlg.go")}
          </button>
        </div>
      </div>
    </div>
  )
}