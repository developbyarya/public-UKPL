import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from './lib/auth'
import { redirect } from 'next/navigation'
import * as Sentry from "@sentry/nextjs";

export async function middleware(request: NextRequest) {

  const publicPaths = [
    '/api/auth/',
    '/api/health',
    '/api/public/',
    '/auth/'
  ]

  const isPublicPath = publicPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  )

  if (isPublicPath) {
    return NextResponse.next()
  }

  const closed_path = ["/api/teams"]

  if (closed_path.some(path => request.nextUrl.pathname.startsWith(path))) {
    if (request.method !== "GET") {
      // method not allowed
      // log
      console.error("route closed", request.method, request.nextUrl.pathname)
      Sentry.captureMessage(`Method not allowed: ${request.method} ${request.nextUrl.pathname}`, 'error')
      return NextResponse.json(
        {
          success: false,
          error: 'Method not allowed'
        },
        { status: 405 }
      )
    }
  }

  if (request.nextUrl.pathname.startsWith('/api/transactions/callback')) {
    return NextResponse.next()
  }

  if (request.nextUrl.pathname.startsWith('/api/auth/logout')) {
    console.log("Logout request received")
    return NextResponse.next()
  }

  if (request.nextUrl.pathname.startsWith('/api/')) {
    const authHeader = request.headers.get('authorization')
    let token = authHeader?.replace('Bearer ', '')

    if (!token) {
      const cookie = request.cookies.get('token')
      if (!cookie) {
        return NextResponse.json(
          {
            success: false,
            error: 'Authentication required'
          },
          { status: 401 }
        )
      }

      token = cookie.value
    }

    try {
      await verifyToken(token);
      return NextResponse.next()
    } catch (error) {
      console.error('API route - Token verification failed:', error)
      Sentry.captureMessage(`API route - Token verification failed: ${error}`, 'error')
      return NextResponse.json(
        {
          success: false,
          error: `${error}`
        },
        { status: 401 }
      )
    }
  }

  if (request.nextUrl.pathname.startsWith('/dashboard/')) {
    const token = request.cookies.get("token");

    if (!token) {
      return NextResponse.redirect(new URL("/auth/logout", request.url))
    }

    try {
      await verifyToken(token.value);
      return NextResponse.next();
    } catch (error) {
      return NextResponse.redirect(new URL("/auth/logout", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/api/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ]
}