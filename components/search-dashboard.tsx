"use client"

import { useMemo, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, FileJson, Images, Info, Search, ShieldCheck } from "lucide-react"
import { SOURCES } from "@/lib/source-registry"
import type { SearchResult, SearchState, SourceResponse } from "@/lib/search-types"
import { exportCsv, exportJson } from "@/lib/export-results"
import { SourceProgress } from "@/components/source-progress"
import { ResultCard } from "@/components/result-card"
import { SummaryTable } from "@/components/summary-table"

const initialStates = Object.fromEntries(SOURCES.map((source) => [source.id, "idle"])) as Record<number, SearchState>

export function SearchDashboard() {
  const [term, setTerm] = useState("")
  const [safeOnly, setSafeOnly] = useState(true)
  const [states, setStates] = useState<Record<number, SearchState>>(initialStates)
  const [responses, setResponses] = useState<Record<number, SourceResponse>>({})
  const [searchedTerm, setSearchedTerm] = useState("")
  const [running, setRunning] = useState(false)

  const allResults = useMemo(() => Object.values(responses).flatMap((response) => response.results), [responses])
  const visibleResults = useMemo(() => safeOnly ? allResults.filter((item) => item.license.commercialSafe) : allResults, [allResults, safeOnly])
  const verified = visibleResults.filter((item) => item.status === "verified")
  const candidates = visibleResults.filter((item) => item.status === "candidate")

  async function runSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = term.trim()
    if (query.length < 2 || running) return
    setRunning(true)
    setSearchedTerm(query)
    setResponses({})
    setStates(Object.fromEntries(SOURCES.map((source) => [source.id, "searching"])) as Record<number, SearchState>)

    await Promise.allSettled(SOURCES.map(async (source) => {
      try {
        const response = await fetch(`/api/search/${source.id}?q=${encodeURIComponent(query)}`)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const data = await response.json() as SourceResponse
        setResponses((current) => ({ ...current, [source.id]: data }))
        setStates((current) => ({ ...current, [source.id]: data.state }))
      } catch {
        setStates((current) => ({ ...current, [source.id]: "error" }))
        setResponses((current) => ({ ...current, [source.id]: { sourceId: source.id, state: "error", results: [], note: "تعذّر الاتصال. افتح البحث اليدوي.", manualUrl: source.url + encodeURIComponent(query) } }))
      }
    }))
    setRunning(false)
  }

  return (
    <div className="flex flex-col gap-8">
      <Card className="border-primary/20 shadow-sm">
        <CardContent>
          <form onSubmit={runSearch}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="dental-term">المفهوم أو الصورة السنية المطلوبة</FieldLabel>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input id="dental-term" value={term} onChange={(event) => setTerm(event.target.value)} placeholder="مثال: Periodontal endoscope clinical image" dir="auto" minLength={2} maxLength={160} required className="h-12 flex-1" />
                  <Button type="submit" size="lg" disabled={running || term.trim().length < 2}>
                    <Search data-icon="inline-start" />{running ? "يبحث في 31 مصدراً..." : "ابدأ البحث الكامل"}
                  </Button>
                </div>
                <FieldDescription>استخدم الإنجليزية للحصول على أفضل تغطية. يُستعلم كل مصدر مرة واحدة بالتوازي.</FieldDescription>
              </Field>
              <Field orientation="horizontal">
                <Switch id="safe-only" checked={safeOnly} onCheckedChange={setSafeOnly} />
                <div className="flex flex-col gap-1"><FieldLabel htmlFor="safe-only">اعرض الآمن تجارياً فقط</FieldLabel><FieldDescription>CC0 وCC BY وCC BY-SA. هذا الفلتر مفعّل افتراضياً.</FieldDescription></div>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      {searchedTerm ? <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2"><Badge>{visibleResults.length} نتيجة ظاهرة</Badge><Badge variant="secondary">{allResults.length} إجمالي</Badge><span className="text-sm text-muted-foreground" dir="auto">البحث: {searchedTerm}</span></div>
          <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => exportCsv(visibleResults)} disabled={!visibleResults.length}><Download data-icon="inline-start" />CSV</Button><Button variant="outline" size="sm" onClick={() => exportJson(visibleResults)} disabled={!visibleResults.length}><FileJson data-icon="inline-start" />JSON</Button></div>
        </div>
        <SourceProgress states={states} responses={responses} />
        <Tabs defaultValue="gallery">
          <TabsList><TabsTrigger value="gallery"><Images />الصور</TabsTrigger><TabsTrigger value="verified"><ShieldCheck />الموثّقة ({verified.length})</TabsTrigger><TabsTrigger value="candidates"><Info />المرشحة ({candidates.length})</TabsTrigger></TabsList>
          <TabsContent value="gallery" className="pt-4">{visibleResults.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visibleResults.map((result) => <ResultCard key={result.id} result={result} />)}</div> : <Empty><EmptyHeader><EmptyMedia variant="icon"><Search /></EmptyMedia><EmptyTitle>{running ? "جارٍ جمع النتائج..." : "لا توجد نتائج آمنة ظاهرة"}</EmptyTitle><EmptyDescription>{safeOnly ? "أوقف فلتر الأمان لرؤية المرشحين ذوي الترخيص غير الموثق، ولا تستخدمهم تجارياً قبل التحقق." : "جرّب مرادفاً إنجليزياً أكثر تحديداً."}</EmptyDescription></EmptyHeader></Empty>}</TabsContent>
          <TabsContent value="verified" className="pt-4"><SummaryTable title="النتائج الموثّقة" description="مطابقة تحتوي رابطاً قابلاً للتتبع وترخيصاً تجارياً آمناً." results={verified} /></TabsContent>
          <TabsContent value="candidates" className="pt-4"><SummaryTable title="النتائج المرشحة" description="لا تُستخدم قبل استكمال التحقق من الصورة والترخيص." results={candidates} /></TabsContent>
        </Tabs>
      </> : <Empty className="border bg-card"><EmptyHeader><EmptyMedia variant="icon"><Search /></EmptyMedia><EmptyTitle>بحث واحد، 31 مصدراً</EmptyTitle><EmptyDescription>أدخل اسماً لأداة سنية أو مرض أو إجراء أو مفهوم تشريحي. ستظهر حالة كل مصدر بوضوح.</EmptyDescription></EmptyHeader></Empty>}

      <Alert><ShieldCheck /><AlertTitle>تنبيه قانوني مهم</AlertTitle><AlertDescription>هذه أداة فرز وبحث وليست رأياً قانونياً. افحص صفحة الترخيص الأصلية واحتفظ بإثبات النسبة وتاريخ الوصول قبل نشر أي صورة في تطبيق مدفوع.</AlertDescription></Alert>
    </div>
  )
}
