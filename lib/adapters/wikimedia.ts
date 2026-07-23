import { normalizeLicense } from "@/lib/license"
import type { SearchResult, SourceDefinition, SourceResponse } from "@/lib/search-types"
import { fetchWithTimeout, truncate } from "@/lib/adapters/common"

type Page = { pageid: number; title: string; imageinfo?: Array<{ url?: string; thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value?: string }> }> }

export async function searchWikimedia(source: SourceDefinition, term: string): Promise<SourceResponse> {
  const params = new URLSearchParams({ action: "query", generator: "search", gsrsearch: term, gsrnamespace: "6", gsrlimit: "30", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "480", format: "json", origin: "*" })
  const response = await fetchWithTimeout(`https://commons.wikimedia.org/w/api.php?${params}`)
  if (!response.ok) return { sourceId: source.id, state: "error", results: [], note: `Wikimedia API: HTTP ${response.status}`, manualUrl: source.url + encodeURIComponent(term) }
  const data = (await response.json()) as { query?: { pages?: Record<string, Page> } }
  const results: SearchResult[] = Object.values(data.query?.pages ?? {}).map((page) => {
    const info = page.imageinfo?.[0]
    const meta = info?.extmetadata ?? {}
    const license = normalizeLicense(`${meta.LicenseShortName?.value ?? ""} ${meta.LicenseUrl?.value ?? ""}`)
    return {
      id: `${source.id}-${page.pageid}`,
      sourceId: source.id,
      sourceName: source.name,
      fieldType: "B",
      status: license.commercialSafe ? "verified" : "candidate",
      title: page.title.replace(/^File:/, ""),
      caption: truncate(meta.ImageDescription?.value?.replace(/<[^>]+>/g, " "), 260),
      articleUrl: info?.descriptionurl || `https://commons.wikimedia.org/?curid=${page.pageid}`,
      imageUrl: info?.url,
      thumbnailUrl: info?.thumburl,
      creator: truncate(meta.Artist?.value?.replace(/<[^>]+>/g, " "), 100),
      license,
      reason: license.commercialSafe ? "ترخيص تجاري متوافق مستخرج من بيانات Wikimedia الوصفية." : "الترخيص غير مؤكد أو غير تجاري؛ لا تستخدم قبل المراجعة.",
    }
  })
  return { sourceId: source.id, state: "done", results, note: `Wikimedia API — ${results.length} ملفاً.`, manualUrl: source.url + encodeURIComponent(term) }
}
