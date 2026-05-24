import { NextRequest, NextResponse } from 'next/server'
import { prisma, dbOperation } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'
import * as Sentry from "@sentry/nextjs";

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request)

    if (decoded.role === 'participant') {
      const participant = await dbOperation(() =>
        prisma.participant.findUnique({
          where: { participant_id: decoded.id },
          select: {
            participant_id: true,
            email: true,
            full_name: true,
            institution: true,
            jurusan: true,
            discord_id: true,
            no_wa: true,
            tanggal_lahir: true,
            verification_status: true,
            email_verification_status: true,
            NIM: true,
            alamat: true,
            participant_submission: {
              select: {
                participant_requirement_id: true,
                participant_requirement: true,
                participant_submission_file_path: true,
              }
            }
          }
        })
      );

      if (!participant) {
        return errorResponse('Participant not found', 404)
      }

      return successResponse({
        user: participant,
        role: 'participant'
      })
    }

    if (decoded.role === 'admin') {
      const admin = await dbOperation(() =>
        prisma.admin.findUnique({
          where: { admin_id: decoded.id },
          select: {
            admin_id: true,
            email: true,
            full_name: true,
            permission_level: true
          }
        })
      );

      if (!admin) {
        return errorResponse('Admin not found', 404)
      }

      return successResponse({
        user: admin,
        role: 'admin'
      })
    }

    return errorResponse('Role not valid', 400)

  } catch (error: any) {
    console.error('Get profile error:', error)
    Sentry.captureException(error)

    // Handle specific database connection errors
    if (error.code === 'P2024' ||
      error.message?.includes('prepared statement') ||
      error.message?.includes('42P05') ||
      error.message?.includes('connection pool') ||
      error.message?.includes('Database connection error')) {
      return errorResponse('Database connection error. Please try again.', 503)
    }

    return errorResponse('Token not valid', 401)
  }
}


export async function PUT(request: NextRequest) {

  try {
    const decoded = await requireAuth(request);

    const allowedFields = ['full_name', 'institution', 'jurusan', 'institution', 'discord_id', 'no_wa', "NIM", 'tanggal_lahir', 'alamat'];


    const body = await request.json();
    // Check if there's any field that is not allowed to be updated
    const invalidFields = Object.keys(body).filter(field => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
      return errorResponse(`Invalid fields: ${invalidFields.join(', ')}`, 400);
    }

    if (decoded.role === 'participant') {
      const participant = await dbOperation(() =>
        prisma.participant.update({
          where: { participant_id: decoded.id },
          data: {
            ...body
          }
        })
      );

      if (!participant) {
        return errorResponse('Participant not found', 404)
      }

      return successResponse({
        user: participant,
        role: 'participant'
      })
    }

    if (decoded.role === 'admin') {
      return errorResponse('Admin not allowed to update profile', 400)
    }

    return errorResponse('Role not valid', 400)

  } catch (error: any) {
    Sentry.captureException(error)
    console.error('Update profile error:', error)

    // Handle specific database connection errors
    if (error.code === 'P2024' ||
      error.message?.includes('prepared statement') ||
      error.message?.includes('42P05') ||
      error.message?.includes('connection pool') ||
      error.message?.includes('Database connection error')) {
      return errorResponse('Database connection error. Please try again.', 503)
    }

    return errorResponse('Token not valid', 401)
  }
} 
