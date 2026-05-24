import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, hashPassword } from '@/lib/auth'
import { errorResponse, successResponse, validateEmail, validatePassword } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request)
    const { id } = await params

    const admin = await prisma.admin.findUnique({
      where: { admin_id: id },
      select: {
        admin_id: true,
        email: true,
        full_name: true,
        permission_level: true,
        verified_submissions: {
          select: {
            submission_id: true,
            verification_status: true
          }
        },
        verified_participant_submissions: {
          select: {
            submission_participant_id: true,
            status_participant_submission: true
          }
        }
      }
    })

    if (!admin) {
      return errorResponse('Admin not found', 404)
    }

    return successResponse({ admin })

  } catch (error: any) {
    console.error('Get admin error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { email, password, full_name, permission_level } = body

    if (decoded.id !== id && decoded.permission_level !== 'SUPERADMIN') {
      return errorResponse('Access denied', 403)
    }

    if (permission_level && decoded.permission_level !== 'SUPERADMIN') {
      return errorResponse('Only SUPERADMIN can change permission levels', 403)
    }

    const updateData: any = {}
    
    if (email) {
      if (!validateEmail(email)) {
        return errorResponse('Invalid email format', 400)
      }
      updateData.email = email
    }
    
    if (password) {
      if (!validatePassword(password)) {
        return errorResponse('Password must be at least 6 characters', 400)
      }
      updateData.password_has = await hashPassword(password)
    }
    
    if (full_name) updateData.full_name = full_name
    if (permission_level) updateData.permission_level = permission_level

    if (Object.keys(updateData).length === 0) {
      return errorResponse('No data to update', 400)
    }

    const admin = await prisma.admin.update({
      where: { admin_id: id },
      data: updateData,
      select: {
        admin_id: true,
        email: true,
        full_name: true,
        permission_level: true
      }
    })

    return successResponse({ admin }, 'Admin updated successfully')

  } catch (error: any) {
    console.error('Update admin error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Admin not found', 404)
    }
    if (error.code === 'P2002') {
      return errorResponse('Email already exists', 409)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAdmin(request, 'SUPERADMIN')
    const { id } = await params

    if (decoded.id === id) {
      return errorResponse('Cannot delete your own account', 400)
    }

    await prisma.admin.delete({
      where: { admin_id: id }
    })

    return successResponse(null, 'Admin deleted successfully')

  } catch (error: any) {
    console.error('Delete admin error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Admin not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}