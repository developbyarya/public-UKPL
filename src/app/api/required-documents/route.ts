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
        { document_name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [documents, total] = await Promise.all([
      prisma.requiredDocument.findMany({
        where,
        select: {
          document_id: true,
          document_name: true,
          description: true,
          competition: {
            select: {
              competition_id: true,
              competition_name: true
            }
          },
          _count: {
            select: {
              submitted_document: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { document_name: 'asc' }
      }),
      prisma.requiredDocument.count({ where })
    ])

    return successResponse({
      documents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get required documents error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request)
    const body = await request.json()
    const { competition_id, document_name, description } = body

    if (!competition_id || !document_name || !description) {
      return errorResponse('Competition ID, document name, and description are required', 400)
    }

    const competition = await prisma.competition.findUnique({
      where: { competition_id }
    })

    if (!competition) {
      return errorResponse('Competition not found', 404)
    }

    const document = await prisma.requiredDocument.create({
      data: {
        competition_id,
        document_name,
        description
      },
      select: {
        document_id: true,
        document_name: true,
        description: true,
        competition: {
          select: {
            competition_id: true,
            competition_name: true
          }
        }
      }
    })

    return successResponse({ document }, 'Required document created successfully', 201)

  } catch (error: any) {
    console.error('Create required document error:', error)
    return errorResponse('Internal server error', 500)
  }
}