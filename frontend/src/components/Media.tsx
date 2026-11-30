import { useEffect, useState } from "react"
import { Play, RotateCw } from "lucide-react"
import { useI18n } from "../lib/i18n"

type M = { type?: string; url?: string | null }
const seen = new Set<string>()
const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/** Keyingi savollarning rasm/GIF/YouTube muqovasini oldindan yuklab qo'yadi (brauzer keshiga). */
export function preloadMedia(list: { media_type?: string | null; media_url?: string | null }[]) {
  for (const m of list) {
    const type = m.media_type, url = m.media_url
    if (!url || !type || type === "none" || type === "video") continue
    const src = type === "youtube" ? ytThumb(url) : url
    if (seen.has(src)) continue
    seen.add(src)
    const img = new Image()
    img.decoding = "async"
    img.src = src
  }
}

/** Savol ustidagi rasm / GIF / video / YouTube. */
export default function MediaView({ type, url }: M) {
  const { t } = useI18n()
  const [state, setState] = useState<"load" | "ok" | "err">("load")
  const [play, setPlay] = useState(false)
  const [nonce, setNonce] = useState(0)

  useEffect(() => { setState("load"); setPlay(false); setNonce(0) }, [url, type])

  if (!url || !type || type === "none") return null
  const frame = "relative mb-5 overflow-hidden rounded-2xl t-surface2"

  // YouTube: iframe faqat bosilganda yuklanadi (sahifa ancha tez ochiladi)
  if (type === "youtube")
    return (
      <div className={`${frame} aspect-video bg-black`}>
        {play ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${url}?autoplay=1&rel=0`} title={t("qz.video")}
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen className="size-full" />
        ) : (
          <button onClick={() => setPlay(true)} aria-label={t("qz.play")} className="t-focus group absolute inset-0">
            <img src={ytThumb(url)} alt="" className="size-full object-cover" />
            <span className="absolute inset-0 grid place-items-center bg-black/30 transition group-hover:bg-black/45">
              <span className="grid size-16 place-items-center rounded-full bg-blood text-white shadow-xl transition group-hover:scale-110"><Play className="size-7 translate-x-0.5" fill="currentColor" /></span>
            </span>
          </button>
        )}
      </div>
    )

  if (type === "video")
    return (
      <div className={`${frame} bg-black`}>
        <video src={url} controls playsInline preload="metadata" className="max-h-96 w-full" />
      </div>
    )

  const src = nonce ? `${url}${url.includes("?") ? "&" : "?"}r=${nonce}` : url
  return (
    <div className={`${frame} ${state === "ok" ? "" : "min-h-[200px]"}`}>
      {state === "load" && <div className="skeleton absolute inset-0" aria-hidden />}
      {state === "err" ? (
        <div className="t-mute grid min-h-[200px] place-items-center gap-3 p-6 text-center text-sm">
          <p>{t("qz.mediaErr")}</p>
          <button onClick={() => { setState("load"); setNonce((n) => n + 1) }} className="t-focus flex items-center gap-2 rounded-xl bg-blood px-4 py-2 font-semibold text-white"><RotateCw className="size-4" /> {t("qz.retry")}</button>
        </div>
      ) : (
        <img key={src} src={src} alt="" decoding="async" onLoad={() => setState("ok")} onError={() => setState("err")}
          className={`max-h-80 w-full object-contain transition-opacity duration-300 ${state === "ok" ? "opacity-100" : "opacity-0"}`} />
      )}
    </div>
  )
}