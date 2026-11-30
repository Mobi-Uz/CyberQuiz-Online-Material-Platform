import { useEffect, useState } from "react"

export const AVATAR_STYLES = [
  "adventurer", "adventurer-neutral", "avataaars", "avataaars-neutral", "big-ears", "big-ears-neutral", "big-ears-plus", "big-smile",
  "bottts", "bottts-neutral", "croodles", "croodles-neutral", "fun-emoji", "thumbs", "toy-face", "lorelei", "lorelei-neutral",
  "micah", "miniavs", "notionists", "notionists-neutral", "open-peeps", "personas", "pixel-art", "pixel-art-neutral",
  "identicon", "initials", "rings", "shapes", "glass",
] as const

export type AvatarStyle = (typeof AVATAR_STYLES)[number]
export const DEFAULT_AVATAR = "bottts"

type AvatarUser = { id?: number | string; email?: string; full_name?: string; avatar?: string }

/**
 * Hamma joyda (sidebar, sozlamalar, reyting, login) AYNAN BIR XIL seed.
 * Reyting jadvalida faqat ism bor, shuning uchun seed ism asosida olinadi.
 */
export function getStableAvatarSeed(user: AvatarUser) {
  return user.full_name?.trim() || user.email?.trim().toLowerCase() || (user.id !== undefined ? String(user.id) : "") || "cyberquiz"
}

function getAvatarUrl(seed: string, style: string) {
  return `https://api.dicebear.com/10.x/${style}/svg?seed=${encodeURIComponent(seed || "cyberquiz")}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc`
}

const initialsOf = (seed: string) => seed.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "CQ"
const warmed = new Set<string>()

/** Avatarlarni oldindan yuklash (masalan, sozlamalardagi ro'yxat uchun). */
export function preloadAvatars(seed: string, styles: readonly string[]) {
  styles.forEach((s) => {
    const u = getAvatarUrl(seed, s)
    if (warmed.has(u)) return
    warmed.add(u)
    const img = new Image(); img.decoding = "async"; img.src = u
  })
}

export function DiceAvatar({ seed, style = DEFAULT_AVATAR, className = "size-10", alt = "" }: { seed: string; style?: string; className?: string; alt?: string }) {
  const safeStyle = AVATAR_STYLES.includes(style as AvatarStyle) ? style : DEFAULT_AVATAR
  const src = getAvatarUrl(seed, safeStyle)
  const round = /\brounded/.test(className) ? "" : "rounded-full"
  const [retry, setRetry] = useState(0)
  const [state, setState] = useState<"load" | "ok" | "fail">("load")

  useEffect(() => { setRetry(0); setState(warmed.has(src) ? "ok" : "load") }, [src])

  // yuklanmasa: bosh harflar bilan gradient
  if (state === "fail")
    return <span role="img" aria-label={alt || seed} className={`grid place-items-center ${round} bg-gradient-to-br from-blood to-[#7a0b16] text-xs font-extrabold text-white ${className}`}>{initialsOf(seed)}</span>

  return (
    <span className={`relative inline-block shrink-0 overflow-hidden ${round} bg-white ${className}`}>
      {state === "load" && <span className="skeleton absolute inset-0" aria-hidden />}
      <img
        src={retry === 0 ? src : `${src}&retry=${retry}`}
        alt={alt}
        draggable={false}
        decoding="async"
        onLoad={() => { warmed.add(src); setState("ok") }}
        onError={() => { if (retry < 2) setRetry((r) => r + 1); else setState("fail") }}
        className={`size-full object-cover transition-opacity duration-300 ${state === "ok" ? "opacity-100" : "opacity-0"}`}
      />
    </span>
  )
}