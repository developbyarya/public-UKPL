import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requireAdmin } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { page, limit, search, status } = parseSearchParams(request.url)

    const where: any = {}

    if (decoded.role === 'participant') {
      where.OR = [
        { leader_id: decoded.id },
        { team_members: { some: { participant_id: decoded.id } } }
      ]
    }

    if (status && ['UNVERIFIED', 'PENDING', 'VERIFIED'].includes(status)) {
      where.team_status = status
    }

    if (search) {
      where.team_name = {
        contains: search,
        mode: 'insensitive'
      }
    }

    const [teams, total] = await Promise.all([
      prisma.team.findMany({
        where,
        select: {
          team_id: true,
          team_name: true,
          join_code: true,
          team_status: true,
          lolos: true,
          leader: {
            select: {
              participant_id: true,
              full_name: true,
              email: true
            }
          },
          competition: {
            select: {
              competition_id: true,
              competition_name: true,
              team_capacity: true
            }
          },
          _count: {
            select: {
              team_members: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { team_name: 'asc' }
      }),
      prisma.team.count({ where })
    ])

    return successResponse({
      teams,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get teams error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant'])
    const body = await request.json()
    const { team_name, competition_id } = body

    if (!team_name || !competition_id) {
      return errorResponse('Team name and competition ID are required', 400)
    }

    if (team_name.length > 25) {
      return errorResponse('Team name must be at most 25 characters', 400)
    }

    const competition = await prisma.competition.findUnique({
      where: { competition_id }
    })

    if (!competition) {
      return errorResponse('Competition not found', 404)
    }

    const existingTeam = await prisma.team.findFirst({
      where: {
        leader_id: decoded.id,
        competition_id
      }
    })

    if (existingTeam) {
      return errorResponse('You are already a leader of a team in this competition', 409)
    }

    const generateJoinCode = () => {
      return Math.random().toString(36).substr(2, 8).toUpperCase()
    }

    let joinCode = generateJoinCode()
    let codeExists = await prisma.team.findUnique({ where: { join_code: joinCode } })

    while (codeExists) {
      joinCode = generateJoinCode()
      codeExists = await prisma.team.findUnique({ where: { join_code: joinCode } })
    }

    const team = await prisma.team.create({
      data: {
        team_name,
        competition_id,
        leader_id: decoded.id,
        join_code: joinCode
      },
      select: {
        team_id: true,
        team_name: true,
        join_code: true,
        team_status: true,
        leader: {
          select: {
            participant_id: true,
            full_name: true,
            email: true
          }
        },
        competition: {
          select: {
            competition_id: true,
            competition_name: true,
            team_capacity: true
          }
        }
      }
    })

    return successResponse({ team }, 'Team created successfully', 201)

  } catch (error: any) {
    console.error('Create team error:', error)
    return errorResponse('Internal server error', 500)
  }
}