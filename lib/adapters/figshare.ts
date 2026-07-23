import { fetchWithTimeout, truncate } from "@/lib/adapters/common"
import { normalizeLicense } from "@/lib/license"
import type { SearchResult, SourceDefinition, SourceResponse } from "@/lib/search-types"

type Item = { id: number; title?: string; url_public_api?: string; url_private_api?: string; url?: string; doi?: string; description?: string; license?: { name?: string; url?: string }; files?: Array<{ name?: string; download_url?: string; preview_url?: string }>; authors?: Array<{ full_name?: string }> }

export async function searchFigshare(source: SourceDefinition, term: string): Promise<SourceResponse> {
  const response = await fetchWithTimeout("https://api.figshare.com/v2/articles/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ search_for: term, limit: 20, order: "relevance" }) })
  if (!response.ok) return { sourceId: source.id, state: "error", results: [], note: `Figshare API: HTTP ${response.status}`, manualUrl: source.url + encodeURIComponent(term) }
  const summaries = (await response.json()) as Item[]
  const detailed = await Promise.all(summaries.slice(0, 12).map(async (item) => {
    try { const res = await fetchWithTimeout(`https://api.figshare.com/v2/articles/${item.id}`, {}, 5000); return res.ok ? await res.json() as Item : item } catch { return item }
  }))
  const imageExt = /\.(png|jpe?g|gif|webp|svg|tiff?)$/i
  const results: SearchResult[] = detailed.map((item) => {
    const image = item.files?.find((file) => imageExt.test(file.name ?? ""))
    const license = normalizeLicense(`${item.license?.name ?? ""} ${item.license?.url ?? ""}`)
    return { id: `${source.id}-${item.id}`, sourceId: source.id, sourceName: source.name, fieldType: "B", status: license.commercialSafe && image ? "verified" : "candidate", title: truncate(item.title, 200), caption: truncate(item.description?.replace(/<[^>]+>/g, " "), 280), articleUrl: `https://figshare.com/articles/dataset/_/${item.id}`, imageUrl: image?.download_url, thumbnailUrl: image?.preview_url || image?.download_url, creator: item.authors?.map((a) => a.full_name).filter(Boolean).join(", "), doi: item.doi, license, reason: license.commercialSafe && image ? "ملف صورة وترخيص تجاري آمن موثقان عبر Figshare API." : "سجل مرشح يحتاج التحقق من الملف والترخيص." }
  })
  return { sourceId: source.id, state: "done", results, note: `Figshare API — ${results.length} سجلاً مفصلاً.`, manualUrl: source.url + encodeURIComponent(term) }
}
