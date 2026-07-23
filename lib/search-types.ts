export type FieldType = "A" | "B" | "C"
export type SearchState = "idle" | "searching" | "done" | "blocked" | "error"

export type LicenseInfo = {
  code: string
  label: string
  commercialSafe: boolean
  verified: boolean
}

export type SearchResult = {
  id: string
  sourceId: number
  sourceName: string
  fieldType: FieldType
  status: "verified" | "candidate"
  title: string
  container?: string
  figureRef?: string
  caption?: string
  articleUrl: string
  imageUrl?: string
  thumbnailUrl?: string
  creator?: string
  doi?: string
  license: LicenseInfo
  reason: string
}

export type SourceResponse = {
  sourceId: number
  state: Exclude<SearchState, "idle" | "searching">
  results: SearchResult[]
  note: string
  manualUrl?: string
}

export type SourceDefinition = {
  id: number
  name: string
  field: FieldType
  mode: "europepmc" | "wikimedia" | "zenodo" | "figshare" | "crossref" | "scrape" | "manual"
  url: string
  domain?: string
  journal?: string
}
