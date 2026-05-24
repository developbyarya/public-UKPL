import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { getUserNotifications, getUnreadNotificationCount } from '@/lib/notifications'
import { errorResponse } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant'])
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const unread_only = searchParams.get('unread_only') === 'true'
    
    const offset = (page - 1) * limit
    
    let notifications
    if (unread_only) {
      notifications = await prisma.notification.findMany({
        where: {
          participant_id: decoded.id,
          is_read: false
        },
        orderBy: { created_at: 'desc' },
        take: limit,
        skip: offset,
        select: {
          notification_id: true,
          title: true,
          message: true,
          type: true,
          is_read: true,
          created_at: true,
          related_id: true,
          action_url: true
        }
      })
    } else {
      notifications = await getUserNotifications(decoded.id, limit, offset)
    }
    
    const [total, unreadCount] = await Promise.all([
      prisma.notification.count({
        where: {
          participant_id: decoded.id,
          ...(unread_only ? { is_read: false } : {})
        }
      }),
      getUnreadNotificationCount(decoded.id)
    ])

    return Response.json({
      success: true,
      data: {
        notifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        unreadCount
      }
    })

  } catch (error: any) {
    console.error('Get notifications error:', error)
    return errorResponse('Internal server error', 500)
  }
}