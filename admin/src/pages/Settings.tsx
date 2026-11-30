import { useEffect, useMemo, useState } from "react"
import { api, type QuizSettings } from "@/lib/api"
import { useI18n } from "@/lib/i18n"
import { useLoad } from "@/lib/hooks"
import { loadSettings, saveSettings } from "@/lib/settings"
import { Panel, DIFF } from "@/components/ui-bits"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  Save,
  Users,
  Download,
  Shuffle,
  Layers,
  Mail,
  Sparkles,
  Trophy,
  Database,
  Building2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react"

const rng = (a: number, b: number) => (a === b ? `${a}` : `${a}–${b}`)

function Num({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-neutral-700">{label}</Label>
      <Input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
        className="h-10 rounded-xl border-neutral-200 bg-white font-medium shadow-2xs transition focus-visible:border-orange-500 focus-visible:ring-orange-500/20"
      />
    </div>
  )
}

export default function SettingsPage() {
  const { t } = useI18n()
  const results = useLoad(api.results)
  const quiz = useLoad(api.quizSettings)
  const [st, setSt] = useState(loadSettings)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState<QuizSettings | null>(null)
  const [qOk, setQOk] = useState(false)
  const [qErr, setQErr] = useState("")

  useEffect(() => { if (quiz.data) setForm(quiz.data.settings) }, [quiz.data])
  const pools = quiz.data?.pools ?? { easy: 0, medium: 0, hard: 0 }
  const set = (k: keyof QuizSettings, v: number | string) => setForm((f) => (f ? { ...f, [k]: v } : f))

  const total = form?.questions_per_attempt ?? 0
  const easyMin = form ? Math.max(0, total - form.hard_max - form.medium_max) : 0
  const easyMax = form ? Math.max(0, total - form.hard_min - form.medium_min) : 0
  const warnings = form && form.mode === "difficulty"
    ? ([["hard", form.hard_max], ["medium", form.medium_max], ["easy", easyMax]] as const)
        .filter(([l, need]) => pools[l] < need)
        .map(([l, need]) => t("{level} savollar yetarli emas: bor {have}, kerak {need}", { level: t(DIFF[l][0]), have: pools[l], need }))
    : []

  function preset(h: number, hMax = h) {
    setForm((f) => f && { ...f, mode: "difficulty", hard_min: h, hard_max: hMax, medium_min: 0, medium_max: 0 })
  }
  async function saveQuiz() {
    if (!form) return
    setQErr(""); setQOk(false)
    try { await api.saveQuizSettings(form); setQOk(true); quiz.reload(); setTimeout(() => setQOk(false), 2500) }
    catch (e) { setQErr((e as Error).message) }
  }

  const rows = results.data ?? []
  const depts = useMemo(() => {
    const m = new Map<string, number>()
    rows.forEach((a) => { const k = a.department.trim(); m.set(k, (m.get(k) ?? 0) + 1) })
    Object.keys(st.depts).forEach((k) => { if (!m.has(k)) m.set(k, 0) })
    return [...m].sort((a, b) => b[1] - a[1])
  }, [rows, st.depts])
  const totalPct = st.total ? Math.min(100, Math.round((rows.length / st.total) * 100)) : null
  function saveEmployees() { saveSettings(st); setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Panel className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-neutral-100 pb-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl bg-orange-50 text-orange-500 ring-1 ring-orange-500/15">
                <Layers className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-neutral-900">{t("Test logikasi")}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
                  {t("Test boshlanganda har bir xodimga savollar shu qoidalar bo'yicha taqsimlanadi. Savollar aralash tartibda beriladi.")}
                </p>
              </div>
            </div>
          </div>

          {form && (
            <div className="space-y-5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                {([
                  ["difficulty", "Qiyinlik bo'yicha", "Har bir xodimga qiyinlik oralig'i bo'yicha aralash savollar tushadi", Layers],
                  ["random", "To'liq tasodifiy", "Barcha faol savollardan tasodifiy tanlanadi (qiyinlik hisobga olinmaydi)", Shuffle],
                ] as const).map(([id, title, desc, I]) => {
                  const active = form.mode === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => set("mode", id)}
                      className={`group rounded-2xl border-2 p-4 text-left transition-all ${
                        active
                          ? "border-orange-500 bg-orange-50/70 shadow-sm shadow-orange-500/10"
                          : "border-neutral-200/90 bg-white hover:border-orange-300 hover:bg-orange-50/30"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5 font-semibold text-neutral-900">
                          <span className={`grid size-8 place-items-center rounded-xl transition ${active ? "bg-orange-500 text-white" : "bg-neutral-100 text-neutral-600 group-hover:bg-orange-100 group-hover:text-orange-600"}`}>
                            <I className="size-4" />
                          </span>
                          <span>{t(title)}</span>
                        </div>
                        <span className={`size-2.5 rounded-full transition ${active ? "bg-orange-500" : "bg-neutral-200"}`} />
                      </div>
                      <p className="pl-10.5 text-xs leading-relaxed text-neutral-500">{t(desc)}</p>
                    </button>
                  )
                })}
              </div>

              <div className="grid gap-4 rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 sm:grid-cols-2">
                <Num label={t("Savollar soni")} value={form.questions_per_attempt} onChange={(v) => set("questions_per_attempt", v)} />
                <Num label={t("Davomiyligi (daqiqa)")} value={form.duration_minutes} onChange={(v) => set("duration_minutes", v)} />
              </div>

              <div className="space-y-1.5 rounded-2xl border border-neutral-100 bg-neutral-50/50 p-4">
                <Label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                  <Mail className="size-3.5 text-orange-500" />
                  {t("Ish pochtasi domeni (ixtiyoriy)")}
                </Label>
                <Input
                  value={form.email_domain ?? ""}
                  onChange={(e) => set("email_domain", e.target.value)}
                  placeholder="kompaniya.uz"
                  className="h-10 max-w-sm rounded-xl border-neutral-200 bg-white focus-visible:border-orange-500 focus-visible:ring-orange-500/20"
                />
                <p className="text-xs text-neutral-500">
                  {t("Bo'sh qoldirsangiz, istalgan pochta qabul qilinadi. Kiritsangiz, faqat @domen ish pochtalari kirishi mumkin.")}
                </p>
              </div>

              {form.mode === "difficulty" && (
                <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/60 p-4">
                  <div>
                    <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600">
                      <Sparkles className="size-3.5 text-orange-500" />
                      {t("Tayyor variantlar")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" className="rounded-xl border-neutral-200 bg-white hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600" onClick={() => preset(Math.round(total / 2))}>
                        {t("Teng (yarmi qiyin)")}
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-xl border-neutral-200 bg-white hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600" onClick={() => preset(Math.round(total * 0.75))}>
                        {t("75% qiyin")}
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-xl border-neutral-200 bg-white hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600" onClick={() => preset(Math.round(total / 2), Math.round(total * 0.75))}>
                        {t("Aralash (50–75% qiyin)")}
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-xl border-neutral-200 bg-white hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600" onClick={() => preset(total)}>
                        {t("Faqat qiyin")}
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3 rounded-2xl border border-neutral-200/70 bg-white p-4 sm:grid-cols-2">
                    <Num label={`${t("Qiyin")}: ${t("dan")}`} value={form.hard_min} onChange={(v) => set("hard_min", v)} />
                    <Num label={`${t("Qiyin")}: ${t("gacha")}`} value={form.hard_max} onChange={(v) => set("hard_max", v)} />
                    <Num label={`${t("O'rta")}: ${t("dan")}`} value={form.medium_min} onChange={(v) => set("medium_min", v)} />
                    <Num label={`${t("O'rta")}: ${t("gacha")}`} value={form.medium_max} onChange={(v) => set("medium_max", v)} />
                    <p className="rounded-xl bg-neutral-50 px-3 py-2 text-xs text-neutral-500 sm:col-span-2">
                      {t("Oson savollar avtomatik: qolgan joy oson savollar bilan to'ldiriladi.")}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-orange-200/80 bg-orange-50/90 p-4 text-sm text-neutral-900">
                    <div className="font-bold text-orange-950">
                      {t("Har bir xodimga: {h} qiyin · {m} o'rta · {e} oson", {
                        h: rng(form.hard_min, form.hard_max),
                        m: rng(form.medium_min, form.medium_max),
                        e: rng(easyMin, easyMax),
                      })}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                      {t("Har bir xodim uchun qiyin savollar soni shu oraliqdan tasodifiy tanlanadi (masalan, biriga 10 qiyin + 10 oson, boshqasiga 15 qiyin + 5 oson).")}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {(["easy", "medium", "hard"] as const).map((l) => (
                  <span key={l} className={`rounded-full px-3.5 py-1 font-semibold ${DIFF[l][1]}`}>
                    {t(DIFF[l][0])}: <strong className="ml-1">{pools[l]}</strong>
                  </span>
                ))}
              </div>

              {warnings.map((w) => (
                <div key={w} className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <span>{w}. {t("Yetishmasa, boshqa qiyinlikdan to'ldiriladi.")}</span>
                </div>
              ))}

              {qErr && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600">
                  {t(qErr)}
                </p>
              )}

              <div className="flex items-center justify-end border-t border-neutral-100 pt-4">
                <Button
                  onClick={saveQuiz}
                  className="h-10 rounded-xl bg-orange-500 px-5 font-semibold text-white shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
                >
                  {qOk ? <CheckCircle2 className="mr-2 size-4" /> : <Save className="mr-2 size-4" />}
                  {qOk ? t("Saqlandi ✓") : t("Saqlash")}
                </Button>
              </div>
            </div>
          )}
        </Panel>

        <Panel className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-start gap-3 border-b border-neutral-100 pb-4">
            <div className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl bg-orange-50 text-orange-500 ring-1 ring-orange-500/15">
              <Users className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">{t("Xodimlar soni")}</h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                {t("Qatnashish foizini hisoblash uchun tashkilotdagi umumiy xodimlar sonini kiriting.")}
              </p>
            </div>
          </div>

          <div className="max-w-xs space-y-1.5">
            <Label htmlFor="t" className="text-xs font-semibold text-neutral-700">{t("Jami xodimlar")}</Label>
            <Input
              id="t"
              type="number"
              min={0}
              value={st.total || ""}
              placeholder={t("Masalan: 120")}
              onChange={(e) => setSt({ ...st, total: Math.max(0, Number(e.target.value)) })}
              className="h-10 rounded-xl border-neutral-200 focus-visible:border-orange-500 focus-visible:ring-orange-500/20"
            />
          </div>

          {totalPct !== null && (
            <div className="mt-5 max-w-md rounded-2xl border border-neutral-100 bg-neutral-50/80 p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-700">{t("Umumiy qatnashish")}</span>
                <span className="font-bold text-neutral-900">
                  {rows.length} / {st.total} <span className="text-orange-500">({totalPct}%)</span>
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-neutral-200/80">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all duration-300"
                  style={{ width: `${totalPct}%` }}
                />
              </div>
            </div>
          )}
        </Panel>

        <Panel className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-start gap-3 border-b border-neutral-100 pb-4">
            <div className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl bg-orange-50 text-orange-500 ring-1 ring-orange-500/15">
              <Building2 className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">{t("Bo'limlar bo'yicha qatnashish")}</h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                {t("Har bir bo'limdagi xodimlar sonini kiritsangiz, foiz hisoblanadi (ixtiyoriy).")}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {depts.map(([name, n]) => {
              const tot = st.depts[name] || 0
              const pct = tot ? Math.min(100, Math.round((n / tot) * 100)) : null
              return (
                <div
                  key={name}
                  className="grid items-center gap-3 rounded-2xl border border-neutral-100 bg-neutral-50/60 p-3.5 transition hover:border-orange-200/80 sm:grid-cols-[1fr_124px_1fr]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-neutral-900">{name}</p>
                    <p className="text-xs text-neutral-500">{t("Qatnashdi")}: {t("{n} kishi", { n })}</p>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    value={tot || ""}
                    placeholder={t("Jami")}
                    onChange={(e) => setSt({ ...st, depts: { ...st.depts, [name]: Math.max(0, Number(e.target.value)) } })}
                    className="h-9 rounded-xl border-neutral-200 bg-white focus-visible:border-orange-500 focus-visible:ring-orange-500/20"
                  />
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-neutral-400">{t("Foiz")}</span>
                      <span className="font-bold text-neutral-800">{pct === null ? "—" : `${pct}%`}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-neutral-200/80">
                      <div
                        className="h-full rounded-full bg-orange-500 transition-all duration-300"
                        style={{ width: `${pct ?? 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
            {!depts.length && (
              <p className="rounded-2xl border border-dashed border-neutral-200 py-8 text-center text-sm text-neutral-400">
                {t("Hali bo'limlar yo'q")}
              </p>
            )}
          </div>

          <div className="mt-5 flex justify-end border-t border-neutral-100 pt-4">
            <Button
              onClick={saveEmployees}
              className="h-10 rounded-xl bg-orange-500 px-5 font-semibold text-white shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
            >
              {saved ? <CheckCircle2 className="mr-2 size-4" /> : <Save className="mr-2 size-4" />}
              {saved ? t("Saqlandi ✓") : t("Saqlash")}
            </Button>
          </div>
        </Panel>
      </div>

      <div className="space-y-5">
        <Panel className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm">
          <div className="mb-3.5 flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-orange-50 text-orange-500">
              <Trophy className="size-4" />
            </span>
            <h3 className="text-base font-bold text-neutral-900">{t("Reyting qoidasi")}</h3>
          </div>
          <ol className="space-y-2.5 text-sm text-neutral-600">
            {[
              t("To'g'ri javoblar soni ko'p bo'lgan yuqorida"),
              t("Teng bo'lsa, vaqti kam sarflagan yuqorida"),
              t("Yana teng bo'lsa, foizi yuqori"),
            ].map((item, idx) => (
              <li key={item} className="flex items-start gap-2.5 rounded-xl bg-neutral-50/90 p-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-orange-500 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span className="text-xs leading-relaxed text-neutral-700">{item}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm">
          <div className="mb-3.5 flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-orange-50 text-orange-500">
              <Database className="size-4" />
            </span>
            <h3 className="text-base font-bold text-neutral-900">{t("Ma'lumotlar")}</h3>
          </div>
          <Button
            nativeButton={false}
            variant="outline"
            className="h-10 w-full rounded-xl border-neutral-200 font-semibold text-neutral-800 transition hover:border-orange-400 hover:bg-orange-50/70 hover:text-orange-600"
            render={<a href={api.exportUrl} />}
          >
            <Download className="mr-2 size-4 text-orange-500" /> {t("Natijalarni Excelga yuklash")}
          </Button>
          <p className="mt-3.5 rounded-xl bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-500">
            {t("Login/parol o'zgartirish: backend")} <code className="rounded bg-neutral-200/70 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-neutral-800">ADMIN_USERNAME</code> {t("va")}{" "}
            <code className="rounded bg-neutral-200/70 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-neutral-800">ADMIN_PASSWORD</code> {t("muhit o'zgaruvchilari orqali")}.
          </p>
        </Panel>
      </div>
    </div>
  )
}