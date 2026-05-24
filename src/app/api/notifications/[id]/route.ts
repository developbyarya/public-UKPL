import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { markNotificationAsRead } from '@/lib/notifications'
import { errorResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant'])
    const { id } = await params
    
    const notification = await markNotificationAsRead(id, decoded.id)

    return Response.json({
      success: true,
      data: { notification },
      message: 'Notification marked as read'
    })

  } catch (error: any) {
    console.error('Mark notification as read error:', error)
    
    if (error.code === 'P2025') {
      return Response.json({
        success: false,
        error: 'Notification not found'
      }, { status: 404 })
    }
    
    return errorResponse('Internal server error', 500)
  }
}