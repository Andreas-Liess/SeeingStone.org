import { CalendarDays, Check, FileText, Folder, Inbox, Laptop, MessagesSquare, Paperclip, Users, type LucideIcon } from "lucide-react"
import { AppWindow } from "@/components/site/AppWindow"
import { broad, Footer, Nav, page } from "@/components/site/Layout"
import { BoundaryPicture, LivePicture, VisitPicture } from "@/components/site/StepPictures"
import { Stage } from "@/components/site/Stage"
import { ButtonLink } from "@/components/site/ui"
import world from "@/assets/system/world.webp"
import { cn } from "@/lib/utils"

/* Wording is verbatim from the original site (main: pages/enterprise/index.html). */

const PLANS = [
  {
    name: "For You", icon: Laptop,
    intro: ["Run Schwerkraft on your Laptop, your contacts, emails, files, notes, and client history."],
    get: [
      "A private database on your device.",
      "Your memory stays with you. Never touches our server.",
      "Intelligence relies on a European, GDPR-compliant LLM with zero central databases.",
    ],
  },
  {
    name: "For Small Teams", icon: Users,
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
  { name: "Choose the Boundary", picture: BoundaryPicture, text: "Your data stays local — always. You choose where Schwerkraft’s AI runs: GDPR-compliant EU hosting, your private cloud, or fully on-premise." },
  { name: "We Come to You", picture: VisitPicture, text: "Our engineers set it up where your privacy requires it — remotely or on-site." },
  { name: "The Outcome Is Now Live", picture: LivePicture, text: "Your private intelligence layer is active — accessible only to you, under your rules." },
]

/* a word with its small sign in front, kept together on one line */
const Sign = ({ icon: Icon, children }: { icon: LucideIcon; children: string }) => (
  <span className="whitespace-nowrap"><Icon className="mr-[0.22em] inline size-[0.86em] -translate-y-[0.06em] text-blue" strokeWidth={1.9} aria-hidden />{children}</span>
)

export function Why() {
  return (
    <>
      <Nav current="why" />
      <main id="main">
        {/* 1: the quote */}
        <section className={cn(page, "pt-32 pb-20 lg:pt-44 lg:pb-28")} aria-labelledby="why-title">
          <h1 id="why-title" className="max-w-[23em] text-[clamp(32px,3.9vw,56px)] leading-[1.14] font-medium tracking-[-0.03em] text-pretty">
            In today's world, as automation increases, the future points toward a renaissance of the value of human capital—relationships, connections, friends, trust.
          </h1>
          <p className="t-lead mt-8 max-w-[34em]">Schwerkraft lets you remember every detail, making your business partners feel valued, and value you as competent.</p>
        </section>

        {/* 2: your PC, for you and for small teams */}
        <section id="security" className="bg-surface py-20 lg:py-28" aria-labelledby="pc-title">
          <div className={cn(page, "text-center")}>
            <h2 id="pc-title" className="t-h2 mx-auto max-w-[16em]">Your PC becomes the place where business memory lives.</h2>
            <p className="t-lead mt-5">
              You install the analysis layer on top!<br />
              Build intelligence around the data you already control.
            </p>
          </div>
          <div className={cn(broad, "mt-12 lg:mt-16")}>
            {/* a screen, with the program open on it */}
            <div className="mx-auto max-w-[1200px] rounded-[22px] bg-[#0b0d11] p-1.5 shadow-[0_0_0_1px_#23272e,0_48px_96px_-40px_rgb(15_18_23/0.45)] sm:rounded-[30px] sm:p-3">
              <Stage className="rounded-[17px] px-2.5 py-6 sm:rounded-[20px] sm:px-10 sm:py-14 lg:px-20 lg:py-[72px]"><AppWindow className="relative" /></Stage>
            </div>
          </div>
          <div className={cn(page, "mt-16 grid gap-5 lg:mt-24 lg:grid-cols-2 lg:gap-6")}>
            {PLANS.map((p) => (
              <article key={p.name} className="row-span-4 grid grid-rows-subgrid gap-0 rounded-[24px] bg-white p-7 sm:p-10">
                <span className="inline-flex size-12 items-center justify-center rounded-[14px] bg-blue-soft text-blue"><p.icon className="size-6" strokeWidth={1.6} aria-hidden /></span>
                <h3 className="mt-6 text-[clamp(26px,2.4vw,34px)] leading-[1.15] font-medium tracking-[-0.022em]">{p.name}</h3>
                <div className="mt-4 max-w-[30em] text-ink-2">{p.intro.map((t) => <p key={t}>{t}</p>)}</div>
                <div className="pt-9">
                  <p className="border-t border-line pt-6 text-[15px] font-medium">What you get</p>
                  <ul className="mt-4 space-y-3.5">
                    {p.get.map((g) => (
                      <li key={g} className="flex gap-3 text-[16px] leading-[1.5] text-ink-2"><Check className="mt-[3px] size-[18px] shrink-0 text-blue" strokeWidth={2.25} aria-hidden />{g}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3: outcome as a service */}
        <section className={cn(page, "py-20 lg:py-32")} aria-labelledby="oaas-title">
          <div className="mx-auto max-w-[44em] text-center">
            <h2 id="oaas-title" className="t-h2">Outcome as a Service</h2>
            <p className="t-lead mt-5 text-balance">You stay in control. You choose where intelligence runs. We bring the outcome to your infrastructure.</p>
          </div>
          <ol className="mt-12 grid gap-x-6 gap-y-14 lg:mt-16 lg:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.name}>
                <s.picture />
                <h3 className="t-h3 mt-7">{s.name}</h3>
                <p className="mt-2.5 text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4: why */}
        <section className={cn(page, "pb-20 lg:pb-32")} aria-labelledby="why2-title">
          <div className="grid gap-5 border-t border-line pt-14 lg:grid-cols-[1fr_3fr] lg:pt-20">
            <h2 id="why2-title" className="t-h3">Why</h2>
            <p className="text-[clamp(23px,2.5vw,36px)] leading-[1.36] tracking-[-0.02em]">
              Most businesses and individuals already have mountains of wisdom and information lying around. It is buried in <Sign icon={Inbox}>inboxes,</Sign> <Sign icon={Folder}>folders,</Sign> <Sign icon={Paperclip}>attachments,</Sign> <Sign icon={FileText}>PDFs,</Sign> <Sign icon={CalendarDays}>calendar entries,</Sign> and <Sign icon={MessagesSquare}>old threads.</Sign> Schwerkraft makes that memory usable again.
            </p>
          </div>
        </section>

        {/* 5: get early access */}
        <section className={cn(broad, "pb-6")} aria-labelledby="cta-title">
          <Stage light="72% 50%" className="rounded-[24px]">
            <div className="relative px-7 pt-14 sm:px-14 lg:px-24 lg:py-36">
              <h2 id="cta-title" className="t-h2">Get early access</h2>
              <p className="t-lead mt-4">Tell us what you want Schwerkraft to remember.</p>
              <ButtonLink href="/access/" className="mt-9">Get Access</ButtonLink>
            </div>
            {/* the knowledge graph from close by */}
            <div className="relative h-56 sm:h-96 max-lg:overflow-hidden max-lg:mask-t-from-80% lg:mask-b-from-75% lg:absolute lg:inset-y-0 lg:right-0 lg:-z-[1] lg:h-auto lg:w-[56%] xl:w-[60%]">
              <img src={world} alt="" loading="lazy" className="absolute top-1/2 left-1/2 w-[170%] max-w-none -translate-x-[51.8%] -translate-y-[41.5%]" />
            </div>
          </Stage>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Database on your device. GDPR compliant." />
    </>
  )
}
