import { Footer, Nav, page } from "@/components/site/Layout"
import { ButtonLink } from "@/components/site/ui"
import { cn } from "@/lib/utils"

/* Story text is a DRAFT built only from the founder's own notes in .planning/PROJECT.md
   (finance automation, own networking system, engineering rigor). Replace with Andreas' own words. */
export function Founder() {
  return (
    <>
      <Nav current="founder" />
      <main id="main" className={cn(page, "grid items-center gap-12 pt-28 pb-20 lg:grid-cols-[5fr_6fr] lg:gap-24 lg:pt-36 lg:pb-32")}>
        <img src="/img/andreas-icc-800.webp" srcSet="/img/andreas-icc-400.webp 400w, /img/andreas-icc-800.webp 800w" sizes="(min-width: 1024px) 500px, 100vw"
          width={800} height={1000} alt="Andreas Liess" className="h-auto w-full rounded-[24px]" />
        <div>
          <p className="text-ink-2">Founder, Schwerkraft</p>
          <h1 className="t-h1 mt-2">Andreas Liess</h1>
          <div className="mt-9 max-w-[31em] space-y-5 text-[clamp(18px,1.4vw,20px)] leading-[1.6] text-[#2f3640]">
            <p>I have spent more than a year automating complex problems in the finance sector.</p>
            <p>Along the way, I built my own networking system to keep track of the people I work with: who said what, who promised what, what changed.</p>
            <p>Schwerkraft brings that engineering rigor to relationship intelligence, for people whose work depends on trust and confidentiality.</p>
          </div>
          <ButtonLink href="mailto:andreas@schwerkraft.tech" className="mt-10">andreas@schwerkraft.tech</ButtonLink>
        </div>
      </main>
      <Footer line="© 2025 Schwerkraft. Your data. Your people. Your control." />
    </>
  )
}
