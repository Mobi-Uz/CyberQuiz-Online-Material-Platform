import { useRef } from "react"
import type { ReactNode, MouseEvent } from "react"

export default function Tilt({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  const move = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current

    if (!el) return

    const rect = el.getBoundingClientRect()

    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5

    el.style.transform = `
      perspective(1200px)
      rotateX(${-y * 2.5}deg)
      rotateY(${x * 2.5}deg)
    `
  }

  const reset = () => {
    if (ref.current) {
      ref.current.style.transform =
        "perspective(1200px) rotateX(0deg) rotateY(0deg)"
    }
  }

  return (
    <div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={reset}
      className={`transform-gpu transition-transform duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none ${className}`}
    >
      {children}
    </div>
  )
}