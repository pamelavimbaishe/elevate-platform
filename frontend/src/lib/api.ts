export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || `${window.location.protocol}//${window.location.hostname}:8000/api/v1`

export type Tokens = { access: string; refresh: string }

const TOKEN_KEY = 'elevate_tokens'
const ORG_KEY = 'elevate_org_id'

export function getTokens(): Tokens | null {
  const raw = localStorage.getItem(TOKEN_KEY)
  return raw ? (JSON.parse(raw) as Tokens) : null
}

export function setTokens(tokens: Tokens) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY)
}

export function getOrgId(): string | null {
  return localStorage.getItem(ORG_KEY)
}

export function setOrgId(id: string) {
  localStorage.setItem(ORG_KEY, id)
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const tokens = getTokens()
  const orgId = getOrgId()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (tokens?.access) headers['Authorization'] = `Bearer ${tokens.access}`
  if (orgId) headers['X-Organization-ID'] = orgId

  let res: Response
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch (e: any) {
    const hint = `Cannot reach the API at ${API_BASE_URL}. Confirm the backend is running and reachable from this browser.`
    throw new Error(e?.message ? `${e.message}. ${hint}` : hint)
  }

  if (res.status === 401 && tokens?.refresh) {
    const refreshed = await refreshAccessToken(tokens.refresh)
    if (refreshed) {
      headers['Authorization'] = `Bearer ${refreshed.access}`
      const retry = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
      if (!retry.ok) throw await buildError(retry)
      return retry.status === 204 ? (undefined as T) : ((await retry.json()) as T)
    }
    clearTokens()
    window.location.href = '/login'
  }

  if (!res.ok) throw await buildError(res)
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

async function refreshAccessToken(refresh: string): Promise<Tokens | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { access: string }
    const tokens = { access: data.access, refresh }
    setTokens(tokens)
    return tokens
  } catch {
    return null
  }
}

async function buildError(res: Response) {
  let body: any = null
  try {
    body = await res.json()
  } catch {
    body = { detail: res.statusText }
  }
  const message = body?.detail || Object.values(body || {})?.flat?.()?.[0] || 'Request failed'
  const err = new Error(String(message)) as Error & { status?: number; body?: any }
  err.status = res.status
  err.body = body
  return err
}
