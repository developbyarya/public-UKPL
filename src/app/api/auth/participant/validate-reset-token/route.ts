import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { verifyToken } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token } = body

    if (!token) {
      return errorResponse('Reset token is required', 400)
    }

    try {
      const decoded = await verifyToken(token)
      
      if (decoded.type !== 'password_reset') {
        return errorResponse('Invalid reset token', 400)
      }

      const participant = await prisma.participant.findFirst({
        where: {
          participant_id: decoded.id,
          reset_token: token,
          reset_token_expires: {
            gt: new Date()
          }
        }
      })

      if (!participant) {
        return errorResponse('Invalid or expired reset token', 400)
      }

      return successResponse({ 
        participant_id: participant.participant_id 
      }, 'Token is valid')

    } catch (error) {
      return errorResponse('Invalid or expired reset token', 400)
    }

  } catch (error: any) {
    console.error('Validate reset token error:', error)
    return errorResponse('Internal server error', 500)
  }
}