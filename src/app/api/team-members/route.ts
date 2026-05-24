import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { page, limit, search } = parseSearchParams(request.url)
    const { searchParams } = new URL(request.url)
    const team_id = searchParams.get('team_id')
    
    const where: any = {}
    
    if (team_id) {
      where.team_id = team_id
      
      if (decoded.role === 'participant') {
        const team = await prisma.team.findUnique({
          where: { team_id },
          select: {
            leader_id: true,
            team_members: {
              select: { participant_id: true }
            }
          }
        })
        
        if (!team) {
          return errorResponse('Team not found', 404)
        }
        
        const isTeamMember = team.leader_id === decoded.id ||
          team.team_members.some(member => member.participant_id === decoded.id)
        
        if (!isTeamMember) {
          return errorResponse('Access denied', 403)
        }
      }
    } else if (decoded.role === 'participant') {
      const userTeams = await prisma.team.findMany({
        where: {
          OR: [
            { leader_id: decoded.id },
            { team_members: { some: { participant_id: decoded.id } } }
          ]
        },
        select: { team_id: true }
      })
      
      const teamIds = userTeams.map(team => team.team_id)
      where.team_id = { in: teamIds }
    }
    
    if (search) {
      where.participant = {
        OR: [
          { full_name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      }
    }

    const [teamMembers, total] = await Promise.all([
      prisma.teamMember.findMany({
        where,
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
              leader: {
                select: {
                  participant_id: true,
                  full_name: true
                }
              },
              competition: {
                select: {
                  competition_name: true
                }
              }
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { participant: { full_name: 'asc' } }
      }),
      prisma.teamMember.count({ where })
    ])

    return successResponse({
      teamMembers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get team members error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    // 
  } catch (error: any) {
    console.error('Add team member error:', error)
    return errorResponse('Internal server error', 500)
  }
}