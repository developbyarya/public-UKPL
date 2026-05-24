import { prisma } from './prisma'

export interface CreateNotificationParams {
  participant_id: string
  title: string
  message: string
  type: 'VERIFICATION_APPROVED' | 'VERIFICATION_REJECTED' | 'TEAM_INVITATION' | 'SUBMISSION_VERIFIED' | 'SUBMISSION_REJECTED' | 'TEAM_MEMBER_JOINED' | 'COMPETITION_REMINDER'
  related_id?: string
  action_url?: string
}

export async function createNotification(params: CreateNotificationParams) {
  try {
    const notification = await prisma.notification.create({
      data: {
        participant_id: params.participant_id,
        title: params.title,
        message: params.message,
        type: params.type,
        related_id: params.related_id,
        action_url: params.action_url
      }
    })
    return notification
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}

export async function createBulkNotifications(notifications: CreateNotificationParams[]) {
  try {
    const result = await prisma.notification.createMany({
      data: notifications
    })
    return result
  } catch (error) {
    console.error('Error creating bulk notifications:', error)
    throw error
  }
}

export async function markNotificationAsRead(notification_id: string, participant_id: string) {
  try {
    const notification = await prisma.notification.update({
      where: {
        notification_id,
        participant_id
      },
      data: {
        is_read: true
      }
    })
    return notification
  } catch (error) {
    console.error('Error marking notification as read:', error)
    throw error
  }
}

export async function getUnreadNotificationCount(participant_id: string): Promise<number> {
  try {
    const count = await prisma.notification.count({
      where: {
        participant_id,
        is_read: false
      }
    })
    return count
  } catch (error) {
    console.error('Error getting unread notification count:', error)
    return 0
  }
}

export async function getUserNotifications(participant_id: string, limit: number = 20, offset: number = 0) {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        participant_id
      },
      orderBy: {
        created_at: 'desc'
      },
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
    return notifications
  } catch (error) {
    console.error('Error getting user notifications:', error)
    return []
  }
}