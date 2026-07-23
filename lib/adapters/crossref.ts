import { fetchWithTimeout, truncate } from "@/lib/adapters/common"
import { normalizeLicense } from "@/lib/license"
import type { SearchResult, SourceDefinition, SourceResponse } from "@/lib/search-types"

type Work = { DOI?: string; title?: string[]; "container-title"?: string[]; URL?: string; publisher?: string; license?: Array<{ URL?: string }>; link?: Array<{ URL?: string; "content-type"?: string }>; author?: Array<{ given?: string; family?: string }> }

export async function searchCrossref(source: SourceDefinition, term: string): Promise<SourceResponse> {
  const filter = source.domain ? `&filter=has-full-text:true` : ""
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(`${term} ${source.name}`)}&rows=20&select=DOI,title,container-title,URL,publisher,license,link,author${filter}`
  const response = await fetchWithTimeout(url)
  if (!response.ok) return { sourceId: source.id, state: "error", results: [], note: `Crossref: HTTP ${response.status}`, manualUrl: source.url + encodeURIComponent(term) }
  const data = (await response.json()) as { message?: { items?: Work[] } }
  const results: SearchResult[] = (data.message?.items ?? []).map((work, index) => {
    const license = normalizeLicense(work.license?.[0]?.URL)
    const image = work.link?.find((link) => link["content-type"]?.startsWith("image/"))?.URL
    return { id: `${source.id}-${work.DOI ?? index}`, sourceId: source.id, sourceName: source.name, fieldType: "A", status: license.commercialSafe && Boolean(image) ? "verified" : "candidate", title: truncate(work.title?.[0], 200), container: work["container-title"]?.[0] || work.publisher, articleUrl: work.URL || (work.DOI ? `https://doi.org/${work.DOI}` : source.url + encodeURIComponent(term)), imageUrl: image, doi: work.DOI, creator: work.author?.map((a) => `${a.given ?? ""} ${a.family ?? ""}`.trim()).join(", "), license, reason: license.commercialSafe && image ? "رابط صورة وترخيص تجاري آمن في بيانات Crossref." : "بيانات وصفية مرشحة؛ لا يوجد إثبات كافٍ لصورة مرئية وترخيصها." }
  })
  return { sourceId: source.id, state: "done", results, note: `Crossref — ${results.length} سجلاً مرشحاً يحتاج فحص الشكل.`, manualUrl: source.url + encodeURIComponent(term) }
}
