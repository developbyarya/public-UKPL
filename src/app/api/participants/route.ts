import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams } from '@/lib/utils'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request)

    const { page, limit, search, status } = parseSearchParams(request.url)
    const where: any = {}

    if (status && ['UNVERIFIED', 'PENDING', 'VERIFIED'].includes(status)) {
      where.verification_status = status
    }

    if (search) {
      where.OR = [
        { full_name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { institution: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [participants, total] = await Promise.all([
      prisma.participant.findMany({
        where,
        select: {
          participant_id: true,
          email: true,
          full_name: true,
          institution: true,
          verification_status: true,
          _count: {
            select: {
              leading_teams: true,
              team_members: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { full_name: 'asc' }
      }),
      prisma.participant.count({ where })
    ])

    return successResponse({
      participants,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get participants error:', error)
    return errorResponse('Internal server error', 500)
  }
}