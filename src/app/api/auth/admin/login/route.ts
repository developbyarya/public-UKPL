import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, generateToken } from '@/lib/auth'
import { errorResponse, successResponse, validateEmail } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return errorResponse('Email or Password must be fill', 400)
    }

    if (!validateEmail(email)) {
      return errorResponse('Wrong email format', 400)
    }

    const admin = await prisma.admin.findUnique({
      where: { email },
      select: {
        admin_id: true,
        email: true,
        password_has: true,
        full_name: true,
        permission_level: true
      }
    })

    if (!admin) {
      return errorResponse('Email or password incorrect', 401)
    }

    const isValidPassword = await verifyPassword(password, admin.password_has)
    if (!isValidPassword) {
      return errorResponse('Email or password incorrent', 401)
    }

    const token = generateToken({
      id: admin.admin_id,
      email: admin.email,
      role: 'admin',
      permission_level: admin.permission_level
    })

    const { password_has, ...adminData } = admin

    return successResponse({
      token,
      user: adminData
    }, 'Login scuccessful')

  } catch (error) {
    console.error('Admin login error:', error)
    return errorResponse('Internal server error', 500)
  }
}