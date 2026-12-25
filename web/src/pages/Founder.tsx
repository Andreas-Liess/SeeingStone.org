import { Action, Footer, Nav, wide } from "@/components/site/Layout"
import { cn } from "@/lib/utils"

/* Story text is a DRAFT built only from the founder's own notes in .planning/PROJECT.md
   (finance automation, own networking system, engineering rigor). Replace with Andreas' own words. */
export function Founder() {
  return (
    <>
      <Nav current="founder" />
      <main id="main" className={cn(wide, "pt-32 pb-24 lg:pt-40 lg:pb-40")}>
        <h1 className="text-[clamp(60px,14.6vw,270px)] leading-[0.82] tracking-[-0.062em]">Andreas Liess</h1>
        <div className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <img src="/img/andreas-icc-800.webp" srcSet="/img/andreas-icc-400.webp 400w, /img/andreas-icc-800.webp 800w" sizes="(min-width: 1024px) 42vw, 100vw"
            width={800} height={1000} alt="Andreas Liess" className="h-auto w-full rounded-md" />
          <div className="flex flex-col justify-between gap-14">
            <p className="text-[19px]">Founder, Schwerkraft</p>
            <div>
              <div className="max-w-[34ch] space-y-7 text-[clamp(23px,2.35vw,40px)] leading-[1.2] tracking-[-0.028em]">
                <p>I have spent more than a year automating complex problems in the finance sector.</p>
                <p>Along the way, I built my own networking system to keep track of the people I work with: who said what, who promised what, what changed.</p>
                <p>Schwerkraft brings that engineering rigor to relationship intelligence, for people whose work depends on trust and confidentiality.</p>
              </div>
              <Action href="mailto:andreas@schwerkraft.tech" className="mt-12">andreas@schwerkraft.tech</Action>
            </div>
          </div>
        </div>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
