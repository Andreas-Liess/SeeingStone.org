import { memo, type ReactNode } from "react"
import { BLUE, type Mark } from "@/lib/drawing"
import { EDGE, FALL, HEIGHT, LAYERS, SHADOW } from "@/lib/system"
import { cn } from "@/lib/utils"

const Marks = memo(function Marks({ marks }: { marks: Mark[] }) {
  return <>{marks.map((m, i) => m.text
    ? <text key={i} transform={m.m} fontSize={m.w} fill={m.fill} fontWeight={500}>{m.text}</text>
    : <path key={i} d={m.d} fill={m.fill ?? "none"} stroke={m.stroke} strokeWidth={m.w} strokeDasharray={m.dash} opacity={m.o} strokeLinejoin="round" strokeLinecap="round" />)}</>
})

function Plate({ layer, soft }: { layer: number; soft: string }) {
  return (
    <>
      <path d={SHADOW} transform={`translate(0 ${layer ? 30 : 16})`} fill="#0f1217" opacity={layer ? 0.1 : 0.07} filter={`url(#${soft})`} />
      <Marks marks={LAYERS[layer]} />
    </>
  )
}
const Soft = ({ id }: { id: string }) => <defs><filter id={id} x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="13" /></filter></defs>

/* a piece of the blue line; it ends in a dot where it reaches a page */
function Fall({ from, to, dot }: { from: number; to: number; dot?: boolean }) {
  return (
    <>
      <path d={`M${FALL.x} ${from}V${to}`} stroke="#fff" strokeWidth={6} />
      <path d={`M${FALL.x} ${from}V${to}`} stroke={BLUE} strokeWidth={2.4} />
      {dot && <circle cx={FALL.x} cy={to} r={4.6} fill={BLUE} stroke="#fff" strokeWidth={1.8} />}
    </>
  )
}

export type Label = { name: string; proof?: ReactNode }
type Props = { labels: Label[]; answer: ReactNode; className?: string }

/* wide screens: the four plates above each other, a name on the left, the proof on the right */
const LEFT = 292, RIGHT = 408, HEAD = 176, FOOT = 40, CARD = HEIGHT * -3 + 44
const box = { x: EDGE.left[0] - LEFT, y: -HEAD - HEIGHT * 3, w: EDGE.right[0] - EDGE.left[0] + LEFT + RIGHT, h: EDGE.low + HEIGHT * 3 + HEAD + FOOT }
const px = (x: number) => `${((x - box.x) / box.w) * 100}%`, py = (y: number) => `${((y - box.y) / box.h) * 100}%`

function Stack({ labels, answer }: Props) {
  return (
    <div className="relative">
      <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className="block w-full" aria-hidden>
        <Soft id="soft" />
        {LAYERS.map((_, i) => (
          <g key={i}>
            <g transform={`translate(0 ${-HEIGHT * i})`}><Plate layer={i} soft="soft" /></g>
            <Fall from={i === 3 ? CARD : -HEIGHT * (i + 1) + FALL.foot} to={-HEIGHT * i + FALL.stops[i]} dot={i === 0 || i === 3} />
          </g>
        ))}
        {LAYERS.map((_, i) => (
          <g key={i} stroke="#b4bbc4" strokeWidth={1.4}>
            <path d={`M${box.x} ${EDGE.left[1] - HEIGHT * i}H${EDGE.left[0] - 10}`} />
            {labels[i].proof && <path d={`M${EDGE.right[0] + 10} ${EDGE.right[1] - HEIGHT * i}H${box.x + box.w}`} />}
          </g>
        ))}
      </svg>
      <div className="absolute w-[38%] -translate-y-full xl:w-[32%]" style={{ left: px(FALL.x - 60), top: py(CARD) }}>{answer}</div>
      {[3, 2, 1, 0].map((i) => (
        <div key={i}>
          <p className="t-h3 absolute left-0 -translate-y-full pb-2 max-xl:text-[18px]" style={{ top: py(EDGE.left[1] - HEIGHT * i) }}>{labels[i].name}</p>
          {labels[i].proof && <div className="absolute right-0 pt-3 text-[15px] leading-[1.45] text-ink-2 max-xl:text-[13px]" style={{ left: px(EDGE.right[0] + 12), top: py(EDGE.right[1] - HEIGHT * i) }}>{labels[i].proof}</div>}
        </div>
      ))}
    </div>
  )
}

/* narrow screens: one plate after the other, close up, and the blue line runs through the words between them */
const ZOOM = 610, AT = 0.7
function Column({ labels, answer }: Props) {
  const x = FALL.x - ZOOM * AT, top = EDGE.high - 8, bottom = EDGE.low + 52
  return (
    <div className="-mx-5 overflow-hidden sm:-mx-6">
      <div className="px-5 sm:px-6">{answer}</div>
      {[3, 2, 1, 0].map((i) => (
        <div key={i} className="relative">
          <span aria-hidden className="absolute inset-y-0 bg-blue" style={{ left: `${(AT - 1.2 / ZOOM) * 100}%`, width: `${(2.4 / ZOOM) * 100}%` }} />
          <div className="relative flex min-h-[72px] flex-col justify-end pt-7 pr-6 pl-5 sm:pl-6" style={{ width: `${AT * 100}%` }}>
            <p className="t-h3">{labels[i].name}</p>
            {labels[i].proof && <div className="mt-1.5 text-[15px] leading-[1.45] text-ink-2">{labels[i].proof}</div>}
          </div>
          <svg viewBox={`${x} ${top} ${ZOOM} ${bottom - top}`} className="relative block w-full bg-white" aria-hidden>
            <Soft id={`soft-${i}`} />
            {i > 0 && <Fall from={FALL.foot} to={bottom} />}
            <Plate layer={i} soft={`soft-${i}`} />
            <Fall from={top} to={FALL.stops[i]} dot={i === 0 || i === 3} />
          </svg>
        </div>
      ))}
    </div>
  )
}

export function System({ className, ...props }: Props) {
  return <div className={cn(className)}><div className="max-lg:hidden"><Stack {...props} /></div><div className="lg:hidden"><Column {...props} /></div></div>
}
