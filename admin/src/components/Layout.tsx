import type { ReactNode } from "react"
import { fmtLongDate, useI18n } from "@/lib/i18n"
import { LangSwitch } from "@/components/ui-bits"
import {
  LayoutDashboard,
  ClipboardList,
  Trophy,
  LogOut,
  ShieldCheck,
  ScrollText,
  Settings,
  ListChecks,
  Users,
} from "lucide-react"

export type Page =
  | "dashboard"
  | "results"
  | "rating"
  | "questions"
  | "logs"
  | "settings"
  | "users"

const nav = [
  { id: "dashboard", icon: LayoutDashboard, label: "Bosh sahifa" },
  { id: "results", icon: ClipboardList, label: "Natijalar" },
  { id: "rating", icon: Trophy, label: "Reyting" },
  { id: "questions", icon: ListChecks, label: "Savollar" },
  { id: "users", icon: Users, label: "Foydalanuvchilar" },
  { id: "logs", icon: ScrollText, label: "Loglar" },
  { id: "settings", icon: Settings, label: "Sozlamalar" },
] as const

const titles: Record<Page, string> = {
  dashboard: "Boshqaruv paneli",
  results: "Natijalar",
  rating: "Reyting",
  questions: "Savollar bazasi",
  logs: "Kirish loglari",
  settings: "Sozlamalar",
  users: "Foydalanuvchilar",
}

export default function Layout({
  page,
  setPage,
  onLogout,
  children,
}: {
  page: Page
  setPage: (p: Page) => void
  onLogout: () => void
  children: ReactNode
}) {
  const { t } = useI18n()

  const hour = new Date().getHours()
  const greet =
    hour < 12
      ? t("Xayrli tong")
      : hour < 18
        ? t("Xayrli kun")
        : t("Xayrli kech")

  const today = fmtLongDate(new Date())

  return (
    <div className="flex min-h-screen gap-4 bg-neutral-100 p-4">
      {/* SIDEBAR */}
      <aside className="sticky top-4 flex h-[calc(100vh-2rem)] w-20 shrink-0 flex-col rounded-3xl bg-white p-4 shadow-sm lg:w-60">
        <div className="flex items-center justify-center gap-3 lg:justify-start">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-orange-500 text-white">
            <ShieldCheck className="size-6" />
          </div>

          <span className="hidden text-lg font-bold lg:block">CyberQuiz</span>
        </div>

        {/* NAVIGATION */}
        <nav className="mt-8 flex flex-1 flex-col gap-2">
          {nav.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              title={t(label)}
              onClick={() => setPage(id)}
              className={`flex h-11 items-center justify-center gap-3 rounded-2xl px-3 text-sm font-medium transition lg:justify-start ${
                page === id
                  ? "bg-orange-500 text-white shadow-md shadow-orange-500/30"
                  : "text-neutral-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              <Icon className="size-5 shrink-0" />
              <span className="hidden lg:inline">{t(label)}</span>
            </button>
          ))}
        </nav>

        {/* LOGOUT */}
        <button
          onClick={onLogout}
          title={t("Chiqish")}
          className="flex h-11 items-center justify-center gap-3 rounded-2xl bg-neutral-100 px-3 text-sm font-medium text-neutral-700 hover:bg-red-50 hover:text-red-600 lg:justify-start"
        >
          <LogOut className="size-5 shrink-0" />
          <span className="hidden lg:inline">{t("Chiqish")}</span>
        </button>
      </aside>

      {/* MAIN */}
      <div className="min-w-0 flex-1 space-y-4">
        <header className="flex items-center justify-between rounded-3xl bg-white px-6 py-4 shadow-sm">
          <div>
            <h1 className="text-lg font-bold">
              {greet}, {t("Admin")} 👋
            </h1>
            <p className="text-xs text-neutral-500">{today}</p>
          </div>

          <div className="flex items-center gap-3">
            <LangSwitch />

            <div className="text-right leading-tight">
              <p className="text-sm font-semibold">{t("Administrator")}</p>
              <p className="text-xs text-neutral-500">{t("Admin")}</p>
            </div>

            <div className="grid size-10 place-items-center rounded-full bg-orange-500 font-bold text-white">
              A
            </div>
          </div>
        </header>

        <h2 className="px-1 text-2xl font-bold">{t(titles[page])}</h2>

        {children}
      </div>
    </div>
  )
}