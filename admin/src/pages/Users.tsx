import { useCallback, useEffect, useMemo, useState } from "react"
import { RefreshCw, RotateCcw, Search, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useI18n } from "@/lib/i18n"

type Status = "none" | "in_progress" | "submitted" | "auto_submitted" | "abandoned"
type UserRow = {
  id: number; full_name: string; email: string; phone: string; department: string
  created_at: string | null; last_login_at: string | null
  test_status: Status; correct_count: number | null; total_questions: number | null; score_percent: number | null
}
type Confirm =
  | { kind: "one"; user: UserRow }
  | { kind: "reset"; user: UserRow }
  | { kind: "selected" }
  | { kind: "all" }

/* ---- kichik yordamchilar (boshqa fayllarga bog'liq emas) ---- */
async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch("/api/admin" + path, { credentials: "include", headers: { "Content-Type": "application/json" }, ...init })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error((data as { error?: string }).error || "Xatolik yuz berdi")
  return data as T
}
const p2 = (n: number) => String(n).padStart(2, "0")
const fmtDate = (iso: string | null) => {
  if (!iso) return "—"
  const d = new Date(iso)
  return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`
}
const fmtPhone = (p: string) => (/^998\d{9}$/.test(p) ? `+998 ${p.slice(3, 5)} ${p.slice(5, 8)} ${p.slice(8, 10)} ${p.slice(10, 12)}` : `+${p}`)

const STATUS: Record<Status, [string, string]> = {
  none: ["Boshlamagan", "bg-neutral-100 text-neutral-600"],
  in_progress: ["Jarayonda", "bg-blue-100 text-blue-700"],
  submitted: ["Topshirgan", "bg-green-100 text-green-700"],
  auto_submitted: ["Vaqt tugadi", "bg-orange-100 text-orange-700"],
  abandoned: ["Bekor qilingan", "bg-red-100 text-red-700"],
}
const TABS: [string, string][] = [["all", "Hammasi"], ["none", "Boshlamagan"], ["in_progress", "Jarayonda"], ["done", "Topshirgan"]]
const isDone = (s: Status) => s === "submitted" || s === "auto_submitted"

export default function Users() {
  const { t } = useI18n()
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [note, setNote] = useState("")
  const [q, setQ] = useState("")
  const [tab, setTab] = useState("all")
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [confirm, setConfirm] = useState<Confirm | null>(null)
  const [withResults, setWithResults] = useState(true)
  const [word, setWord] = useState("")
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    call<{ users: UserRow[] }>("/users")
      .then((r) => { setUsers(r.users); setError("") })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])
  useEffect(load, [load])

  const rows = useMemo(() => users.filter((u) => {
    const okTab = tab === "all" || (tab === "done" ? isDone(u.test_status) : u.test_status === tab)
    return okTab && `${u.full_name} ${u.email} ${u.phone} ${u.department}`.toLowerCase().includes(q.toLowerCase())
  }), [users, tab, q])

  const count = (f: (u: UserRow) => boolean) => users.filter(f).length
  const allSel = rows.length > 0 && rows.every((r) => sel.has(r.id))
  const toggle = (id: number) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  function open(c: Confirm) { setConfirm(c); setWithResults(true); setWord(""); setError("") }

  async function run() {
    if (!confirm) return
    setBusy(true); setError("")
    try {
      if (confirm.kind === "reset") {
        const r = await call<{ deleted_attempts: number }>(`/users/${confirm.user.id}/reset-test`, { method: "POST" })
        setNote(`${t("Test tiklandi")}: ${r.deleted_attempts}`)
      } else if (confirm.kind === "one") {
        await call(`/users/${confirm.user.id}?with_results=${withResults ? 1 : 0}`, { method: "DELETE" })
        setNote(t("Foydalanuvchi o'chirildi"))
      } else {
        const body = confirm.kind === "all" ? { all: true, confirm: "DELETE", with_results: withResults } : { ids: [...sel], with_results: withResults }
        const r = await call<{ deleted_users: number }>("/users/bulk-delete", { method: "POST", body: JSON.stringify(body) })
        setNote(`${t("O'chirildi")}: ${r.deleted_users}`)
      }
      setSel(new Set()); setConfirm(null); load()
    } catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }

  const needWord = confirm?.kind === "all"
  const canRun = !busy && (!needWord || word === "DELETE")
  const cards = [
    { label: "Jami foydalanuvchilar", v: users.length, cls: "text-neutral-800" },
    { label: "Test topshirganlar", v: count((u) => isDone(u.test_status)), cls: "text-green-600" },
    { label: "Jarayonda", v: count((u) => u.test_status === "in_progress"), cls: "text-blue-600" },
    { label: "Boshlamaganlar", v: count((u) => u.test_status === "none"), cls: "text-orange-500" },
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-neutral-500">{t(c.label)}</p>
            <p className={`mt-1 text-3xl font-bold ${c.cls}`}>{loading ? "…" : c.v}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TABS.map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === id ? "bg-orange-500 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-orange-100"}`}>{t(label)}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={load} className="rounded-xl"><RefreshCw className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`} /> {t("Yangilash")}</Button>
            <Button onClick={() => open({ kind: "all" })} disabled={!users.length} className="rounded-xl bg-red-600 text-white hover:bg-red-700">
              <Trash2 className="mr-2 size-4" /> {t("Hammasini tozalash")}
            </Button>
          </div>
        </div>

        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Ism, pochta, telefon yoki bo'lim...")} className="rounded-xl pl-9" />
        </div>

        {sel.size > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-orange-50 p-3 text-sm">
            <b>{t("Tanlangan")}: {sel.size}</b>
            <Button size="sm" onClick={() => open({ kind: "selected" })} className="rounded-xl bg-red-600 text-white hover:bg-red-700"><Trash2 className="mr-2 size-4" /> {t("Tanlanganlarni o'chirish")}</Button>
            <Button size="sm" variant="ghost" onClick={() => setSel(new Set())}>{t("Bekor qilish")}</Button>
          </div>
        )}

        {error && !confirm && <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{t(error)}</p>}
        {note && <p className="mb-3 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{note}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-neutral-500">
                <th className="py-2 pr-3"><input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? new Set() : new Set(rows.map((r) => r.id)))} className="accent-orange-500" /></th>
                {["Foydalanuvchi", "Pochta", "Telefon", "Test holati", "Natija", "Oxirgi kirish", ""].map((h) => <th key={h} className="py-2 pr-4 font-medium">{t(h)}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className="border-b last:border-0 hover:bg-orange-50/50">
                  <td className="py-3 pr-3"><input type="checkbox" checked={sel.has(u.id)} onChange={() => toggle(u.id)} className="accent-orange-500" /></td>
                  <td className="pr-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">{u.full_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                      <div className="min-w-0"><p className="truncate font-medium">{u.full_name}</p><p className="truncate text-xs text-neutral-500">{u.department}</p></div>
                    </div>
                  </td>
                  <td className="pr-4 text-neutral-600">{u.email}</td>
                  <td className="whitespace-nowrap pr-4 font-mono text-xs">{fmtPhone(u.phone)}</td>
                  <td className="pr-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS[u.test_status][1]}`}>{t(STATUS[u.test_status][0])}</span></td>
                  <td className="pr-4 font-semibold">{isDone(u.test_status) && u.total_questions ? `${u.correct_count}/${u.total_questions}` : "—"}</td>
                  <td className="whitespace-nowrap pr-4 text-xs text-neutral-500">{fmtDate(u.last_login_at)}</td>
                  <td>
                    <div className="flex gap-3">
                      <button onClick={() => open({ kind: "reset", user: u })} disabled={u.test_status === "none"} title={t("Testni tiklash")} className="text-neutral-500 hover:text-orange-500 disabled:opacity-30"><RotateCcw className="size-4" /></button>
                      <button onClick={() => open({ kind: "one", user: u })} title={t("O'chirish")} className="text-neutral-500 hover:text-red-500"><Trash2 className="size-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !rows.length && <p className="py-10 text-center text-sm text-neutral-400">{t("Foydalanuvchilar topilmadi")}</p>}
        </div>
      </div>

      {/* tasdiqlash oynasi */}
      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => !busy && setConfirm(null)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-extrabold">
              {confirm.kind === "reset" ? t("Testni tiklash") : confirm.kind === "all" ? t("Barcha foydalanuvchilarni tozalash") : confirm.kind === "selected" ? `${t("Tanlanganlarni o'chirish")} (${sel.size})` : t("Foydalanuvchini o'chirish")}
            </h3>
            <p className="mt-2 text-sm text-neutral-600">
              {confirm.kind === "reset"
                ? `${confirm.user.full_name} — ${t("hisobi qoladi, faqat testi o'chadi. U testni qaytadan topshira oladi.")}`
                : confirm.kind === "one" ? `${confirm.user.full_name} (${confirm.user.email})`
                : confirm.kind === "all" ? `${t("Bazadagi barcha xodim hisoblari o'chiriladi:")} ${users.length}. ${t("Savollar va sozlamalar saqlanadi.")}`
                : t("Tanlangan xodim hisoblari o'chiriladi.")}
            </p>

            {confirm.kind !== "reset" && (
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-neutral-50 p-4 text-sm">
                <input type="checkbox" checked={withResults} onChange={(e) => setWithResults(e.target.checked)} className="mt-0.5 size-4 accent-orange-500" />
                <span><b>{t("Test natijalarini ham o'chirish")}</b><br /><span className="text-xs text-neutral-500">{t("Belgilanmasa, natijalar reyting va hisobotlarda qoladi, xodim esa qayta ro'yxatdan o'tib testni qaytadan topshirishi mumkin.")}</span></span>
              </label>
            )}

            {needWord && (
              <div className="mt-4">
                <p className="mb-1.5 text-xs text-neutral-500">{t("Tasdiqlash uchun")} <b className="font-mono text-red-600">DELETE</b> {t("deb yozing")}:</p>
                <Input value={word} onChange={(e) => setWord(e.target.value)} placeholder="DELETE" className="rounded-xl font-mono" />
              </div>
            )}

            {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{t(error)}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirm(null)} disabled={busy} className="rounded-xl">{t("Bekor qilish")}</Button>
              <Button onClick={run} disabled={!canRun} className={`rounded-xl text-white ${confirm.kind === "reset" ? "bg-orange-500 hover:bg-orange-600" : "bg-red-600 hover:bg-red-700"}`}>
                {busy ? "..." : confirm.kind === "reset" ? t("Tiklash") : t("O'chirish")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}