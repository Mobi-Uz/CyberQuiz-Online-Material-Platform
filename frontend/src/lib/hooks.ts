import { useEffect, useState } from "react"

export function useCountUp(target: number, ms = 1200) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

/**
 * To'liq anti-cheat: copy/paste, F11, PrintScreen, Win+Shift+S, Mac skrinshotlari,
 * F12/DevTools va oynadan chiqishni (blur) aniqlaydi.
 * Skrinshot olishga urinilganda ekranni vaqtincha yashiradi.
 */
export function useAntiCheat(active: boolean) {
  const [strikes, setStrikes] = useState(0)
  const [notice, setNotice] = useState("")

  // 1. Fullscreen rejimiga o'tish
  useEffect(() => {
    if (!active) return
    const el = document.documentElement
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {})
    }
    const onFsChange = () => {
      if (!document.fullscreenElement && active) {
        setNotice("Fullscreen rejimidan chiqish taqiqlangan!")
        el.requestFullscreen?.().catch(() => {})
      }
    }
    document.addEventListener("fullscreenchange", onFsChange)
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange)
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    }
  }, [active])

  // 2. Tugmalarni bloklash va ekranni yashirish
  useEffect(() => {
    if (!active) return
    let timer = 0
    let last = 0

    const say = (m: string) => {
      setNotice(m)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setNotice(""), 4000)
    }

    // Ekranni vaqtincha yashirish funksiyasi (skrinshotga tushmasligi uchun)
    const hideScreen = () => {
      const overlay = document.createElement("div")
      overlay.id = "anti-cheat-overlay"
      overlay.style.cssText = `
        position: fixed; inset: 0; z-index: 999999; 
        background: #09090b; color: #e11d2e; 
        display: flex; align-items: center; justify-content: center; 
        font-family: sans-serif; font-weight: 900; font-size: 24px;
        letter-spacing: 2px; text-transform: uppercase;
      `
      overlay.innerText = "SKRINSHOT BLOKLANDI"
      document.body.appendChild(overlay)
      setTimeout(() => overlay.remove(), 1500) // 1.5 soniyadan keyin yo'qoladi
    }

    const block = (m: string, hide = false) => (e: Event) => {
      e.preventDefault()
      if (hide) hideScreen()
      say(m)
    }

    const onCopy = block("Nusxa ko'chirish taqiqlangan")
    const onCut = block("Kesib olish taqiqlangan")
    const onPaste = block("Joylashtirish (paste) taqiqlangan")
    const onMenu = block("Sichqonchaning o'ng tugmasi o'chirilgan")
    const onDrag = (e: Event) => e.preventDefault()

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      const mod = e.ctrlKey || e.metaKey
      const shift = e.shiftKey
      const alt = e.altKey

      // Copy/paste/cut/save/print/select-all/view-source
      if (mod && ["c", "v", "x", "a", "p", "s", "u"].includes(k)) {
        e.preventDefault(); say("Bu tugmalar birikmasi test vaqtida taqiqlangan"); return
      }
      // DevTools
      if (e.key === "F12" || (mod && shift && ["i", "j", "c"].includes(k))) {
        e.preventDefault(); say("Dasturchi vositalari taqiqlangan"); return
      }
      // Fullscreen (F11)
      if (e.key === "F11") {
        e.preventDefault(); say("Fullscreen rejimini o'zgartirish taqiqlangan"); return
      }
      // PrintScreen (Windows)
      if (e.key === "PrintScreen" || e.code === "PrintScreen") {
        e.preventDefault();
        navigator.clipboard?.writeText("Ruxsat etilmagan!").catch(() => undefined);
        hideScreen();
        say("Ekranni suratga olish taqiqlangan"); return
      }
      // Win + Shift + S (Windows Snipping Tool)
      if (mod && shift && k === "s") {
        e.preventDefault(); 
        hideScreen();
        say("Skrinshot olish taqiqlangan"); return
      }
      // Win + PrintScreen
      if (e.metaKey && (e.key === "PrintScreen" || e.code === "PrintScreen")) {
        e.preventDefault(); 
        hideScreen();
        say("Skrinshot olish taqiqlangan"); return
      }
      // Alt + PrintScreen
      if (alt && (e.key === "PrintScreen" || e.code === "PrintScreen")) {
        e.preventDefault(); 
        hideScreen();
        say("Skrinshot olish taqiqlangan"); return
      }
      // Mac: Cmd+Shift+3/4/5
      if (e.metaKey && shift && ["3", "4", "5"].includes(k)) {
        e.preventDefault(); 
        hideScreen();
        say("Skrinshot olish taqiqlangan"); return
      }
    }

    // Oynadan chiqishni aniqlash (Win+Shift+S bosilganda tizim oynasi ochiladi va blur beradi)
    const leave = () => {
      const now = Date.now()
      if (now - last < 1500) return
      last = now
      setStrikes((s) => s + 1)
      hideScreen()
      say("Diqqat! Test oynasidan chiqish yoki skrinshot aniqlandi!")
    }
    const onVis = () => { if (document.hidden) leave() }
    const onBlur = () => window.setTimeout(() => {
      if (!(document.activeElement instanceof HTMLIFrameElement)) leave()
    }, 50)

    document.addEventListener("copy", onCopy)
    document.addEventListener("cut", onCut)
    document.addEventListener("paste", onPaste)
    document.addEventListener("contextmenu", onMenu)
    document.addEventListener("dragstart", onDrag)
    document.addEventListener("selectstart", onDrag)
    document.addEventListener("keydown", onKey)
    document.addEventListener("visibilitychange", onVis)
    window.addEventListener("blur", onBlur)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("copy", onCopy)
      document.removeEventListener("cut", onCut)
      document.removeEventListener("paste", onPaste)
      document.removeEventListener("contextmenu", onMenu)
      document.removeEventListener("dragstart", onDrag)
      document.removeEventListener("selectstart", onDrag)
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("visibilitychange", onVis)
      window.removeEventListener("blur", onBlur)
    }
  }, [active])

  return { strikes, notice }
}