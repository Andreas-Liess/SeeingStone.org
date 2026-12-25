/* Three small pictures of one idea: a boundary, something arriving inside it, and the finished network at work. */
const ring = (count: number, r: number, turn = 0) => Array.from({ length: count }, (_, i) => {
  const a = turn + (i / count) * Math.PI * 2
  return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r] as const
})
const Dots = ({ count, r, size, className }: { count: number; r: number; size: number; className?: string }) => (
  <g className={className}>{ring(count, r).map(([x, y], i) => <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={size} />)}</g>
)

export function StepPicture({ step }: { step: number }) {
  const people = ring(6, 58, 0.4)
  return (
    <svg viewBox="0 0 200 200" aria-hidden className="size-full fill-current">
      {step === 0 && [30, 48, 66, 84].map((r) => r === 66
        ? <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="var(--brass)" strokeWidth="2.5" />
        : <Dots key={r} count={Math.round(r * 1.1)} r={r} size={0.9} className="orbit" />)}
      {step === 0 && <circle cx="100" cy="100" r="9" />}
      {step === 1 && <>
        <circle cx="100" cy="100" r="66" fill="none" stroke="currentColor" strokeWidth="1.2" />
        {[24, 36].map((r) => <Dots key={r} count={Math.round(r * 1.1)} r={r} size={0.9} className="orbit" />)}
        <circle cx="100" cy="100" r="9" />
        <g fill="var(--brass)">{Array.from({ length: 15 }, (_, i) => <circle key={i} cx={(184 - i * 4.6).toFixed(1)} cy={(28 + i * 3.9).toFixed(1)} r={1 + i * 0.07} />)}<circle cx="112" cy="89" r="5" className="arrive" /></g>
      </>}
      {step === 2 && <>
        <circle cx="100" cy="100" r="84" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <g stroke="var(--brass)" strokeWidth="1.4" fill="none">
          {people.map(([x, y], i) => <path key={i} d={`M100 100L${x} ${y}`} />)}
          {[[0, 1], [2, 3], [4, 5], [1, 3]].map(([a, b]) => <path key={`${a}${b}`} d={`M${people[a].join(" ")}L${people[b].join(" ")}`} />)}
        </g>
        {people.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6.5" />)}
        <circle cx="100" cy="100" r="12" />
      </>}
    </svg>
  )
}
