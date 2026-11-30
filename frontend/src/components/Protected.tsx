import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { useAuth } from "../lib/auth"

export function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink">
      <div className="size-10 animate-spin rounded-full border-4 border-white/20 border-t-blood" />
    </div>
  )
}

/** Kirmagan foydalanuvchini /login ga yo'naltiradi. Sahifa yangilansa sessiya saqlanadi. */
export default function Protected({ children }: { children: ReactNode }) {
  const { me, loading } = useAuth()
  if (loading) return <Splash />
  if (!me) return <Navigate to="/login" replace />
  return <>{children}</>
}