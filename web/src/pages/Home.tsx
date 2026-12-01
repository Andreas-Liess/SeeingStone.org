import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"
import { Demo } from "@/components/site/Demo"
import { Footer, Nav } from "@/components/site/Layout"

export function Home() {
  return (
    <>
      <Nav current="home" />
      <main id="main">
        <section className="relative overflow-hidden" aria-labelledby="hero-title">
          <DotPattern width={22} height={22} cr={1.1} className="text-[var(--sage-200)] [mask-image:radial-gradient(ellipse_at_top,white_25%,transparent_72%)]" />
          <div className="relative mx-auto max-w-[1180px] px-5 pt-12 pb-20 sm:px-8 sm:pt-16 lg:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <h1 id="hero-title" className="text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-[64px]">
                Intelligence without surrendering your data.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                When employees leave, their relationships and agreements stay with you. Schwerkraft finds the relationships hidden in your emails and documents, keeping 100% of your data on your own servers.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg"><a href="#demo">Explore Features</a></Button>
                <Button asChild size="lg" variant="outline"><a href="/why/#security">Security Architecture</a></Button>
              </div>
            </div>
            <div className="mt-10 sm:mt-12">
              <Demo />
            </div>
          </div>
        </section>

        <section className="border-t bg-[var(--sage-50)]" aria-labelledby="founder-teaser">
          <div className="mx-auto flex max-w-[1180px] flex-col items-start gap-6 px-5 py-14 sm:flex-row sm:items-center sm:px-8">
            <img src="/img/founder-400.webp" width={400} height={500} alt="Andreas Liess"
              className="h-24 w-20 rounded-xl bg-gradient-to-b from-[var(--sage-100)] to-[var(--sage-200)] object-cover object-top shadow-[0_10px_28px_-16px_rgba(15,29,23,0.5)]" />
            <div className="flex-1">
              <p id="founder-teaser" className="text-lg font-semibold tracking-[-0.015em]">Andreas Liess</p>
              <p className="text-muted-foreground">Founder, Schwerkraft</p>
            </div>
            <Button asChild variant="outline"><a href="/founder/">About Andreas</a></Button>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
