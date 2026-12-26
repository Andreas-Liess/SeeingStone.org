import { broad, Footer, Nav } from "@/components/site/Layout"
import { Stage } from "@/components/site/Stage"
import { ButtonLink } from "@/components/site/ui"
import { cn } from "@/lib/utils"

/* Andreas writes the text about himself later. Until then the page is a portrait: photo, name, role, address. */
export function Founder() {
  return (
    <>
      <Nav current="founder" />
      <main id="main" className={cn(broad, "pt-20 pb-6 lg:pt-24")}>
        <Stage light="70% 40%" className="rounded-[20px] sm:rounded-[24px]">
          <div className="grid lg:min-h-[min(760px,calc(100svh-120px))] lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
            <img src="/img/andreas-icc-800.webp" srcSet="/img/andreas-icc-400.webp 400w, /img/andreas-icc-800.webp 800w" sizes="(min-width: 1024px) 640px, 100vw"
              width={800} height={1000} alt="Andreas Liess" className="aspect-[4/5] size-full object-cover object-top sm:aspect-[1] lg:aspect-auto" />
            <div className="flex flex-col justify-end p-7 pt-12 pb-10 sm:p-14 lg:p-20">
              <p className="text-[18px] font-medium tracking-[-0.014em] text-ink-2 lg:text-[22px]">Founder, Schwerkraft</p>
              <h1 className="t-display mt-3">Andreas Liess</h1>
              <div className="mt-10 border-t border-ink/10 pt-8 lg:mt-14"><ButtonLink href="mailto:andreas@schwerkraft.tech">andreas@schwerkraft.tech</ButtonLink></div>
            </div>
          </div>
        </Stage>
      </main>
      <Footer line="© 2026 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
