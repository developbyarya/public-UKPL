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
              leader: true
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
        return errorResponse('Forbidden: You can only verify your own team transactions', 403)
      }
    }

    const midtransServerKey = process.env.MIDTRANS_SERVER_KEY
    const midtransBaseUrl = process.env.MIDTRANS_IS_PRODUCTION === 'true' 
      ? 'https://api.midtrans.com' 
      : 'https://api.sandbox.midtrans.com'

    if (!midtransServerKey) {
      throw new Error('Midtrans server key not configured')
    }

    const auth = Buffer.from(`${midtransServerKey}:`).toString('base64')
    
    const response = await fetch(
      `${midtransBaseUrl}/v2/${transaction.midtrans_order_id}/status`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error('Failed to verify with Midtrans')
    }

    const midtransData = await response.json()
    
    let newStatus = transaction.transaction_status
    if (midtransData.transaction_status === 'settlement') {
      newStatus = 'SUCCESS'
    } else if (midtransData.transaction_status === 'deny') {
      newStatus = 'FAILED'
    } else if (midtransData.transaction_status === 'expire' || midtransData.transaction_status === 'cancel') {
      newStatus = 'EXPIRED'
    }

    let updatedTransaction = transaction
    if (newStatus !== transaction.transaction_status) {
      updatedTransaction = await executeWithRetry(async () => {
        return await prisma.transaction.update({
          where: { transaction_id: id },
          data: { transaction_status: newStatus },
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
    }

    return successResponse({
      transaction: updatedTransaction,
      midtrans_response: midtransData
    }, 'Transaction verified successfully')

  } catch (error: any) {
    console.error('Verify transaction error:', error)
    return errorResponse('Failed to verify transaction', 500)
  }
}