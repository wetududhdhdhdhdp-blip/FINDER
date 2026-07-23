import { Badge } from "@/components/ui/badge"
import { ShieldCheck, ShieldQuestion } from "lucide-react"
import type { LicenseInfo } from "@/lib/search-types"

export function LicenseBadge({ license }: { license: LicenseInfo }) {
  return (
    <Badge variant={license.commercialSafe ? "default" : "outline"}>
      {license.commercialSafe ? <ShieldCheck data-icon="inline-start" /> : <ShieldQuestion data-icon="inline-start" />}
      {license.label}
    </Badge>
  )
}
