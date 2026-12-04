export type PassType = 'OTAKU' | 'TWINFLAME' | 'STRAW_HATS'

export interface PassOption {
  id: PassType
  name: string
  shortName: string
  subtitle: string
  price: number
  originalPrice?: number
  promoAllowed: boolean
  admits: string
  templateFile: string
  badge: string
}

export const PASS_CATALOG: Record<PassType, PassOption> = {
  OTAKU: {
    id: 'OTAKU',
    name: 'OTAKU PASS',
    shortName: 'OTAKU PASS',
    subtitle: 'Solo General Admission · 1 Person',
    price: 499,
    originalPrice: 549,
    promoAllowed: false,
    admits: '1 Person',
    templateFile: 'otaku.jpg',
    badge: 'SPECIAL OFFER · 10% OFF',
  },
  TWINFLAME: {
    id: 'TWINFLAME',
    name: 'TWINFLAME (DUO)',
    shortName: 'TWINFLAME (DUO)',
    subtitle: 'Couple / Bestie Duo Pass · 2 People',
    price: 1049,
    promoAllowed: true,
    admits: '2 People',
    templateFile: 'twinflame.jpg',
    badge: 'DUO · SAVE ₹49',
  },
  STRAW_HATS: {
    id: 'STRAW_HATS',
    name: 'STRAW HATS (5 + 1 FREE)',
    shortName: 'STRAW HATS (5 + 1 FREE)',
    subtitle: 'Squad Pack · 6 People Total',
    price: 2799,
    promoAllowed: true,
    admits: '6 People (5 + 1 Free)',
    templateFile: 'strawhats.jpg',
    badge: 'SQUAD · 1 FREE',
  },
}

export const PASS_LIST: PassOption[] = [
  PASS_CATALOG.OTAKU,
  PASS_CATALOG.TWINFLAME,
  PASS_CATALOG.STRAW_HATS,
]

export function getPassOption(passType?: string): PassOption {
  if (passType && passType in PASS_CATALOG) {
    return PASS_CATALOG[passType as PassType]
  }
  return PASS_CATALOG.OTAKU
}

export function calculateDiscountedTotal(
  unitPrice: number,
  quantity: number,
  discountPercent: 0 | 5 | 10
): number {
  const subtotal = unitPrice * quantity
  const discounted = subtotal * (1 - discountPercent / 100)
  return Math.round(discounted * 100) / 100
}
