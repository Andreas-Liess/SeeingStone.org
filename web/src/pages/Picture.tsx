import { page } from "@/components/site/Layout"
import { System } from "@/components/site/System"
import { cn } from "@/lib/utils"

/* For review only: the system picture on its own. All names are working titles. */
export function Picture() {
  return (
    <main className={cn(page, "py-6 lg:py-10")}>
      <div className="rounded-[28px] bg-[radial-gradient(ellipse_at_50%_52%,#dfe9fb_0%,#ebf1fc_50%,#f5f8fd_100%)] p-3 sm:p-6 lg:px-10 lg:pt-8 lg:pb-3">
        <System
          titles={{ inputs: "Data inputs", database: "Database", learning: "Continuous learning", graph: "Knowledge graph", decision: "Decision" }}
          sections={["As it came", "In order"]}
          sources={["Email", "Calendar", "PDFs", "Contracts", "Business cards", "Paper"]}
        />
      </div>
    </main>
  )
}
