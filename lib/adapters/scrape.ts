import { fetchWithTimeout } from "@/lib/adapters/common"
import type { SourceDefinition, SourceResponse } from "@/lib/search-types"

export async function searchScrape(source: SourceDefinition, term: string): Promise<SourceResponse> {
  const manualUrl = source.url + encodeURIComponent(term)
  try {
    const response = await fetchWithTimeout(manualUrl, { headers: { Accept: "text/html" } }, 7000)
    if (!response.ok) return { sourceId: source.id, state: "blocked", results: [], note: `تعذّر الاستخراج الآلي (HTTP ${response.status}). استخدم رابط البحث المباشر.`, manualUrl }
    const html = await response.text()
    const appearsRelevant = html.toLowerCase().includes(term.toLowerCase().split(/\s+/)[0])
    // We intentionally do not manufacture image matches from HTML snippets. A direct item and license are required.
    return { sourceId: source.id, state: "done", results: [], note: appearsRelevant ? "وصلنا إلى صفحة البحث، لكن لم نجد صورة بترخيص تجاري موثق يمكن قبولها آلياً." : "وصلنا للمصدر؛ لا توجد مطابقة موثقة في الصفحة العامة.", manualUrl }
  } catch {
    return { sourceId: source.id, state: "blocked", results: [], note: "المصدر حجب الطلب أو انتهت المهلة. يتوفر رابط بحث يدوي جاهز.", manualUrl }
  }
}

export function manualOnly(source: SourceDefinition, term: string): SourceResponse {
  return { sourceId: source.id, state: "blocked", results: [], note: source.id === 1 ? "ResearchGate لا يمنح ترخيص إعادة استخدام؛ لا تُعد نتائجه آمنة لتطبيق تجاري." : "لا تتوفر واجهة عامة موثوقة لهذا المصدر.", manualUrl: source.url + encodeURIComponent(term) }
}
