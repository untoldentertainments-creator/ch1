import { NextRequest, NextResponse } from 'next/server'
import { calculateDiscountedTotal, getPassOption } from '@/lib/passes'
import { validatePromoCode } from '@/lib/promos.server'

export async function POST(req: NextRequest) {
  try {
    const { promoCode, passType, quantity } = await req.json()
    const selectedPass = getPassOption(passType)
    const qty = Math.max(1, Math.min(10, Number(quantity) || 1))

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
