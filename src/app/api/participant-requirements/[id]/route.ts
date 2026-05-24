import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, optionalAuth } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await optionalAuth(request)
    const { id } = await params

    const requirement = await prisma.participantRequirement.findUnique({
      where: { participant_requirement_id: id },
      select: {
        participant_requirement_id: true,
        requirement_name: true,
        description: true,
        participant_submission: {
          select: {
            submission_participant_id: true,
            status_participant_submission: true,
            participant: {
              select: {
                participant_id: true,
                full_name: true,
                email: true
              }
            }
          }
        }
      }
    })

    if (!requirement) {
      return errorResponse('Participant requirement not found', 404)
    }

    return successResponse({ requirement })

  } catch (error: any) {
    console.error('Get participant requirement error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { requirement_name, description } = body

    const updateData: any = {}
    if (requirement_name) updateData.requirement_name = requirement_name
    if (description) updateData.description = description

    if (Object.keys(updateData).length === 0) {
      return errorResponse('No data to update', 400)
    }

    const requirement = await prisma.participantRequirement.update({
      where: { participant_requirement_id: id },
      data: updateData,
      select: {
        participant_requirement_id: true,
        requirement_name: true,
        description: true
      }
    })

    return successResponse({ requirement }, 'Participant requirement updated successfully')

  } catch (error: any) {
    console.error('Update participant requirement error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Participant requirement not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request, 'SUPERADMIN')
    const { id } = await params

    const submissionCount = await prisma.participantSubmission.count({
      where: { participant_requirement_id: id }
    })

    if (submissionCount > 0) {
      return errorResponse('Cannot delete requirement that has submissions', 400)
    }

    await prisma.participantRequirement.delete({
      where: { participant_requirement_id: id }
    })

    return successResponse(null, 'Participant requirement deleted successfully')

  } catch (error: any) {
    console.error('Delete participant requirement error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Participant requirement not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}