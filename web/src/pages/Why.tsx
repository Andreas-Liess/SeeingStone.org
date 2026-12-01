import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"
import { Footer, Nav } from "@/components/site/Layout"

/* Wording is verbatim from the original site (main: pages/enterprise/index.html). */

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

const card = "rounded-2xl border bg-white shadow-[0_1px_2px_rgba(15,29,23,0.04),0_16px_40px_-24px_rgba(15,29,23,0.3)]"

export function Why() {
  return (
    <>
      <Nav current="why" />
      <main id="main">
        {/* 1 — the quote */}
        <section className="relative overflow-hidden" aria-labelledby="why-title">
          <DotPattern width={22} height={22} cr={1.1} className="text-[var(--sage-200)] [mask-image:radial-gradient(ellipse_at_top,white_25%,transparent_70%)]" />
          <div className="relative mx-auto max-w-[1180px] px-5 py-20 sm:px-8 sm:py-28">
            <div className="max-w-[820px] space-y-8 text-[28px] leading-[1.3] tracking-[-0.02em] sm:text-[38px]">
              <h1 id="why-title" className="font-medium">
                In today's world, as automation increases, the future points toward a renaissance of the value of human capital—relationships, connections, friends, trust.
              </h1>
              <p className="text-muted-foreground">
                Schwerkraft lets you remember every detail, making your business partners feel valued, and value you as competent.
              </p>
            </div>
          </div>
        </section>

        {/* 2 — your PC, for you / for small teams */}
        <section id="security" className="scroll-mt-16 border-t bg-[var(--sage-50)]" aria-labelledby="pc-title">
          <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-28">
            <h2 id="pc-title" className="max-w-4xl text-[32px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-[44px]">
              Your PC becomes the place where business memory lives.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              You install the analysis layer on top!<br />
              Build intelligence around the data you already control.
            </p>
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              {PLANS.map((p) => (
                <article key={p.name} className={`${card} flex flex-col p-7 sm:p-9`}>
                  <h3 className="text-2xl font-semibold tracking-[-0.02em] sm:text-[28px]">{p.name}</h3>
                  <div className="mt-4 space-y-1 text-[17px] leading-relaxed text-muted-foreground">{p.intro.map((t) => <p key={t}>{t}</p>)}</div>
                  <div className="mt-auto pt-8">
                    <p className="border-t pt-6 text-[12px] font-semibold tracking-[0.12em] text-[var(--sage-600)] uppercase">What you get</p>
                    <ul className="mt-4 space-y-3">
                      {p.get.map((g) => (
                        <li key={g} className="flex gap-3 text-[16px] leading-relaxed font-medium">
                          <Check className="mt-1 size-4 shrink-0 text-[var(--sage-600)]" aria-hidden />{g}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3 — outcome as a service */}
        <section className="border-t" aria-labelledby="oaas-title">
          <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <h2 id="oaas-title" className="text-[32px] font-semibold tracking-[-0.03em] sm:text-[44px]">Outcome as a Service</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">You stay in control. You choose where intelligence runs. We bring the outcome to your infrastructure.</p>
            </div>
            <div className="relative mt-16">
            <div aria-hidden className="absolute top-6 right-[16.67%] left-[16.67%] hidden h-px bg-[var(--sage-200)] lg:block" />
            <ol className="relative grid gap-12 lg:grid-cols-3 lg:gap-10">
              {STEPS.map((s, i) => (
                <li key={s.name} className="relative text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-xl border bg-white font-mono text-[16px] text-[var(--sage-800)] tabular-nums shadow-[0_6px_16px_-10px_rgba(15,29,23,0.4)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 text-xl font-semibold tracking-[-0.015em]">{s.name}</h3>
                  <p className="mx-auto mt-2 max-w-[320px] text-[16px] leading-relaxed text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
            </div>
          </div>
        </section>

        {/* 4 — why */}
        <section className="border-t bg-[var(--sage-50)]" aria-labelledby="why2-title">
          <div className="mx-auto grid max-w-[1180px] gap-4 px-5 py-20 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:py-28">
            <h2 id="why2-title" className="pt-2 text-[13px] font-semibold tracking-[0.14em] text-[var(--sage-600)] uppercase">Why</h2>
            <p className="max-w-[760px] text-[22px] leading-[1.5] tracking-[-0.01em] sm:text-[26px]">
              Most businesses and individuals already have mountains of wisdom and information lying around. It is buried in inboxes, folders, attachments, PDFs, calendar entries, and old threads. Schwerkraft makes that memory usable again.
            </p>
          </div>
        </section>

        {/* 5 — get early access */}
        <section className="border-t" aria-labelledby="cta-title">
          <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-28">
            <div className={`${card} mx-auto max-w-2xl overflow-hidden text-center`}>
              <div aria-hidden className="h-1.5 bg-[var(--sage-800)]" />
              <div className="px-7 py-12 sm:px-12">
                <h2 id="cta-title" className="text-[28px] font-semibold tracking-[-0.02em]">Get early access</h2>
                <p className="mt-3 text-lg text-muted-foreground">Tell us what you want Schwerkraft to remember.</p>
                <Button asChild size="lg" className="mt-8"><a href="/access/">Get Access</a></Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Database on your device. GDPR compliant." />
    </>
  )
}
