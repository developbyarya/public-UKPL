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

    const submission = await prisma.submittedDocument.findUnique({
      where: { submission_id: id },
      select: {
        submission_id: true,
        file_path_or_link: true,
        verification_status: true,
        admin_notes: true,
        verified_by: {
          select: {
            admin_id: true,
            full_name: true,
            email: true
          }
        },
        required_document: {
          select: {
            document_id: true,
            document_name: true,
            description: true,
            competition: {
              select: {
                competition_id: true,
                competition_name: true
              }
            }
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
                full_name: true,
                email: true
              }
            },
            team_members: {
              select: {
                participant: {
                  select: {
                    participant_id: true,
                    full_name: true,
                    email: true
                  }
                }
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

    if (!submission) {
      return errorResponse('Submitted document not found', 404)
    }

    if (decoded.role === 'participant') {
      const isTeamMember = submission.team.leader_id === decoded.id ||
        submission.team.team_members.some(member => member.participant.participant_id === decoded.id)

      if (!isTeamMember) {
        return errorResponse('Access denied - you are not a member of this team', 403)
      }
    }

    return successResponse({ submission })

  } catch (error: any) {
    console.error('Get submitted document error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params
    const body = await request.json()
    const { file_path_or_link, verification_status, admin_notes } = body

    const currentSubmission = await prisma.submittedDocument.findUnique({
      where: { submission_id: id },
      select: {
        submission_id: true,
        verification_status: true,
        team: {
          select: {
            team_id: true,
            leader_id: true,
            team_members: {
              select: {
                participant_id: true
              }
            }
          }
        }
      }
    })

    if (!currentSubmission) {
      return errorResponse('Submitted document not found', 404)
    }

    const updateData: any = {}

    if (decoded.role === 'participant') {
      const isTeamMember = currentSubmission.team.leader_id === decoded.id ||
        currentSubmission.team.team_members.some(member => member.participant_id === decoded.id)

      if (!isTeamMember) {
        return errorResponse('Access denied - you are not a member of this team', 403)
      }

      if (currentSubmission.verification_status === 'VERIFIED') {
        return errorResponse('Cannot update verified document', 400)
      }

      if (file_path_or_link) {
        updateData.file_path_or_link = file_path_or_link
        updateData.verification_status = 'PENDING'
        updateData.admin_notes = ''
        updateData.verified_by_id = null
      }

      if (!file_path_or_link) {
        return errorResponse('File path or link is required', 400)
      }
    }

    if (decoded.role === 'admin') {
      if (verification_status && ['UNVERIFIED', 'PENDING', 'VERIFIED'].includes(verification_status)) {
        updateData.verification_status = verification_status
        updateData.verified_by_id = decoded.id
      }

      if (admin_notes !== undefined) {
        updateData.admin_notes = admin_notes
      }

      if (file_path_or_link) {
        updateData.file_path_or_link = file_path_or_link
      }
    }

    if (Object.keys(updateData).length === 0) {
      return errorResponse('No data to update', 400)
    }

    const updatedSubmission = await prisma.submittedDocument.update({
      where: { submission_id: id },
      data: updateData,
      select: {
        submission_id: true,
        file_path_or_link: true,
        verification_status: true,
        admin_notes: true,
        verified_by: {
          select: {
            admin_id: true,
            full_name: true
          }
        },
        required_document: {
          select: {
            document_id: true,
            document_name: true,
            description: true
          }
        },
        team: {
          select: {
            team_id: true,
            team_name: true,
            leader: {
              select: {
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
      }
    })

    return successResponse({ submission: updatedSubmission }, 'Document updated successfully')

  } catch (error: any) {
    console.error('Update submitted document error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Submitted document not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAdmin(request)
    const { id } = await params
    const body = await request.json()
    const { status, admin_notes } = body

    if (!status) {
      return errorResponse('Status is required', 400)
    }

    if (!['VERIFIED', 'PENDING', 'UNVERIFIED'].includes(status)) {
      return errorResponse('Invalid verification status. Must be VERIFIED, PENDING, or UNVERIFIED', 400)
    }

    const existingSubmission = await prisma.submittedDocument.findUnique({
      where: { submission_id: id },
      select: {
        submission_id: true,
        verification_status: true,
        team: {
          select: {
            team_name: true,
            leader: {
              select: {
                full_name: true,
                email: true
              }
            }
          }
        },
        required_document: {
          select: {
            document_name: true
          }
        }
      }
    })

    if (!existingSubmission) {
      return errorResponse('Submitted document not found', 404)
    }

    const updatedSubmission = await prisma.submittedDocument.update({
      where: { submission_id: id },
      data: {
        verification_status: status,
        admin_notes: admin_notes || '',
        verified_by_id: decoded.id
      },
      select: {
        submission_id: true,
        file_path_or_link: true,
        verification_status: true,
        admin_notes: true,
        verified_by: {
          select: {
            admin_id: true,
            full_name: true,
            email: true
          }
        },
        required_document: {
          select: {
            document_id: true,
            document_name: true,
            description: true
          }
        },
        team: {
          select: {
            team_id: true,
            team_name: true,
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
        }
      }
    })

    return successResponse({
      submission: updatedSubmission
    }, `Document ${status.toLowerCase()} successfully`)

  } catch (error: any) {
    console.error('Verify submitted document error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Submitted document not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    const submission = await prisma.submittedDocument.findUnique({
      where: { submission_id: id },
      select: {
        submission_id: true,
        verification_status: true,
        team: {
          select: {
            team_id: true,
            leader_id: true,
            team_members: {
              select: {
                participant_id: true
              }
            }
          }
        }
      }
    })

    if (!submission) {
      return errorResponse('Submitted document not found', 404)
    }

    if (decoded.role === 'participant') {
      const isTeamMember = submission.team.leader_id === decoded.id ||
        submission.team.team_members.some(member => member.participant_id === decoded.id)

      if (!isTeamMember) {
        return errorResponse('Access denied - you are not a member of this team', 403)
      }

      if (submission.verification_status === 'VERIFIED') {
        return errorResponse('Cannot delete verified document', 400)
      }
    }

    if (decoded.role === 'admin' && decoded.permission_level !== 'SUPERADMIN') {
      if (submission.verification_status === 'VERIFIED') {
        return errorResponse('Only SUPERADMIN can delete verified documents', 403)
      }
    }

    await prisma.submittedDocument.delete({
      where: { submission_id: id }
    })

    return successResponse(null, 'Document deleted successfully')

  } catch (error: any) {
    console.error('Delete submitted document error:', error)
    if (error.code === 'P2025') {
      return errorResponse('Submitted document not found', 404)
    }
    return errorResponse('Internal server error', 500)
  }
}