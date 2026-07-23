import type { SearchResult, SourceDefinition, SourceResponse } from "@/lib/search-types"
import { normalizeLicense } from "@/lib/license"
import { fetchWithTimeout, truncate } from "@/lib/adapters/common"

type PmcHit = {
  id?: string
  source?: string
  title?: string
  journalTitle?: string
  doi?: string
  pubYear?: string
  authorString?: string
  license?: string
  isOpenAccess?: string
  hasPDF?: string
  pmcid?: string
}

// Europe PMC REST: free, no key, ~10 req/s. Restricted to open-access + figures where possible.
export async function searchEuropePmc(source: SourceDefinition, term: string): Promise<SourceResponse> {
  const journalFilter = source.journal ? ` AND JOURNAL:\"${source.journal}\"` : ""
  const query = `(${term}) AND (OPEN_ACCESS:y) AND (HAS_FT:y)${journalFilter}`
  const api = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=25&resultType=core`

  const response = await fetchWithTimeout(api)
  if (!response.ok) {
    return {
      sourceId: source.id,
      state: "error",
      results: [],
      note: `Europe PMC رفض الطلب (HTTP ${response.status}).`,
      manualUrl: source.url + encodeURIComponent(term),
    }
  }

  const data = (await response.json()) as { resultList?: { result?: PmcHit[] } }
  const hits = data.resultList?.result ?? []
  const results: SearchResult[] = []

  for (const hit of hits) {
    const license = normalizeLicense(hit.license)
    const pmcid = hit.pmcid || (hit.source === "PMC" ? hit.id : undefined)
    const articleUrl = pmcid
      ? `https://europepmc.org/article/PMC/${pmcid}`
      : hit.doi
        ? `https://doi.org/${hit.doi}`
        : `https://europepmc.org/search?query=${encodeURIComponent(term)}`
    // Figure endpoint (only meaningful for open-access PMC articles).
    const imageUrl = pmcid
      ? `https://www.ebi.ac.uk/europepmc/webservices/rest/PMC/${pmcid}/fullTextXML`
      : undefined

    results.push({
      id: `${source.id}-${hit.id ?? Math.random().toString(36).slice(2)}`,
      sourceId: source.id,
      sourceName: source.name,
      fieldType: "A",
      status: license.commercialSafe ? "verified" : "candidate",
      title: truncate(hit.title, 200),
      container: hit.journalTitle,
      caption: hit.authorString ? `${truncate(hit.authorString, 120)} (${hit.pubYear ?? ""})` : undefined,
      articleUrl,
      imageUrl,
      doi: hit.doi,
      creator: hit.authorString ? truncate(hit.authorString, 80) : undefined,
      license,
      reason: license.commercialSafe
        ? "مقال مفتوح الوصول بترخيص تجاري آمن — راجع الأشكال داخله."
        : "مقال مفتوح الوصول لكن الترخيص غير مؤكد للاستخدام التجاري.",
    })
  }

  return {
    sourceId: source.id,
    state: "done",
    results,
    note: `تم عبر Europe PMC REST — ${results.length} نتيجة (مفتوحة الوصول، بها نص كامل).`,
    manualUrl: source.url + encodeURIComponent(term),
  }
}
