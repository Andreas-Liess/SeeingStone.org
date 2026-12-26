import { useEffect, useRef } from "react"
import { createUniverse, opening, type Scene } from "@/lib/universe"
import { cn } from "@/lib/utils"

/* The universe as a still backdrop. `alone` shows only the great galaxy. */
export function Universe({ className, camera, alone }: { className?: string; camera?: Partial<Scene>; alone?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const scene = opening(camera)
    if (alone) scene.tones = scene.tones.map((tone, i) => (i ? 0 : tone))
    const universe = createUniverse(canvas.current!, { scene })
    return () => universe.destroy()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={canvas} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full bg-night", className)} />
}
