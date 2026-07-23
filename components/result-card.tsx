import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink, FileImage, ImageOff } from "lucide-react"
import type { SearchResult } from "@/lib/search-types"
import { LicenseBadge } from "@/components/license-badge"

export function ResultCard({ result }: { result: SearchResult }) {
  const displayImage = result.thumbnailUrl || (result.imageUrl && !result.imageUrl.endsWith("fullTextXML") ? result.imageUrl : undefined)
  return (
    <Card className="overflow-hidden py-0">
      <div className="flex aspect-[16/10] items-center justify-center overflow-hidden bg-muted">
        {displayImage ? <img src={displayImage} alt={result.caption || result.title} loading="lazy" referrerPolicy="no-referrer" className="size-full object-contain" /> : <div className="flex flex-col items-center gap-2 text-muted-foreground"><ImageOff className="size-8" aria-hidden="true" /><span className="text-xs">الصورة داخل صفحة المصدر</span></div>}
      </div>
      <CardHeader className="pt-5">
        <div className="flex flex-wrap items-center gap-2"><LicenseBadge license={result.license} /><Badge variant="secondary">{result.status === "verified" ? "موثّق" : "مرشح"}</Badge></div>
        <CardTitle className="text-base leading-6" dir="auto">{result.title}</CardTitle>
        <CardDescription dir="auto">{result.sourceName}{result.container ? ` — ${result.container}` : ""}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {result.caption && <p className="line-clamp-3 text-sm leading-6 text-muted-foreground" dir="auto">{result.caption}</p>}
        <p className="text-xs leading-5 text-muted-foreground">{result.reason}</p>
        {result.doi && <code className="truncate font-mono text-xs" dir="ltr">DOI: {result.doi}</code>}
      </CardContent>
      <CardFooter className="pb-5">
        <Button render={<a href={result.articleUrl} target="_blank" rel="noreferrer" />} nativeButton={false} variant="outline" className="flex-1">
          <ExternalLink data-icon="inline-start" />صفحة المصدر
        </Button>
        {result.imageUrl && !result.imageUrl.endsWith("fullTextXML") && <Button render={<a href={result.imageUrl} target="_blank" rel="noreferrer" />} nativeButton={false}><FileImage data-icon="inline-start" />الصورة</Button>}
      </CardFooter>
    </Card>
  )
}
