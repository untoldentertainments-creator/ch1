// Server-only promo code map — never imported by client components
const PROMO_CODE_MAP: Record<string, { code: string; discountPercent: 5 | 10 }> = {
  'boa hancock': { code: 'BOA HANCOCK', discountPercent: 5 },
  '002': { code: '002', discountPercent: 5 },
  'mikasa': { code: 'MIKASA', discountPercent: 5 },
  'makima': { code: 'MAKIMA', discountPercent: 5 },
  'misty': { code: 'MISTY', discountPercent: 5 },
  'levi ackerman': { code: 'LEVI ACKERMAN', discountPercent: 10 },
  'vegeta': { code: 'VEGETA', discountPercent: 10 },
  'jiraiya': { code: 'JIRAIYA', discountPercent: 10 },
  'grimmjow': { code: 'GRIMMJOW', discountPercent: 10 },
  'killua': { code: 'KILLUA', discountPercent: 10 },
}

export function validatePromoCode(rawCode?: string): {
  valid: boolean
  code?: string
  discountPercent: 0 | 5 | 10
} {
  if (!rawCode) return { valid: false, discountPercent: 0 }
  const normalized = rawCode.trim().toLowerCase().replace(/\s+/g, ' ')
  const match = PROMO_CODE_MAP[normalized]
  if (!match) {
    return { valid: false, discountPercent: 0 }
  }
  return { valid: true, code: match.code, discountPercent: match.discountPercent }
}
