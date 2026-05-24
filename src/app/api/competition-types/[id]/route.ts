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

    const competitionType = await prisma.competitionType.findUnique({
      where: { type_id: id },
      select: {
        type_id: true,
        type_name: true,
        competitions: {
          select: {
            competition_id: true,
            competition_name: true,
            start_date: true,
            end_date: true
          }
        }
      }
    })

    if (!competitionType) {
      return errorResponse('Competition type not found', 404)
    }

    return successResponse({ competitionType })

  } catch (error: any) {
    console.error('Get competition type error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { type_name } = body

    if (!type_name) {
      return errorResponse('Type name is required', 400)
    }

    const competitionType = await prisma.competitionType.update({
      where: { type_id: id },
      data: { type_name },
      select: {
        type_id: true,
        type_name: true
      }
    })

    return successResponse({ competitionType }, 'Competition type updated successfully')

  } catch (error: any) {
    console.error('Update competition type error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Competition type not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request, 'SUPERADMIN')
    const { id } = await params

    const competitionCount = await prisma.competition.count({
      where: { competition_type_id: id }
    })

    if (competitionCount > 0) {
      return errorResponse('Cannot delete competition type that has competitions', 400)
    }

    await prisma.competitionType.delete({
      where: { type_id: id }
    })

    return successResponse(null, 'Competition type deleted successfully')

  } catch (error: any) {
    console.error('Delete competition type error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Competition type not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}