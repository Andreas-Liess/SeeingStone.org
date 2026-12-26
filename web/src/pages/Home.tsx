import { Story } from "@/components/site/Story"
import { Action, Footer, Nav, wide } from "@/components/site/Layout"
import { cn } from "@/lib/utils"

export function Home() {
  return (
    <>
      <Nav current="home" />
      <main id="main">
        <Story>
          <section className={cn(wide, "relative z-10 flex min-h-svh flex-col justify-end pt-28 pb-6 sm:pb-9")} aria-labelledby="hero-title">
            <div className="grid items-end gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
              <h1 id="hero-title" className="text-[clamp(44px,7.5vw,136px)] leading-[0.92] tracking-[-0.055em]">
                Intelligence without surrendering your data.
              </h1>
              <div className="relative">
                {/* keeps the stars out of the small text */}
                <div aria-hidden className="absolute -inset-4 -z-10 rounded-[40px] bg-white/85 blur-2xl" />
                <p className="text-[17px] leading-[1.5] lg:text-[19px]">
                  When employees leave, their relationships and agreements stay with you. Schwerkraft finds the relationships hidden in your emails and documents, keeping 100% of your data on your own servers.
                </p>
                <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  <Action href="#demo">Explore Features</Action>
                  <Action href="/why/#security" tone="line">Security Architecture</Action>
                </div>
              </div>
            </div>
          </section>
        </Story>

        <section className="relative z-10 bg-[var(--sage-100)] lg:grid lg:grid-cols-2" aria-labelledby="founder-teaser">
          <img src="/img/andreas-icc-800.webp" srcSet="/img/andreas-icc-400.webp 400w, /img/andreas-icc-800.webp 800w" sizes="(min-width: 1024px) 50vw, 100vw" width={800} height={1000} alt="Andreas Liess"
            className="aspect-[4/5] h-full w-full object-cover object-top sm:aspect-square lg:aspect-auto lg:max-h-[960px]" />
          <div className="flex flex-col justify-between gap-16 p-4 pt-8 sm:p-8 lg:p-12">
            <p className="text-[19px]">Founder, Schwerkraft</p>
            <div>
              <h2 id="founder-teaser" className="text-[clamp(56px,8.4vw,150px)] leading-[0.86] tracking-[-0.055em]">Andreas Liess</h2>
              <Action href="/founder/" className="mt-10">About Andreas</Action>
            </div>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
