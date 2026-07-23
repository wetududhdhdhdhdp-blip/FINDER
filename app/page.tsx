import { Badge } from "@/components/ui/badge"
import { SearchDashboard } from "@/components/search-dashboard"
import { Database, Scale, ShieldCheck, Stethoscope } from "lucide-react"

export default function Page() {
  return (
    <main className="min-h-screen">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Stethoscope className="size-5" aria-hidden="true" /></div>
            <div><p className="font-semibold">Dental Image Evidence</p><p className="text-xs text-muted-foreground">لـ Dental Mind Maps Pro</p></div>
          </div>
          <Badge variant="secondary"><ShieldCheck />Commercial-safe first</Badge>
        </div>
      </header>

      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto] md:items-end lg:px-8 lg:py-16">
          <div className="flex max-w-3xl flex-col gap-5">
            <Badge variant="outline" className="w-fit"><Database />31 مصدراً علمياً ومفتوحاً</Badge>
            <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl">ابحث عن الصور السنية مع دليل الترخيص، لا مع تخمينات الذكاء الاصطناعي.</h1>
            <p className="max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">محرك بحث حتمي يستعلم الواجهات الرسمية والمصادر العامة بالتوازي، ويفصل النتائج الآمنة تجارياً عن المرشحة وغير الموثّقة.</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border bg-background p-4"><Scale className="size-8 text-primary" aria-hidden="true" /><div><p className="font-semibold">الأمان أولاً</p><p className="text-sm text-muted-foreground">CC0 · CC BY · CC BY-SA</p></div></div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <SearchDashboard />
      </div>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"><p>أداة بحث مجانية، بلا حساب أو قاعدة بيانات.</p><p dir="ltr">Dental Mind Maps Pro · Evidence Workspace</p></div>
      </footer>
    </main>
  )
}
