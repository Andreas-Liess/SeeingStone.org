import { useState } from "react"
import { Footer, Nav, page } from "@/components/site/Layout"
import { Button } from "@/components/site/ui"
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

  return (
    <>
      <Nav current="access" />
      <main id="main" className="bg-surface">
        <div className={cn(page, "grid gap-12 pt-28 pb-20 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-20 lg:pt-40 lg:pb-32")}>
          <div>
            <h1 className="t-h1">Get Early Access</h1>
            <p className="t-lead mt-5 max-w-[24em]">For you or your team? Tell us what Schwerkraft should remember.</p>
          </div>
          <div>
            <form onSubmit={submit} className="space-y-6 rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_rgb(15_18_23/0.05),0_24px_64px_-32px_rgb(15_18_23/0.18)] sm:p-10">
              <label className="block"><span className="field-label">Name</span><input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
              <label className="block"><span className="field-label">Email Address</span><input id="email" type="email" required className="field" value={mail} onChange={(e) => setMail(e.target.value)} autoComplete="email" /></label>
              <fieldset>
                <legend className="field-label">Who is this for?</legend>
                <div className="segments grid w-full">
                  <span className="plate" aria-hidden style={{ width: "calc((100% - 8px) / 2)", transform: `translateX(${who === "For me" ? 0 : 100}%)` }} />
                  {["For me", "For my team"].map((o) => (
                    <label key={o} className="segment h-11 text-[16px]"><input type="radio" name="who" value={o} checked={who === o} onChange={() => setWho(o)} className="sr-only" />{o}</label>
                  ))}
                </div>
              </fieldset>
              <label className="block"><span className="field-label">What should Schwerkraft remember?</span><textarea id="what" rows={4} className="field" value={what} onChange={(e) => setWhat(e.target.value)} /></label>
              <Button type="submit" className="h-13 w-full">Get Early Access</Button>
              <div className="space-y-1.5 text-[14px] leading-[1.55] text-ink-3">
                <p>Early access is reviewed by hand.</p>
                <p>Sending opens your email app. Nothing you enter is stored on this website. <a className="link" href="/privacy/">Privacy policy</a></p>
              </div>
            </form>
            <p className="mt-6 px-1 text-[14px] text-ink-3">Database on your device. We do not access it. Built for GDPR compliance.</p>
          </div>
        </div>
      </main>
      <Footer line="© 2026 Schwerkraft. Database on your device. Built for GDPR compliance." />
    </>
  )
}
