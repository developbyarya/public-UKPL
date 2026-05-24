import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { status, admin_notes } = body

    if (!['VERIFIED', 'PENDING', 'UNVERIFIED'].includes(status)) {
      return errorResponse('Invalid status', 400)
    }

    const submission = await prisma.participantSubmission.update({
      where: { submission_participant_id: id },
      data: {
        status_participant_submission: status,
        admin_notes_participant_submission: admin_notes || '',
        verified_by_id: decoded.id
      },
      select: {
        submission_participant_id: true,
        participant_submission_file_path: true,
        status_participant_submission: true,
        admin_notes_participant_submission: true,
        verified_by: {
          select: {
            admin_id: true,
            full_name: true
          }
        },
        participant_requirement: {
          select: {
            requirement_name: true,
          }
        },
        participant: {
          select: {
            full_name: true,
            email: true
          }
        }
      }
    })

    return successResponse({ submission }, `Submission ${status.toLowerCase()} successfully`)

  } catch (error: any) {
    console.error('Verify participant submission error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Submission not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}