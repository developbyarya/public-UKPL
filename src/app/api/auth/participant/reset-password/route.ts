import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { verifyToken } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, new_password } = body

    if (!token || !new_password) {
      return errorResponse('Token and new password are required', 400)
    }

    if (new_password.length < 6) {
      return errorResponse('Password must be at least 6 characters', 400)
    }

    let decoded
    try {
      decoded = await verifyToken(token)
      if (decoded.type !== 'password_reset') {
        return errorResponse('Invalid reset token', 400)
      }
    } catch (error) {
      return errorResponse('Invalid or expired token', 400)
    }

    const participant = await prisma.participant.findFirst({
      where: {
        participant_id: decoded.id,
        reset_token: token,
        reset_token_expires: {
          gt: new Date() // Token hasn't expired
        }
      }
    })

    if (!participant) {
      return errorResponse('Invalid or expired token', 400)
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(new_password, salt)

    await prisma.participant.update({
      where: { participant_id: participant.participant_id },
      data: {
        password_hash: hashedPassword,
        reset_token: null,
        reset_token_expires: null
      }
    })

    return successResponse(null, 'Password has been reset successfully')

  } catch (error: any) {
    console.error('Reset password error:', error)
    return errorResponse('Internal server error', 500)
  }
}