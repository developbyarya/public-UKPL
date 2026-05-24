import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    await requireAuth(request, ['admin', 'superadmin'])
    const accounts = await prisma.cPAccount.findMany({
      include: {
        leader: {
          select: { participant_id: true, full_name: true, email: true }
        }
      }
    })
    return NextResponse.json({ success: true, data: accounts })
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}