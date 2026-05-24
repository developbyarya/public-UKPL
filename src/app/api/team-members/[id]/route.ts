import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    const teamMember = await prisma.teamMember.findUnique({
      where: { team_member_id: id },
      select: {
        team_member_id: true,
        participant: {
          select: {
            participant_id: true,
            full_name: true,
            email: true,
            institution: true,
            verification_status: true
          }
        },
        team: {
          select: {
            team_id: true,
            team_name: true,
            team_status: true,
            leader_id: true,
            leader: {
              select: {
                participant_id: true,
                full_name: true
              }
            },
            competition: {
              select: {
                competition_id: true,
                competition_name: true
              }
            }
          }
        }
      }
    })

    if (!teamMember) {
      return errorResponse('Team member not found', 404)
    }

    if (decoded.role === 'participant') {
      const isTeamLeader = teamMember.team.leader_id === decoded.id
      const isThisMember = teamMember.participant.participant_id === decoded.id
      const isTeamMember = await prisma.teamMember.findFirst({
        where: {
          team_id: teamMember.team.team_id,
          participant_id: decoded.id
        }
      })

      if (!isTeamLeader && !isThisMember && !isTeamMember) {
        return errorResponse('Access denied', 403)
      }
    }

    return successResponse({ teamMember })

  } catch (error: any) {
    console.error('Get team member error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // 
  } catch (error: any) {
    console.error('Remove team member error:', error)
    return errorResponse('Internal server error', 500)
  }
}