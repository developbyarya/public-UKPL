import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getUnreadNotificationCount } from '@/lib/notifications'
import { errorResponse } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant'])
    
    const unreadCount = await getUnreadNotificationCount(decoded.id)

    return Response.json({
      success: true,
      data: { unreadCount }
    })

  } catch (error: any) {
    console.error('Get unread count error:', error)
    return errorResponse('Internal server error', 500)
  }
}