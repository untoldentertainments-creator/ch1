import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit, verifyOtpToken } from '@/lib/security'

export async function POST(req: NextRequest) {
  try {
    const { email, otp, token } = await req.json()

    if (!email || !otp || !token) {
      return NextResponse.json(
        { success: false, error: 'Email, verification code, and session token are required.' },
        { status: 400 }
      )
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const rl = checkRateLimit(`verify-otp:${ip}:${String(email).toLowerCase().trim()}`, 8, 10 * 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      )
    }

    const result = verifyOtpToken(email, String(otp), String(token))
    if (!result.valid || !result.verifiedToken) {
      return NextResponse.json(
        { success: false, error: result.error || 'Invalid verification code.' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      verifiedToken: result.verifiedToken,
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to verify code.' },
      { status: 500 }
    )
  }
}
