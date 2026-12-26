import { broad, Footer, Nav, page } from "@/components/site/Layout"
import { System } from "@/components/site/System"
import { ButtonLink } from "@/components/site/ui"
import { NAMES } from "@/data/names"
import { cn } from "@/lib/utils"

export function Home() {
  return (
    <>
      <Nav current="home" />
      <main id="main">
        <section className={cn(page, "flex flex-col items-center pt-28 pb-10 text-center sm:pt-32 lg:pb-12")} aria-labelledby="hero-title">
          <p className="mb-5 text-[18px] leading-[1.35] font-medium tracking-[-0.014em] text-ink-2 sm:mb-6 sm:text-[clamp(20px,1.8vw,26px)]">Specialized software for: <span className="whitespace-nowrap text-ink">commercial negotiations and disputes</span></p>
          <h1 id="hero-title" className="t-display max-w-[13em]">Intelligence without surrendering your data.</h1>
          <p className="t-lead mt-6 max-w-[40em] text-balance">
            When employees leave, their relationships and agreements stay with you. Schwerkraft finds the relationships hidden in your emails and documents, keeping 100% of your data on your own servers.
          </p>
          <div className="mt-8 flex flex-col gap-3 max-sm:w-full sm:flex-row">
            <ButtonLink href="#demo">Explore Features</ButtonLink>
            <ButtonLink href="/why/#security" look="line">Security Architecture</ButtonLink>
          </div>
        </section>

        <section id="demo" className={cn(broad, "scroll-mt-3")} aria-label={NAMES.parts.join(", ")}>
          <System names={NAMES} className="max-sm:px-3" />
        </section>

        <section className={cn(page, "relative z-10 bg-white py-20 lg:py-32")} aria-labelledby="founder-teaser">
          <div className="grid overflow-hidden rounded-[24px] bg-surface lg:grid-cols-[5fr_7fr]">
            <img src="/img/andreas-icc-800.webp" srcSet="/img/andreas-icc-400.webp 400w, /img/andreas-icc-800.webp 800w" sizes="(min-width: 1024px) 500px, 100vw" width={800} height={1000} alt="Andreas Liess"
              className="aspect-[4/5] size-full object-cover object-top sm:aspect-[3/2] lg:aspect-auto lg:h-[560px]" />
            <div className="flex flex-col items-start justify-end p-7 sm:p-12 lg:p-16">
              <p className="text-ink-2">Founder, Schwerkraft</p>
              <h2 id="founder-teaser" className="t-h2 mt-2">Andreas Liess</h2>
              <ButtonLink href="/founder/" look="line" className="mt-8">About Andreas</ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
