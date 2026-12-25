import raw from "./scenarios.json"

export type SourceType = "email" | "pdf" | "calendar" | "call" | "note"
export type Source = { id: string; type: SourceType; source: string; date: string; from?: string; to?: string; signal: string }
export type Person = { id: string; name: string; role: string; organisation?: string }
export type Finding = { title: string; detail: string; sources: string[] }
export type Scenario = { id: string; question: string; findings: Finding[]; people: Person[]; evidence: Source[] }

export const scenarios = raw as unknown as Scenario[]
export const LABELS: Record<string, string> = { "law-firm-germany": "Law firm", "boutique-ma-advisory": "M&A advisor", "commercial-mediation": "Mediator" }

const ONE: Record<SourceType, string> = { email: "email", pdf: "document", calendar: "meeting", call: "call note", note: "note" }
export const countOf = (n: number, type: SourceType) => `${n} ${ONE[type]}${n === 1 ? "" : "s"}`
export const initials = (name: string) => name.replace(/^(Dr\.|Prof\.)\s+/, "").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase()

export type Link = { a: string; b: string; sources: string[] }
export type Node = Person & { sources: Source[]; shared: number; x: number; y: number; reach: number }
export type Graph = { you: string; nodes: Node[]; links: Link[]; from: number; until: number }

const bare = (name: string) => name.replace(/^(Dr\.|Prof\.)\s+/, "")
function involves(source: Source, name: string) {
  const line = `${source.from ?? ""};${source.to ?? ""}`
  return name === "You" ? /(^|[;\s])You([;\s]|$)/.test(line) : line.includes(bare(name))
}

/* You sit in the centre. The more sources someone shares with you, the closer they orbit. */
export function buildGraph(s: Scenario): Graph {
  const you = s.people.find((p) => p.name === "You")!.id
  const links = new Map<string, Link>()
  for (const e of s.evidence) {
    const ids = s.people.filter((p) => involves(e, p.name)).map((p) => p.id)
    ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
      const link = links.get(`${a}|${b}`) ?? { a, b, sources: [] }
      link.sources.push(e.id); links.set(`${a}|${b}`, link)
    }))
  }
  const shared = (id: string) => [...links.values()].find((l) => (l.a === you && l.b === id) || (l.b === you && l.a === id))?.sources.length ?? 0
  const others = s.people.filter((p) => p.id !== you).sort((a, b) => (a.organisation ?? "").localeCompare(b.organisation ?? ""))
  const most = Math.max(...others.map((p) => shared(p.id)))
  const nodes = s.people.map((p) => {
    const slot = others.indexOf(p)
    const angle = -Math.PI / 2 + ((slot + 0.5) / others.length) * Math.PI * 2
    const reach = p.id === you ? 0 : 1 - 0.36 * (shared(p.id) / most)
    return { ...p, sources: s.evidence.filter((e) => involves(e, p.name)), shared: shared(p.id), reach, x: Math.cos(angle) * reach, y: Math.sin(angle) * reach }
  })
  const days = s.evidence.map((e) => Date.parse(e.date.slice(0, 10)))
  return { you, nodes, links: [...links.values()], from: Math.min(...days), until: Math.max(...days) }
}
