import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requireAdmin } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    if (decoded.role === 'participant' && decoded.id !== id) {
      return errorResponse('Access denied', 403)
    }

    const participant = await prisma.participant.findUnique({
      where: { participant_id: id },
      select: {
        participant_id: true,
        email: true,
        full_name: true,
        institution: true,
        verification_status: true,
        leading_teams: {
          select: {
            team_id: true,
            team_name: true,
            team_status: true,
            competition: {
              select: {
                competition_id: true,
                competition_name: true
              }
            }
          }
        },
        team_members: {
          select: {
            team: {
              select: {
                team_id: true,
                team_name: true,
                team_status: true,
                competition: {
                  select: {
                    competition_id: true,
                    competition_name: true
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!participant) {
      return errorResponse('Participant not found', 404)
    }

    return successResponse({ participant })

  } catch (error: any) {
    console.error('Get participant error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params
    const body = await request.json()
    const { full_name, institution } = body

    if (decoded.role === 'participant' && decoded.id !== id) {
      return errorResponse('Access denied', 403)
    }

    const updateData: any = {}
    if (full_name) updateData.full_name = full_name
    if (institution) updateData.institution = institution

    if (Object.keys(updateData).length === 0) {
      return errorResponse('No data to update', 400)
    }

    const participant = await prisma.participant.update({
      where: { participant_id: id },
      data: updateData,
      select: {
        participant_id: true,
        email: true,
        full_name: true,
        institution: true,
        verification_status: true
      }
    })

    return successResponse({ participant }, 'Profile successfully updated')

  } catch (error: any) {
    console.error('Update participant error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Participant not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request, 'SUPERADMIN')
    const { id } = await params

    await prisma.participant.delete({
      where: { participant_id: id }
    })

    return successResponse(null, 'Participant successfully deleted')

  } catch (error: any) {
    console.error('Delete participant error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Participant not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}