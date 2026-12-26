import { useEffect, useRef, useState } from "react"
import { Building2, Cloud, Globe, Laptop, Lock, SlidersHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { RookMark } from "./RookMark"

/* Three small working parts, one for each step. Every word in them is taken from the sentence below the picture. */

/* moves on by itself while it can be seen */
function useTurn(count: number, every: number) {
  const box = useRef<HTMLDivElement>(null)
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let timer = 0
    const seen = new IntersectionObserver(([entry]) => { clearInterval(timer); if (entry.isIntersecting) timer = window.setInterval(() => setTurn((t) => (t + 1) % count), every) }, { threshold: 0.4 })
    seen.observe(box.current!)
    return () => { clearInterval(timer); seen.disconnect() }
  }, [count, every])
  return { box, turn }
}
const frame = "relative flex h-[296px] items-center justify-center overflow-hidden rounded-[20px] bg-surface"

export function BoundaryPicture() {
  const { box, turn } = useTurn(3, 2400)
  const places = [[Globe, "EU hosting"], [Cloud, "Private cloud"], [Building2, "On-premise"]] as const
  return (
    <div ref={box} aria-hidden className={frame}>
      <div className="plate-card relative w-[min(276px,90%)] p-2">
        <span className="absolute inset-x-2 top-2 h-[60px] rounded-[11px] bg-blue-soft shadow-[inset_0_0_0_1.5px_var(--color-blue)] transition-transform duration-500 ease-out-soft" style={{ transform: `translateY(${turn * 60}px)` }} />
        {places.map(([Icon, name], i) => (
          <div key={name} className="relative flex h-[60px] items-center gap-3.5 px-3.5">
            <Icon className={cn("size-5 transition-colors duration-500", i === turn ? "text-blue" : "text-ink-3")} strokeWidth={1.75} />
            <span className="flex-1 text-[15px] font-medium">{name}</span>
            <span className={cn("inline-flex size-[18px] items-center justify-center rounded-full transition-shadow duration-300", i === turn ? "shadow-[inset_0_0_0_5.5px_var(--color-blue)]" : "shadow-[inset_0_0_0_1.5px_#b9c0c9]")} />
          </div>
        ))}
      </div>
    </div>
  )
}

export function VisitPicture() {
  const { box, turn } = useTurn(2, 3000)
  const here = turn === 1
  return (
    <div ref={box} aria-hidden className={cn(frame, "flex-col gap-7")}>
      <div className="relative h-[124px] w-[276px]">
        {/* your side of the boundary */}
        <span className="absolute inset-y-0 right-0 w-[156px] rounded-[20px] border-[1.5px] border-dashed border-[#9aa5b3] bg-white/70" />
        <span className="absolute top-1/2 left-[56px] h-[1.5px] w-[140px] -translate-y-1/2 bg-[#c3cad3] transition-[left,width] duration-700 ease-out-soft" style={here ? { left: 186, width: 24 } : undefined}>
          <i className={cn("absolute top-1/2 size-[7px] -translate-1/2 rounded-full bg-blue", here ? "opacity-0" : "animate-[travel_1.7s_linear_infinite]")} />
        </span>
        <span className="absolute top-1/2 left-0 inline-flex size-14 items-center justify-center rounded-2xl bg-ink text-white shadow-[0_8px_20px_-8px_rgb(15_18_23/0.5)] transition-transform duration-700 ease-out-soft" style={{ transform: `translate(${here ? 134 : 0}px, -50%)` }}><RookMark className="h-[22px] w-auto" /></span>
        <span className="plate-card absolute top-1/2 right-[16px] inline-flex size-14 -translate-y-1/2 items-center justify-center"><Laptop className="size-6" strokeWidth={1.6} /></span>
      </div>
      <div className="segments w-[230px]">
        <span className="plate" style={{ width: "calc((100% - 8px) / 2)", transform: `translateX(${turn * 100}%)` }} />
        {["Remotely", "On-site"].map((t, i) => <span key={t} className={cn("segment h-9 cursor-default text-[14px]", i === turn && "text-ink")}>{t}</span>)}
      </div>
    </div>
  )
}

function Switch() {
  return <span className="relative h-[22px] w-9 rounded-full bg-blue"><i className="absolute top-[3px] right-[3px] size-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.25)]" /></span>
}
export function LivePicture() {
  return (
    <div aria-hidden className={frame}>
      <div className="plate-card w-[min(292px,92%)]">
        <div className="flex items-center gap-3 p-4">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-ink text-white"><RookMark className="h-[17px] w-auto" /></span>
          <span>
            <span className="block text-[15px] leading-[1.35] font-medium">Private intelligence layer</span>
            <span className="flex items-center gap-2 text-[13px] leading-[1.4] text-blue"><span className="relative size-[7px] rounded-full bg-blue"><i className="absolute inset-0 animate-[breathe_2.4s_ease-out_infinite] rounded-full bg-blue" /></span>Active</span>
          </span>
        </div>
        {([[Lock, "Accessible only to you"], [SlidersHorizontal, "Under your rules"]] as const).map(([Icon, text]) => (
          <div key={text} className="flex h-[54px] items-center gap-3 border-t border-line px-4 text-[14px] font-medium"><Icon className="size-[18px] text-ink-3" strokeWidth={1.75} /><span className="flex-1">{text}</span><Switch /></div>
        ))}
      </div>
    </div>
  )
}
