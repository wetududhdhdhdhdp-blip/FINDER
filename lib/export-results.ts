import type { SearchResult } from "@/lib/search-types"

function download(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function exportJson(results: SearchResult[]) {
  download(JSON.stringify(results, null, 2), "dental-image-results.json", "application/json")
}

export function exportCsv(results: SearchResult[]) {
  const columns = ["source", "status", "title", "license", "commercialSafe", "articleUrl", "imageUrl", "doi"] as const
  const quote = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`
  const rows = results.map((item) => [item.sourceName, item.status, item.title, item.license.code, item.license.commercialSafe, item.articleUrl, item.imageUrl, item.doi].map(quote).join(","))
  download([columns.join(","), ...rows].join("\n"), "dental-image-results.csv", "text/csv;charset=utf-8")
}
