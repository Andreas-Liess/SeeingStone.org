import { page } from "@/components/site/Layout"
import { System } from "@/components/site/System"
import { NAMES } from "@/data/names"
import { cn } from "@/lib/utils"

/* For review only: the system picture on its own. */
export function Picture() {
  return <main className={cn(page, "py-6 lg:py-10")}><System names={NAMES} /></main>
}
