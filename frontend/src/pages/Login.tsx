import { useEffect, useMemo, useRef, useState } from "react"
import type { FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Fingerprint,
  Lock,
  Mail,
  Phone,
  Shield,
  ShieldAlert,
  Sparkles,
  Terminal,
  User,
} from "lucide-react"

import { api } from "../lib/api"
import { useAuth } from "../lib/auth"
import { useI18n } from "../lib/i18n"

import Logo from "../components/Logo"
import { LangSwitch, ThemeSwitch } from "../components/Toggles"
import { DiceAvatar } from "../components/Avatar"

/* =========================================================
   PHONE FORMAT
========================================================= */

function fmtPhone(v: string) {
  let d = v.replace(/\D/g, "")

  if (d.startsWith("998") && d.length > 3) d = d.slice(3)
  else if ("998".startsWith(d)) d = ""

  d = d.slice(0, 9)

  const parts = [
    d.slice(0, 2),
    d.slice(2, 5),
    d.slice(5, 7),
    d.slice(7, 9),
  ].filter(Boolean)

  return "+998" + (parts.length ? " " + parts.join(" ") : "")
}

/* =========================================================
   CONFIG
========================================================= */

const AVATAR_OPTIONS = [
  { id: "bottts", label: "Cyber Bot", tag: "AI-UNIT" },
  { id: "adventurer", label: "Operative", tag: "FIELD" },
  { id: "fun-emoji", label: "Phantom", tag: "STEALTH" },
  { id: "micah", label: "Architect", tag: "CORE" },
  { id: "avataaars", label: "Agent", tag: "ELITE" },
] as const

/* =========================================================
   MAIN LOGIN
========================================================= */

export default function Login() {
  const nav = useNavigate()
  const { me, loading, setMe } = useAuth()
  const { t, raw } = useI18n()

  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("+998")
  const [name, setName] = useState("")
  const [dept, setDept] = useState("")
  const [needs, setNeeds] = useState(false)
  const [domain, setDomain] = useState("")
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)

  // Avatar default tanlanmagan + Select dropdown holati
  const [avatar, setAvatar] = useState("")
  const [avatarOpen, setAvatarOpen] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    api
      .config()
      .then((c) => setDomain(c.email_domain))
      .catch(() => undefined)
  }, [])

  // Select tashqarisiga bosilganda yopish
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) {
        setAvatarOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [])

  const selectedAvatarObj = useMemo(
    () => AVATAR_OPTIONS.find((item) => item.id === avatar),
    [avatar],
  )

  if (!loading && me) return <Navigate to="/test" replace />

  /* =========================================================
     LOGIN / REGISTER
  ========================================================= */

  async function submit(e: FormEvent) {
    e.preventDefault()

    setBusy(true)
    setErr("")

    try {
      const r = await api.login({
        email,
        phone,
        full_name: needs ? name : undefined,
        department: needs ? dept : undefined,
        avatar: needs ? avatar : undefined,
      })

      if ("needs_profile" in r) {
        setNeeds(true)
        setAvatar("")
        setAvatarOpen(false)
      } else {
        setMe(r)
        nav("/test", { replace: true })
      }
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : t("dlg.err"))
    } finally {
      setBusy(false)
    }
  }

  /* =========================================================
     VALIDATION
  ========================================================= */

  const ready =
    /\S+@\S+\.\S+/.test(email) &&
    phone.length >= 17 &&
    (!needs ||
      (name.trim().length >= 3 &&
        dept.trim().length >= 2 &&
        avatar !== ""))

  /* =========================================================
     UI
  ========================================================= */

  return (
    <main className="t-bg t-fg relative flex min-h-screen flex-col justify-between overflow-x-hidden selection:bg-blood selection:text-white">
      {/* Landing sahifaga mos yumshoq qizil nur (kataksiz) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-24 top-12 h-[340px] w-[520px] rounded-full bg-blood/10 blur-[130px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[480px] rounded-full bg-blood/[0.07] blur-[140px]" />
      </div>

      {/* =================================================
          TOP BAR
      ================================================= */}
      <header className="t-glass t-line sticky top-0 z-30 border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="t-surface t-mute t-focus inline-flex size-9 items-center justify-center rounded-lg border t-line transition hover:border-blood hover:text-blood"
              title={t("lg.back")}
            >
              <ArrowLeft className="size-4" />
            </Link>

            <Link to="/" className="inline-flex items-center">
              <Logo />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="t-surface hidden items-center gap-2 rounded-lg border t-line px-3 py-1.5 font-mono text-[11px] sm:flex">
              <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="t-mute">NODE:</span>
              <span className="font-bold">UZ-01</span>
            </div>
            <LangSwitch />
            <ThemeSwitch />
          </div>
        </div>
        <div className="h-[2px] w-full bg-gradient-to-r from-blood via-[#ff4d5a] to-blood/40" />
      </header>

      {/* =================================================
          CENTER VAULT CONTAINER
      ================================================= */}
      <section className="relative z-10 mx-auto my-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="t-surface overflow-visible rounded-2xl border t-line shadow-2xl shadow-black/15">
          {/* Top Accent Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b t-line bg-black/[0.02] px-6 py-3.5 dark:bg-white/[0.02] sm:px-8">
            <div className="flex items-center gap-2.5">
              <Terminal className="size-4 text-blood" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-blood">
                {needs ? "IDENTITY PROVISIONING" : "ACCESS GATEWAY"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {raw<string[]>("lg.feats")
                .slice(0, 3)
                .map((feat) => (
                  <span
                    key={feat}
                    className="t-bg t-mute hidden items-center gap-1.5 rounded-lg border t-line px-2.5 py-1 text-[11px] font-medium md:inline-flex"
                  >
                    <Check className="size-3 text-blood" />
                    {feat}
                  </span>
                ))}
            </div>
          </div>

          {/* Main Grid Inside Vault */}
          <div className="grid lg:grid-cols-[0.95fr_1.15fr]">
            {/* =============================================
                LEFT COLUMN: DARK CYBER CARD + LIVE ID
            ============================================= */}
            <div className="relative flex flex-col justify-between overflow-hidden border-b border-white/10 bg-[#08080b] p-6 text-white sm:p-8 lg:border-b-0 lg:border-r">
              <div
                className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-blood/20 blur-[90px]"
                aria-hidden
              />

              <div className="relative z-10">
                <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-blood">
                  <Sparkles className="size-3.5" />
                  <span>CYBERQUIZ SECURITY</span>
                  <span className="h-px w-8 bg-blood" />
                </p>

                <h1 className="mt-4 text-3xl font-black leading-[1.12] tracking-tight sm:text-4xl">
                  {t("lg.h")}
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                  Bilim, tezkorlik va xavfsizlik. Shaxsiy identifikatoringiz
                  orqali tizimga kiring va darajangizni sinovdan o‘tkazing.
                </p>
              </div>

              {/* Live Digital Badge */}
              <div className="relative z-10 mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/15 bg-[#0f0f14]">
                      {needs && avatar ? (
                        <DiceAvatar
                          seed={email || name || "CyberQuiz"}
                          style={avatar}
                          className="size-full object-cover"
                        />
                      ) : (
                        <Fingerprint
                          className={`size-7 transition-colors ${
                            ready ? "text-emerald-400" : "text-blood"
                          }`}
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                        {t("lg.card")}
                      </p>
                      <p className="mt-0.5 truncate text-base font-extrabold text-white">
                        {name.trim() || (needs ? t("lg.name") : t("lg.newbie"))}
                      </p>
                      <p className="truncate font-mono text-xs text-neutral-400">
                        {email.trim() || "user@domain.uz"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold ${
                      ready
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-blood/20 text-[#ff6b76]"
                    }`}
                  >
                    {ready ? "READY" : "DRAFT"}
                  </span>
                </div>

                {/* Key-Value Telemetry */}
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-neutral-400">
                      {t("lg.dept")}
                    </span>
                    <span className="mt-0.5 block truncate font-bold text-neutral-100">
                      {dept.trim() || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] uppercase text-neutral-400">
                      {t("lg.phone")}
                    </span>
                    <span className="mt-0.5 block truncate font-mono font-bold text-neutral-100">
                      {phone.length > 4 ? phone : "—"}
                    </span>
                  </div>
                </div>

                {/* Progress line */}
                <div className="mt-4 flex items-center gap-1.5">
                  <div className="h-1 flex-1 rounded-full bg-blood" />
                  <div
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      needs ? "bg-blood" : "bg-white/15"
                    }`}
                  />
                  <div
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      needs && avatar ? "bg-blood" : "bg-white/15"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* =============================================
                RIGHT COLUMN: AUTH FORM
            ============================================= */}
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="mb-6">
                <span className="mb-3 block h-0.5 w-10 bg-blood" />
                <h2 className="text-2xl font-black tracking-tight">
                  {t("lg.title")}
                </h2>
                <p className="t-mute mt-1 text-sm">{t("lg.sub")}</p>
              </div>

              <form onSubmit={submit} className="space-y-4">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                  >
                    {t("lg.email")}
                  </label>
                  <div className="relative">
                    <Mail className="t-mute pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2" />
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoFocus
                      className="t-bg t-fg t-line h-12 w-full rounded-xl border pl-11 pr-4 text-sm font-medium outline-none transition focus:border-blood focus:ring-2 focus:ring-blood/20"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setNeeds(false)
                        setAvatar("")
                        setAvatarOpen(false)
                        setErr("")
                      }}
                      placeholder={domain ? `ism@${domain}` : "name@company.uz"}
                    />
                  </div>
                  {domain && (
                    <p className="t-mute mt-1.5 text-xs">
                      {t("lg.only").replace("{d}", domain)}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                  >
                    {t("lg.phone")}
                  </label>
                  <div className="relative">
                    <Phone className="t-mute pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2" />
                    <input
                      id="phone"
                      type="tel"
                      required
                      inputMode="tel"
                      autoComplete="tel"
                      className="t-bg t-fg t-line h-12 w-full rounded-xl border pl-11 pr-4 font-mono text-sm font-medium outline-none transition focus:border-blood focus:ring-2 focus:ring-blood/20"
                      value={phone}
                      onChange={(e) => setPhone(fmtPhone(e.target.value))}
                      placeholder="+998 90 123 45 67"
                    />
                  </div>
                </div>

                {/* =========================================
                    NEW USER REGISTRATION FIELDS + SELECT
                ========================================= */}
                {needs && (
                  <div className="space-y-4 border-t t-line pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-blood">
                        Yangi profil ma’lumotlari
                      </span>
                      <span className="rounded-md bg-blood/10 px-2 py-0.5 font-mono text-[10px] font-bold text-blood">
                        STEP 02
                      </span>
                    </div>

                    {/* Full Name & Department in 2-col on sm */}
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                          {t("lg.name")}
                        </label>
                        <div className="relative">
                          <User className="t-mute pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2" />
                          <input
                            required
                            minLength={3}
                            autoComplete="name"
                            className="t-bg t-fg t-line h-12 w-full rounded-xl border pl-10 pr-3 text-sm font-medium outline-none transition focus:border-blood focus:ring-2 focus:ring-blood/20"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ism familiya"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                          {t("lg.dept")}
                        </label>
                        <div className="relative">
                          <Building2 className="t-mute pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2" />
                          <input
                            required
                            minLength={2}
                            list="depts"
                            className="t-bg t-fg t-line h-12 w-full rounded-xl border pl-10 pr-3 text-sm font-medium outline-none transition focus:border-blood focus:ring-2 focus:ring-blood/20"
                            value={dept}
                            onChange={(e) => setDept(e.target.value)}
                            placeholder={t("lg.dept")}
                          />
                          <datalist id="depts">
                            {raw<string[]>("lg.depts").map((d) => (
                              <option key={d} value={d} />
                            ))}
                          </datalist>
                        </div>
                      </div>
                    </div>

                    {/* CUSTOM INTERACTIVE AVATAR SELECT DROPDOWN */}
                    <div ref={selectRef} className="relative">
                      <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                        <span>Profil avatari</span>
                        {!avatar && (
                          <span className="font-mono text-[10px] font-semibold text-blood">
                            - Majburiy
                          </span>
                        )}
                      </label>

                      <button
                        type="button"
                        onClick={() => setAvatarOpen((prev) => !prev)}
                        aria-haspopup="listbox"
                        aria-expanded={avatarOpen}
                        className={`t-bg t-focus flex h-14 w-full items-center justify-between rounded-xl border px-3.5 text-left transition-all ${
                          avatarOpen
                            ? "border-blood ring-2 ring-blood/20"
                            : avatar
                              ? "border-blood/60"
                              : "t-line hover:border-blood/50"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {selectedAvatarObj ? (
                            <>
                              <DiceAvatar
                                seed={email || name || "CyberQuiz"}
                                style={selectedAvatarObj.id}
                                className="size-9 shrink-0 rounded-lg border t-line"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold">
                                  {selectedAvatarObj.label}
                                </p>
                                <p className="t-mute font-mono text-[10px]">
                                  STYLE: {selectedAvatarObj.id.toUpperCase()}
                                </p>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="t-surface2 t-line grid size-9 shrink-0 place-items-center rounded-lg border border-dashed">
                                <Sparkles className="size-4 text-blood" />
                              </div>
                              <div>
                                <p className="t-mute text-sm font-medium">
                                  Avatar uslubini tanlang...
                                </p>
                                <p className="t-mute font-mono text-[10px]">
                                  5 TA VARIANT MAVJUD
                                </p>
                              </div>
                            </>
                          )}
                        </div>

                        <ChevronDown
                          className={`t-mute size-4 shrink-0 transition-transform duration-200 ${
                            avatarOpen ? "rotate-180 text-blood" : ""
                          }`}
                        />
                      </button>

                      {/* Dropdown Menu */}
                      {avatarOpen && (
                        <div
                          role="listbox"
                          className="t-bg t-line absolute left-0 right-0 z-50 mt-2 max-h-64 overflow-y-auto rounded-2xl border p-1.5 shadow-2xl"
                        >
                          {AVATAR_OPTIONS.map((opt) => {
                            const isSelected = avatar === opt.id
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => {
                                  setAvatar(opt.id)
                                  setAvatarOpen(false)
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                                  isSelected
                                    ? "bg-blood/10 text-blood"
                                    : "hover:bg-black/5 dark:hover:bg-white/5"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <DiceAvatar
                                    seed={email || name || "CyberQuiz"}
                                    style={opt.id}
                                    className="size-10 shrink-0 rounded-xl border t-line"
                                  />
                                  <div>
                                    <p className="text-sm font-bold">
                                      {opt.label}
                                    </p>
                                    <p className="t-mute font-mono text-[10px]">
                                      {opt.id} · {opt.tag}
                                    </p>
                                  </div>
                                </div>

                                {isSelected && (
                                  <span className="grid size-6 place-items-center rounded-full bg-blood text-white">
                                    <Check className="size-3.5" />
                                  </span>
                                )}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Error */}
                {err && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-xl border border-blood/35 bg-blood/10 px-4 py-3 text-xs font-semibold text-blood"
                  >
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>{err}</span>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={busy || (needs && !avatar)}
                  className="t-focus group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blood px-6 text-sm font-bold text-white shadow-lg shadow-blood/25 transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <span>
                    {busy ? t("lg.busy") : needs ? t("lg.reg") : t("lg.submit")}
                  </span>
                  {!busy && (
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  )}
                </button>

                {/* Privacy note */}
                <div className="t-mute flex items-center justify-center gap-1.5 pt-1 text-xs">
                  <Lock className="size-3.5 text-blood" />
                  <span>{t("lg.priv")}</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          FOOTER
      ================================================= */}
      <footer className="border-t border-white/10 bg-[#0b0b0e] text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs sm:px-6">
          <div className="flex items-center gap-2 font-mono text-neutral-300">
            <Shield className="size-3.5 text-blood" />
            <span>
              by <strong className="text-white">DostonCoder</strong>{" "}
              <span className="text-blood">//</span> Zero_Trace
            </span>
          </div>
          <span className="font-mono text-[11px] text-neutral-400">
            CYBERQUIZ · {new Date().getFullYear()}
          </span>
        </div>
      </footer>
    </main>
  )
}