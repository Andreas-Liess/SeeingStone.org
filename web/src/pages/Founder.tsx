import { Button } from "@/components/ui/button"
import { Footer, Nav } from "@/components/site/Layout"

/* Story text is a DRAFT built only from the founder's own notes in .planning/PROJECT.md
   (finance automation, own networking system, engineering rigor). Replace with Andreas' own words. */
export function Founder() {
  return (
    <>
      <Nav current="founder" />
      <main id="main">
        <section aria-labelledby="founder-title">
          <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 pt-12 pb-24 sm:px-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-16 lg:pt-20 lg:pb-28">
            <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-3xl bg-gradient-to-b from-[var(--sage-100)] to-[var(--sage-200)] shadow-[0_24px_64px_-32px_rgba(15,29,23,0.55)]">
              <img src="/img/founder-800.webp" srcSet="/img/founder-400.webp 400w, /img/founder-800.webp 800w" sizes="(min-width: 1024px) 400px, 90vw"
                width={800} height={1000} alt="Andreas Liess" className="block h-auto w-full" />
            </div>
            <div>
              <h1 id="founder-title" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Andreas Liess</h1>
              <p className="mt-2 text-lg text-muted-foreground">Founder, Schwerkraft</p>
              <div className="mt-8 max-w-[620px] space-y-5 text-[19px] leading-relaxed text-foreground/85">
                <p>I have spent more than a year automating complex problems in the finance sector.</p>
                <p>Along the way, I built my own networking system to keep track of the people I work with: who said what, who promised what, what changed.</p>
                <p>Schwerkraft brings that engineering rigor to relationship intelligence, for people whose work depends on trust and confidentiality.</p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild><a href="mailto:andreas@schwerkraft.tech">andreas@schwerkraft.tech</a></Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
