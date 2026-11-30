import { Play } from "lucide-react"

export const ytId = (v: string) =>
  v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/)?.[1] ?? null
export const ytThumb = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`

/** Kichik ko'rinish: rasm/GIF yoki YouTube muqovasi (play tugmasi bilan). */
export function MediaThumb({ type, url, className = "" }: { type: string; url: string | null; className?: string }) {
  if (!url || type === "none") return null
  const src = type === "youtube" ? ytThumb(url) : url
  return (
    <div className={`relative overflow-hidden bg-neutral-100 ${className}`}>
      <img src={src} alt="" loading="lazy" className="size-full object-cover" />
      {type === "youtube" && (
        <div className="absolute inset-0 grid place-items-center bg-black/25">
          <span className="grid size-12 place-items-center rounded-full bg-red-600 text-white shadow-lg"><Play className="size-5 fill-current" /></span>
        </div>
      )}
    </div>
  )
}

/** To'liq ko'rinish: YouTube pleyer yoki katta rasm. */
export function MediaPlayer({ type, url }: { type: string; url: string | null }) {
  if (!url || type === "none") return null
  if (type === "youtube")
    return (
      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
        <iframe src={`https://www.youtube-nocookie.com/embed/${url}`} title="video" allowFullScreen
          allow="accelerometer; encrypted-media; picture-in-picture" className="size-full" />
      </div>
    )
  return <img src={url} alt="" className="max-h-72 w-full rounded-2xl bg-neutral-50 object-contain" />
}