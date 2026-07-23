const UA = "DentalMindMapsResearch/1.0 (educational image-license research; contact via app)"

export async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 9000): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        Accept: "application/json,text/html;q=0.9,*/*;q=0.8",
        ...(init.headers || {}),
      },
    })
  } finally {
    clearTimeout(timer)
  }
}

export function truncate(value: string | undefined, max = 320): string {
  if (!value) return ""
  const clean = value.replace(/\s+/g, " ").trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}
