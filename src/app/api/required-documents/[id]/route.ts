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

    const document = await prisma.requiredDocument.findUnique({
      where: { document_id: id },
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
        submitted_document: {
          select: {
            submission_id: true,
            verification_status: true,
            team: {
              select: {
                team_id: true,
                team_name: true
              }
            }
          }
        }
      }
    })

    if (!document) {
      return errorResponse('Required document not found', 404)
    }

    return successResponse({ document })

  } catch (error: any) {
    console.error('Get required document error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { document_name, description } = body

    const updateData: any = {}
    if (document_name) updateData.document_name = document_name
    if (description) updateData.description = description

    if (Object.keys(updateData).length === 0) {
      return errorResponse('No data to update', 400)
    }

    const document = await prisma.requiredDocument.update({
      where: { document_id: id },
      data: updateData,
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

    return successResponse({ document }, 'Required document updated successfully')

  } catch (error: any) {
    console.error('Update required document error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Required document not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request, 'SUPERADMIN')
    const { id } = await params

    const submissionCount = await prisma.submittedDocument.count({
      where: { required_document_id: id }
    })

    if (submissionCount > 0) {
      return errorResponse('Cannot delete document that has submissions', 400)
    }

    await prisma.requiredDocument.delete({
      where: { document_id: id }
    })

    return successResponse(null, 'Required document deleted successfully')

  } catch (error: any) {
    console.error('Delete required document error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Required document not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}