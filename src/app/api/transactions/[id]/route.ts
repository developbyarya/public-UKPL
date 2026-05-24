import { NextRequest, NextResponse } from 'next/server'
import { prisma, executeWithRetry } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ id: string }>
}

async function getParticipantTeams(participantId: string): Promise<string[]> {
  const teams = await prisma.team.findMany({
    where: {
      OR: [
        { leader_id: participantId },
        { team_members: { some: { participant_id: participantId } } }
      ]
    },
    select: { team_id: true }
  })
  
  return teams.map(team => team.team_id)
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const { id } = await params

    const transaction = await executeWithRetry(async () => {
      return await prisma.transaction.findUnique({
        where: { transaction_id: id },
        include: {
          team: {
            include: {
              competition: true,
              leader: {
                select: {
                  participant_id: true,
                  full_name: true,
                  email: true,
                  institution: true
                }
              },
              team_members: {
                include: {
                  participant: {
                    select: {
                      participant_id: true,
                      full_name: true,
                      email: true
                    }
                  }
                }
              }
            }
          }
        }
      })
    })

    if (!transaction) {
      return errorResponse('Transaction not found', 404)
    }

    if (decoded.role === 'participant') {
      const userTeams = await getParticipantTeams(decoded.id)
      if (!userTeams.includes(transaction.team_id)) {
        return errorResponse('Forbidden: You can only view your own team transactions', 403)
      }
    }

    return successResponse({ transaction })

  } catch (error: any) {
    console.error('Get transaction error:', error)
    return errorResponse('Failed to fetch transaction', 500)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const decoded = await requireAuth(request, ['admin'])
    const { id } = await params
    const body = await request.json()
    const { transaction_status, payment_proof } = body

    const validStatuses = ['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED']
    if (transaction_status && !validStatuses.includes(transaction_status)) {
      return errorResponse('Invalid transaction status', 400)
    }

    const transaction = await executeWithRetry(async () => {
      return await prisma.transaction.update({
        where: { transaction_id: id },
        data: {
          ...(transaction_status && { transaction_status }),
          ...(payment_proof && { payment_proof })
        },
        include: {
          team: {
            include: {
              competition: true,
              leader: true
            }
          }
        }
      })
    })

    return successResponse({ transaction }, 'Transaction updated successfully')

  } catch (error: any) {
    console.error('Update transaction error:', error)
    
    if (error.code === 'P2025') {
      return errorResponse('Transaction not found', 404)
    }

    return errorResponse('Failed to update transaction', 500)
  }
}