import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    const submission = await prisma.participantSubmission.findUnique({
      where: { submission_participant_id: id },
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
        participant: {
          select: {
            participant_id: true,
            full_name: true,
            email: true,
            institution: true
          }
        }
      }
    })

    if (!submission) {
      return errorResponse('Submission not found', 404)
    }

    if (decoded.role === 'participant' && submission.participant.participant_id !== decoded.id) {
      return errorResponse('Access denied', 403)
    }

    return successResponse({ submission })

  } catch (error: any) {
    console.error('Get participant submission error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params
    const body = await request.json()
    const { submission_link_or_file, status_participant_submission, admin_notes } = body

    const submission = await prisma.participantSubmission.findUnique({
      where: { submission_participant_id: id },
      select: {
        participant_id: true,
        status_participant_submission: true
      }
    })

    if (!submission) {
      return errorResponse('Submission not found', 404)
    }

    const updateData: any = {}

    if (decoded.role === 'participant') {
      if (submission.participant_id !== decoded.id) {
        return errorResponse('Access denied', 403)
      }

      if (submission.status_participant_submission === 'VERIFIED') {
        return errorResponse('Cannot update verified submission', 400)
      }

      if (submission_link_or_file) updateData.submission_link_or_file = submission_link_or_file
    }

    if (decoded.role === 'admin') {
      if (status_participant_submission && ['UNVERIFIED', 'PENDING', 'VERIFIED'].includes(status_participant_submission)) {
        updateData.status_participant_submission = status_participant_submission
        updateData.verified_by_admin_id = decoded.id
      }
      if (admin_notes !== undefined) updateData.admin_notes = admin_notes
    }

    if (Object.keys(updateData).length === 0) {
      return errorResponse('No data to update', 400)
    }

    const updatedSubmission = await prisma.participantSubmission.update({
      where: { submission_participant_id: id },
      data: updateData,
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
        }
      }
    })

    return successResponse({ submission: updatedSubmission }, 'Submission updated successfully')

  } catch (error: any) {
    console.error('Update participant submission error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Submission not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    const submission = await prisma.participantSubmission.findUnique({
      where: { submission_participant_id: id },
      select: {
        participant_id: true,
        status_participant_submission: true
      }
    })

    if (!submission) {
      return errorResponse('Submission not found', 404)
    }

    if (decoded.role === 'participant') {
      if (submission.participant_id !== decoded.id) {
        return errorResponse('Access denied', 403)
      }

      if (submission.status_participant_submission === 'VERIFIED') {
        return errorResponse('Cannot delete verified submission', 400)
      }
    }

    await prisma.participantSubmission.delete({
      where: { submission_participant_id: id }
    })

    return successResponse(null, 'Submission deleted successfully')

  } catch (error: any) {
    console.error('Delete participant submission error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Submission not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}