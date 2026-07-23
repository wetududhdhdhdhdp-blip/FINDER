import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ExternalLink } from "lucide-react"
import type { SearchResult } from "@/lib/search-types"
import { LicenseBadge } from "@/components/license-badge"

export function SummaryTable({ title, description, results }: { title: string; description: string; results: SearchResult[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle><CardDescription>{description}</CardDescription></CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>المصدر</TableHead><TableHead>العنوان</TableHead><TableHead>الترخيص</TableHead><TableHead>الرابط</TableHead></TableRow></TableHeader>
          <TableBody>
            {results.length === 0 ? <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">لا توجد نتائج في هذه الفئة.</TableCell></TableRow> : results.map((item) => <TableRow key={item.id}><TableCell className="font-medium" dir="ltr">{item.sourceId}. {item.sourceName}</TableCell><TableCell className="max-w-80"><span className="line-clamp-2" dir="auto">{item.title}</span></TableCell><TableCell><LicenseBadge license={item.license} /></TableCell><TableCell><Button render={<a href={item.articleUrl} target="_blank" rel="noreferrer" />} nativeButton={false} variant="ghost" size="icon" aria-label="فتح المصدر"><ExternalLink /></Button></TableCell></TableRow>)}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
