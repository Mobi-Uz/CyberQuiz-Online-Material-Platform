import { useMemo, useState } from "react"
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table"

import { api, fmtDate, fmtTime, type Result } from "@/lib/api"
import { useLoad } from "@/lib/hooks"
import { useI18n } from "@/lib/i18n"
import {
  Panel,
  ScoreBar,
  StatusBadge,
  ErrorBox,
  ExportMenu,
} from "@/components/ui-bits"
import AttemptDialog from "@/components/AttemptDialog"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Eye,
  RefreshCw,
  ArrowUpDown,
  Search,
} from "lucide-react"

const tabs = [
  ["all", "Hammasi"],
  ["submitted", "Yakunlangan"],
  ["auto_submitted", "Vaqt tugadi"],
  ["in_progress", "Jarayonda"],
] as const

export default function Results() {
  const { t, lang } = useI18n()
  const { data, error, loading, reload } = useLoad(api.results)

  const [filter, setFilter] = useState("")
  const [tab, setTab] = useState<string>("all")
  const [dept, setDept] = useState("")
  const [openId, setOpenId] = useState<number | null>(null)

  const depts = useMemo(
    () =>
      [...new Set((data ?? []).map((a) => a.department.trim()))].sort(),
    [data],
  )

    const rows = useMemo(
    () =>
      (data ?? []).filter(
        (a) =>
          (tab === "all" || a.status === tab) &&
          (!dept || a.department.trim() === dept),
      ),
    [data, tab, dept],
  )

  const columns = useMemo<ColumnDef<Result>[]>(
  () => [
    {
      header: "№",
      cell: (c) => c.row.index + 1,
      enableSorting: false,
    },
    {
  accessorKey: "full_name",
  header: t("Xodim"),
  cell: (c) => {
    const employee = c.row.original

    return (
      <div className="flex items-center gap-3">
        <img
          src={`https://api.dicebear.com/9.x/${employee.avatar || "bottts"}/svg?seed=${encodeURIComponent(employee.full_name)}`}
          alt={employee.full_name}
          className="size-9 rounded-full bg-neutral-100"
        />
        <span className="font-medium">{employee.full_name}</span>
      </div>
    )
  },
},
    {
      accessorKey: "department",
      header: t("Bo'lim"),
    },
    {
      accessorKey: "correct_count",
      header: t("To'g'ri"),
    },
    {
      accessorKey: "incorrect_count",
      header: t("Noto'g'ri"),
    },
    {
      accessorKey: "score_percent",
      header: t("Natija"),
      cell: (c) => <ScoreBar v={c.getValue<number>()} />,
    },
    {
      accessorKey: "duration_seconds",
      header: t("Vaqt"),
      cell: (c) => fmtTime(c.getValue<number>()),
    },
    {
      accessorKey: "submitted_at",
      header: t("Sana"),
      cell: (c) => fmtDate(c.getValue<string>()),
    },
    {
      accessorKey: "status",
      header: t("Holat"),
      cell: (c) => <StatusBadge status={c.getValue<string>()} />,
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: (c) => (
        <button
          type="button"
          onClick={() => setOpenId(c.row.original.id)}
          className="text-neutral-600 hover:text-orange-500"
        >
          <Eye className="size-4" />
        </button>
      ),
    },
  ],
  [lang],
)

  const table = useReactTable({
    data: rows,
    columns,
    state: {
      globalFilter: filter,
    },
    onGlobalFilterChange: setFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  })

  return (
    <Panel>
      {/* Status tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([id, label]) => {
          const count =
            id === "all"
              ? data?.length ?? 0
              : (data ?? []).filter((a) => a.status === id).length

          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id)
                table.setPageIndex(0)
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                tab === id
                  ? "bg-orange-500 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-orange-100"
              }`}
            >
              {t(label)} <span className="opacity-70">({count})</span>
            </button>
          )
        })}
      </div>

      {/* Search + filters */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />

            <Input
              placeholder={t("Ism yoki bo'lim...")}
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                table.setPageIndex(0)
              }}
              className="w-64 rounded-xl pl-9"
            />
          </div>

          <select
            value={dept}
            onChange={(e) => {
              setDept(e.target.value)
              table.setPageIndex(0)
            }}
            className="h-9 rounded-xl border bg-white px-3 text-sm"
          >
            <option value="">{t("Barcha bo'limlar")}</option>

            {depts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={reload}
            className="rounded-xl"
          >
            <RefreshCw
              className={`mr-2 size-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
            {t("Yangilash")}
          </Button>

          <ExportMenu />
        </div>
      </div>

      <ErrorBox msg={t(error)} />

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr
                key={hg.id}
                className="border-b text-left text-neutral-500"
              >
                {hg.headers.map((h) => (
                  <th key={h.id} className="py-2 pr-4 font-medium">
                    {h.column.getCanSort() ? (
                      <button
                        type="button"
                        className="flex items-center gap-1 whitespace-nowrap"
                        onClick={h.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          h.column.columnDef.header,
                          h.getContext(),
                        )}
                        <ArrowUpDown className="size-3" />
                      </button>
                    ) : (
                      flexRender(
                        h.column.columnDef.header,
                        h.getContext(),
                      )
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows.map((r) => (
              <tr
                key={r.id}
                className="border-b last:border-0 transition hover:bg-orange-50/50"
              >
                {r.getVisibleCells().map((c) => (
                  <td key={c.id} className="py-3 pr-4">
                    {flexRender(
                      c.column.columnDef.cell,
                      c.getContext(),
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && !table.getRowModel().rows.length && (
          <p className="py-10 text-center text-sm text-neutral-400">
            {t("Natijalar topilmadi")}
          </p>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between text-sm text-neutral-500">
        <span>
          {t("Jami")}: {table.getFilteredRowModel().rows.length} ·{" "}
          {t("Sahifa")} {table.getState().pagination.pageIndex + 1} /{" "}
          {Math.max(table.getPageCount(), 1)}
        </span>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            {t("Oldingi")}
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            {t("Keyingi")}
          </Button>
        </div>
      </div>

      {/* Attempt detail dialog */}
      <AttemptDialog
        id={openId}
        onClose={() => setOpenId(null)}
      />
    </Panel>
  )
}