import { NextResponse } from 'next/server';

// Auth tokens are stored client-side (Zustand persist). Route protection is enforced
// in client layouts via AuthGate. Middleware is reserved for future cookie-based sessions.
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ['/owner/:path*', '/tenant/:path*'],
};
