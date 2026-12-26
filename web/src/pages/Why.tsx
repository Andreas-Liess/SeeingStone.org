import { Check } from "lucide-react"
import { GravityField } from "@/components/site/GravityField"
import { Action, Footer, Nav, wide } from "@/components/site/Layout"
import { StepPicture } from "@/components/site/StepPicture"
import { cn } from "@/lib/utils"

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

const title = "text-[clamp(38px,6vw,104px)] leading-[0.95] tracking-[-0.05em]"

export function Why() {
  return (
    <>
      <Nav current="why" />
      <main id="main">
        {/* 1: the quote */}
        <section className={cn(wide, "pt-36 pb-24 lg:pt-52 lg:pb-44")} aria-labelledby="why-title">
          <h1 id="why-title" className="max-w-[24ch] text-[clamp(34px,5.4vw,96px)] leading-[1] tracking-[-0.048em]">
            In today's world, as automation increases, the future points toward a renaissance of the value of human capital—relationships, connections, friends, trust.
          </h1>
          <p className="mt-14 text-[clamp(21px,2vw,34px)] leading-[1.3] tracking-[-0.02em] text-[var(--sage-600)] lg:mt-24 lg:ml-[50%] lg:pl-4">
            Schwerkraft lets you remember every detail, making your business partners feel valued, and value you as competent.
          </p>
        </section>

        {/* 2: your PC, for you and for small teams */}
        <section id="security" className="relative overflow-hidden bg-[var(--deep)] text-white" aria-labelledby="pc-title">
          <div className="relative flex min-h-[92svh] flex-col justify-end">
            <GravityField dark ink="#dfe9d8" brass="#e0b365" zoom={3.5} offset={[0.36, 0.34]} tilt={-0.78} yaw={0.3} />
            <div className={cn(wide, "relative w-full pt-40 pb-14 lg:pb-20")}>
              <h2 id="pc-title" className={cn(title, "max-w-[15ch]")}>Your PC becomes the place where business memory lives.</h2>
              <p className="mt-8 text-[19px] leading-[1.5] text-white/80 lg:text-[23px]">
                You install the analysis layer on top!<br />
                Build intelligence around the data you already control.
              </p>
            </div>
          </div>
          <div className="grid gap-2 p-2 sm:p-4 sm:pt-0 lg:grid-cols-2 lg:gap-4">
            {PLANS.map((p, i) => (
              <article key={p.name} className={cn("flex flex-col rounded-md p-5 text-foreground sm:p-9", i === 0 ? "bg-white" : "bg-[var(--sage-200)]")}>
                <h3 className="text-[clamp(38px,4.4vw,76px)] leading-[0.95] tracking-[-0.05em]">{p.name}</h3>
                <div className="mt-7 max-w-[46ch] space-y-1 text-[18px] leading-[1.5]">{p.intro.map((t) => <p key={t}>{t}</p>)}</div>
                <div className="mt-auto pt-16 lg:pt-28">
                  <p className="pb-4 text-[16px] text-[var(--sage-600)]">What you get</p>
                  <ul>
                    {p.get.map((g) => (
                      <li key={g} className="flex gap-4 border-t border-[var(--deep)]/15 py-4 text-[18px] leading-[1.45]">
                        <Check className="mt-1 size-[18px] shrink-0 text-[var(--brass)]" aria-hidden />{g}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3: outcome as a service */}
        <section className={cn(wide, "py-24 lg:py-40")} aria-labelledby="oaas-title">
          <h2 id="oaas-title" className={title}>Outcome as a Service</h2>
          <p className="mt-8 max-w-[52ch] text-[19px] leading-[1.5] text-muted-foreground lg:text-[23px]">You stay in control. You choose where intelligence runs. We bring the outcome to your infrastructure.</p>
          <ol className="mt-16 lg:mt-28">
            {STEPS.map((s, i) => (
              <li key={s.name} className="grid items-center gap-x-10 gap-y-5 border-t border-[var(--deep)]/20 py-8 last:border-b sm:grid-cols-[minmax(0,1fr)_200px] lg:grid-cols-[72px_minmax(0,1.25fr)_minmax(0,1fr)_240px] lg:py-10">
                <span className="text-[17px] text-muted-foreground tabular-nums max-lg:hidden">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-[clamp(32px,3.7vw,64px)] leading-[1] tracking-[-0.045em]">{s.name}</h3>
                <p className="max-w-[40ch] text-[18px] leading-[1.5] text-muted-foreground max-lg:row-start-2">{s.text}</p>
                <div className="size-40 text-[var(--sage-800)] sm:row-span-2 sm:size-50 lg:row-span-1 lg:size-60"><StepPicture step={i} /></div>
              </li>
            ))}
          </ol>
        </section>

        {/* 4: why */}
        <section className="bg-[var(--sage-100)]" aria-labelledby="why2-title">
          <div className={cn(wide, "grid gap-6 py-24 lg:grid-cols-[1fr_3fr] lg:py-40")}>
            <h2 id="why2-title" className="text-[19px] lg:pt-3">Why</h2>
            <p className="text-[clamp(25px,3.1vw,54px)] leading-[1.14] tracking-[-0.035em]">
              Most businesses and individuals already have mountains of wisdom and information lying around. It is buried in inboxes, folders, attachments, PDFs, calendar entries, and old threads. Schwerkraft makes that memory usable again.
            </p>
          </div>
        </section>

        {/* 5: get early access */}
        <section className={cn(wide, "flex flex-col gap-12 py-24 lg:flex-row lg:items-end lg:justify-between lg:py-40")} aria-labelledby="cta-title">
          <div>
            <h2 id="cta-title" className={title}>Get early access</h2>
            <p className="mt-6 text-[19px] text-muted-foreground lg:text-[23px]">Tell us what you want Schwerkraft to remember.</p>
          </div>
          <Action href="/access/" className="h-18 gap-16 px-8 text-[20px]">Get Access</Action>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Database on your device. GDPR compliant." />
    </>
  )
}
