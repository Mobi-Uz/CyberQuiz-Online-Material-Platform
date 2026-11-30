import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion"
import {
  ArrowRight,
  Award,
  BookOpen,
  Bug,
  Check,
  Cloud,
  Code,
  Database,
  Layers,
  Monitor,
  Network,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { LangSwitch, ThemeSwitch } from "../components/Toggles"
import { DiceAvatar } from "../components/Avatar"
import { useAuth } from "../lib/auth"
import { useI18n } from "../lib/i18n"

// TODO: haqiqiy raqam va fikrlar bilan almashtiring (maketdagi qiymatlar namuna)
const USERS = "25,000+"
// Rasm fayllari: `public/hero.png` va `public/sec.png`
const HERO_IMAGE_SRC = `${import.meta.env.BASE_URL}hero.png`
const CTA_BG_SRC = `${import.meta.env.BASE_URL}sec.png`
// YouTube video: "Security Operations Center (SOC) Explained" (IBM Technology)
const SHOWCASE_YOUTUBE_EMBED =
  "https://www.youtube.com/embed/inWWhr5tnEA?rel=0"

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay: delay / 1000,
        ease: SMOOTH_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-extrabold tracking-tight">
      <ShieldCheck
        className="size-8 text-blood transition-transform duration-300 group-hover:scale-110"
        strokeWidth={2.2}
      />
      <span className={`text-xl ${light ? "text-white" : "t-fg"}`}>
        Cyber<span className="text-blood">Quiz</span>
      </span>
    </span>
  )
}

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] text-blood">
    {children}
  </p>
)

/* ---------- Fallback Hero grafikasi (rasm topilmasa ko'rinadi) ---------- */
function HeroArt() {
  return (
    <svg
      viewBox="0 0 1280 640"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full select-none"
      role="img"
      aria-label="CyberQuiz security shield"
    >
      <defs>
        <linearGradient id="hq-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#19070a" />
          <stop offset="45%" stopColor="#09090c" />
          <stop offset="100%" stopColor="#050507" />
        </linearGradient>
        <radialGradient id="hq-red-aura" cx="68%" cy="54%" r="48%">
          <stop offset="0%" stopColor="#ff1e38" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#b91c2c" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#050507" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hq-shield-outer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff4d5a" />
          <stop offset="50%" stopColor="#e11d2e" />
          <stop offset="100%" stopColor="#6e0914" />
        </linearGradient>
        <linearGradient id="hq-shield-inner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b090d" />
          <stop offset="100%" stopColor="#070709" />
        </linearGradient>
        <filter id="hq-glow" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="1280" height="640" fill="url(#hq-bg)" />
      <rect width="1280" height="640" fill="url(#hq-red-aura)" />
      <polygon points="0,0 640,0 440,640 0,640" fill="#ffffff" />

      <g transform="translate(860 150)" filter="url(#hq-glow)">
        <path
          d="M120 0 L225 38 C225 140 205 212 120 272 C35 212 15 140 15 38 Z"
          fill="url(#hq-shield-outer)"
          stroke="#ff8a93"
          strokeWidth="2.5"
        />
        <path
          d="M120 24 L203 54 C203 136 187 192 120 242 C53 192 37 136 37 54 Z"
          fill="url(#hq-shield-inner)"
          stroke="#ff3b4c"
          strokeWidth="2"
        />
        <path
          d="M86 124 L112 150 L158 96"
          fill="none"
          stroke="#ffffff"
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

/* ---------- Hero uchun oddiy va silliq fon ---------- */
function HeroBackground() {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <motion.div
      initial={{ scale: 1.03, opacity: 0.85 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.9, ease: SMOOTH_EASE }}
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {!imgFailed ? (
        <img
          src={HERO_IMAGE_SRC}
          alt=""
          aria-hidden="true"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <HeroArt />
      )}
    </motion.div>
  )
}

/* ---------- Nomi va sarlavhaga ega ixcham YouTube Video bo'limi ---------- */
function VideoShowcaseSection() {
  const { t } = useI18n()

  return (
    <section className="mx-auto max-w-3xl px-6 pb-20">
      <Reveal>
        <div className="mb-6 text-center">
          <div className="flex justify-center">
            <Eyebrow>
              <span>{t("H.vidK")}</span>
              <span className="h-px w-10 bg-blood" />
            </Eyebrow>
          </div>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("H.vidT")}
          </h2>
          <p className="t-mute mx-auto mt-2 max-w-xl text-xs leading-relaxed sm:text-sm">
            {t("H.vidD")}
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-blood/25 bg-[#08080b] p-1.5 shadow-xl shadow-black/20">
          <div className="aspect-video w-full overflow-hidden rounded-xl">
            <iframe
              src={SHOWCASE_YOUTUBE_EMBED}
              title={t("H.vidT")}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </Reveal>
    </section>
  )
}
/* ---------- CTA bo'limi orqa fon rasmi (`public/sec.png`) ---------- */
function CtaBackground() {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {!imgFailed ? (
        <img
          src={CTA_BG_SRC}
          alt=""
          aria-hidden="true"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center opacity-85"
        />
      ) : (
        <svg
          className="h-full w-full opacity-75"
          viewBox="0 0 800 220"
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <linearGradient id="sec-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#09090c" />
              <stop offset="55%" stopColor="#1b070a" />
              <stop offset="100%" stopColor="#38080e" />
            </linearGradient>
          </defs>
          <rect width="800" height="220" fill="url(#sec-grad)" />
          <polyline
            points="0,200 110,130 210,165 340,75 460,145 590,60 710,125 800,80"
            fill="none"
            stroke="#ff2a3c"
            strokeWidth="2.2"
          />
          <polyline
            points="0,215 140,155 260,185 390,115 520,170 650,105 800,145"
            fill="none"
            stroke="#e11d2e"
            strokeOpacity=".55"
            strokeWidth="1.4"
          />
        </svg>
      )}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#060608]/90 via-[#060608]/60 to-[#060608]/75"
        aria-hidden
      />
    </div>
  )
}

/* ---------- Kartalar uchun illyustratsiyalar ---------- */
const IlloMail = () => (
  <svg
    viewBox="0 0 130 120"
    className="h-28 w-32 shrink-0 transition-transform duration-300 group-hover:scale-105"
    aria-hidden
  >
    <path d="M70 0 V30" stroke="#e11d2e" strokeWidth="3" />
    <path
      d="M70 30 a9 9 0 1 0 9 9"
      fill="none"
      stroke="#e11d2e"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <rect
      x="14"
      y="46"
      width="94"
      height="62"
      rx="7"
      fill="#fff"
      stroke="#d4d4d8"
      strokeWidth="2"
    />
    <path
      d="M14 52 L61 86 L108 52"
      fill="none"
      stroke="#d4d4d8"
      strokeWidth="2"
    />
    <path
      d="M92 78 L112 114 H72Z"
      fill="#e11d2e"
      stroke="#fff"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <rect x="90.5" y="90" width="3" height="11" rx="1.5" fill="#fff" />
    <circle cx="92" cy="106" r="1.8" fill="#fff" />
  </svg>
)

const IlloLock = () => (
  <svg
    viewBox="0 0 130 120"
    className="h-28 w-32 shrink-0 transition-transform duration-300 group-hover:scale-105"
    aria-hidden
  >
    <path
      d="M68 52 V38 a20 20 0 0 1 40 0 V52"
      fill="none"
      stroke="#0b0b0e"
      strokeWidth="9"
      strokeLinecap="round"
    />
    <rect x="56" y="50" width="64" height="56" rx="10" fill="#e11d2e" />
    <circle cx="88" cy="74" r="6" fill="#0b0b0e" />
    <rect x="86" y="76" width="4" height="14" rx="2" fill="#0b0b0e" />
    <rect
      x="4"
      y="64"
      width="82"
      height="30"
      rx="8"
      fill="#fff"
      stroke="#0b0b0e"
      strokeWidth="3"
    />
    <text
      x="12"
      y="87"
      fontFamily="monospace"
      fontWeight="700"
      fontSize="22"
      fill="#0b0b0e"
    >
      ***—
    </text>
  </svg>
)

const IlloServer = () => (
  <svg
    viewBox="0 0 130 120"
    className="h-28 w-32 shrink-0 transition-transform duration-300 group-hover:scale-105"
    aria-hidden
  >
    {[10, 42, 74].map((y) => (
      <g key={y}>
        <path
          d={`M14 ${y + 10} L66 ${y} L118 ${y + 10} V${y + 26} L66 ${y + 36} L14 ${y + 26}Z`}
          fill="#0b0b0e"
          stroke="#3a3a44"
        />
        <path
          d={`M14 ${y + 10} L66 ${y + 20} L118 ${y + 10}`}
          fill="none"
          stroke="#3a3a44"
        />
        <circle cx="100" cy={y + 22} r="2.5" fill="#e11d2e" />
        <circle cx="90" cy={y + 20} r="2.5" fill="#e11d2e" />
        <path
          d={`M24 ${y + 20} L56 ${y + 26}`}
          stroke="#e11d2e"
          strokeWidth="2"
        />
      </g>
    ))}
  </svg>
)

const ILLOS = [IlloMail, IlloLock, IlloServer]
const TOPIC_ICONS: LucideIcon[] = [
  ShieldCheck,
  Monitor,
  Code,
  Database,
  Network,
  Bug,
  Cloud,
  Layers,
]

const IconChart = () => (
  <svg
    viewBox="0 0 40 40"
    className="size-10 text-blood"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <rect x="5" y="24" width="7" height="11" />
    <rect x="16" y="16" width="7" height="19" />
    <rect x="27" y="7" width="7" height="28" />
    <path d="M5 14 L15 8 L22 11" />
  </svg>
)

export default function Landing() {
  const { me } = useAuth()
  const { t, raw } = useI18n()
  const go = me?.user ? "/test" : "/login"
  const nav = raw<string[][]>("H.nav")
  const [active, setActive] = useState("top")
  const [tp, setTp] = useState(0)
  const [faq, setFaq] = useState<number | null>(0)
  const [pickedOpt, setPickedOpt] = useState<number>(1)

  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  useEffect(() => {
    const onScroll = () => {
      let cur = "top"
      for (const [id] of nav) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 120) cur = id
      }
      setActive(cur)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [nav])

  const feats = raw<{ t: string; d: string }[]>("H.feats")
  const topics = raw<string[]>("H.topics")
  const FEAT_ICONS = [
    <Award key="a" className="size-10 text-blood" strokeWidth={1.6} />,
    <Layers key="l" className="size-10 text-blood" strokeWidth={1.6} />,
    <IconChart key="c" />,
  ]

  return (
    <div className="t-bg t-fg selection:bg-blood selection:text-white">
      {/* NAV */}
      <header className="t-glass t-line sticky top-0 z-40 border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <a href="#top" aria-label="CyberQuiz" className="group">
            <Brand />
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold lg:flex">
            {nav.map(([id, l]) => (
              <a
                key={id}
                href={`#${id}`}
                className={`relative py-5 transition hover:text-blood ${
                  active === id ? "t-fg" : "t-mute"
                }`}
              >
                {l}
                {active === id && (
                  <motion.span
                    layoutId="navActiveIndicator"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-blood"
                  />
                )}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <ThemeSwitch />
            <Link
              to={go}
              className="t-focus ml-1 flex items-center gap-2 rounded-lg bg-blood px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              {me?.user ? t("nav.center") : t("nav.login")}
            </Link>
          </div>
        </div>
        <div className="h-[2px] w-full bg-black/5 dark:bg-white/10">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-gradient-to-r from-blood via-[#ff4d5a] to-blood"
          />
        </div>
      </header>

      {/* HERO */}
      <section
        id="top"
        className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-[#060608] lg:min-h-[620px]"
      >
        <HeroBackground />
        <div
          className="wire absolute bottom-0 left-0 -z-10 h-44 w-1/2"
          aria-hidden
        />

        <div className="mx-auto grid w-full max-w-[1440px] items-center px-6 pb-24 pt-12 lg:grid-cols-[0.9fr_1.1fr] lg:px-12 lg:pb-28 lg:pt-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: SMOOTH_EASE }}
            className="relative z-10 space-y-6 rounded-2xl bg-white/88 p-6 text-[#0b0b0e] shadow-xl shadow-black/5 backdrop-blur-md lg:max-w-[440px] lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none"
          >
            <Eyebrow>
              {t("H.eyebrow")} <span className="h-px w-12 bg-blood" />
            </Eyebrow>

            <h1 className="text-4xl font-black leading-[1.14] tracking-tight sm:text-5xl lg:text-[3.35rem]">
              <span className="block whitespace-nowrap">{t("H.h1a")}</span>
              <span className="block whitespace-nowrap">
                <span className="text-blood">{t("H.h1b")}</span>
                {t("H.h1c")}
              </span>
            </h1>

            <p className="max-w-md text-[15px] leading-[1.8] text-neutral-600">
              {t("H.sub")}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to={go}
                className="t-focus group inline-flex items-center gap-2.5 rounded-lg bg-blood px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blood/25 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                <Play className="size-4" />
                {t("H.cta1")}
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <a
                href="#platform"
                className="t-focus inline-flex items-center gap-2.5 rounded-lg border border-[#0b0b0e]/25 bg-white px-6 py-3.5 text-sm font-bold text-[#0b0b0e] transition hover:-translate-y-0.5 hover:border-blood hover:text-blood"
              >
                <BookOpen className="size-4" />
                {t("H.cta2")}
              </a>
            </div>

            <div className="flex items-center gap-3.5 pt-2 text-sm">
              <div className="flex -space-x-2.5">
                {["adventurer", "micah", "avataaars"].map((s, i) => (
                  <DiceAvatar
                    key={s}
                    seed={`cq-${i}`}
                    style={s}
                    className="size-8 rounded-full ring-2 ring-white"
                  />
                ))}
              </div>
              <span className="font-extrabold">{USERS}</span>
              <span className="text-xs text-neutral-600">{t("H.users")}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* UCHTA XUSUSIYAT */}
      <div className="relative z-10 mx-auto -mt-12 max-w-6xl px-6 lg:-mt-16">
        <div className="grid divide-y divide-white/15 rounded-2xl border border-white/10 bg-[#0b0b0e]/95 px-4 py-3 text-white shadow-2xl shadow-black/35 backdrop-blur-md md:grid-cols-3 md:divide-x md:divide-y-0 md:py-5">
          {feats.map((f, i) => (
            <div
              key={f.t}
              className="group flex items-center gap-4 rounded-xl px-5 py-4 transition duration-200 hover:bg-white/[0.03] md:py-2"
            >
              <div className="transition-transform duration-300 group-hover:scale-110">
                {FEAT_ICONS[i]}
              </div>
              <div>
                <p className="font-bold transition-colors group-hover:text-[#ff5a66]">
                  {f.t}
                </p>
                <p className="mt-0.5 text-xs text-neutral-400">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PLATFORMA: 3 karta */}
      <section
        id="platform"
        className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20 pt-24"
      >
        <Reveal>
          <div className="grid items-end gap-6 md:grid-cols-[1fr_1fr]">
            <div>
              <span className="mb-5 block h-0.5 w-12 bg-blood" />
              <h2 className="max-w-md text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-[2.7rem]">
                {t("H.s2t")}
              </h2>
            </div>
            <p className="t-mute border-l-2 border-blood pl-6 text-[15px] leading-relaxed md:max-w-md">
              {t("H.s2d")}
            </p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {raw<{ t: string; d: string }[]>("H.cards").map((c, i) => {
            const Illo = ILLOS[i]
            return (
              <Reveal key={c.t} delay={i * 90}>
                <div className="t-surface t-line group relative flex h-full items-center justify-between gap-3 overflow-hidden rounded-2xl border p-6 transition duration-300 hover:-translate-y-1 hover:border-blood hover:shadow-xl hover:shadow-blood/15">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-blood to-[#ff6b76] transition-transform duration-300 group-hover:scale-x-100" />
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xl font-extrabold text-blood">
                      0{i + 1}
                    </span>
                    <h3 className="mt-2 text-xl font-extrabold leading-tight">
                      {c.t}
                    </h3>
                    <p className="t-mute mt-3 text-xs leading-relaxed">{c.d}</p>
                    <Link
                      to={go}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blood"
                    >
                      {t("H.more")}{" "}
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                    </Link>
                  </div>
                  <Illo />
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* NOMI VA SARLAVHAGA EGA IXCHAM VIDEO BO'LIMI */}
      <VideoShowcaseSection />

      {/* QANDAY ISHLAYDI */}
      <section className="t-surface2 relative overflow-hidden py-20">
        <div
          className="wire absolute bottom-0 right-0 h-40 w-1/2"
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1fr_1fr_1.05fr]">
          <Reveal>
            <Eyebrow>{t("H.howK")}</Eyebrow>
            <h2 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-[2.7rem]">
              {t("H.howT")}
            </h2>
            <p className="t-mute mt-5 max-w-xs text-[15px] leading-relaxed">
              {t("H.howD")}
            </p>
          </Reveal>

          <Reveal delay={100}>
            <ol className="relative space-y-9">
              <span
                className="absolute bottom-6 left-[15px] top-6 w-px bg-[var(--fg)] opacity-30"
                aria-hidden
              />
              {raw<{ t: string; d: string }[]>("H.steps").map((s, i) => (
                <li key={s.t} className="group relative flex gap-5">
                  <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-blood text-sm font-bold text-white shadow-md shadow-blood/30 transition-transform duration-200 group-hover:scale-110">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-extrabold">{s.t}</p>
                    <p className="t-mute mt-1 text-sm">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={180}>
            <div className="scope-light rounded-2xl border border-black/5 p-5 shadow-2xl shadow-black/15 transition duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>07 / 20</span>
                <span className="flex items-center gap-1.5 text-blood">
                  <span aria-hidden>◔</span> 18:42
                </span>
              </div>
              <div className="t-surface2 mt-2 h-1.5 overflow-hidden rounded-full">
                <div className="h-full w-[35%] rounded-full bg-blood transition-all duration-300" />
              </div>
              <p className="mt-4 text-sm font-extrabold leading-snug">
                {t("H.qq")}
              </p>
              <ul className="mt-4 space-y-2">
                {raw<string[]>("H.qopts").map((o, i) => {
                  const isSelected = pickedOpt === i
                  return (
                    <li key={o}>
                      <button
                        type="button"
                        onClick={() => setPickedOpt(i)}
                        className={`flex w-full items-center gap-3 rounded-full border px-4 py-2 text-left text-xs font-medium transition duration-200 ${
                          isSelected
                            ? "border-blood bg-blood text-white shadow-sm shadow-blood/30"
                            : "t-line hover:border-blood/50"
                        }`}
                      >
                        <span
                          className={`grid size-4 shrink-0 place-items-center rounded-full text-[9px] font-bold ${
                            isSelected ? "bg-white text-blood" : ""
                          }`}
                        >
                          {isSelected ? (
                            <Check className="size-3" />
                          ) : (
                            "ABCD"[i]
                          )}
                        </span>
                        {o}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* MAVZULAR */}
      <section
        id="topics"
        className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20"
      >
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>{t("H.topK")}</Eyebrow>
              <h2 className="mt-3 text-4xl font-extrabold tracking-tight">
                {t("H.topT")}
              </h2>
            </div>
            <Link
              to={go}
              className="group flex items-center gap-2 text-sm font-bold text-blood"
            >
              {t("H.topAll")}{" "}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {topics.map((x, i) => {
            const I = TOPIC_ICONS[i]
            const on = tp === i
            return (
              <button
                key={x}
                type="button"
                onClick={() => setTp(i)}
                aria-pressed={on}
                className={`t-focus group flex flex-col items-center gap-3 rounded-xl border px-2 py-5 text-center text-[13px] font-bold leading-tight transition duration-200 hover:-translate-y-0.5 ${
                  on
                    ? "border-blood bg-blood/10 shadow-md shadow-blood/10"
                    : "t-surface t-line hover:border-blood/60"
                }`}
              >
                <I
                  className="size-7 text-blood transition-transform duration-200 group-hover:scale-110"
                  strokeWidth={1.7}
                />
                {x}
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={topics[tp]}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: SMOOTH_EASE }}
            className="t-surface t-line mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3 text-xs"
          >
            <span className="flex items-center gap-2 font-bold">
              <Sparkles className="size-4 text-blood" />
              <span>{topics[tp]}</span>
            </span>
            <Link
              to={go}
              className="inline-flex items-center gap-1.5 font-bold text-blood hover:underline"
            >
              {t("H.cta1")} <ArrowRight className="size-3.5" />
            </Link>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* HAMJAMIYAT */}
      <section
        id="community"
        className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-10 px-6 pb-20 lg:grid-cols-[0.8fr_1.2fr]"
      >
        <Reveal>
          <Eyebrow>{t("H.comK")}</Eyebrow>
          <h2 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight">
            {t("H.comT")}
          </h2>
          <p className="t-mute mt-4 max-w-xs text-sm leading-relaxed">
            {t("H.comD")}
          </p>
        </Reveal>
        <div className="grid gap-8 sm:grid-cols-2 lg:border-l lg:pl-8 t-line">
          {raw<{ q: string; n: string; r: string }[]>("H.quotes").map(
            (q, i) => (
              <Reveal key={q.n} delay={i * 100}>
                <div
                  className={`group rounded-2xl p-2 transition duration-200 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] ${
                    i === 1 ? "sm:border-l sm:pl-8 t-line" : ""
                  }`}
                >
                  <span
                    className="inline-block text-5xl font-black leading-none text-blood"
                    aria-hidden
                  >
                    “
                  </span>
                  <p className="-mt-1 text-sm font-semibold leading-relaxed">
                    {q.q}
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    <DiceAvatar
                      seed={q.n}
                      style={i ? "micah" : "adventurer"}
                      className="size-10 rounded-full ring-2 ring-blood/20"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold">{q.n}</p>
                      <p className="t-mute truncate text-[11px]">{q.r}</p>
                    </div>
                    <span className="flex text-blood" aria-label="5/5">
                      {Array.from({ length: 5 }, (_, k) => (
                        <Star key={k} className="size-3.5 fill-current" />
                      ))}
                    </span>
                  </div>
                </div>
              </Reveal>
            ),
          )}
        </div>
      </section>

      {/* CTA (Orqasida `public/sec.png` fon rasmi bilan) */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#060608] px-8 py-12 text-white shadow-2xl shadow-black/25 sm:px-14">
            <CtaBackground />
            <div className="relative z-10 grid items-center gap-6 md:grid-cols-[1fr_auto_auto]">
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                {t("H.ctaA")}
                <br />
                <span className="text-blood">{t("H.ctaB")}</span>
              </h2>
              <p className="max-w-xs border-blood text-sm text-neutral-200 md:border-l md:pl-8">
                {t("H.ctaD")}
              </p>
              <Link
                to={go}
                className="t-focus group inline-flex items-center justify-center gap-2 rounded-lg bg-blood px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blood/35 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                {t("H.cta1")}{" "}
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="mx-auto grid max-w-6xl scroll-mt-20 gap-10 px-6 pb-24 lg:grid-cols-[0.7fr_1.3fr]"
      >
        <Reveal>
          <p className="text-[11px] font-bold tracking-[0.18em] text-blood">
            FAQ
          </p>
          <h2 className="mt-3 max-w-[12ch] text-4xl font-extrabold leading-[1.1] tracking-tight">
            {t("H.faqT")}
          </h2>
        </Reveal>
        <div className="space-y-2.5">
          {raw<{ q: string; a: string }[]>("H.faq").map((f, i) => {
            const open = faq === i
            return (
              <div
                key={f.q}
                className={`t-surface rounded-lg border transition duration-200 ${
                  open
                    ? "border-blood/60 shadow-md shadow-blood/5"
                    : "t-line hover:border-blood/35"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setFaq(open ? null : i)}
                  aria-expanded={open}
                  className="t-focus flex w-full items-center justify-between gap-4 rounded-lg px-5 py-3.5 text-left text-sm font-extrabold"
                >
                  {f.q}
                  <span
                    className={`transition-transform duration-200 ${
                      open ? "rotate-90 text-blood" : ""
                    }`}
                  >
                    {open ? (
                      <X className="size-4 shrink-0 text-blood" />
                    ) : (
                      <Plus className="size-4 shrink-0" />
                    )}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="t-mute px-5 pb-4 text-xs leading-relaxed">
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#0b0b0e] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-6 py-5 text-xs">
          <div className="flex items-center gap-5">
            <Brand light />
            <span className="hidden border-l border-white/20 pl-5 text-neutral-400 md:block">
              {t("H.foot")}
            </span>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-neutral-300">
            {nav.map(([id, l]) => (
              <a
                key={id}
                href={`#${id}`}
                className="transition hover:text-blood"
              >
                {l}
              </a>
            ))}
          </nav>
          <div className="text-right text-neutral-400">
            <p>
              © {new Date().getFullYear()} CyberQuiz. {t("foot.rights")}
            </p>
            <p className="mt-0.5 font-mono text-[10px]">
              by <span className="text-white">DostonCoder</span>{" "}
              <span className="text-blood">//</span> Zero_Trace
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}