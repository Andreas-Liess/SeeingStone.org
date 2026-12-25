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
          className="legal mx-auto max-w-[1680px] px-4 pt-32 pb-24 sm:px-8 lg:pt-44 lg:pb-40"
          dangerouslySetInnerHTML={{ __html: DOCS[doc] }}
        />
      </main>
      <Footer line={de ? "© 2025 Schwerkraft." : "© 2025 Schwerkraft. Database on your device. GDPR compliant."} />
    </>
  )
}
