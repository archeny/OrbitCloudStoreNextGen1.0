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
    const originHeader = req.headers.get('origin');
    const refererHeader = req.headers.get('referer');

    if (originHeader) {
      try {
        const originUrl = new URL(originHeader);
        if (originUrl.host !== req.nextUrl.host) {
          return NextResponse.json(
            { error: 'Security violation: Cross-Origin request blocked.' },
            { status: 403 }
          );
        }
      } catch (e) {
        return NextResponse.json(
          { error: 'Security violation: Invalid Origin header.' },
          { status: 403 }
        );
      }
    } 
    else if (refererHeader) {
      try {
        const refererUrl = new URL(refererHeader);
        if (refererUrl.host !== req.nextUrl.host) {
          return NextResponse.json(
            { error: 'Security violation: Cross-Origin referer blocked.' },
            { status: 403 }
          );
        }
      } catch (e) {
        return NextResponse.json(
          { error: 'Security violation: Invalid Referer header.' },
          { status: 403 }
        );
      }
    }

    const sessionCookie = req.cookies.get('session_user')?.value;
    if (sessionCookie) {
      const csrfSecret = req.cookies.get('_csrf_secret')?.value;
      const csrfHeader = req.headers.get('x-csrf-token');

      if (!csrfSecret || !csrfHeader || csrfSecret !== csrfHeader) {
        return NextResponse.json(
          { error: 'Security violation: Invalid or missing CSRF token' },
          { status: 403 }
        );
      }
    }
  }

  const response = NextResponse.next();

  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');
  
  if (path.startsWith('/api/auth/google')) {
    response.headers.set('Cross-Origin-Opener-Policy', 'unsafe-none');
    response.headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
  } else {
    response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  }

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' data: https://fonts.gstatic.com;
    img-src 'self' data: blob: https:;
    frame-src 'self' https://challenges.cloudflare.com https:;
    connect-src 'self' https:;
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'self' https:;
  `.replace(/\s{2,}/g, ' ').trim();
  response.headers.set('Content-Security-Policy', cspHeader);

  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }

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
