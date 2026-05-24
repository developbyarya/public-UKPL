import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams } from '@/lib/utils'
import { uploadFile, deleteFile, validateFile } from '@/lib/fileUpload'

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { page, limit, search, status } = parseSearchParams(request.url)
    const { searchParams } = new URL(request.url)
    const team_id = searchParams.get('team_id')

    const where: any = {}

    if (decoded.role === 'participant') {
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

    if (team_id && decoded.role === 'admin') {
      where.team_id = team_id
    }

    if (status && ['UNVERIFIED', 'PENDING', 'VERIFIED'].includes(status)) {
      where.verification_status = status
    }

    if (search) {
      where.required_document = {
        document_name: {
          contains: search,
          mode: 'insensitive'
        }
      }
    }

    const [submissions, total] = await Promise.all([
      prisma.submittedDocument.findMany({
        where,
        select: {
          submission_id: true,
          file_path_or_link: true,
          google_drive_link: true,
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
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { verification_status: 'asc' }
      }),
      prisma.submittedDocument.count({ where })
    ])

    return successResponse({
      submissions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error: any) {
    console.error('Get submitted documents error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant'])

    // Parse form data instead of JSON
    const formData = await request.formData()
    const team_id = formData.get('team_id') as string
    const required_document_id = formData.get('required_document_id') as string
    const file = formData.get('file') as File | null
    const google_drive_link = formData.get('google_drive_link') as string | null

    if (!team_id || !required_document_id) {
      return errorResponse('Team ID and required document ID are required', 400)
    }

    // Validate file
    if (!file && !google_drive_link) {
      return errorResponse('Upload file PDF (maks 4.5MB) atau isi Google Drive link', 400)
    }

    if (google_drive_link && !/^https?:\/\//.test(google_drive_link)) {
      return errorResponse('Link tidak valid. Harus diawali http/https', 400)
    }

    const team = await prisma.team.findUnique({
      where: { team_id },
      select: {
        team_name: true,
        leader_id: true,
        team_members: {
          select: {
            participant_id: true
          }
        }
      }
    })

    if (!team) {
      return errorResponse('Team not found', 404)
    }

    const isTeamMember = team.leader_id === decoded.id ||
      team.team_members.some(member => member.participant_id === decoded.id)

    if (!isTeamMember) {
      return errorResponse('You are not a member of this team', 403)
    }

    const requiredDocument = await prisma.requiredDocument.findUnique({
      where: { document_id: required_document_id }
    })

    if (!requiredDocument) {
      return errorResponse('Required document not found', 404)
    }

    // Check for existing submission
    const existingSubmission = await prisma.submittedDocument.findFirst({
      where: {
        team_id,
        required_document_id
      }
    })

    // For this specific document, allow only one-time submission
    if (required_document_id === 'ea8c1744-aec5-49de-9b00-c6f237a4f06f' && existingSubmission) {
      return errorResponse('Submission already exists and cannot be changed', 409)
    }

    let file_path_or_link: string | null = null
    let gdrive_link: string | null = null

    if (file && file.size <= 4.5 * 1024 * 1024) {
      const validation = validateFile(file, {
        allowedTypes: ['application/pdf'],
        maxSize: 4.5 * 1024 * 1024
      })

      if (!validation.isValid) {
        return errorResponse(validation.error!, 400)
      }

      if (existingSubmission && existingSubmission.file_path_or_link) {
        try {
          const filePath = existingSubmission.file_path_or_link.includes('supabase.co')
            ? existingSubmission.file_path_or_link.split('/').slice(-2).join('/')
            : existingSubmission.file_path_or_link
          await deleteFile(filePath, 'participant-requirements')
        } catch (error) {
          console.error('Failed to delete existing file:', error)
        }
      }

      const uniqueId = Math.random().toString(36).substring(2, 15)
      const fileName = `Veternity_${team.team_name.replace(/[^a-zA-Z0-9]/g, '_')}_${uniqueId}.pdf`

      const uploadResult = await uploadFile(file, {
        bucket: 'participant-requirements',
        folder: 'submitted-documents',
        allowedTypes: ['application/pdf'],
        maxSize: 4.5 * 1024 * 1024,
        generateUniqueName: false,
        customFileName: fileName
      })

      if (!uploadResult.success) {
        return errorResponse(`File upload failed: ${uploadResult.error}`, 500)
      }

      file_path_or_link = uploadResult.url!
      gdrive_link = null
    } else if (google_drive_link) {
      file_path_or_link = ''
      gdrive_link = google_drive_link
    } else {
      return errorResponse('File terlalu besar, silakan gunakan Google Drive link', 400)
    }

    let submission

    if (existingSubmission) {
      // Update existing submission
      submission = await prisma.submittedDocument.update({
        where: {
          submission_id: existingSubmission.submission_id
        },
        data: {
          file_path_or_link: file_path_or_link,
          google_drive_link: gdrive_link,
          verification_status: 'UNVERIFIED',
          admin_notes: ''
        },
        select: {
          submission_id: true,
          file_path_or_link: true,
          google_drive_link: true,
          verification_status: true,
          required_document: {
            select: {
              document_name: true,
              description: true
            }
          },
          team: {
            select: {
              team_name: true
            }
          }
        }
      })
    } else {
      // Create new submission
      submission = await prisma.submittedDocument.create({
        data: {
          team_id,
          required_document_id,
          file_path_or_link: file_path_or_link,
          google_drive_link: gdrive_link,
          admin_notes: ''
        },
        select: {
          submission_id: true,
          file_path_or_link: true,
          google_drive_link: true,
          verification_status: true,
          required_document: {
            select: {
              document_name: true,
              description: true
            }
          },
          team: {
            select: {
              team_name: true
            }
          }
        }
      })
    }

    return successResponse({ submission }, 'Document submitted successfully', 201)

  } catch (error: any) {
    console.error('Submit document error:', error)
    return errorResponse('Internal server error', 500)
  }
}