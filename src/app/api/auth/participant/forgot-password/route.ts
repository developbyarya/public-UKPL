import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse, validateEmail } from '@/lib/utils'
import { generateToken } from '@/lib/auth'
import { sendForgotPasswordEmail } from '@/lib/email_templates/forgotPassword'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email) {
      return errorResponse('Email is required', 400)
    }

    if (!validateEmail(email)) {
      return errorResponse('Invalid email format', 400)
    }

    const participant = await prisma.participant.findUnique({
      where: { email },
      select: {
        participant_id: true,
        email: true,
        full_name: true
      }
    })

    if (!participant) {
      return successResponse(null, 'If your email is registered, you will receive password reset instructions')
    }

    const resetToken = generateToken({
      id: participant.participant_id,
      email: participant.email,
      type: 'password_reset'
    })

    await prisma.participant.update({
      where: { participant_id: participant.participant_id },
      data: {
        reset_token: resetToken,
        reset_token_expires: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
      }
    })

    const emailSent = await sendForgotPasswordEmail(
      participant.email,
      participant.full_name,
      resetToken
    )

    if (!emailSent) {
      return errorResponse('Failed to send reset email', 500)
    }

    return successResponse(
      null,
      'If your email is registered, you will receive password reset instructions'
    )

  } catch (error: any) {
    console.error('Forgot password error:', error)
    return errorResponse('Internal server error', 500)
  }
}