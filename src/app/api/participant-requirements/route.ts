import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, optionalAuth } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    await optionalAuth(request)

    const { page, limit, search } = parseSearchParams(request.url)
    const { searchParams } = new URL(request.url)
    const competition_id = searchParams.get('competition_id')

    const where: any = {}

    if (competition_id) {
      where.competition_id = competition_id
    }

    if (search) {
      where.OR = [
        { requirement_name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [requirements, total] = await Promise.all([
      prisma.participantRequirement.findMany({
        where,
        select: {
          participant_requirement_id: true,
          requirement_name: true,
          description: true,
          _count: {
            select: {
              participant_submission: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { requirement_name: 'asc' }
      }),
      prisma.participantRequirement.count({ where })
    ])

    return successResponse({
      requirements,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get participant requirements error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request)
    const body = await request.json()
    const { competition_id, requirement_name, description } = body

    if (!competition_id || !requirement_name || !description) {
      return errorResponse('Competition ID, requirement name, and description are required', 400)
    }

    const competition = await prisma.competition.findUnique({
      where: { competition_id }
    })

    if (!competition) {
      return errorResponse('Competition not found', 404)
    }

    const requirement = await prisma.participantRequirement.create({
      data: {
        requirement_name,
        description
      },
      select: {
        participant_requirement_id: true,
        requirement_name: true,
        description: true,
      }
    })

    return successResponse({ requirement }, 'Participant requirement created successfully', 201)

  } catch (error: any) {
    console.error('Create participant requirement error:', error)
    return errorResponse('Internal server error', 500)
  }
}