import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/* The room the system stands in: soft light and a faint floor grid in the same angle as the picture.
   Every place that shows our world uses this one. */
const TILE = 96

export function Stage({ children, className, light = "50% 52%" }: { children?: ReactNode; className?: string; light?: string }) {
  return (
    <div className={cn("relative isolate overflow-hidden", className)} style={{ background: `radial-gradient(ellipse at ${light}, #e8edf5 0%, #f0f3f8 55%, #f5f7fa 100%)` }}>
      <svg className="absolute inset-0 -z-10 size-full text-ink" style={{ maskImage: `radial-gradient(ellipse at ${light}, #000 30%, transparent 78%)` }} fill="none" stroke="currentColor" aria-hidden>
        <defs><pattern id="floor" width={TILE * 2} height={TILE} patternUnits="userSpaceOnUse"><path d={`M0 0L${TILE * 2} ${TILE}M0 ${TILE}L${TILE * 2} 0`} strokeOpacity="0.055" /></pattern></defs>
        <rect width="100%" height="100%" fill="url(#floor)" stroke="none" />
      </svg>
      {children}
    </div>
  )
}
