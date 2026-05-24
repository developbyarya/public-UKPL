import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest, { params }: any) {
  try {
    await requireAuth(request, ['admin', 'superadmin', 'participant'])
    const account = await prisma.cPAccount.findFirst({
      where: { leader_id: params.leader_id },
      include: {
        leader: {
          select: { participant_id: true, full_name: true, email: true }
        }
      }
    })
    if (!account) {
      return NextResponse.json({ success: false, message: 'Account not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: account })
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}