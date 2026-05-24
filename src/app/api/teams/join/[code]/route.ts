import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'
import { createBulkNotifications } from '@/lib/notifications' // TAMBAHKAN IMPORT INI

interface RouteParams {
  params: Promise<{ code: string }>
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant'])
    const { code } = await params

    const team = await prisma.team.findUnique({
      where: { join_code: code },
      select: {
        team_id: true,
        team_name: true,
        leader_id: true,
        competition: {
          select: {
            competition_id: true,
            competition_name: true,
            team_capacity: true
          }
        },
        leader: {
          select: {
            full_name: true
          }
        },
        _count: {
          select: {
            team_members: true
          }
        }
      }
    })

    if (!team) {
      return errorResponse('Invalid join code', 404)
    }

    if (team.leader_id === decoded.id) {
      return errorResponse('You are already the leader of this team', 409)
    }

    const existingMember = await prisma.teamMember.findFirst({
      where: {
        team_id: team.team_id,
        participant_id: decoded.id
      }
    })

    if (existingMember) {
      return errorResponse('You are already a member of this team', 409)
    }

    const existingTeamMembership = await prisma.teamMember.findFirst({
      where: {
        participant_id: decoded.id,
        team: {
          competition_id: team.competition.competition_id
        }
      }
    })

    const existingTeamLeadership = await prisma.team.findFirst({
      where: {
        leader_id: decoded.id,
        competition_id: team.competition.competition_id
      }
    })

    if (existingTeamMembership || existingTeamLeadership) {
      return errorResponse('You are already in a team for this competition', 409)
    }

    const currentMemberCount = team._count.team_members + 1
    if (currentMemberCount >= team.competition.team_capacity) {
      return errorResponse('Team is already full', 409)
    }

    const teamMember = await prisma.teamMember.create({
      data: {
        team_id: team.team_id,
        participant_id: decoded.id
      },
      select: {
        team_member_id: true,
        participant: {
          select: {
            participant_id: true,
            full_name: true,
            email: true,
            institution: true
          }
        },
        team: {
          select: {
            team_id: true,
            team_name: true,
            competition: {
              select: {
                competition_name: true
              }
            }
          }
        }
      }
    })

    try {
      const notifications = [
        {
          participant_id: team.leader_id,
          title: 'New Team Member Joined! 👥',
          message: `${teamMember.participant.full_name} has joined your team "${team.team_name}" for ${team.competition.competition_name}`,
          type: 'TEAM_MEMBER_JOINED' as const,
          related_id: team.team_id,
          action_url: `/dashboard/teams/${team.team_id}`
        },
        {
          participant_id: decoded.id,
          title: 'Successfully Joined Team! 🎉',
          message: `You have successfully joined team "${team.team_name}" for ${team.competition.competition_name}. Team leader: ${team.leader.full_name}`,
          type: 'TEAM_INVITATION' as const,
          related_id: team.team_id,
          action_url: `/dashboard/teams/${team.team_id}`
        }
      ]

      await createBulkNotifications(notifications)

    } catch (notificationError) {
      console.error('❌ Failed to send notifications:', notificationError)
    }

    return successResponse({ teamMember }, 'Successfully joined team', 201)

  } catch (error: any) {
    console.error('Join team error:', error)
    return errorResponse('Internal server error', 500)
  }
}