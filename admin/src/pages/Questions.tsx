import { useEffect, useMemo, useState } from "react"
import { api, type Difficulty, type Question } from "@/lib/api"
import { useI18n } from "@/lib/i18n"
import { useLoad } from "@/lib/hooks"
import { Panel, ErrorBox, DIFF } from "@/components/ui-bits"
import { MediaThumb, MediaPlayer, ytId } from "@/components/Media"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Upload, Download, Search, Pencil, Trash2, Eye, ImagePlus, Play, Film, X } from "lucide-react"

const LEVELS: Difficulty[] = ["easy", "medium", "hard"]
const BAR: Record<string, string> = { easy: "bg-green-500", medium: "bg-yellow-400", hard: "bg-red-500" }
type Mode = "none" | "image" | "youtube"
const empty = { text: "", option_a: "", option_b: "", option_c: "", option_d: "", correct_option: "A", difficulty: "medium" as Difficulty, is_active: true }
const optKey = (k: string) => `option_${k.toLowerCase()}` as "option_a" | "option_b" | "option_c" | "option_d"

/* ---------- CSV ---------- */
function normDiff(v?: string): Difficulty {
  const s = (v ?? "").toLowerCase()
  if (/qiyin|hard|слож|тяж/.test(s)) return "hard"
  if (/oson|easy|лег|прост/.test(s)) return "easy"
  return "medium"
}
function parseRows(raw: string) {
  const text = raw.replace(/^\uFEFF/, "").trim()
  if (!text) return []
  const head = text.split(/\r?\n/)[0]
  const delim = (head.match(/;/g)?.length ?? 0) > (head.match(/,/g)?.length ?? 0) ? ";" : head.includes("\t") ? "\t" : ","
  const rows: string[][] = []
  let row: string[] = [], cell = "", quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else quoted = false } else cell += c
    } else if (c === '"') quoted = true
    else if (c === delim) { row.push(cell); cell = "" }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(cell); rows.push(row); row = []; cell = ""
    } else cell += c
  }
  row.push(cell); rows.push(row)
  return rows
    .filter((r) => r.some((x) => x.trim()))
    .filter((r, i) => !(i === 0 && /^(text|savol|вопрос)/i.test(r[0].trim())))
    .map((r) => ({
      text: r[0]?.trim() ?? "", option_a: r[1]?.trim() ?? "", option_b: r[2]?.trim() ?? "",
      option_c: r[3]?.trim() ?? "", option_d: r[4]?.trim() ?? "",
      correct_option: (r[5] ?? "").trim().toUpperCase(), difficulty: normDiff(r[6]), media_url: r[7]?.trim() ?? "",
    }))
}
function downloadTemplate() {
  const csv =
    "\uFEFFtext,option_a,option_b,option_c,option_d,correct_option,difficulty,media_url\n" +
    '"Phishing nima?","Aldov orqali ma\'lumot olish","Antivirus","Firewall","VPN",A,easy,\n' +
    '"Ikki bosqichli autentifikatsiyada ikkinchi omil?","Parol","SMS kod yoki ilova","Login","Email",B,medium,https://example.com/rasm.gif\n' +
    '"Bu videoda qanday hujum tasvirlangan?","Phishing","DDoS","Brute force","Malware",A,hard,https://youtu.be/dQw4w9WgXcQ\n'
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url; a.download = "savollar_shablon.csv"; a.click()
  URL.revokeObjectURL(url)
}

/* ---------- Ko'rib chiqish (xodim ko'rinishi) ---------- */
function PreviewDialog({ q, onClose }: { q: Question | null; onClose: () => void }) {
  const { t } = useI18n()
  return (
    <Dialog open={!!q} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>{t("Xodim shunday ko'radi")}</DialogTitle></DialogHeader>
        {q && (
          <div className="space-y-4">
            <MediaPlayer type={q.media_type} url={q.media_url} />
            <p className="text-lg font-semibold leading-snug">{q.text}</p>
            <div className="space-y-2">
              {["A", "B", "C", "D"].map((k) => {
                const ok = q.correct_option === k
                return (
                  <div key={k} className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 ${ok ? "border-green-500 bg-green-50" : "border-neutral-200"}`}>
                    <span className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${ok ? "bg-green-500 text-white" : "bg-neutral-100"}`}>{k}</span>
                    <span className="flex-1">{q[optKey(k)]}</span>
                    {ok && <span className="text-xs font-semibold text-green-700">{t("To'g'ri javob")}</span>}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Savol qo'shish / tahrirlash ---------- */
function QuestionDialog({ open, initial, onClose, onSaved }: { open: boolean; initial: Question | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useI18n()
  const [f, setF] = useState(empty)
  const [mode, setMode] = useState<Mode>("none")
  const [mUrl, setMUrl] = useState("")
  const [upl, setUpl] = useState(false)
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setErr("")
    setF(initial ? {
      text: initial.text, option_a: initial.option_a, option_b: initial.option_b, option_c: initial.option_c,
      option_d: initial.option_d, correct_option: initial.correct_option, difficulty: initial.difficulty, is_active: initial.is_active,
    } : empty)
    setMode(initial?.media_type ?? "none")
    setMUrl(initial?.media_type === "youtube" ? `https://youtu.be/${initial.media_url}` : initial?.media_url ?? "")
  }, [open, initial])

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUpl(true); setErr("")
    try { setMUrl((await api.uploadMedia(file)).url) }
    catch (e2) { setErr((e2 as Error).message) }
    finally { setUpl(false); e.target.value = "" }
  }

  async function submit() {
    setBusy(true); setErr("")
    try {
      const body = { ...f, media_url: mode === "none" ? "" : mUrl }
      if (initial) await api.updateQuestion(initial.id, body)
      else await api.createQuestion(body)
      onSaved(); onClose()
    } catch (e) { setErr((e as Error).message) }
    finally { setBusy(false) }
  }

  const yid = mode === "youtube" ? ytId(mUrl) : null
  const modes: [Mode, string, typeof Film][] = [["none", "Media yo'q", X], ["image", "Rasm / GIF", ImagePlus], ["youtube", "YouTube video", Play]]

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>{initial ? t("Savolni tahrirlash") : t("Yangi savol")}</DialogTitle></DialogHeader>
        <div className="space-y-5">
          <div className="space-y-1">
            <label className="text-sm font-medium">{t("Savol matni")}</label>
            <textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} rows={3}
              className="w-full rounded-2xl border bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-orange-300" />
          </div>

          <div className="space-y-2 rounded-2xl bg-neutral-50 p-4">
            <label className="text-sm font-medium">{t("Media (rasm, GIF yoki video)")}</label>
            <div className="flex flex-wrap gap-2">
              {modes.map(([id, label, I]) => (
                <button key={id} type="button" onClick={() => setMode(id)}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition ${mode === id ? "bg-orange-500 text-white" : "bg-white text-neutral-600 hover:bg-orange-100"}`}>
                  <I className="size-4" /> {t(label)}
                </button>
              ))}
            </div>
            {mode === "image" && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 py-2 text-sm font-medium hover:border-orange-400">
                    <Upload className="size-4" /> {upl ? t("Yuklanmoqda...") : t("Rasm yuklash")}
                    <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={onFile} className="hidden" />
                  </label>
                  <span className="text-xs text-neutral-500">{t("PNG, JPG, GIF, WEBP — 5 MB gacha")}</span>
                </div>
                <Input value={mUrl} onChange={(e) => setMUrl(e.target.value)} placeholder={t("yoki havolani kiriting (https://...)")} className="rounded-xl bg-white" />
                {mUrl && <img src={mUrl} alt="" className="max-h-44 rounded-xl border bg-white object-contain" />}
              </div>
            )}
            {mode === "youtube" && (
              <div className="space-y-2">
                <Input value={mUrl} onChange={(e) => setMUrl(e.target.value)} placeholder="https://youtu.be/..." className="rounded-xl bg-white" />
                {yid ? <MediaThumb type="youtube" url={yid} className="aspect-video w-64 rounded-xl" />
                  : mUrl && <p className="text-xs text-red-500">{t("YouTube havolasi noto'g'ri")}</p>}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("Variantlar (to'g'ri javobni belgilang)")}</label>
            {["A", "B", "C", "D"].map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="radio" name="correct" checked={f.correct_option === k} onChange={() => setF({ ...f, correct_option: k })} className="size-4 accent-orange-500" />
                <span className="w-5 font-semibold">{k}</span>
                <Input value={f[optKey(k)]} onChange={(e) => setF({ ...f, [optKey(k)]: e.target.value })} className="rounded-xl" />
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {LEVELS.map((l) => (
                <button key={l} type="button" onClick={() => setF({ ...f, difficulty: l })}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ${DIFF[l][1]} ${f.difficulty === l ? "ring-2 ring-orange-500" : "opacity-60"}`}>
                  {t(DIFF[l][0])}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} className="size-4 accent-orange-500" />
              {t("Faol (testga tushadi)")}
            </label>
          </div>

          {err && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{t(err)}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} className="rounded-xl">{t("Bekor qilish")}</Button>
            <Button onClick={submit} disabled={busy || upl} className="rounded-xl bg-orange-500 hover:bg-orange-600">{t("Saqlash")}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- CSV import ---------- */
function ImportDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { t } = useI18n()
  const [text, setText] = useState("")
  const [res, setRes] = useState<{ created: number; skipped: number; errors: { row: number; error: string }[] } | null>(null)
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)
  const rows = useMemo(() => parseRows(text), [text])

  useEffect(() => { if (open) { setText(""); setRes(null); setErr("") } }, [open])

  async function run() {
    setBusy(true); setErr("")
    try { setRes(await api.bulkCreateQuestions(rows)); onDone() }
    catch (e) { setErr((e as Error).message) }
    finally { setBusy(false) }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>{t("Savollarni import qilish")}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <p className="text-xs text-neutral-500">{t("Ustunlar: savol, A, B, C, D, to'g'ri javob (A-D), qiyinlik (oson/o'rta/qiyin), media havolasi (ixtiyoriy: rasm/GIF yoki YouTube)")}</p>
          <div className="flex flex-wrap items-center gap-2">
            <input type="file" accept=".csv,.txt" onChange={(e) => e.target.files?.[0]?.text().then(setText)} className="text-sm" />
            <Button variant="outline" size="sm" onClick={downloadTemplate} className="rounded-xl"><Download className="mr-2 size-4" /> {t("Shablon")}</Button>
          </div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder={t("CSV faylni tanlang yoki matnni shu yerga qo'ying")}
            className="w-full rounded-xl border bg-white p-3 font-mono text-xs outline-none focus:ring-2 focus:ring-orange-300" />
          {!!rows.length && !res && <p className="text-sm font-medium text-orange-600">{t("{n} ta savol topildi", { n: rows.length })}</p>}
          {err && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{t(err)}</p>}
          {res && (
            <div className="space-y-1 rounded-xl bg-neutral-50 p-3 text-sm">
              <p className="text-green-700">{t("Qo'shildi")}: <b>{res.created}</b></p>
              <p className="text-neutral-600">{t("Takroriy (o'tkazib yuborildi)")}: <b>{res.skipped}</b></p>
              {!!res.errors.length && (
                <div className="text-red-600">
                  <p>{t("Xatolar")}: <b>{res.errors.length}</b></p>
                  <ul className="max-h-32 overflow-y-auto text-xs">
                    {res.errors.map((e) => <li key={e.row}>{t("{row}-qator", { row: e.row })}: {t(e.error)}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} className="rounded-xl">{t("Yopish")}</Button>
            {!res && <Button onClick={run} disabled={busy || !rows.length} className="rounded-xl bg-orange-500 hover:bg-orange-600"><Upload className="mr-2 size-4" /> {t("Import qilish")}</Button>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Asosiy sahifa ---------- */
export default function Questions() {
  const { t } = useI18n()
  const { data, error, loading, reload } = useLoad(api.questions)
  const [q, setQ] = useState("")
  const [level, setLevel] = useState<string>("all")
  const [active, setActive] = useState("all")
  const [onlyMedia, setOnlyMedia] = useState(false)
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [limit, setLimit] = useState(12)
  const [edit, setEdit] = useState<Question | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [preview, setPreview] = useState<Question | null>(null)
  const [note, setNote] = useState("")
  const [err, setErr] = useState("")

  const list = data?.questions ?? []
  const counts = data?.counts
  const withMedia = list.filter((x) => x.media_type !== "none").length
  const rows = useMemo(() => list.filter((x) =>
    (level === "all" || x.difficulty === level) &&
    (active === "all" || (active === "on") === x.is_active) &&
    (!onlyMedia || x.media_type !== "none") &&
    x.text.toLowerCase().includes(q.toLowerCase())), [list, level, active, onlyMedia, q])

  async function run(fn: () => Promise<unknown>) {
    setErr("")
    try { await fn(); reload() } catch (e) { setErr((e as Error).message) }
  }
  const toggle = (id: number) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const bulk = (changes: { difficulty?: Difficulty; is_active?: boolean }) =>
    run(() => api.bulkUpdateQuestions([...sel], changes).then(() => setSel(new Set())))

  const cards = [
    { label: "Jami savollar", v: counts?.total, cls: "text-neutral-800" },
    { label: "Faol savollar", v: counts?.active, cls: "text-orange-500" },
    { label: "Oson", v: counts?.easy, cls: "text-green-600" },
    { label: "O'rta", v: counts?.medium, cls: "text-yellow-600" },
    { label: "Qiyin", v: counts?.hard, cls: "text-red-500" },
  ]
  const tot = counts?.active || 0

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <Panel key={c.label}>
            <p className="text-sm text-neutral-500">{t(c.label)}</p>
            <p className={`mt-1 text-3xl font-bold ${c.cls}`}>{c.v ?? "…"}</p>
          </Panel>
        ))}
      </div>

      <Panel>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
          <b>{t("Savollar tarkibi")}</b>
          <span className="flex items-center gap-1 text-neutral-500"><Film className="size-4 text-orange-500" /> {t("Rasm/video bilan")}: <b className="text-neutral-800">{withMedia}</b></span>
        </div>
        <div className="flex h-3 overflow-hidden rounded-full bg-neutral-100">
          {LEVELS.map((l) => <div key={l} className={`${BAR[l]} transition-all`} style={{ width: `${tot ? ((counts?.[l] ?? 0) / tot) * 100 : 0}%` }} />)}
        </div>
      </Panel>

      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[["all", "Hammasi"], ...LEVELS.map((l) => [l, DIFF[l][0]])].map(([id, label]) => (
              <button key={id} onClick={() => { setLevel(id); setLimit(12) }}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${level === id ? "bg-orange-500 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-orange-100"}`}>
                {t(label)}
              </button>
            ))}
            <button onClick={() => setOnlyMedia(!onlyMedia)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${onlyMedia ? "bg-orange-500 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-orange-100"}`}>
              <Film className="size-4" /> {t("Media bilan")}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={downloadTemplate} className="rounded-xl"><Download className="mr-2 size-4" /> {t("Shablon")}</Button>
            <Button variant="outline" onClick={() => setImportOpen(true)} className="rounded-xl"><Upload className="mr-2 size-4" /> {t("Import (CSV)")}</Button>
            <Button onClick={() => { setEdit(null); setFormOpen(true) }} className="rounded-xl bg-orange-500 hover:bg-orange-600"><Plus className="mr-2 size-4" /> {t("Savol qo'shish")}</Button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Savol qidirish...")} className="w-72 rounded-xl pl-9" />
          </div>
          <select value={active} onChange={(e) => setActive(e.target.value)} className="h-9 rounded-xl border bg-white px-3 text-sm">
            <option value="all">{t("Barchasi")}</option>
            <option value="on">{t("Faol")}</option>
            <option value="off">{t("Nofaol")}</option>
          </select>
          {!!rows.length && (
            <Button variant="outline" size="sm" className="h-9 rounded-xl" onClick={() => setSel(rows.every((r) => sel.has(r.id)) ? new Set() : new Set(rows.map((r) => r.id)))}>
              {t("Hammasini tanlash")}
            </Button>
          )}
        </div>

        {sel.size > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-orange-50 p-3 text-sm">
            <b>{t("Tanlangan")}: {sel.size}</b>
            {LEVELS.map((l) => (
              <button key={l} onClick={() => bulk({ difficulty: l })} className={`rounded-full px-3 py-1 text-xs font-medium ${DIFF[l][1]}`}>{t(DIFF[l][0])}</button>
            ))}
            <Button size="sm" variant="outline" className="rounded-xl" onClick={() => bulk({ is_active: true })}>{t("Faollashtirish")}</Button>
            <Button size="sm" variant="outline" className="rounded-xl" onClick={() => bulk({ is_active: false })}>{t("Nofaol qilish")}</Button>
            <Button size="sm" variant="ghost" onClick={() => setSel(new Set())}>{t("Bekor qilish")}</Button>
          </div>
        )}

        <ErrorBox msg={t(error || err)} />
        {note && <p className="mb-3 rounded-xl bg-green-50 px-3 py-2 text-sm text-green-700">{t(note)}</p>}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.slice(0, limit).map((x) => (
            <div key={x.id} className={`flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg ${x.is_active ? "" : "opacity-60"} ${sel.has(x.id) ? "ring-2 ring-orange-500" : ""}`}>
              <div className={`h-1.5 ${BAR[x.difficulty]}`} />
              <div className="relative">
                {x.media_type !== "none"
                  ? <MediaThumb type={x.media_type} url={x.media_url} className="aspect-video w-full" />
                  : <div className="grid aspect-video w-full place-items-center bg-gradient-to-br from-orange-50 to-orange-100 text-6xl font-black text-orange-200">?</div>}
                <input type="checkbox" checked={sel.has(x.id)} onChange={() => toggle(x.id)} className="absolute left-3 top-3 size-5 accent-orange-500" />
                <select value={x.difficulty} onChange={(e) => run(() => api.updateQuestion(x.id, { difficulty: e.target.value as Difficulty }))}
                  className={`absolute right-3 top-3 rounded-full border-0 px-3 py-1 text-xs font-semibold shadow ${DIFF[x.difficulty][1]}`}>
                  {LEVELS.map((l) => <option key={l} value={l}>{t(DIFF[l][0])}</option>)}
                </select>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="line-clamp-3 min-h-[3.75rem] font-semibold leading-snug" title={x.text}><span className="mr-1 text-neutral-400">#{x.id}</span>{x.text}</p>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {["A", "B", "C", "D"].map((k) => (
                    <div key={k} className={`truncate rounded-lg px-2 py-1 ${x.correct_option === k ? "bg-green-100 font-semibold text-green-800" : "bg-neutral-50 text-neutral-600"}`} title={x[optKey(k)]}>
                      <b>{k}.</b> {x[optKey(k)]}
                    </div>
                  ))}
                </div>
                <div className="mt-auto flex items-center justify-between border-t pt-3">
                  <div className="flex items-center gap-3">
                    <button onClick={() => run(() => api.updateQuestion(x.id, { is_active: !x.is_active }))} title={t("Faollik")}
                      className={`h-6 w-11 rounded-full p-0.5 transition ${x.is_active ? "bg-orange-500" : "bg-neutral-300"}`}>
                      <span className={`block size-5 rounded-full bg-white transition ${x.is_active ? "translate-x-5" : ""}`} />
                    </button>
                    <span className="text-xs text-neutral-500">{t("Ishlatilgan")}: {x.used}</span>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setPreview(x)} title={t("Ko'rib chiqish")} className="text-neutral-500 hover:text-orange-500"><Eye className="size-4" /></button>
                    <button onClick={() => { setEdit(x); setFormOpen(true) }} className="text-neutral-500 hover:text-orange-500"><Pencil className="size-4" /></button>
                    <button onClick={() => {
                      if (window.confirm(t("Savol o'chirilsinmi? (Testlarda ishlatilgan bo'lsa, arxivlanadi)")))
                        run(async () => { const r = await api.deleteQuestion(x.id); setNote(r.archived ? "Savol arxivlandi (nofaol qilindi)" : "Savol o'chirildi") })
                    }} className="text-neutral-500 hover:text-red-500"><Trash2 className="size-4" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {!loading && !rows.length && <p className="py-12 text-center text-sm text-neutral-400">{t("Savollar topilmadi")}</p>}
        {rows.length > limit && (
          <div className="mt-6 text-center">
            <Button variant="outline" className="rounded-xl" onClick={() => setLimit(limit + 12)}>{t("Yana ko'rsatish")} ({rows.length - limit})</Button>
          </div>
        )}
      </Panel>

      <QuestionDialog open={formOpen} initial={edit} onClose={() => setFormOpen(false)} onSaved={() => { setNote(""); reload() }} />
      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} onDone={reload} />
      <PreviewDialog q={preview} onClose={() => setPreview(null)} />
    </div>
  )
}