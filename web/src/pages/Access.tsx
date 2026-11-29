import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"
import { Textarea } from "@/components/ui/textarea"
import { Footer, Nav } from "@/components/site/Layout"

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
  const field = "mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-[16px] outline-none transition focus-visible:border-[var(--sage-600)] focus-visible:ring-3 focus-visible:ring-[var(--sage-200)]"

  return (
    <>
      <Nav current="access" />
      <main id="main" className="relative overflow-hidden">
        <DotPattern width={22} height={22} cr={1.1} className="text-[var(--sage-200)] [mask-image:radial-gradient(ellipse_at_top,white_25%,transparent_70%)]" />
        <div className="relative mx-auto max-w-xl px-5 pt-16 pb-24 sm:pt-24">
          <h1 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Get Early Access</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">For you or your team? Tell us what Schwerkraft should remember.</p>
          <form onSubmit={submit} className="mt-10 rounded-2xl border bg-white p-6 shadow-[0_1px_2px_rgba(15,29,23,0.04),0_16px_40px_-24px_rgba(15,29,23,0.3)] sm:p-8">
            <label className="block text-[15px] font-medium">Name<input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
            <label className="mt-5 block text-[15px] font-medium">Email Address<input type="email" required className={field} value={mail} onChange={(e) => setMail(e.target.value)} autoComplete="email" /></label>
            <fieldset className="mt-5">
              <legend className="text-[15px] font-medium">Who is this for?</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {["For me", "For my team"].map((o) => (
                  <label key={o} className="flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-[15px] has-[:checked]:border-[var(--sage-600)] has-[:checked]:bg-[var(--sage-50)]">
                    <input type="radio" name="who" value={o} checked={who === o} onChange={() => setWho(o)} className="accent-[var(--sage-800)]" />{o}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="mt-5 block text-[15px] font-medium">What should Schwerkraft remember?
              <Textarea className="mt-2 min-h-32 rounded-xl text-[16px]" value={what} onChange={(e) => setWhat(e.target.value)} />
            </label>
            <Button type="submit" size="lg" className="mt-7 w-full">Get Early Access</Button>
            <p className="mt-4 text-center text-[14px] text-muted-foreground">Early access is reviewed by hand.</p>
            <p className="mt-3 text-center text-[13px] leading-relaxed text-muted-foreground">Sending opens your email app. Nothing you enter is stored on this website. <a className="underline underline-offset-4 hover:text-foreground" href="/privacy/">Privacy policy</a></p>
          </form>
          <p className="mt-6 text-center text-[14px] text-muted-foreground">Database on your device. We do not access it. GDPR compliant.</p>
        </div>
      </main>
      <Footer line="© 2025 Schwerkraft. Database on your device. GDPR compliant." />
    </>
  )
}
