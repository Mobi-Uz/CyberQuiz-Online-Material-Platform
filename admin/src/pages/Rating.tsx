import { useMemo, useState } from "react"
import { api, fmtTime } from "@/lib/api"
import { useI18n } from "@/lib/i18n"
import { useLoad } from "@/lib/hooks"
import { ScoreText, ErrorBox, ExportMenu } from "@/components/ui-bits"
import AttemptDialog from "@/components/AttemptDialog"
import {
  Eye,
  Trophy,
  Medal,
  Users,
  Target,
  Clock3,
  Search,
  ArrowUpDown,
  Sparkles,
  Crown,
  ChevronDown,
} from "lucide-react"

const avatarStyles = ["bottts", "adventurer", "fun-emoji", "micah", "avataaars"]

function getAvatarUrl(name: string, style?: string | null) {
  const selectedStyle = avatarStyles.includes(style || "") ? style : "bottts"
  return `https://api.dicebear.com/9.x/${selectedStyle}/svg?seed=${encodeURIComponent(name)}`
}

type Place = 1 | 2 | 3

const podiumTheme = {
  1: {
    border: "border-amber-200",
    bg: "bg-gradient-to-b from-amber-50 to-white",
    badge: "bg-amber-100 text-amber-700",
    text: "text-amber-600",
    ring: "ring-amber-400",
    medal: "bg-amber-400 text-white",
    progress: "bg-amber-400",
  },
  2: {
    border: "border-slate-200",
    bg: "bg-gradient-to-b from-slate-50 to-white",
    badge: "bg-slate-100 text-slate-600",
    text: "text-slate-600",
    ring: "ring-slate-300",
    medal: "bg-slate-300 text-slate-700",
    progress: "bg-slate-400",
  },
  3: {
    border: "border-orange-200",
    bg: "bg-gradient-to-b from-orange-50 to-white",
    badge: "bg-orange-100 text-orange-700",
    text: "text-orange-600",
    ring: "ring-orange-300",
    medal: "bg-orange-300 text-orange-900",
    progress: "bg-orange-400",
  },
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: any
  label: string
  value: string | number
  sub: string
  color: string
}) {
  return (
    <div className="rounded-2xl border border-[#E9E9EC] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#191919]">
            {value}
          </p>
          <p className="mt-1 truncate text-xs text-gray-400">{sub}</p>
        </div>

        <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}>
          <Icon className="size-[18px]" />
        </div>
      </div>
    </div>
  )
}

function PodiumCard({
  employee,
  place,
  onOpen,
  t,
}: {
  employee: any
  place: Place
  onOpen: (id: number) => void
  t: (key: string) => string
}) {
  const theme = podiumTheme[place]
  const winner = place === 1

  return (
    <div
      className={`group relative flex min-w-0 flex-col items-center rounded-[24px] border ${theme.border} ${theme.bg} p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        winner ? "md:-translate-y-2 md:hover:-translate-y-3" : ""
      }`}
    >
      {winner && (
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-700">
          <Sparkles className="size-3" />
          {t("Chempion")}
        </div>
      )}

      {/* Avatar */}
      <div className="relative mt-3">
        {winner && (
          <div className="absolute -inset-3 rounded-full bg-amber-300/20 blur-xl" />
        )}

        <img
          src={getAvatarUrl(employee.full_name, employee.avatar)}
          alt={employee.full_name}
          className={`relative rounded-full bg-white object-cover ring-2 ${theme.ring} ring-offset-4 ring-offset-white ${
            winner ? "size-[88px]" : "size-[76px]"
          }`}
        />

        <div
          className={`absolute -bottom-2 left-1/2 grid -translate-x-1/2 place-items-center rounded-full shadow-sm ${theme.medal} ${
            winner ? "size-8" : "size-7"
          }`}
        >
          {winner ? (
            <Crown className="size-4" />
          ) : (
            <Medal className="size-3.5" />
          )}
        </div>
      </div>

      {/* Employee info */}
      <div className="mt-4 w-full text-center">
        <p className={`text-[10px] font-bold uppercase tracking-[0.16em] ${theme.text}`}>
          {place === 1
            ? t("1-o'rin")
            : place === 2
              ? t("2-o'rin")
              : t("3-o'rin")}
        </p>

        <h3 className="mt-2 truncate text-base font-bold text-[#191919]">
          {employee.full_name}
        </h3>

        <p className="mt-1 truncate text-xs text-gray-500">
          {employee.department || "—"}
        </p>
      </div>

      {/* Score */}
      <div className="mt-5 flex items-baseline gap-1">
        <span className={`text-4xl font-black tracking-tight ${theme.text}`}>
          {employee.correct_count}
        </span>
        <span className="text-sm text-gray-400">
          /{employee.total_questions ?? 20}
        </span>
      </div>

      <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
        <Target className="size-3.5" />
        <span className="font-semibold text-gray-600">
          {employee.score_percent}%
        </span>
        <span>{t("aniqlik")}</span>
      </div>

      {/* Progress */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full ${theme.progress} transition-all duration-700`}
          style={{
            width: `${Math.min(100, Math.max(0, employee.score_percent || 0))}%`,
          }}
        />
      </div>

      {/* Footer */}
      <div className="mt-4 flex w-full items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Clock3 className="size-3.5" />
          {fmtTime(employee.duration_seconds)}
        </div>

        <button
          onClick={() => onOpen(employee.id)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-gray-500 transition hover:bg-orange-50 hover:text-[#FF6900]"
        >
          <Eye className="size-3.5" />
          {t("Ko'rish")}
        </button>
      </div>
    </div>
  )
}

export default function Rating() {
  const { t } = useI18n()
  const { data, error, loading } = useLoad(api.rating)

  const [openId, setOpenId] = useState<number | null>(null)
  const [search, setSearch] = useState("")
  const [department, setDepartment] = useState("all")
  const [sortBy, setSortBy] = useState("rank")

  const rows = data ?? []

  const departments = useMemo(
    () => Array.from(new Set(rows.map((r) => r.department).filter(Boolean))),
    [rows]
  )

  const topThree = rows.slice(0, 3)

  // Podium: 2nd | 1st | 3rd
  const podiumOrder = [
    { employee: topThree[1], place: 2 as Place },
    { employee: topThree[0], place: 1 as Place },
    { employee: topThree[2], place: 3 as Place },
  ].filter((item) => item.employee)

  const filteredRows = useMemo(() => {
    let result = [...rows]

    if (search.trim()) {
      const q = search.toLowerCase().trim()
      result = result.filter(
        (r) =>
          r.full_name?.toLowerCase().includes(q) ||
          r.department?.toLowerCase().includes(q)
      )
    }

    if (department !== "all") {
      result = result.filter((r) => r.department === department)
    }

    switch (sortBy) {
      case "score":
        result.sort((a, b) => b.correct_count - a.correct_count)
        break
      case "accuracy":
        result.sort((a, b) => b.score_percent - a.score_percent)
        break
      case "time":
        result.sort((a, b) => a.duration_seconds - b.duration_seconds)
        break
      default:
        result.sort((a, b) => a.place - b.place)
    }

    return result
  }, [rows, search, department, sortBy])

  const averageScore = rows.length
    ? Math.round(
        rows.reduce((sum, r) => sum + (r.score_percent || 0), 0) / rows.length
      )
    : 0

  const highestScore = rows.length
    ? Math.max(...rows.map((r) => r.correct_count || 0))
    : 0

  const averageTime = rows.length
    ? Math.round(
        rows.reduce((sum, r) => sum + (r.duration_seconds || 0), 0) /
          rows.length
      )
    : 0

  const nextSort = () => {
    setSortBy((prev) =>
      prev === "rank"
        ? "score"
        : prev === "score"
          ? "accuracy"
          : prev === "accuracy"
            ? "time"
            : "rank"
    )
  }

  const sortLabel =
    sortBy === "rank"
      ? t("Reyting")
      : sortBy === "score"
        ? t("Ball")
        : sortBy === "accuracy"
          ? t("Foiz")
          : t("Vaqt")

  return (
    <div className="min-h-full space-y-5 pb-8 text-[#191919]">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 place-items-center rounded-xl bg-orange-50 text-[#FF6900]">
              <Trophy className="size-[18px]" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#191919]">
              {t("Reyting")}
            </h1>
          </div>

          <p className="mt-1.5 text-sm text-gray-500">
            {t("Eng yuqori natija ko'rsatgan xodimlar")}
          </p>
        </div>

        <ExportMenu kind="rating" excel={false} />
      </div>

      <ErrorBox msg={t(error)} />

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label={t("Ishtirokchilar")}
          value={rows.length}
          sub={t("Quizni yakunlagan xodimlar")}
          color="bg-violet-50 text-violet-600"
        />

        <StatCard
          icon={Target}
          label={t("O'rtacha aniqlik")}
          value={`${averageScore}%`}
          sub={t("Umumiy o'rtacha natija")}
          color="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          icon={Trophy}
          label={t("Eng yuqori ball")}
          value={highestScore}
          sub={t("Eng ko'p to'g'ri javob")}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          icon={Clock3}
          label={t("O'rtacha vaqt")}
          value={fmtTime(averageTime)}
          sub={t("Quiz uchun o'rtacha vaqt")}
          color="bg-sky-50 text-sky-600"
        />
      </div>

      {/* Top 3 podium */}
      {topThree.length > 0 && (
        <section className="overflow-hidden rounded-[24px] border border-[#E9E9EC] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-[#FF6900]">
                <Trophy className="size-4" />
                <span className="text-[10px] font-bold uppercase tracking-[0.16em]">
                  {t("Reyting jadvali")}
                </span>
              </div>

              <h2 className="mt-1 text-xl font-bold text-[#191919]">
                {t("Eng yaxshi ishtirokchilar")}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {t("Eng yuqori natijaga erishgan xodimlar")}
              </p>
            </div>

            <div className="flex w-fit items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-600">
              <Sparkles className="size-3.5" />
              {t("Top 3 xodimlar")}
            </div>
          </div>

          <div className="grid items-stretch gap-3 md:grid-cols-3 md:gap-4">
            {podiumOrder.map(({ employee, place }) => (
              <PodiumCard
                key={employee.id}
                employee={employee}
                place={place}
                onOpen={setOpenId}
                t={t}
              />
            ))}
          </div>
        </section>
      )}

      {/* All rankings */}
      <section className="overflow-hidden rounded-[24px] border border-[#E9E9EC] bg-white shadow-sm">
        {/* Toolbar */}
        <div className="border-b border-gray-100 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h2 className="text-base font-bold text-[#191919]">
                {t("Barcha reytinglar")}
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {t("Barcha ishtirokchilar natijalari")}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("Xodimni qidirish...")}
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-300 focus:ring-2 focus:ring-orange-100 sm:w-[220px]"
                />
              </div>

              {/* Department filter */}
              <div className="relative">
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="h-10 w-full appearance-none rounded-xl border border-gray-200 bg-white px-3 pr-9 text-sm text-gray-600 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100 sm:w-[180px]"
                >
                  <option value="all">{t("Barcha bo'limlar")}</option>

                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-gray-400" />
              </div>

              {/* Sort */}
              <button
                onClick={nextSort}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
              >
                <ArrowUpDown className="size-3.5" />
                {sortLabel}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[800px] text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-[#FAFAFB] text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-gray-400">
                <th className="w-16 px-5 py-3.5">{t("O'rin")}</th>
                <th className="px-4 py-3.5">{t("Xodim")}</th>
                <th className="px-4 py-3.5">{t("Bo'lim")}</th>
                <th className="px-4 py-3.5">{t("To'g'ri")}</th>
                <th className="px-4 py-3.5">{t("Aniqlik")}</th>
                <th className="px-4 py-3.5">{t("Vaqt")}</th>
                <th className="w-14 px-4 py-3.5"></th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-gray-50 transition-colors last:border-0 hover:bg-orange-50/30"
                >
                  {/* Rank */}
                  <td className="px-5 py-3.5">
                    <div
                      className={`grid size-8 place-items-center rounded-lg text-xs font-bold ${
                        r.place === 1
                          ? "bg-amber-100 text-amber-700"
                          : r.place === 2
                            ? "bg-slate-100 text-slate-600"
                            : r.place === 3
                              ? "bg-orange-100 text-orange-700"
                              : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {r.place}
                    </div>
                  </td>

                  {/* Employee */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={getAvatarUrl(r.full_name, r.avatar)}
                        alt={r.full_name}
                        className="size-9 rounded-full border border-gray-100 bg-gray-50"
                      />

                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-800">
                          {r.full_name}
                        </p>

                        {r.place === 1 && (
                          <span className="text-[10px] font-medium text-amber-600">
                            {t("Chempion")}
                          </span>
                        )}
                        {r.place === 2 && (
                          <span className="text-[10px] font-medium text-gray-400">
                            {t("2-o'rin")}
                          </span>
                        )}
                        {r.place === 3 && (
                          <span className="text-[10px] font-medium text-orange-500">
                            {t("3-o'rin")}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Department */}
                  <td className="px-4 py-3.5">
                    <span className="inline-flex max-w-[180px] truncate rounded-lg border border-gray-100 bg-gray-50 px-2.5 py-1 text-xs text-gray-500">
                      {r.department || "—"}
                    </span>
                  </td>

                  {/* Correct answers */}
                  <td className="px-4 py-3.5">
                    <span className="font-bold text-gray-800">
                      {r.correct_count}
                    </span>
                    <span className="ml-1 text-xs text-gray-400">
                      /{r.total_questions ?? 20}
                    </span>
                  </td>

                  {/* Accuracy */}
                  <td className="px-4 py-3.5">
                    <div className="flex min-w-[120px] items-center gap-2.5">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full ${
                            r.score_percent >= 80
                              ? "bg-emerald-400"
                              : r.score_percent >= 50
                                ? "bg-orange-400"
                                : "bg-rose-400"
                          }`}
                          style={{
                            width: `${Math.min(100, Math.max(0, r.score_percent || 0))}%`,
                          }}
                        />
                      </div>

                      <span className="text-xs font-semibold text-gray-600">
                        <ScoreText v={r.score_percent} />
                      </span>
                    </div>
                  </td>

                  {/* Time */}
                  <td className="px-4 py-3.5">
                    <span className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Clock3 className="size-3.5 text-gray-400" />
                      {fmtTime(r.duration_seconds)}
                    </span>
                  </td>

                  {/* View */}
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => setOpenId(r.id)}
                      title={t("Natijani ko'rish")}
                      className="grid size-8 place-items-center rounded-lg text-gray-400 transition hover:bg-orange-50 hover:text-[#FF6900]"
                    >
                      <Eye className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="space-y-2 p-3 md:hidden">
          {filteredRows.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-gray-100 bg-white p-3.5 transition hover:border-orange-200"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${
                    r.place === 1
                      ? "bg-amber-100 text-amber-700"
                      : r.place === 2
                        ? "bg-slate-100 text-slate-600"
                        : r.place === 3
                          ? "bg-orange-100 text-orange-700"
                          : "bg-gray-100 text-gray-500"
                  }`}
                >
                  #{r.place}
                </div>

                <img
                  src={getAvatarUrl(r.full_name, r.avatar)}
                  alt={r.full_name}
                  className="size-10 rounded-full border border-gray-100 bg-gray-50"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {r.full_name}
                  </p>
                  <p className="truncate text-xs text-gray-500">
                    {r.department || "—"}
                  </p>
                </div>

                <button
                  onClick={() => setOpenId(r.id)}
                  className="grid size-9 place-items-center rounded-lg text-gray-400 transition hover:bg-orange-50 hover:text-orange-600"
                  title={t("Natijani ko'rish")}
                >
                  <Eye className="size-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-gray-100 pt-3">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">
                    {t("Ball")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-gray-800">
                    {r.correct_count}
                    <span className="text-xs font-normal text-gray-400">
                      /{r.total_questions ?? 20}
                    </span>
                  </p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">
                    {t("Aniqlik")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-orange-600">
                    {r.score_percent}%
                  </p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">
                    {t("Vaqt")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-gray-700">
                    {fmtTime(r.duration_seconds)}
                  </p>
                </div>
              </div>

              <div className="mt-3 h-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${
                    r.score_percent >= 80
                      ? "bg-emerald-400"
                      : r.score_percent >= 50
                        ? "bg-orange-400"
                        : "bg-rose-400"
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, r.score_percent || 0))}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {!loading && filteredRows.length === 0 && (
          <div className="flex flex-col items-center justify-center px-5 py-16">
            <div className="grid size-14 place-items-center rounded-2xl bg-gray-50 text-gray-400">
              <Search className="size-6" />
            </div>

            <p className="mt-4 text-sm font-medium text-gray-500">
              {rows.length === 0
                ? t("Reyting bo'sh")
                : t("Natija topilmadi")}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              {t("Qidiruv yoki filtrni o'zgartirib ko'ring")}
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-gray-50"
              />
            ))}
          </div>
        )}

        {/* Footer */}
        {!loading && filteredRows.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
            <p className="text-xs text-gray-400">
              {t("Ko'rsatilmoqda")}{" "}
              <span className="font-semibold text-gray-600">
                {filteredRows.length}
              </span>{" "}
              {t("ta xodim")}
            </p>

            <p className="text-[10px] text-gray-400">
              {t("Reyting tartibi izohi")}
            </p>
          </div>
        )}
      </section>

      <AttemptDialog id={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}