import { getToken } from "./auth"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ""
const REF_KEY = "homotext_ref"
const REF_TTL_MS = 30 * 86400 * 1000

export type CommissionItem = {
  level: number
  pack_name: string
  amount_rub: number
  paid: boolean
  created_at: string
}

export type AffiliateStats = {
  referral_code: string
  referral_link: string
  referrals_l1: number
  referrals_l2: number
  earned_total: number
  balance_unpaid: number
  history: CommissionItem[]
}

// Захватить ?ref= из URL и сохранить на 30 дней.
export function captureRef() {
  if (typeof window === "undefined") return
  const ref = new URLSearchParams(window.location.search).get("ref")
  if (!ref) return
  window.localStorage.setItem(
    REF_KEY,
    JSON.stringify({ code: ref, expires: Date.now() + REF_TTL_MS })
  )
}

// Получить сохранённый ref-код (если не истёк).
export function getRef(): string {
  if (typeof window === "undefined") return ""
  try {
    const raw = window.localStorage.getItem(REF_KEY)
    if (!raw) return ""
    const item = JSON.parse(raw)
    if (item.expires && Date.now() > item.expires) {
      window.localStorage.removeItem(REF_KEY)
      return ""
    }
    return item.code || ""
  } catch {
    return ""
  }
}

export async function fetchAffiliate(): Promise<AffiliateStats> {
  const token = getToken()
  const res = await fetch(`${API_BASE}/api/affiliate`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || "Ошибка запроса")
  }
  return res.json()
}
