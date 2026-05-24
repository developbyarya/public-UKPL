import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse, parseSearchParams } from '@/lib/utils'
import { uploadFile, validateFile, deleteFile } from '@/lib/fileUpload'

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { page, limit, search, status } = parseSearchParams(request.url)
    const { searchParams } = new URL(request.url)
    const participant_id = searchParams.get('participant_id')
    const requirement_id = searchParams.get('requirement_id')

    const where: any = {}

    if (decoded.role === 'participant') {
      where.participant_id = decoded.id
    }

    if (participant_id && decoded.role === 'admin') {
      where.participant_id = participant_id
    }

    if (requirement_id) {
      where.participant_requirement_id = requirement_id
    }

    if (status && ['UNVERIFIED', 'PENDING', 'VERIFIED'].includes(status)) {
      where.status_participant_submission = status
    }

    if (search) {
      where.requirement = {
        requirement_name: {
          contains: search,
          mode: 'insensitive'
        }
      }
    }

    const [submissions, total] = await Promise.all([
      prisma.participantSubmission.findMany({
        where,
        select: {
          submission_participant_id: true,
          participant_submission_file_path: true,
          status_participant_submission: true,
          admin_notes_participant_submission: true,
          verified_by: {
            select: {
              admin_id: true,
              full_name: true
            }
          },
          participant_requirement: {
            select: {
              participant_requirement_id: true,
              requirement_name: true,
              description: true,
            }
          },
          participant: {
            select: {
              participant_id: true,
              full_name: true,
              email: true,
              institution: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { status_participant_submission: 'asc' }
      }),
      prisma.participantSubmission.count({ where })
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
    console.error('Get participant submissions error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant'])

    // Parse form data
    const formData = await request.formData()
    const participant_requirement_id = formData.get('participant_requirement_id') as string
    const file = formData.get('file') as File

    if (!participant_requirement_id || !file) {
      return errorResponse('Participant Requirement ID and file are required', 400)
    }

    // Validate file using the utility
    const validation = validateFile(file, {
      allowedTypes: ['application/pdf'],
      maxSize: 2 * 1024 * 1024 // 2MB
    })

    if (!validation.isValid) {
      return errorResponse(validation.error!, 400)
    }

    const requirement = await prisma.participantRequirement.findUnique({
      where: { participant_requirement_id }
    })

    if (!requirement) {
      return errorResponse('Requirement not found', 404)
    }

    // Check for existing submission
    const existingSubmission = await prisma.participantSubmission.findUnique({
      where: {
        participant_id_participant_requirement_id: {
          participant_id: decoded.id,
          participant_requirement_id: participant_requirement_id
        }
      }
    })

    // Upload file to Supabase Storage
    const uploadResult = await uploadFile(file, {
      bucket: 'participant-requirements',
      folder: 'participant-submissions',
      allowedTypes: ['application/pdf'],
      maxSize: 2 * 1024 * 1024, // 2MB
      generateUniqueName: true
    })

    if (!uploadResult.success) {
      return errorResponse(`File upload failed: ${uploadResult.error}`, 500)
    }

    let submission

    if (existingSubmission) {
      // Delete old file from Supabase Storage if it exists
      if (existingSubmission.participant_submission_file_path) {
        try {
          // Extract file path from URL for deletion
          const oldFileUrl = existingSubmission.participant_submission_file_path
          const urlParts = oldFileUrl.split('/')
          const oldFilePath = urlParts.slice(-2).join('/') // Get folder/filename part

          await deleteFile(oldFilePath, 'participant-requirements')
        } catch (error) {
          console.error('Failed to delete old file:', error)
          // Continue with update even if old file deletion fails
        }
      }

      // Update existing submission
      submission = await prisma.participantSubmission.update({
        where: {
          participant_id_participant_requirement_id: {
            participant_id: decoded.id,
            participant_requirement_id: participant_requirement_id
          }
        },
        data: {
          participant_submission_file_path: uploadResult.url!,
          status_participant_submission: 'PENDING', // Reset status for new submission
          admin_notes_participant_submission: '' // Clear admin notes
        },
        select: {
          submission_participant_id: true,
          participant_submission_file_path: true,
          status_participant_submission: true,
          participant_requirement: {
            select: {
              requirement_name: true,
              description: true,
            }
          },
          participant: {
            select: {
              full_name: true,
              email: true
            }
          }
        }
      })

      return successResponse({ submission }, 'Submission updated successfully', 200)
    } else {
      // Create new submission
      try {
        submission = await prisma.participantSubmission.create({
          data: {
            participant_id: decoded.id,
            participant_requirement_id,
            participant_submission_file_path: uploadResult.url!,
            admin_notes_participant_submission: ''
          },
          select: {
            submission_participant_id: true,
            participant_submission_file_path: true,
            status_participant_submission: true,
            participant_requirement: {
              select: {
                requirement_name: true,
                description: true,
              }
            },
            participant: {
              select: {
                full_name: true,
                email: true
              }
            }
          }
        })
      } catch (error: any) {
        // Handle unique constraint violation (race condition)
        if (error.code === 'P2002') {
          return errorResponse('Submission already exists for this requirement', 409)
        }
        throw error
      }

      return successResponse({ submission }, 'Submission created successfully', 201)
    }

  } catch (error: any) {
    console.error('Create participant submission error:', error)
    return errorResponse('Internal server error', 500)
  }
}