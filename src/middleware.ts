import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import getOrCreateDB from './models/server/dbsetup'
import getOrCreateStorage from './models/server/storagesetup'
 
// This function can be marked `async` if using `await` inside
export async function middleware(request: NextRequest) {
    Promise.all([
    await getOrCreateDB(),
    await getOrCreateStorage()
    ])
  return NextResponse.next()
}
 
// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}