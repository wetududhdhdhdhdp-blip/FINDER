import { NextResponse } from "next/server"
import { getSource } from "@/lib/source-registry"
import { searchEuropePmc } from "@/lib/adapters/europepmc"
import { searchWikimedia } from "@/lib/adapters/wikimedia"
import { searchZenodo } from "@/lib/adapters/zenodo"
import { searchFigshare } from "@/lib/adapters/figshare"
import { searchCrossref } from "@/lib/adapters/crossref"
import { manualOnly, searchScrape } from "@/lib/adapters/scrape"

export const runtime = "nodejs"
export const maxDuration = 30

export async function GET(request: Request, context: { params: Promise<{ sourceId: string }> }) {
  const { sourceId } = await context.params
  const source = getSource(Number(sourceId))
  const term = new URL(request.url).searchParams.get("q")?.trim()
  if (!source) return NextResponse.json({ error: "Unknown source" }, { status: 404 })
  if (!term || term.length < 2 || term.length > 160) return NextResponse.json({ error: "Invalid search term" }, { status: 400 })

  try {
    const result = source.mode === "europepmc" ? await searchEuropePmc(source, term)
      : source.mode === "wikimedia" ? await searchWikimedia(source, term)
      : source.mode === "zenodo" ? await searchZenodo(source, term)
      : source.mode === "figshare" ? await searchFigshare(source, term)
      : source.mode === "crossref" ? await searchCrossref(source, term)
      : source.mode === "scrape" ? await searchScrape(source, term)
      : manualOnly(source, term)
    return NextResponse.json(result, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } })
  } catch (error) {
    return NextResponse.json({ sourceId: source.id, state: "error", results: [], note: error instanceof Error ? error.message : "Unexpected error", manualUrl: source.url + encodeURIComponent(term) })
  }
}
