import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"
import { useI18n } from "@/lib/i18n"
import { LangSwitch } from "@/components/ui-bits"
import { ShieldCheck, Eye, EyeOff, BarChart3, Trophy, FileSpreadsheet } from "lucide-react"

export default function Login({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const [u, setU] = useState("")
  const [p, setP] = useState("")
  const [show, setShow] = useState(false)
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setErr("")
    try { await api.login(u, p); onDone() }
    catch (e) { setErr((e as Error).message) }
    finally { setBusy(false) }
  }

  const feats = [
    [BarChart3, "Real vaqt statistika va grafiklar"],
    [Trophy, "Avtomatik reyting tizimi"],
    [FileSpreadsheet, "Natijalarni Excelga yuklash"],
  ] as const

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-500 to-orange-700 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-3 text-xl font-bold">
          <div className="grid size-11 place-items-center rounded-2xl bg-white text-orange-600"><ShieldCheck className="size-6" /></div>
          CyberQuiz
        </div>
        <div className="relative space-y-6">
          <h2 className="text-4xl font-bold leading-tight">{t("Xodimlarning kiberxavfsizlik bilimini boshqaring")}</h2>
          <ul className="space-y-3">
            {feats.map(([I, txt]) => (
              <li key={txt} className="flex items-center gap-3 text-white/90"><I className="size-5" /> {t(txt)}</li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/70">© CyberQuiz Admin</p>
      </div>

      <div className="relative grid place-items-center bg-neutral-50 p-6">
        <LangSwitch className="absolute right-6 top-6 bg-white shadow-sm" />
        <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-3xl bg-white p-8 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold">{t("Xush kelibsiz")} 👋</h1>
            <p className="text-sm text-neutral-500">{t("Admin panelga kirish uchun ma'lumotlarni kiriting")}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="u">{t("Login")}</Label>
            <Input id="u" value={u} onChange={(e) => setU(e.target.value)} autoFocus className="h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p">{t("Parol")}</Label>
            <div className="relative">
              <Input id="p" type={show ? "text" : "password"} value={p} onChange={(e) => setP(e.target.value)} className="h-11 rounded-xl pr-10" />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-orange-500">
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          {err && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{t(err)}</p>}
          <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl bg-orange-500 hover:bg-orange-600">
            {busy ? t("Kirilmoqda...") : t("Kirish")}
          </Button>
        </form>
      </div>
    </div>
  )
}