import { Footer, Nav } from "@/components/site/Layout"
import legal from "@/data/legal.json"

const DOCS = legal as Record<string, string>

export function Legal({ doc }: { doc: "legal-en" | "privacy-en" | "impressum-de" | "datenschutz-de" }) {
  const de = doc.endsWith("-de")
  return (
    <>
      <Nav current="legal" />
      <main id="main" lang={de ? "de" : "en"}>
        <article
          className="legal mx-auto max-w-[768px] px-5 pt-32 pb-24 sm:px-6 lg:pt-40 lg:pb-32"
          dangerouslySetInnerHTML={{ __html: DOCS[doc] }}
        />
      </main>
      <Footer line={de ? "© 2026 Schwerkraft." : "© 2026 Schwerkraft. Database on your device. Built for GDPR compliance."} />
    </>
  )
}
