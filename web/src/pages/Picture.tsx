import { Fragment } from "react"
import { page } from "@/components/site/Layout"
import { System } from "@/components/site/System"
import { scenarios } from "@/data/scenarios"
import { cn } from "@/lib/utils"

/* For review only: the system picture on its own. The four names are working titles; everything else is the example case, word for word. */
const s = scenarios.find((x) => x.id === "commercial-mediation")!
const source = (id: string) => s.evidence.find((e) => e.id === id)!
const quote = source("d4").signal.match(/"(.*)"/)![1]
const file = (name: string) => name.split(/(?<=_)/).map((part, i) => <Fragment key={i}>{part}<wbr /></Fragment>)
/* keeps "24-month" and "non-compete." on one line */
const whole = (text: string) => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))
const weber = s.people.find((p) => p.id === "p3")!

export function Picture() {
  return (
    <main className={cn(page, "py-16")}>
      <System
        answer={
          <div className="rounded-[20px] border border-line bg-white p-5 shadow-[0_1px_2px_rgb(15_18_23/0.05),0_12px_32px_-8px_rgb(15_18_23/0.14)]">
            <p className="text-[14px] leading-[1.4] text-ink-3">{s.question}</p>
            <p className="mt-2 text-[19px] leading-[1.3] font-medium tracking-[-0.014em]">{whole(s.findings[0].title)}</p>
          </div>
        }
        labels={[
          { name: "Originals", proof: <><span className="text-ink">“{quote}”</span><span className="mt-1.5 block text-[13px] text-ink-3">{file(source("d4").source)}</span></> },
          { name: "People", proof: <><span className="text-ink">{weber.name}</span><br />{weber.role}</> },
          { name: "Time", proof: <>{[["10 Nov", "d3"], ["26 Nov", "d4"]].map(([day, id]) => <span key={id} className="mb-1.5 block"><span className="text-ink">{day}</span><span className="block text-[13px] text-ink-3">{file(source(id).source)}</span></span>)}</> },
          { name: "The negotiation" },
        ]}
      />
    </main>
  )
}
