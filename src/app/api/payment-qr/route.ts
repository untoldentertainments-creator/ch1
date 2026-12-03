import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { verifySessionToken } from '@/lib/security'

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('email') || ''
  const token = req.nextUrl.searchParams.get('token') || ''

  if (!verifySessionToken(email, token)) {
    return NextResponse.json(
      { error: 'Unauthorized: please verify your email first.' },
      { status: 401 }
    )
  }

  const qrPath = path.join(process.cwd(), 'private', 'upi-qr.jpg')
  if (!fs.existsSync(qrPath)) {
    return NextResponse.json({ error: 'QR image not found.' }, { status: 404 })
  }

  const imageBuffer = fs.readFileSync(qrPath)
  return new NextResponse(new Uint8Array(imageBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  })
}
