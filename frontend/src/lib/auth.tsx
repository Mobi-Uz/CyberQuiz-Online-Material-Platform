import { createContext, useCallback, useContext, useEffect, useState } from "react"
import type { ReactNode } from "react"
import { api, ApiError } from "./api"
import type { Me } from "./api"

type AuthState = {
  me: Me | null
  loading: boolean
  refresh: () => Promise<void>
  setMe: (m: Me | null) => void
  logout: () => Promise<void>
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try { setMe(await api.me()) }
    catch (e) { if (e instanceof ApiError && e.status === 401) setMe(null) }
  }, [])

  useEffect(() => { void refresh().finally(() => setLoading(false)) }, [refresh])

  const logout = useCallback(async () => {
    await api.logout().catch(() => undefined)
    setMe(null)
  }, [])

  return <Ctx.Provider value={{ me, loading, refresh, setMe, logout }}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error("useAuth faqat AuthProvider ichida ishlaydi")
  return c
}