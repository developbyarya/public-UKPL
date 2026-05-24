import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { createNotification } from '@/lib/notifications'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const adminData = await requireAuth(request, ['admin'])
    const { id } = await params
    const body = await request.json()
    const { status } = body

    if (!['VERIFIED', 'PENDING', 'UNVERIFIED'].includes(status)) {
      return errorResponse('Invalid status', 400)
    }

    const participant = await prisma.participant.update({
      where: { participant_id: id },
      data: { 
        verification_status: status
      },
      select: {
        participant_id: true,
        email: true,
        full_name: true,
        verification_status: true
      }
    })

    if (status === 'VERIFIED') {
      await createNotification({
        participant_id: id,
        title: 'Account Verified!',
        message: `Congratulations ${participant.full_name}! Your account has been verified by our admin team. You can now participate in competitions.`,
        type: 'VERIFICATION_APPROVED',
        action_url: '/dashboard'
      })
    } else if (status === 'UNVERIFIED') {
      await createNotification({
        participant_id: id,
        title: 'Account Verification Required',
        message: `Hello ${participant.full_name}, your account verification was not approved. Please check your submitted documents and try again.`,
        type: 'VERIFICATION_REJECTED',
        action_url: '/dashboard/profile'
      })
    }

    return successResponse({
      participant,
      message: `Participant verification status updated to ${status}`
    })

  } catch (error: any) {
    console.error('Verify participant error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Participant not found', 404)
    }
      return errorResponse('Internal server error', 500)
  }
}