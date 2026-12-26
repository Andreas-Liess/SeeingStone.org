import { useState } from "react"
import { page } from "@/components/site/Layout"
import { BoundaryPicture, LivePicture, VisitPicture } from "@/components/site/StepPictures"
import { Avatar, Button, FileTile, Segments, Sources } from "@/components/site/ui"
import { scenarios } from "@/data/scenarios"
import { cn } from "@/lib/utils"

/* For review only: every small part on its own, in every state. Built only with "vite build --mode review". */

const COLOURS = [
  { name: "Ink", hex: "#0F1217", use: "Text, main button", on: "18.8 : 1 on white" },
  { name: "Ink 2", hex: "#535B67", use: "Second text", on: "6.9 : 1 on white" },
  { name: "Ink 3", hex: "#646C78", use: "Dates, small print", on: "5.3 : 1 on white" },
  { name: "Line", hex: "#E3E6EA", use: "Edges" },
  { name: "Surface", hex: "#F5F6F8", use: "Quiet areas" },
  { name: "Blue", hex: "#1A56DB", use: "Only what is chosen or can be used", on: "6.2 : 1 on white" },
  { name: "Night", hex: "#04060A", use: "Only behind the universe" },
]
const TYPE = [["t-display", "Display", "80 / 83"], ["t-h1", "Title", "64 / 68"], ["t-h2", "Section", "52 / 57"], ["t-h3", "Step", "26 / 32"], ["t-lead", "Lead", "21 / 32"], ["", "Text", "17 / 26"]]
const STATES = [undefined, "hover", "focus", "pressed"]

function Part({ name, children }: { name: string; children: React.ReactNode }) {
  return <section className="grid gap-6 border-t border-line py-12 lg:grid-cols-[200px_1fr] lg:gap-10"><h2 className="text-[17px] font-medium">{name}</h2><div>{children}</div></section>
}
const tag = "text-[13px] text-ink-3"

export function Components() {
  const [choice, setChoice] = useState("b")
  const mediation = scenarios.find((s) => s.id === "commercial-mediation")!
  return (
    <main className={cn(page, "py-16")}>
      <h1 className="t-h1 mb-12">Components</h1>
      <Part name="Colours">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-7">
          {COLOURS.map((c) => <li key={c.name}><span className="block h-24 rounded-2xl shadow-[inset_0_0_0_1px_rgb(15_18_23/0.08)]" style={{ background: c.hex }} /><p className="mt-3 text-[15px] font-medium">{c.name}</p><p className={tag}>{c.hex}</p><p className={tag}>{c.use}</p>{c.on && <p className={tag}>{c.on}</p>}</li>)}
        </ul>
      </Part>
      <Part name="Type">
        <ul className="space-y-7">{TYPE.map(([c, name, size]) => <li key={name} className="grid items-baseline gap-2 lg:grid-cols-[130px_1fr]"><span className={tag}>{name}, {size}</span><span className={cn(c, "truncate pb-1")}>Your data. Your people. Your control.</span></li>)}</ul>
      </Part>
      <Part name="Buttons">
        <div className="grid grid-cols-[repeat(4,auto)] justify-start gap-x-8 gap-y-5">
          {["Rest", "Pointer over it", "Reached by keyboard", "Pressed"].map((t) => <span key={t} className={tag}>{t}</span>)}
          {STATES.map((s) => <Button key={`a${s}`} data-show={s}>Explore Features</Button>)}
          {STATES.map((s) => <Button key={`b${s}`} data-show={s} look="line">Security Architecture</Button>)}
          {STATES.map((s) => <span key={`c${s}`}><Button data-show={s} size="md">Get Access</Button></span>)}
        </div>
        <div className="mt-6 inline-grid grid-cols-[repeat(4,auto)] gap-8 rounded-[20px] bg-night p-7">{STATES.map((s) => <Button key={`d${s}`} data-show={s} look="light">Get Access</Button>)}</div>
      </Part>
      <Part name="Choice"><Segments label="Choice" value={choice} onChange={setChoice} options={[{ id: "a", label: "Law firm" }, { id: "b", label: "M&A advisor" }, { id: "c", label: "Mediator" }]} /></Part>
      <Part name="Fields">
        <div className="grid gap-6 sm:grid-cols-3">
          {([["Rest", undefined], ["Pointer over it", "hover"], ["Typing", "focus"]] as const).map(([t, s]) => <label key={t}><span className="field-label">Email Address</span><input className="field" data-show={s} /><span className={cn(tag, "mt-2 block")}>{t}</span></label>)}
        </div>
      </Part>
      <Part name="Sources">
        <div className="grid items-start gap-8 lg:grid-cols-2">
          <Sources sources={mediation.evidence.slice(0, 4)} />
          <div className="flex flex-wrap items-center gap-3">{(["email", "pdf", "calendar", "call", "note"] as const).map((t) => <FileTile key={t} type={t} />)}{mediation.people.slice(1, 5).map((p) => <Avatar key={p.id} name={p.name} />)}</div>
        </div>
      </Part>
      <Part name="Step pictures"><div className="grid gap-6 lg:grid-cols-3"><BoundaryPicture /><VisitPicture /><LivePicture /></div></Part>
    </main>
  )
}
