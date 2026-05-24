import { NextResponse } from 'next/server'

export function errorResponse(message: string, status: number = 400) {
  return NextResponse.json(
    { 
      success: false,
      error: message 
    }, 
    { status }
  )
}

export function successResponse(data?: any, message?: string, status: number = 200) {
  return NextResponse.json({
    success: true,
    message,
    data
  }, { status })
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePassword(password: string): boolean {
  return password.length >= 6
}

export function parseSearchParams(url: string) {
  const { searchParams } = new URL(url)
  
  return {
    page: parseInt(searchParams.get('page') || '1'),
    limit: Math.min(parseInt(searchParams.get('limit') || '10'), 100),
    search: searchParams.get('search'),
    status: searchParams.get('status'),
    sort: searchParams.get('sort') || 'created_at',
    order: searchParams.get('order') || 'desc'
  }
}