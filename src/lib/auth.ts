import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined in environment variables')
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export function generateToken(payload: any): string {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined')
  }
  return jwt.sign(payload, JWT_SECRET as jwt.Secret, { expiresIn: '24h' })
}

export async function verifyToken(token: string): Promise<any> {
  try {

    const [headerBase64, payloadBase64, signatureBase64] = token.split('.')

    if (!headerBase64 || !payloadBase64 || !signatureBase64) {
      console.error('Invalid token format - missing parts');
      throw new Error('Invalid token format')
    }

    // Verify signature
    const data = `${headerBase64}.${payloadBase64}`
    const encoder = new TextEncoder()

    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(JWT_SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )

    // Convert base64url back to base64
    const signature = atob(signatureBase64.replace(/-/g, '+').replace(/_/g, '/'))
    const signatureBuffer = new Uint8Array(signature.split('').map(c => c.charCodeAt(0)))

    const isValid = await crypto.subtle.verify('HMAC', key, signatureBuffer, encoder.encode(data))

    if (!isValid) {
      console.error('Invalid token signature');
      throw new Error('Invalid token signature')
    }

    // Decode payload
    const payload = JSON.parse(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')))

    // Check expiration
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp && payload.exp < now) {
      console.error('Token has expired');
      throw new Error('Token has expired')
    }

    return payload
  } catch (error) {
    throw new Error('Invalid or expired token')
  }
}

export function getTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  return authHeader.split(' ')[1]
}

export async function requireAuth(request: NextRequest, allowedRoles?: string[]) {
  let token = getTokenFromRequest(request)

  if (!token) {
    // try cookie 
    const cookie = request.cookies.get('token')
    if (!cookie) {
      throw new Error('Authentication required')
    }

    token = cookie.value;
  }

  const decoded = await verifyToken(token)

  if (allowedRoles && !allowedRoles.includes(decoded.role)) {
    throw new Error('Insufficient permissions')
  }

  return decoded
}

export async function requireAdmin(request: NextRequest, requiredLevel?: 'ADMIN' | 'SUPERADMIN') {
  const decoded = await requireAuth(request, ['admin'])

  if (requiredLevel === 'SUPERADMIN' && decoded.permission_level !== 'SUPERADMIN') {
    throw new Error('SUPERADMIN access required')
  }

  return decoded
}

export async function optionalAuth(request: NextRequest) {
  try {
    // try cookie 
    let token = getTokenFromRequest(request)
    if (!token) {
      const cookie = request.cookies.get('token')
      if (!cookie) {
        return null
      }

      token = cookie.value;
    }

    return verifyToken(token) as any
  } catch {
    return null
  }
}