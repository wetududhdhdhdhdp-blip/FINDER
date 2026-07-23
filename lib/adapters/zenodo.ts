import { fetchWithTimeout, truncate } from "@/lib/adapters/common"
import { normalizeLicense } from "@/lib/license"
import type { SearchResult, SourceDefinition, SourceResponse } from "@/lib/search-types"

type Hit = { id: number; doi?: string; links?: { html?: string }; metadata?: { title?: string; description?: string; creators?: Array<{ name?: string }>; license?: { id?: string }; resource_type?: { type?: string } }; files?: Array<{ key?: string; links?: { self?: string } }> }

export async function searchZenodo(source: SourceDefinition, term: string): Promise<SourceResponse> {
  const response = await fetchWithTimeout(`https://zenodo.org/api/records?q=${encodeURIComponent(term)}&size=25`)
  if (!response.ok) return { sourceId: source.id, state: "error", results: [], note: `Zenodo API: HTTP ${response.status}`, manualUrl: source.url + encodeURIComponent(term) }
  const data = (await response.json()) as { hits?: { hits?: Hit[] } }
  const imageExt = /\.(png|jpe?g|gif|webp|svg|tiff?)$/i
  const results: SearchResult[] = (data.hits?.hits ?? []).map((hit) => {
    const license = normalizeLicense(hit.metadata?.license?.id)
    const image = hit.files?.find((file) => imageExt.test(file.key ?? ""))
    return { id: `${source.id}-${hit.id}`, sourceId: source.id, sourceName: source.name, fieldType: "B", status: license.commercialSafe && image ? "verified" : "candidate", title: truncate(hit.metadata?.title, 200), caption: truncate(hit.metadata?.description?.replace(/<[^>]+>/g, " "), 280), articleUrl: hit.links?.html || `https://zenodo.org/records/${hit.id}`, imageUrl: image?.links?.self, thumbnailUrl: image?.links?.self, creator: hit.metadata?.creators?.map((c) => c.name).filter(Boolean).join(", "), doi: hit.doi, license, reason: license.commercialSafe && image ? "ملف صورة مباشر وترخيص تجاري آمن في بيانات Zenodo." : "سجل مرشح؛ يحتاج ملف صورة مباشر وترخيصاً تجارياً موثقاً." }
  })
  return { sourceId: source.id, state: "done", results, note: `Zenodo API — ${results.length} سجلاً.`, manualUrl: source.url + encodeURIComponent(term) }
}
