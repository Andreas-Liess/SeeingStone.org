import { useEffect, useRef, useState } from "react"
import still from "@/assets/galaxies/still.webp"
import { galaxy } from "@/lib/galaxy"
import { cn } from "@/lib/utils"

/* The one galaxy of the site. It turns slowly by itself; on the way down the page we come a little closer to its middle. */
export function Galaxy({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return galaxy(canvas.current!, () => 0.4, () => setFailed(true))
    const pull = () => { const { top, height } = canvas.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, (window.innerHeight - top) / (window.innerHeight + height))) }
    return galaxy(canvas.current!, pull, () => setFailed(true))
  }, [])
  return (
    <div aria-hidden className={cn("relative overflow-hidden bg-night", className)}>
      {failed ? <img src={still} alt="" className="absolute inset-0 size-full object-cover" /> : <canvas ref={canvas} className="absolute inset-0 size-full" />}
    </div>
  )
}
