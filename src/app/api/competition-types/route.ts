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
      where.type_name = {
        contains: search,
        mode: 'insensitive'
      }
    }

    const [competitionTypes, total] = await Promise.all([
      prisma.competitionType.findMany({
        where,
        select: {
          type_id: true,
          type_name: true,
          _count: {
            select: {
              competitions: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { type_name: 'asc' }
      }),
      prisma.competitionType.count({ where })
    ])

    return successResponse({
      competitionTypes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get competition types error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request)
    const body = await request.json()
    const { type_name } = body

    if (!type_name) {
      return errorResponse('Type name is required', 400)
    }

    const existingType = await prisma.competitionType.findFirst({
      where: {
        type_name: {
          equals: type_name,
          mode: 'insensitive'
        }
      }
    })

    if (existingType) {
      return errorResponse('Competition type already exists', 409)
    }

    const competitionType = await prisma.competitionType.create({
      data: {
        type_name
      },
      select: {
        type_id: true,
        type_name: true
      }
    })

    return successResponse({ competitionType }, 'Competition type created successfully', 201)

  } catch (error: any) {
    console.error('Create competition type error:', error)
    return errorResponse('Internal server error', 500)
  }
}