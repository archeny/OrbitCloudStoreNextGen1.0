/* by Stenly */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function generateToken(): string {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const method = req.method.toUpperCase();

  const isApi = path.startsWith('/api/');
  const isWebhook = path.startsWith('/api/webhook/');

  if (isApi && !isWebhook && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    const csrfSecret = req.cookies.get('_csrf_secret')?.value;
    const csrfHeader = req.headers.get('x-csrf-token');

    if (!csrfSecret || !csrfHeader || csrfSecret !== csrfHeader) {
      return NextResponse.json(
        { error: 'Invalid or missing CSRF token' },
        { status: 403 }
      );
    }
  }

  const response = NextResponse.next();

  const hasSecret = req.cookies.has('_csrf_secret');
  if (!hasSecret) {
    const token = generateToken();
    const isProd = process.env.NODE_ENV === 'production';
    
    response.cookies.set('_csrf_secret', token, {
      path: '/',
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
    });
    
    response.cookies.set('csrf_token', token, {
      path: '/',
      httpOnly: false,
      secure: isProd,
      sameSite: 'lax',
    });
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|assets|public).*)',
  ],
};
