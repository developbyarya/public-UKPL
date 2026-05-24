import { NextRequest, NextResponse } from 'next/server'
import { prisma, executeWithRetry } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import crypto from 'crypto'
import { PaymentStatus } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      payment_type,
      transaction_status,
      fraud_status
    } = body

    const serverKey = process.env.MIDTRANS_SERVER_KEY
    if (!serverKey) {
      throw new Error('Midtrans server key not configured')
    }

    const hash = crypto
      .createHash('sha512')
      .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
      .digest('hex')

    if (hash !== signature_key) {
      return errorResponse('Invalid signature', 400)
    }

    let finalStatus: PaymentStatus = PaymentStatus.PENDING
    if (transaction_status === 'capture') {
      if (fraud_status === 'accept') {
        finalStatus = PaymentStatus.SUCCESS
      }
    } else if (transaction_status === 'settlement') {
      finalStatus = PaymentStatus.SUCCESS
    } else if (transaction_status === 'deny') {
      finalStatus = PaymentStatus.FAILED
    } else if (transaction_status === 'cancel' || transaction_status === 'expire') {
      finalStatus = PaymentStatus.EXPIRED
    }

    const updatedTransaction = await executeWithRetry(async () => {
      return await prisma.transaction.update({
        where: { midtrans_order_id: order_id },
        data: {
          transaction_status: finalStatus,
          payment_type: payment_type || 'unknown'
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

    if (finalStatus === PaymentStatus.SUCCESS) {
      await executeWithRetry(async () => {
        await prisma.team.update({
          where: { team_id: updatedTransaction.team_id },
          data: { team_status: 'VERIFIED' }
        })
      })
    }

    return successResponse(updatedTransaction, 'Payment notification processed')

  } catch (error: any) {
    console.error('Midtrans callback error:', error)

    if (error.code === 'P2025') {
      return errorResponse('Transaction not found', 404)
    }

    return errorResponse('Failed to process payment notification', 500)
  }
}