import { useEffect } from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"
import { AuthProvider } from "./lib/auth"
import Protected from "./components/Protected"
import Landing from "./pages/Landing"
import Login from "./pages/Login"
import TestHome from "./pages/TestHome"
import Quiz from "./pages/Quiz"
import Result from "./pages/Result"
import Leaderboard from "./pages/Leaderboard"
import Academy from "./pages/Academy"
import Settings from "./pages/Settings" // <-- YANGI QO'SHILDI

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/test" element={<Protected><TestHome /></Protected>} />
        <Route path="/leaderboard" element={<Protected><Leaderboard /></Protected>} />
        <Route path="/academy" element={<Protected><Academy /></Protected>} />
        <Route path="/quiz" element={<Protected><Quiz /></Protected>} />
        <Route path="/result" element={<Protected><Result /></Protected>} />
        {/* Yangi sahifa: Sozlamalar */}
        <Route path="/settings" element={<Protected><Settings /></Protected>} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}