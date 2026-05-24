import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, optionalAuth } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    await optionalAuth(request)

    const { page, limit, search } = parseSearchParams(request.url)
    
    const where: any = {}
    
    if (search) {
      where.OR = [
        { competition_name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [competitions, total] = await Promise.all([
      prisma.competition.findMany({
        where,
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
          _count: {
            select: {
              teams: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { start_date: 'desc' }
      }),
      prisma.competition.count({ where })
    ])

    return successResponse({
      competitions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get competitions error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request)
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

    if (!competition_type_id || !competition_name || !registration_fee || !team_capacity || !start_date || !end_date) {
      return errorResponse('All required fields must be filled', 400)
    }

    if (new Date(start_date) >= new Date(end_date)) {
      return errorResponse('End date must be after start date', 400)
    }

    const competitionType = await prisma.competitionType.findUnique({
      where: { type_id: competition_type_id }
    })

    if (!competitionType) {
      return errorResponse('Competition type not found', 404)
    }

    const competition = await prisma.competition.create({
      data: {
        competition_type_id,
        competition_name,
        description,
        registration_fee,
        team_capacity,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        whatsapp_group_link
      },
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

    return successResponse({ competition }, 'Competition created successfully', 201)

  } catch (error: any) {
    console.error('Create competition error:', error)
    return errorResponse('Internal server error', 500)
  }
}