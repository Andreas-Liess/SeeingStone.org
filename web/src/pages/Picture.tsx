import { Fragment } from "react"
import { page } from "@/components/site/Layout"
import { System } from "@/components/site/System"
import { scenarios } from "@/data/scenarios"
import { cn } from "@/lib/utils"

/* For review only: the system picture on its own. The layer names, the names of the sources and the labels “Philipp?”, “p.weber@…” and “Stefan’s counsel” are working titles; everything else is the example case. */
const s = scenarios.find((x) => x.id === "commercial-mediation")!
const source = (id: string) => s.evidence.find((e) => e.id === id)!
const quote = source("d4").signal.match(/"(.*)"/)![1]
const file = (name: string) => name.split(/(?<=_)/).map((part, i) => <Fragment key={i}>{part}<wbr /></Fragment>)
/* keeps "24-month" and "non-compete." on one line */
const whole = (text: string) => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))

export function Picture() {
  return (
    <main className={cn(page, "py-16")}>
      <System
        answer={
          <div className="rounded-[20px] border border-line bg-white p-5 shadow-[0_1px_2px_rgb(15_18_23/0.05),0_12px_32px_-8px_rgb(15_18_23/0.14)]">
            <p className="text-[14px] leading-[1.4] text-ink-3">{s.question}</p>
            <div className="relative mt-2">
              <p data-a="answer" className="text-[19px] leading-[1.3] font-medium tracking-[-0.014em]">{whole(s.findings[0].title)}</p>
              {/* until the new email has been worked in, there is no answer yet */}
              <div data-a="waiting" className="absolute inset-x-0 top-1.5 space-y-3.5 opacity-0" aria-hidden><div className="h-2.5 w-11/12 rounded-full bg-line" /><div className="h-2.5 w-3/5 rounded-full bg-line" /></div>
            </div>
          </div>
        }
        labels={{
          sources: "What comes in",
          database: { name: "Kept as it came", proof: <div data-a="known-kept"><span className="text-ink">{source("e9").source}</span><br />26 Nov, {source("e9").from}</div> },
          who: "Who is it?",
          says: { name: "What does it say?", proof: <div data-a="known-read"><span className="text-ink">“{quote}”</span><span className="mt-1.5 block text-[13px] text-ink-3 lg:whitespace-nowrap lg:max-xl:text-[11px] lg:max-xl:tracking-[-0.02em] lg:[&_wbr]:hidden">{file(source("d4").source)}</span></div> },
          graph: { name: "What connects them", proof: <>{[["10 Nov", "d3"], ["26 Nov", "d4"]].map(([day, id]) => <span key={id} data-a={id === "d4" ? "known-linked" : undefined} className="mb-1.5 block"><span className="text-ink">{day}</span><span className="block text-[13px] text-ink-3 lg:whitespace-nowrap lg:max-xl:text-[11px] lg:max-xl:tracking-[-0.02em] lg:[&_wbr]:hidden">{file(source(id).source)}</span></span>)}</> },
          negotiation: "The negotiation",
        }}
      />
    </main>
  )
}
