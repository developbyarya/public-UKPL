import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requireAdmin } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    const team = await prisma.team.findUnique({
      where: { team_id: id },
      select: {
        team_id: true,
        team_name: true,
        join_code: true,
        team_status: true,
        lolos: true,
        leader: {
          select: {
            participant_id: true,
            full_name: true,
            email: true,
            institution: true,
            jurusan: true,
            NIM: true,
            no_wa: true,
            discord_id: true,
            alamat: true,
            tanggal_lahir: true
          }
        },
        competition: {
          select: {
            competition_id: true,
            competition_name: true,
            team_capacity: true,
            registration_fee: true,
            start_date: true,
            end_date: true
          }
        },
        team_members: {
          select: {
            team_member_id: true,
            participant: {
              select: {
                participant_id: true,
                full_name: true,
                email: true,
                institution: true,
                NIM: true,
                no_wa: true,
                discord_id: true,
                jurusan: true,
                alamat: true,
                tanggal_lahir: true
              }
            }
          }
        },
        submitted_document: {
          select: {
            submission_id: true,
            verification_status: true,
            required_document: {
              select: {
                document_name: true
              }
            }
          }
        },
        transaction_team: {
          where: {
            transaction_status: {
              in: ["SUCCESS", "PENDING", "FAILED"]
            }
          },
          orderBy: {
            transaction_id: 'desc'
          },
          select: {
            transaction_id: true,
            transaction_status: true,
            payment_link: true
          }
        }
      }
    })

    if (!team) {
      return errorResponse('Team not found', 404)
    }

    if (decoded.role === 'participant') {
      const isTeamMember = team.leader.participant_id === decoded.id ||
        team.team_members.some(member => member.participant.participant_id === decoded.id)

      if (!isTeamMember) {
        return errorResponse('Access denied', 403)
      }
    }

    return successResponse({ team })

  } catch (error: any) {
    console.error('Get team error:', error)
    return errorResponse('Internal server error', 500)
  }
}

// export async function PUT(request: NextRequest, { params }: RouteParams) {
//   try {
//     const decoded = await requireAuth(request, ['participant', 'admin'])
//     const { id } = await params
//     const body = await request.json()
//     const { team_name } = body

//     const team = await prisma.team.findUnique({
//       where: { team_id: id },
//       select: {
//         leader_id: true,
//         team_status: true
//       }
//     })

//     if (!team) {
//       return errorResponse('Team not found', 404)
//     }

//     if (decoded.role === 'participant' && decoded.id !== team.leader_id) {
//       return errorResponse('Only team leader can update team', 403)
//     }

//     const updateData: any = {}
//     if (team_name) updateData.team_name = team_name

//     if (Object.keys(updateData).length === 0) {
//       return errorResponse('No data to update', 400)
//     }

//     const updatedTeam = await prisma.team.update({
//       where: { team_id: id },
//       data: updateData,
//       select: {
//         team_id: true,
//         team_name: true,
//         join_code: true,
//         team_status: true,
//         leader: {
//           select: {
//             participant_id: true,
//             full_name: true,
//             email: true
//           }
//         },
//         competition: {
//           select: {
//             competition_id: true,
//             competition_name: true
//           }
//         }
//       }
//     })

//     return successResponse({ team: updatedTeam }, 'Team updated successfully')

//   } catch (error: any) {
//     console.error('Update team error:', error)
//     if (error.code === 'P2025') {
//       return errorResponse('Team not found', 404)
//     }
//     return errorResponse('Internal server error', 500)
//   }
// }

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    const team = await prisma.team.findUnique({
      where: { team_id: id },
      select: {
        leader_id: true,
        team_status: true
      }
    })

    if (!team) {
      return errorResponse('Team not found', 404)
    }

    if (decoded.role === 'participant' && decoded.id !== team.leader_id) {
      return errorResponse('Only team leader can delete team', 403)
    }

    if (decoded.role === 'admin' && decoded.permission_level !== 'SUPERADMIN') {
      return errorResponse('Only SUPERADMIN can delete teams', 403)
    }

    await prisma.team.delete({
      where: { team_id: id }
    })

    return successResponse(null, 'Team deleted successfully')

  } catch (error: any) {
    console.error('Delete team error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Team not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}