import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, generateToken } from '@/lib/auth'
import { errorResponse, successResponse, validateEmail } from '@/lib/utils'
import * as Sentry from "@sentry/nextjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return errorResponse('Email and password must be fill', 400)
    }

    if (!validateEmail(email)) {
      return errorResponse('Email format not valid', 400)
    }

    const participant = await prisma.participant.findUnique({
      where: { email },
      select: {
        participant_id: true,
        email: true,
        password_hash: true,
        full_name: true,
        institution: true,
        verification_status: true
      }
    })

    if (!participant) {
      return errorResponse('Email or password incorrect', 401)
    }

    const isValidPassword = await verifyPassword(password, participant.password_hash)
    if (!isValidPassword) {
      return errorResponse('Email or password incorrect', 401)
    }

    const token = generateToken({
      id: participant.participant_id,
      email: participant.email,
      role: 'participant'
    })

    const { password_hash, ...participantData } = participant

    return successResponse({
      token,
      user: participantData
    }, 'Login successful')

  } catch (error) {
    console.error('Participant login error:', error)
    Sentry.captureException(error)
    return errorResponse('Internal server error', 500)
  }
}