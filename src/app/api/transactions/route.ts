import { NextRequest, NextResponse } from 'next/server'
import { prisma, executeWithRetry } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { errorResponse, successResponse } from '@/lib/utils'
import { z } from 'zod'
import { PaymentStatus } from '@prisma/client'
import { createTransaction } from '@/lib/midtrans'

const createTransactionSchema = z.object({
  team_id: z.string().uuid(),
  payment_proof: z.string().optional().default(''),
  amount: z.number().positive('Amount must be positive').default(0),
  payment_type: z.string().min(1, 'Payment type is required').default("qris")
})

async function generateUniqueMidtransOrderId(): Promise<string> {
  const timestamp = Date.now()
  let randomSuffix = Math.random().toString(36).substr(2, 6).toUpperCase()

  let orderId: string
  let attempts = 0
  const maxAttempts = 5

  do {
    orderId = `VET-${timestamp}-${randomSuffix}-${attempts}`

    const existingTransaction = await prisma.transaction.findUnique({
      where: { midtrans_order_id: orderId }
    })

    if (!existingTransaction) {
      return orderId
    }

    attempts++
    const extraRandom = Math.random().toString(36).substr(2, 3).toUpperCase()
    randomSuffix = randomSuffix + extraRandom

  } while (attempts < maxAttempts)

  throw new Error('Failed to generate unique Midtrans order ID')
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

export async function POST(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])
    const body = await request.json()

    const validatedData = createTransactionSchema.parse(body)

    if (decoded.role === 'participant') {
      const userTeams = await getParticipantTeams(decoded.id)
      if (!userTeams.includes(validatedData.team_id)) {
        return errorResponse('Forbidden: You can only create transactions for your own team', 403)
      }
    }

    const transaction = await executeWithRetry(async () => {
      const team = await prisma.team.findUnique({
        where: { team_id: validatedData.team_id },
        include: {
          competition: true
        }
      })

      if (!team) {
        throw new Error('Team not found')
      }

      const existingTeamTransaction = await prisma.transaction.findFirst({
        where: {
          team_id: validatedData.team_id,
          transaction_status: {
            in: [PaymentStatus.PENDING, PaymentStatus.SUCCESS]
          }
        }
      })

      if (existingTeamTransaction) {
        throw new Error('Team already has an active transaction')
      }

      const midtransOrderId = await generateUniqueMidtransOrderId()

      const competition = await prisma.competition.findUnique({
        where: {
          competition_id: team.competition_id
        },
        select: {
          registration_fee: true
        }
      })

      if (!competition) {
        throw new Error('Competition not found')
      }

      const paymentAmount = competition.registration_fee.toNumber() * 1.007; // 0,7%

      const roundedAmount = Math.round(paymentAmount * 100) / 100;

      const transaction = await createTransaction(midtransOrderId, roundedAmount, validatedData.team_id);


      return await prisma.transaction.create({
        data: {
          team_id: validatedData.team_id,
          midtrans_order_id: midtransOrderId,
          payment_proof: validatedData.payment_proof,
          amount: paymentAmount,
          payment_type: validatedData.payment_type,
          transaction_status: PaymentStatus.PENDING,
          payment_link: transaction.redirect_url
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

    return successResponse(transaction, 'Transaction created successfully', 201)

  } catch (error: any) {
    console.error('Create transaction error:', error)

    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map((issue) => {
        return `${issue.path.join('.')}: ${issue.message}`
      }).join(', ')

      return errorResponse(`Validation error: ${errorMessages}`, 400)
    }

    return errorResponse('Failed to create transaction', 500)
  }
}

export async function GET(request: NextRequest) {
  try {
    const decoded = await requireAuth(request, ['participant', 'admin'])

    const { searchParams } = new URL(request.url)
    const team_id = searchParams.get('team_id')
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    if (page < 1 || limit < 1 || limit > 100) {
      return errorResponse('Invalid pagination parameters', 400)
    }

    const where: any = {}

    if (decoded.role === 'admin') {
      if (team_id) {
        if (!z.string().uuid().safeParse(team_id).success) {
          return errorResponse('Invalid team_id format', 400)
        }
        where.team_id = team_id
      }
      if (status) {
        if (!Object.values(PaymentStatus).includes(status as PaymentStatus)) {
          return errorResponse('Invalid status value', 400)
        }
        where.transaction_status = status
      }
    } else if (decoded.role === 'participant') {
      const userTeams = await getParticipantTeams(decoded.id)

      if (userTeams.length === 0) {
        return successResponse({
          transactions: [],
          pagination: {
            total: 0,
            page,
            limit,
            totalPages: 0
          },
          user_role: decoded.role
        })
      }

      where.team_id = { in: userTeams }

      if (team_id) {
        if (!z.string().uuid().safeParse(team_id).success) {
          return errorResponse('Invalid team_id format', 400)
        }
        if (!userTeams.includes(team_id)) {
          return errorResponse('Forbidden: You can only view your own team transactions', 403)
        }
        where.team_id = team_id
      }

      if (status) {
        if (!Object.values(PaymentStatus).includes(status as PaymentStatus)) {
          return errorResponse('Invalid status value', 400)
        }
        where.transaction_status = status
      }
    }

    const [transactions, total] = await executeWithRetry(async () => {
      return await Promise.all([
        prisma.transaction.findMany({
          where,
          skip,
          take: limit,
          orderBy: { transaction_id: 'desc' },
          include: {
            team: {
              include: {
                competition: true,
                leader: {
                  select: {
                    participant_id: true,
                    full_name: true,
                    email: true
                  }
                }
              }
            }
          }
        }),
        prisma.transaction.count({ where })
      ])
    })

    return successResponse({
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      user_role: decoded.role
    })

  } catch (error: any) {
    console.error('Get transactions error:', error)
    return errorResponse('Failed to fetch transactions', 500)
  }
}