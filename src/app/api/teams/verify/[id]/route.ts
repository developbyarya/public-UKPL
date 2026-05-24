import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { status } = body

    if (!['VERIFIED', 'PENDING', 'UNVERIFIED'].includes(status)) {
      return errorResponse('Invalid status', 400)
    }

    const team = await prisma.team.findUnique({
      where: { team_id: id },
      select: {
        team_id: true,
        team_name: true,
        team_status: true,
        competition: {
          select: {
            competition_id: true,
            competition_name: true,
            requiredDocument: {
              select: { document_id: true }
            }
          }
        },
        leader: {
          select: {
            participant_id: true,
            full_name: true,
            email: true,
            verification_status: true
          }
        },
        team_members: {
          select: {
            participant: {
              select: {
                participant_id: true,
                full_name: true,
                email: true,
                verification_status: true
              }
            }
          }
        }
      }
    })

    if (!team) {
      return errorResponse('Team not found', 404)
    }

    const requiredTeamDocs = await prisma.requiredDocument.findMany({
      where: { competition_id: team.competition.competition_id },
      select: { document_id: true, document_name: true }
    })

    for (const doc of requiredTeamDocs) {
      const submission = await prisma.submittedDocument.findFirst({
        where: {
          team_id: team.team_id,
          required_document_id: doc.document_id
        },
        select: { verification_status: true }
      })
      if (!submission) {
        return errorResponse(
          `Team document ${doc.document_name} has not been uploaded.`,
          400
        )
      }
      if (submission.verification_status !== 'VERIFIED') {
        return errorResponse(
          `Team document ${doc.document_name} has not been verified by admin.`,
          400
        )
      }
    }

    const allParticipants = [
      {
        participant_id: team.leader.participant_id,
        full_name: team.leader.full_name,
        email: team.leader.email,
        verification_status: team.leader.verification_status
      },
      ...team.team_members.map(m => m.participant)
    ]

    const participantRequirements = await prisma.participantRequirement.findMany({
      select: { participant_requirement_id: true, requirement_name: true }
    })

    for (const participant of allParticipants) {
      if (participant.verification_status !== 'VERIFIED') {
        return errorResponse(
          `Member ${participant.full_name} (${participant.email}) has not been verified by admin.`,
          400
        )
      }

      for (const req of participantRequirements) {
        const submission = await prisma.participantSubmission.findUnique({
          where: {
            participant_id_participant_requirement_id: {
              participant_id: participant.participant_id,
              participant_requirement_id: req.participant_requirement_id
            }
          },
          select: { status_participant_submission: true }
        })
        if (!submission) {
          return errorResponse(
            `Member ${participant.full_name} (${participant.email}) has not uploaded required document "${req.requirement_name}".`,
            400
          )
        }
        if (submission.status_participant_submission !== 'VERIFIED') {
          return errorResponse(
            `Document ${req.requirement_name} for member ${participant.full_name} (${participant.email}) has not been verified by admin.`,
            400
          )
        }
      }
    }

    const updatedTeam = await prisma.team.update({
      where: { team_id: id },
      data: { team_status: status },
      select: {
        team_id: true,
        team_name: true,
        team_status: true,
        leader: {
          select: {
            participant_id: true,
            full_name: true,
            email: true
          }
        },
        competition: {
          select: {
            competition_name: true
          }
        }
      }
    })

    return successResponse({ team: updatedTeam }, `Team status updated to ${status}`)

  } catch (error: any) {
    console.error('Verify team error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Team not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}