import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, generateToken } from '@/lib/auth'
import { errorResponse, successResponse, validateEmail, validatePassword } from '@/lib/utils'
import { sendVerificationCode } from '@/lib/verifyEmail'
import * as Sentry from "@sentry/nextjs";


export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, full_name, institution } = body

    if (!email || !password || !full_name || !institution) {
      return errorResponse('All field must be fill', 400)
    }

    if (!validateEmail(email)) {
      return errorResponse('Email format not valid', 400)
    }

    if (!validatePassword(password)) {
      return errorResponse('Password must be at least 6 characters long', 400)
    }

    const existingParticipant = await prisma.participant.findUnique({
      where: { email }
    })

    if (existingParticipant) {
      return errorResponse('Email already registered', 409)
    }

    const hashedPassword = await hashPassword(password)

    const participant = await prisma.participant.create({
      data: {
        email,
        password_hash: hashedPassword,
        full_name,
        institution,
        verification_status: 'UNVERIFIED'
      },
      select: {
        participant_id: true,
        email: true,
        full_name: true,
        institution: true,
        verification_status: true
      }
    })

    const token = generateToken({
      id: participant.participant_id,
      email: participant.email,
      role: 'participant'
    })

    const isEmailSent = await sendVerificationCode(participant.email);

    if (!isEmailSent) {
      await prisma.participant.delete({
        where: { participant_id: participant.participant_id }
      })
      console.error('Failed to send verification email', 500)
      Sentry.captureMessage('Failed to send verification email', 'error')
      return errorResponse('Failed to send verification email', 500)
    }

    return successResponse({
      token,
      user: participant
    }, 'Registration successful', 201)

  } catch (error) {
    console.error('Participant registration error:', error)
    return errorResponse('Internal server error', 500)
  }
}