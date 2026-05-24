'use client'

import { useEffect, useState } from "react"
import { DashboardGradientBox } from "@/components/fragments/Box"
import { formatDistanceToNow } from "date-fns"
import { id } from "date-fns/locale"
import { BellIcon, CheckCircleIcon, ExclamationCircleIcon, DocumentTextIcon, UserGroupIcon, CalendarIcon } from "@heroicons/react/24/outline"
import * as Sentry from "@sentry/nextjs";

interface Notification {
  notification_id: string
  title: string
  message: string
  type: 'VERIFICATION_APPROVED' | 'VERIFICATION_REJECTED' | 'TEAM_INVITATION' | 'SUBMISSION_VERIFIED' | 'SUBMISSION_REJECTED' | 'TEAM_MEMBER_JOINED' | 'COMPETITION_REMINDER'
  is_read: boolean
  created_at: string
  related_id?: string
  action_url?: string
}

interface NotificationResponse {
  success: boolean
  data: {
    notifications: Notification[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
    unreadCount: number
  }
}

const NotificationList = () => {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'VERIFICATION_APPROVED':
        return <CheckCircleIcon className="h-8 w-8 text-green-400" />
      case 'VERIFICATION_REJECTED':
        return <ExclamationCircleIcon className="h-8 w-8 text-red-400" />
      case 'TEAM_INVITATION':
        return <UserGroupIcon className="h-8 w-8 text-purple-400" />
      case 'SUBMISSION_VERIFIED':
        return <DocumentTextIcon className="h-8 w-8 text-green-400" />
      case 'SUBMISSION_REJECTED':
        return <DocumentTextIcon className="h-8 w-8 text-red-400" />
      case 'TEAM_MEMBER_JOINED':
        return <UserGroupIcon className="h-8 w-8 text-blue-400" />
      case 'COMPETITION_REMINDER':
        return <CalendarIcon className="h-8 w-8 text-amber-400" />
      default:
        return <BellIcon className="h-8 w-8 text-purple-400" />
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return formatDistanceToNow(date, { addSuffix: true, locale: id })
    } catch (e) {
      return dateString
    }
  }

  const fetchNotifications = async (pageNum = 1) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/notifications?page=${pageNum}&limit=10`)
      if (!response.ok) {
        throw new Error('Gagal memuat notifikasi')
      }

      const data: NotificationResponse = await response.json()

      if (pageNum === 1) {
        setNotifications(data.data.notifications)
      } else {
        setNotifications(prev => [...prev, ...data.data.notifications])
      }

      setUnreadCount(data.data.unreadCount)
      setHasMore(data.data.pagination.page < data.data.pagination.totalPages)
      setPage(pageNum)
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat memuat notifikasi')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'PATCH',
      })

      if (!response.ok) {
        throw new Error('Gagal menandai notifikasi sebagai dibaca')
      }

      setNotifications(prev =>
        prev.map(notif =>
          notif.notification_id === id
            ? { ...notif, is_read: true }
            : notif
        )
      )

      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (err) {
      console.error('Error marking notification as read:', err)
      Sentry.captureException(err)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchNotifications(page + 1)
    }
  }

  if (error) {
    return <div className="text-center text-red-500 font-[Amiko]">{error}</div>
  }

  return (
    <div className="space-y-4 mb-8">
      {unreadCount > 0 && (
        <div className="mb-6">
          <h2 className="text-base font-[Krona_One] mb-2">
            Notifikasi Baru <span className="text-purple-400">({unreadCount})</span>
          </h2>
        </div>
      )}

      {loading && page === 1 ? (
        <div className="text-center py-10">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-white border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" />
          <p className="mt-2 font-[Amiko]">Memuat notifikasi...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-10">
          <BellIcon className="h-12 w-12 mx-auto text-gray-400 mb-3" />
          <h1 className="text-center text-2xl font-[Krona_One]">Tidak ada notifikasi</h1>
        </div>
      ) : (
        <>
          {notifications.map((notification) => (
            <div key={notification.notification_id} className="mt-4">
              <DashboardGradientBox
                className={`transition-all ${!notification.is_read ? 'border-l-4 border-l-purple-500' : ''}`}
                onClick={() => !notification.is_read && markAsRead(notification.notification_id)}
              >
                <div className="flex gap-4 items-start">
                  <div className="p-2 rounded-full bg-[rgba(255,255,255,0.05)] flex items-center justify-center">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex justify-between items-start">
                      <h3 className="text-lg font-medium font-[Krona_One]">{notification.title}</h3>
                      {!notification.is_read && (
                        <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                      )}
                    </div>
                    {/* <h4 className="text-xs text-[rgba(255,255,255,.7)] mt-1 font-[Amiko]">
                      {formatDate(notification.created_at)}
                    </h4>  */}
                    <pre className="text-base font-[Amiko] mt-2">{notification.message}</pre>

                    {notification.action_url && (
                      <a
                        href={notification.action_url}
                        className="text-sm font-[Amiko] text-purple-400 hover:text-purple-300 mt-2 inline-block"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Lihat Detail
                      </a>
                    )}
                  </div>
                </div>
              </DashboardGradientBox>
            </div>
          ))}

          {loading && page > 1 && (
            <div className="text-center py-4">
              <div className="inline-block h-6 w-6 animate-spin rounded-full border-4 border-solid border-white border-r-transparent" />
            </div>
          )}

          {hasMore && !loading && (
            <div className="text-center pt-4">
              <button
                onClick={loadMore}
                className="px-4 py-2 bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.15)] rounded-md text-sm transition-colors font-[Amiko]"
              >
                Muat lebih banyak
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default NotificationList
