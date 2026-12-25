import { useEffect, useRef } from "react"
import { createGravity, galaxy } from "@/lib/gravity"
import { cn } from "@/lib/utils"

type Props = { className?: string; ink: string; brass: string; zoom?: number; offset?: [number, number]; tilt?: number; yaw?: number }

export function GravityField({ className, ink, brass, zoom, offset, tilt, yaw }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const camera = Object.fromEntries(Object.entries({ zoom, offset, tilt, yaw }).filter(([, v]) => v !== undefined))
    const field = createGravity(canvas.current!, { ink, brass, scene: galaxy(camera), density: window.innerWidth < 768 ? 0.5 : 1 })
    return () => field.destroy()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={canvas} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", className)} />
}
