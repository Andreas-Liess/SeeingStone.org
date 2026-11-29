import { ListChecks, Network, Radar, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"
import { cn } from "@/lib/utils"
import { Demo } from "@/components/site/Demo"
import { Footer, Nav } from "@/components/site/Layout"

const FEATURES = [
  { Icon: Search, name: "Search", line: "Find any person, file, promise, or thread in seconds." },
  { Icon: Network, name: "People Graph", line: "See who knows whom, and why it matters." },
  { Icon: Radar, name: "Signals", line: "Pull out dates, tasks, IDs, and promises." },
  { Icon: ListChecks, name: "Next Actions", line: "Prep meetings. Draft follow-ups. Catch what slipped." },
]

export function Home() {
  return (
    <>
      <Nav current="home" />
      <main id="main">
        {/* Hero + the one demo: the product is the picture */}
        <section className="relative overflow-hidden" aria-labelledby="hero-title">
          <DotPattern width={22} height={22} cr={1.1}
            className={cn("text-[var(--sage-200)] [mask-image:radial-gradient(ellipse_at_top,white_25%,transparent_72%)]")} />
          <div className="relative mx-auto max-w-[1180px] px-5 pt-12 pb-20 sm:px-8 sm:pt-16 lg:pb-28">
            <div className="mx-auto max-w-3xl text-center">
              <h1 id="hero-title" className="text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[64px]">
                Intelligence without surrendering your data.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                When employees leave, their relationships and agreements stay with you. Schwerkraft finds the relationships hidden in your emails and documents, keeping 100% of your data on your own servers.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg"><a href="#features">Explore Features</a></Button>
                <Button asChild size="lg" variant="outline"><a href="/why/#security">Security Architecture</a></Button>
              </div>
            </div>
            <div className="mt-10 sm:mt-12">
              <Demo />
            </div>
          </div>
        </section>

        {/* The people layer */}
        <section className="border-t bg-[var(--sage-50)]" aria-labelledby="layer-title">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-28">
            <div>
              <p className="text-[15px] font-medium text-[var(--sage-600)]">The people layer</p>
              <h2 id="layer-title" className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Your business already has the answers.</h2>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">They are buried in emails, PDFs, attachments, and old threads.</p>
              <p className="mt-2 text-lg leading-relaxed text-muted-foreground">Schwerkraft pulls them together and links every useful detail to a person.</p>
            </div>
            <div className="flex flex-col justify-between gap-8">
              <ul className="space-y-1 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                <li>Who said what.</li>
                <li>Who promised what.</li>
                <li>What changed.</li>
                <li>What to do next.</li>
              </ul>
              <div className="rounded-2xl border bg-white p-6 shadow-[0_1px_2px_rgba(15,29,23,0.04),0_12px_32px_-20px_rgba(15,29,23,0.25)]">
                <p className="text-[15px] font-semibold text-[var(--sage-800)]">Your data stays yours</p>
                <p className="mt-2 text-[17px] leading-relaxed text-foreground">Your database lives on your device. We do not access it. GDPR compliant.</p>
                <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">You choose where Schwerkraft’s AI runs: GDPR-compliant EU hosting, your private cloud, or fully on-premise.</p>
              </div>
            </div>
          </div>
        </section>

        {/* What it does */}
        <section id="features" className="scroll-mt-20" aria-labelledby="features-title">
          <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 lg:py-28">
            <p className="text-[15px] font-medium text-[var(--sage-600)]">What it does</p>
            <h2 id="features-title" className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Four ways Schwerkraft makes old data useful.</h2>
            <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ Icon, name, line }) => (
                <li key={name}>
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[var(--sage-100)] text-[var(--sage-800)]"><Icon className="size-5" aria-hidden /></span>
                  <h3 className="mt-4 text-lg font-semibold tracking-[-0.01em]">{name}</h3>
                  <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Founder + early access */}
        <section className="border-t bg-[var(--sage-50)]" aria-labelledby="access-title">
          <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:py-28">
            <figure className="flex items-center gap-5">
              <img src="/img/founder-800.webp" width={800} height={1000} alt="Andreas Liess, founder of Schwerkraft"
                className="h-40 w-32 rounded-2xl object-cover object-top shadow-[0_12px_32px_-18px_rgba(15,29,23,0.45)] sm:h-48 sm:w-[154px]" />
              <figcaption>
                <p className="text-xl font-semibold tracking-[-0.015em]">Andreas Liess</p>
                <p className="mt-1 text-muted-foreground">Founder, Schwerkraft</p>
                <a className="mt-3 inline-block text-[15px] text-[var(--sage-800)] underline-offset-4 hover:underline" href="mailto:andreas@schwerkraft.tech">andreas@schwerkraft.tech</a>
              </figcaption>
            </figure>
            <div>
              <h2 id="access-title" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Get early access</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Tell us what you want Schwerkraft to remember.</p>
              <Button asChild size="lg" className="mt-7"><a href="/access/">Get Access</a></Button>
            </div>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
