import { NextRequest, NextResponse } from 'next/server'
import { verifyOtpToken } from '@/lib/security'

export async function POST(req: NextRequest) {
  try {
    const { email, otp, token } = await req.json()

    if (!email || !otp || !token) {
      return NextResponse.json(
        { success: false, error: 'Email, verification code, and session token are required.' },
        { status: 400 }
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
