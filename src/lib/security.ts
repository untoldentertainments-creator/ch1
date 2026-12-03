import crypto from 'crypto'

function getSigningSecret(): string {
  return (
    process.env.OTP_SECRET ||
    process.env.RESEND_API_KEY ||
    process.env.GOOGLE_SHEET_WEBHOOK_URL ||
    'untold-laugh-tale-fallback-dev-secret-change-in-prod'
  )
}

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${email.toLowerCase().trim()}:${otp.trim()}`)
    .digest('hex')
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadBase64)
    .digest('base64url')
}

export function createOtpToken(email: string, otp: string): string {
  const normalizedEmail = email.toLowerCase().trim()
  const payload = {
    email: normalizedEmail,
    otpHash: hashOtp(normalizedEmail, otp),
    exp: Date.now() + 10 * 60 * 1000, // 10 minutes
  }
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = signPayload(payloadBase64)
  return `${payloadBase64}.${sig}`
}

export function verifyOtpToken(
  email: string,
  otp: string,
  token: string
): { valid: boolean; verifiedToken?: string; error?: string } {
  try {
    const [payloadBase64, sig] = token.split('.')
    if (!payloadBase64 || !sig) {
      return { valid: false, error: 'Invalid verification session. Please resend code.' }
    }

    const expectedSig = signPayload(payloadBase64)
    if (
      sig.length !== expectedSig.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
    ) {
      return { valid: false, error: 'Verification signature mismatch.' }
    }

    const payload = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf-8'))
    const normalizedEmail = email.toLowerCase().trim()

    if (payload.email !== normalizedEmail) {
      return { valid: false, error: 'Email mismatch.' }
    }
    if (Date.now() > Number(payload.exp)) {
      return { valid: false, error: 'Verification code expired. Please resend a new code.' }
    }

    const expectedHash = hashOtp(normalizedEmail, otp)
    if (payload.otpHash !== expectedHash) {
      return { valid: false, error: 'Invalid verification code. Please check your email.' }
    }

    // Issue a verified session token (valid for 30 minutes) to unlock payment QR & submission
    const sessionPayload = {
      email: normalizedEmail,
      verified: true,
      exp: Date.now() + 30 * 60 * 1000,
    }
    const sessionBase64 = Buffer.from(JSON.stringify(sessionPayload)).toString('base64url')
    const sessionSig = signPayload(sessionBase64)

    return { valid: true, verifiedToken: `${sessionBase64}.${sessionSig}` }
  } catch {
    return { valid: false, error: 'Verification failed. Please resend code.' }
  }
}

export function verifySessionToken(email: string, verifiedToken?: string | null): boolean {
  if (!verifiedToken) return false
  try {
    const [payloadBase64, sig] = verifiedToken.split('.')
    if (!payloadBase64 || !sig) return false

    const expectedSig = signPayload(payloadBase64)
    if (
      sig.length !== expectedSig.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
    ) {
      return false
    }

    const payload = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf-8'))
    if (!payload.verified) return false
    if (payload.email !== email.toLowerCase().trim()) return false
    if (Date.now() > Number(payload.exp)) return false

    return true
  } catch {
    return false
  }
}

// Lightweight per-instance rate limiter to slow down Burp Intruder / brute-force
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now()
  const entry = rateLimitStore.get(key)

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true }
  }

  if (entry.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    }
  }

  entry.count += 1
  return { allowed: true }
}
