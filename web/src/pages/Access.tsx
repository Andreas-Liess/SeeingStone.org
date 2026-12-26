import { useState } from "react"
import { ArrowRight } from "lucide-react"
import { GravityField } from "@/components/site/GravityField"
import { Footer, Nav, wide } from "@/components/site/Layout"
import { cn } from "@/lib/utils"

const EMAIL = "andreas@schwerkraft.tech"

export function Access() {
  const [name, setName] = useState("")
  const [mail, setMail] = useState("")
  const [who, setWho] = useState("For me")
  const [what, setWhat] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const body = `Name: ${name}\nEmail: ${mail}\nWho is this for? ${who}\n\nWhat should Schwerkraft remember?\n${what}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Early access — Schwerkraft")}&body=${encodeURIComponent(body)}`
  }
  const field = "mt-1 block w-full rounded-none border-0 border-b border-[var(--deep)]/35 bg-transparent py-3 text-[20px] outline-none transition-colors focus-visible:border-[var(--deep)] focus-visible:shadow-[0_1px_0_var(--deep)]"
  const label = "block text-[16px] text-muted-foreground [&>*]:text-foreground"

  return (
    <>
      <Nav current="access" />
      <main id="main" className="relative overflow-hidden">
        <GravityField alone ink="#1d3326" brass="#a87722" zoom={3.1} offset={[-0.62, -0.42]} className="max-lg:hidden" />
        <div className={cn(wide, "relative grid gap-12 pt-32 pb-20 lg:min-h-svh lg:grid-cols-2 lg:gap-20 lg:pt-40 lg:pb-28")}>
          <div>
            <h1 className="text-[clamp(52px,8.2vw,150px)] leading-[0.88] tracking-[-0.055em]">Get Early Access</h1>
            <p className="mt-8 max-w-[30ch] text-[19px] leading-[1.45] lg:text-[23px]">For you or your team? Tell us what Schwerkraft should remember.</p>
          </div>
          <div className="lg:pt-3">
            <form onSubmit={submit} className="space-y-9 rounded-md bg-[var(--sage-100)] p-5 sm:p-10">
              <label className={label}>Name<input id="name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
              <label className={label}>Email Address<input id="email" type="email" required className={field} value={mail} onChange={(e) => setMail(e.target.value)} autoComplete="email" /></label>
              <fieldset>
                <legend className="text-[16px] text-muted-foreground">Who is this for?</legend>
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {["For me", "For my team"].map((o) => (
                    <label key={o} className="flex h-14 cursor-pointer items-center justify-center rounded bg-white text-[17px] transition-colors has-checked:bg-[var(--deep)] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--brass)]">
                      <input type="radio" name="who" value={o} checked={who === o} onChange={() => setWho(o)} className="sr-only" />{o}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className={label}>What should Schwerkraft remember?
                <textarea id="what" rows={3} className={cn(field, "resize-y")} value={what} onChange={(e) => setWhat(e.target.value)} />
              </label>
              <button type="submit" className="flex h-18 w-full items-center justify-between rounded bg-[var(--deep)] px-7 text-[20px] text-white transition-colors hover:bg-[var(--sage-800)]">Get Early Access<ArrowRight className="size-5" aria-hidden /></button>
              <div className="space-y-2 text-[15px] leading-relaxed text-muted-foreground">
                <p>Early access is reviewed by hand.</p>
                <p>Sending opens your email app. Nothing you enter is stored on this website. <a className="underline underline-offset-4 hover:text-foreground" href="/privacy/">Privacy policy</a></p>
              </div>
            </form>
            <p className="mt-5 text-[15px] text-muted-foreground">Database on your device. We do not access it. GDPR compliant.</p>
          </div>
        </div>
      </main>
      <Footer line="© 2025 Schwerkraft. Database on your device. GDPR compliant." />
    </>
  )
}
