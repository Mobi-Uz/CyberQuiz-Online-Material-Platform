import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { I18nProvider } from "@/lib/i18n"
import Layout, { type Page } from "@/components/Layout"

import Login from "@/pages/Login"
import Dashboard from "@/pages/Dashboard"
import Results from "@/pages/Results"
import Rating from "@/pages/Rating"
import Logs from "@/pages/Logs"
import Questions from "@/pages/Questions"
import SettingsPage from "@/pages/Settings"
import Users from "@/pages/Users"

function Inner() {
  const [auth, setAuth] = useState<boolean | null>(null)
  const [page, setPage] = useState<Page>("dashboard")

  useEffect(() => {
    api.me()
      .then((r) => setAuth(r.is_admin))
      .catch(() => setAuth(false))
  }, [])

  if (auth === null) return null
  if (!auth) return <Login onDone={() => setAuth(true)} />

  return (
    <Layout
      page={page}
      setPage={setPage}
      onLogout={async () => {
        await api.logout()
        setAuth(false)
      }}
    >
      {page === "dashboard" && <Dashboard go={setPage} />}
      {page === "results" && <Results />}
      {page === "rating" && <Rating />}
      {page === "questions" && <Questions />}
      {page === "users" && <Users />}
      {page === "logs" && <Logs />}
      {page === "settings" && <SettingsPage />}
    </Layout>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <Inner />
    </I18nProvider>
  )
}