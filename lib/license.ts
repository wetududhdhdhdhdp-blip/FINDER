import type { LicenseInfo } from "@/lib/search-types"

export function normalizeLicense(value?: string | null): LicenseInfo {
  const raw = (value || "").trim()
  const lower = raw.toLowerCase().replaceAll("_", "-")
  let code = "UNKNOWN"
  if (lower.includes("cc0") || lower.includes("public domain")) code = "CC0"
  else if (lower.includes("by-sa")) code = "CC BY-SA"
  else if (lower.includes("by-nc")) code = "CC BY-NC"
  else if (lower.includes("by-nd")) code = "CC BY-ND"
  else if (lower.includes("cc-by") || lower.includes("cc by") || lower.includes("creativecommons.org/licenses/by/")) code = "CC BY"
  const commercialSafe = ["CC0", "CC BY", "CC BY-SA"].includes(code)
  return {
    code,
    label: code === "UNKNOWN" ? "ترخيص غير موثّق" : code,
    commercialSafe,
    verified: code !== "UNKNOWN",
  }
}
