import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { SOURCES } from "@/lib/source-registry"
import type { SearchState, SourceResponse } from "@/lib/search-types"
import { Check, CircleDashed, ExternalLink, Search, ShieldAlert, TriangleAlert } from "lucide-react"

const labels: Record<SearchState, string> = { idle: "بانتظار البحث", searching: "جارٍ البحث", done: "مكتمل", blocked: "مقيّد / يدوي", error: "تعذّر" }

export function SourceProgress({ states, responses }: { states: Record<number, SearchState>; responses: Record<number, SourceResponse> }) {
  const completed = SOURCES.filter((source) => ["done", "blocked", "error"].includes(states[source.id])).length
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle>تغطية المصادر</CardTitle>
            <CardDescription>{completed} من 31 مصدراً عولجت — لا يُخفى أي فشل.</CardDescription>
          </div>
          <span className="font-mono text-sm text-muted-foreground" dir="ltr">{Math.round((completed / 31) * 100)}%</span>
        </div>
        <Progress value={(completed / 31) * 100} aria-label="نسبة اكتمال البحث" />
      </CardHeader>
      <CardContent>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SOURCES.map((source) => {
            const state = states[source.id] ?? "idle"
            const result = responses[source.id]
            const Icon = state === "done" ? Check : state === "searching" ? Search : state === "blocked" ? ShieldAlert : state === "error" ? TriangleAlert : CircleDashed
            return (
              <div key={source.id} className="flex min-w-0 items-center gap-2 rounded-lg border bg-card p-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground"><Icon className="size-4" aria-hidden="true" /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" dir="ltr">{source.id}. {source.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{result?.note || labels[state]}</p>
                </div>
                {result?.manualUrl && (state === "blocked" || state === "error") ? <a href={result.manualUrl} target="_blank" rel="noreferrer" aria-label={`فتح بحث ${source.name}`} className="text-primary"><ExternalLink className="size-4" /></a> : <Badge variant="secondary">{result?.results.length ?? 0}</Badge>}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
