import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { successResponse, errorResponse } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    await prisma.$queryRaw`SELECT 1`
    
    return successResponse({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected'
    }, 'Service is healthy')
    
  } catch (error) {
    console.error('Health check failed:', error)
    return errorResponse('Service unhealthy', 500)
  }
}