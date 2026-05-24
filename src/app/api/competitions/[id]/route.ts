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

    const competition = await prisma.competition.findUnique({
      where: { competition_id: id },
      select: {
        competition_id: true,
        competition_name: true,
        description: true,
        registration_fee: true,
        team_capacity: true,
        start_date: true,
        end_date: true,
        whatsapp_group_link: true,
        competition_type: {
          select: {
            type_id: true,
            type_name: true
          }
        },
        teams: {
          select: {
            team_id: true,
            team_name: true,
            team_status: true,
            leader: {
              select: {
                participant_id: true,
                full_name: true,
                email: true
              }
            }
          }
        },
        requiredDocument: {
          select: {
            document_id: true,
            document_name: true,
            description: true
          }
        }
      }
    })

    if (!competition) {
      return errorResponse('Competition not found', 404)
    }

    return successResponse({ competition })

  } catch (error: any) {
    console.error('Get competition error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { 
      competition_type_id, 
      competition_name, 
      description, 
      registration_fee, 
      team_capacity, 
      start_date, 
      end_date,
      whatsapp_group_link
    } = body

    const updateData: any = {}
    
    if (competition_type_id) updateData.competition_type_id = competition_type_id
    if (competition_name) updateData.competition_name = competition_name
    if (description !== undefined) updateData.description = description
    if (registration_fee) updateData.registration_fee = registration_fee
    if (team_capacity) updateData.team_capacity = team_capacity
    if (start_date) updateData.start_date = new Date(start_date)
    if (end_date) updateData.end_date = new Date(end_date)
    if (whatsapp_group_link) updateData.whatsapp_group_link = whatsapp_group_link

    if (Object.keys(updateData).length === 0) {
      return errorResponse('No data to update', 400)
    }

    const competition = await prisma.competition.update({
      where: { competition_id: id },
      data: updateData,
      select: {
        competition_id: true,
        competition_name: true,
        description: true,
        registration_fee: true,
        team_capacity: true,
        start_date: true,
        end_date: true,
        whatsapp_group_link: true,
        competition_type: {
          select: {
            type_id: true,
            type_name: true
          }
        }
      }
    })

    return successResponse({ competition }, 'Competition updated successfully')

  } catch (error: any) {
    console.error('Update competition error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Competition not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request, 'SUPERADMIN')
    const { id } = await params

    const teamCount = await prisma.team.count({
      where: { competition_id: id }
    })

    if (teamCount > 0) {
      return errorResponse('Cannot delete competition that has teams', 400)
    }

    await prisma.competition.delete({
      where: { competition_id: id }
    })

    return successResponse(null, 'Competition deleted successfully')

  } catch (error: any) {
    console.error('Delete competition error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Competition not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}