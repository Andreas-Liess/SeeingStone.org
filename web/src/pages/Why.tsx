import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"
import { Footer, Nav } from "@/components/site/Layout"

const PLANS = [
  {
    name: "For You",
    intro: ["Run Schwerkraft on your Laptop, your contacts, emails, files, notes, and client history."],
    get: [
      "A private database on your device.",
      "Your memory stays with you. Never touches our server.",
      "Intelligence relies on a European, GDPR-compliant LLM with zero central databases.",
    ],
  },
  {
    name: "For Small Teams",
    intro: ["Turn scattered company memory into shared context.", "Clients. Suppliers. Deals. Old threads. Important PDFs.", "Every contact, thread, and agreement feeds one company network."],
    get: [
      "One controlled memory layer for the team.",
      "When employees leave, their relationships and agreements stay with the company.",
      "Your company keeps the database.",
      "Intelligence relies on your Self Hosted OR European, GDPR-compliant LLM with zero central databases.",
    ],
  },
]

const STEPS = [
  { name: "Choose the Boundary", text: "Your data stays local — always. You choose where Schwerkraft’s AI runs: GDPR-compliant EU hosting, your private cloud, or fully on-premise." },
  { name: "We Come to You", text: "Our engineers set it up where your privacy requires it — remotely or on-site." },
  { name: "The Outcome Is Now Live", text: "Your private intelligence layer is active — accessible only to you, under your rules." },
]

export function Why() {
  return (
    <>
      <Nav current="why" />
      <main id="main">
        <section className="relative overflow-hidden" aria-labelledby="why-title">
          <DotPattern width={22} height={22} cr={1.1} className="text-[var(--sage-200)] [mask-image:radial-gradient(ellipse_at_top,white_25%,transparent_70%)]" />
          <div className="relative mx-auto max-w-[1180px] px-5 pt-16 pb-16 sm:px-8 sm:pt-24 lg:pb-24">
            <p className="text-[15px] font-medium text-[var(--sage-600)]">Why Schwerkraft</p>
            <h1 id="why-title" className="mt-4 max-w-4xl text-[34px] leading-[1.15] font-semibold tracking-[-0.025em] sm:text-5xl">
              In today's world, as automation increases, the future points toward a renaissance of the value of human capital—relationships, connections, friends, trust.
            </h1>
            <div className="mt-10 grid max-w-4xl gap-6 text-lg leading-relaxed text-muted-foreground sm:grid-cols-2">
              <p>Schwerkraft lets you remember every detail, making your business partners feel valued, and value you as competent.</p>
              <p><span className="font-semibold text-foreground">Your PC becomes the place where business memory lives.</span> You install the analysis layer on top! Build intelligence around the data you already control.</p>
            </div>
          </div>
        </section>

        <section className="border-t bg-[var(--sage-50)]" aria-label="For you and for small teams">
          <div className="mx-auto grid max-w-[1180px] gap-6 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-24">
            {PLANS.map((p) => (
              <article key={p.name} className="flex flex-col rounded-2xl border bg-white p-7 shadow-[0_1px_2px_rgba(15,29,23,0.04),0_16px_40px_-24px_rgba(15,29,23,0.3)] sm:p-9">
                <h2 className="text-3xl font-semibold tracking-[-0.025em]">{p.name}</h2>
                <div className="mt-4 space-y-1 text-[17px] leading-relaxed text-muted-foreground">{p.intro.map((t) => <p key={t}>{t}</p>)}</div>
                <p className="mt-7 border-t pt-6 text-[15px] font-semibold text-[var(--sage-800)]">What you get</p>
                <ul className="mt-3 space-y-3">
                  {p.get.map((g) => (
                    <li key={g} className="flex gap-3 text-[16px] leading-relaxed">
                      <Check className="mt-1 size-4 shrink-0 text-[var(--sage-600)]" aria-hidden />{g}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="security" className="scroll-mt-20" aria-labelledby="oaas-title">
          <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
            <h2 id="oaas-title" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Outcome as a Service</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">You stay in control. You choose where intelligence runs. We bring the outcome to your infrastructure.</p>
            <ol className="mt-12 grid gap-5 lg:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.name} className="rounded-2xl border p-7">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--sage-100)] text-[15px] font-semibold text-[var(--sage-800)] tabular-nums">{i + 1}</span>
                  <h3 className="mt-5 text-xl font-semibold tracking-[-0.015em]">{s.name}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t bg-[var(--sage-50)]" aria-labelledby="why2-title">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:py-24">
            <div>
              <h2 id="why2-title" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Why</h2>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">Most businesses and individuals already have mountains of wisdom and information lying around. It is buried in inboxes, folders, attachments, PDFs, calendar entries, and old threads. Schwerkraft makes that memory usable again.</p>
            </div>
            <div className="rounded-2xl border bg-white p-7">
              <p className="text-2xl font-semibold tracking-[-0.02em]">Get early access</p>
              <p className="mt-2 text-muted-foreground">Tell us what you want Schwerkraft to remember.</p>
              <Button asChild size="lg" className="mt-6"><a href="/access/">Get Access</a></Button>
            </div>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Database on your device. GDPR compliant." />
    </>
  )
}
