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
          <div className="mx-auto max-w-[960px] px-5 pt-10 sm:px-8 sm:pt-14">
            <img src="/img/andreas-wide.webp" width={1600} height={900} alt="Andreas Liess in Frankfurt"
              className="aspect-[16/8] w-full rounded-3xl object-cover object-[50%_35%] shadow-[0_24px_64px_-32px_rgba(15,29,23,0.55)]" />
          </div>
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 pt-12 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:pt-16">
            <div>
              <h1 id="founder-title" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Andreas Liess</h1>
              <p className="mt-2 text-lg text-muted-foreground">Founder, Schwerkraft</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild><a href="mailto:andreas@schwerkraft.tech">andreas@schwerkraft.tech</a></Button>
              </div>
            </div>
            <div className="space-y-5 text-[19px] leading-relaxed text-foreground/85">
              <p>I have spent more than a year automating complex problems in the finance sector.</p>
              <p>Along the way, I built my own networking system to keep track of the people I work with: who said what, who promised what, what changed.</p>
              <p>Schwerkraft brings that engineering rigor to relationship intelligence, for people whose work depends on trust and confidentiality.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
