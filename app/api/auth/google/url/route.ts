/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { verifyTurnstile } from '@/lib/turnstile';
import { buildGoogleAuthUrl, getGoogleAuthConfig } from '@/lib/google-auth';
import { logSecurityEvent } from '@/lib/security-logger';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { turnstileToken } = await req.json();
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';

    if (!turnstileToken) {
      await logSecurityEvent(null, 'GOOGLE_AUTH_CAPTCHA_FAILED', ip, ua, 'warning', 'Google Auth attempt blocked: Turnstile token missing');
      return NextResponse.json(
        { error: 'Silakan selesaikan verifikasi Captcha terlebih dahulu.' },
        { status: 400 }
      );
    }

    const isHuman = await verifyTurnstile(turnstileToken);
    if (!isHuman) {
      await logSecurityEvent(null, 'GOOGLE_AUTH_CAPTCHA_FAILED', ip, ua, 'warning', 'Google Auth attempt blocked: Turnstile verification failed');
      return NextResponse.json(
        { error: 'Verifikasi Captcha tidak valid atau telah kedaluwarsa. Silakan coba lagi.' },
        { status: 400 }
      );
    }

    const config = getGoogleAuthConfig();
    if (!config.client_id || config.client_id === 'YOUR_GOOGLE_CLIENT_ID') {
      return NextResponse.json(
        { error: 'Kredensial Google OAuth belum dikonfigurasi di config-auth2.json.' },
        { status: 500 }
      );
    }

    const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000';
    const protocol = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
    const origin = `${protocol}://${host}`;

    const statePayload = {
      ts: Date.now(),
      nonce: crypto.randomBytes(12).toString('hex')
    };
    const state = Buffer.from(JSON.stringify(statePayload)).toString('base64url');

    const authUrl = buildGoogleAuthUrl(origin, state);

    return NextResponse.json({ url: authUrl });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
