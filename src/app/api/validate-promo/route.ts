import { NextRequest, NextResponse } from 'next/server'
import { calculateDiscountedTotal, getPassOption } from '@/lib/passes'
import { validatePromoCode } from '@/lib/promos.server'
import { checkRateLimit } from '@/lib/security'

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const rl = checkRateLimit(`promo:${ip}`, 15, 5 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { valid: false, error: `Too many promo attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      )
    }

    const { promoCode, passType, quantity } = await req.json()
    const selectedPass = getPassOption(passType)
    const qty = Math.max(1, Math.min(10, Number(quantity) || 1))

    if (!selectedPass.promoAllowed) {
      return NextResponse.json(
        { valid: false, error: 'Promo codes are not applicable on OTAKU PASS (10% special offer already applied).' },
        { status: 400 }
      )
    }

    const result = validatePromoCode(promoCode)
    if (!result.valid || !result.code) {
      return NextResponse.json(
        { valid: false, error: 'Invalid promo code.' },
        { status: 400 }
      )
    }

    const subtotalAmount = selectedPass.price * qty
    const totalAmount = calculateDiscountedTotal(
      selectedPass.price,
      qty,
      result.discountPercent
    )

    return NextResponse.json({
      valid: true,
      code: result.code,
      discountPercent: result.discountPercent,
      subtotalAmount,
      totalAmount,
    })
  } catch {
    return NextResponse.json(
      { valid: false, error: 'Could not validate promo code.' },
      { status: 500 }
    )
  }
}
