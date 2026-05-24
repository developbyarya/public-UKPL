import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, hashPassword } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams, validateEmail, validatePassword } from '@/lib/utils'
import * as Sentry from "@sentry/nextjs";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request, 'SUPERADMIN')

    const { page, limit, search } = parseSearchParams(request.url)

    const where: any = {}

    if (search) {
      where.OR = [
        { full_name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    }

    const [admins, total] = await Promise.all([
      prisma.admin.findMany({
        where,
        select: {
          admin_id: true,
          email: true,
          full_name: true,
          permission_level: true,
          _count: {
            select: {
              verified_submissions: true,
              verified_participant_submissions: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { full_name: 'asc' }
      }),
      prisma.admin.count({ where })
    ])

    return successResponse({
      admins,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get admins error:', error)
    Sentry.captureException(error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request, 'SUPERADMIN')
    const body = await request.json()
    const { email, password, full_name, permission_level } = body

    if (!email || !password || !full_name) {
      return errorResponse('Email, password, and full name are required', 400)
    }

    if (!validateEmail(email)) {
      return errorResponse('Invalid email format', 400)
    }

    if (!validatePassword(password)) {
      return errorResponse('Password must be at least 6 characters', 400)
    }

    if (permission_level && !['ADMIN', 'SUPERADMIN'].includes(permission_level)) {
      return errorResponse('Invalid permission level', 400)
    }

    const existingAdmin = await prisma.admin.findUnique({
      where: { email }
    })

    if (existingAdmin) {
      return errorResponse('Email already exists', 409)
    }

    const hashedPassword = await hashPassword(password)

    const admin = await prisma.admin.create({
      data: {
        email,
        password_has: hashedPassword,
        full_name,
        permission_level: permission_level || 'ADMIN'
      },
      select: {
        admin_id: true,
        email: true,
        full_name: true,
        permission_level: true
      }
    })

    return successResponse({ admin }, 'Admin created successfully', 201)

  } catch (error: any) {
    console.error('Create admin error:', error)
    return errorResponse('Internal server error', 500)
  }
}