/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { exchangeGoogleCode, getGoogleUserInfo } from '@/lib/google-auth';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { hashPassword } from '@/lib/password';
import { createSession } from '@/lib/session-helper';
import { logSecurityEvent } from '@/lib/security-logger';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000';
  const protocol = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  const origin = `${protocol}://${host}`;

  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const oauthError = searchParams.get('error');

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
  const ua = req.headers.get('user-agent') || 'Unknown';

  if (oauthError || !code) {
    const errorMsg = oauthError === 'access_denied' ? 'Akses ditolak oleh pengguna.' : 'Otentikasi Google dibatalkan atau gagal.';
    await logSecurityEvent(null, 'GOOGLE_AUTH_FAILED', ip, ua, 'warning', errorMsg);
    
    const cancelHtml = `<!DOCTYPE html>
      <html>
        <head><title>Otentikasi Gagal</title></head>
        <body style="font-family: system-ui, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; color: #0f172a;">
          <div style="background: white; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; text-align: center; max-width: 320px;">
            <p style="color: #ef4444; font-weight: bold; font-size: 14px;">${errorMsg}</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'GOOGLE_AUTH_ERROR', error: '${errorMsg}' }, '*');
                setTimeout(() => window.close(), 1200);
              } else {
                setTimeout(() => window.location.href = '/login', 2000);
              }
            </script>
          </div>
        </body>
      </html>`;

    return new NextResponse(cancelHtml, {
      status: 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  try {
    await initDb();
    const tokens = await exchangeGoogleCode(code, origin);
    const googleUser = await getGoogleUserInfo(tokens.access_token);

    if (!googleUser || !googleUser.email) {
      throw new Error('Gagal mendapatkan informasi email dari Google.');
    }

    const email = googleUser.email.toLowerCase().trim();
    const fullname = googleUser.name || email.split('@')[0];

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, verified FROM users WHERE email = ?',
      [email]
    );

    let dbUser: any = null;

    if (rows && rows.length > 0) {
      dbUser = rows[0];
      await logSecurityEvent(dbUser.id, 'GOOGLE_AUTH_LOGIN', ip, ua, 'info', `Existing user logged in via Google: ${email}`);
    } else {
      const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const username = `${emailPrefix}_${randomSuffix}`;
      const randomPassword = crypto.randomBytes(16).toString('hex');
      const passwordHash = hashPassword(randomPassword);
      const myInviteCode = 'INV' + Math.floor(100000 + Math.random() * 900000);

      const [result]: any = await pool.execute(
        'INSERT INTO users (username, email, password_hash, fullname, invite_code, verified) VALUES (?, ?, ?, ?, ?, 0)',
        [username, email, passwordHash, fullname, myInviteCode]
      );

      const userId = result.insertId;

      try {
        await pool.execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [
            userId,
            'Pendaftaran Google Berhasil',
            'Selamat datang di Orbit Cloud! Akun Anda telah berhasil dibuat via Google. Silakan lakukan verifikasi profil jika diperlukan.',
            'success'
          ]
        );
      } catch (e) {}

      await logSecurityEvent(userId, 'GOOGLE_AUTH_REGISTER', ip, ua, 'info', `New user registered via Google: ${email}`);

      dbUser = {
        id: userId,
        username,
        email,
        fullname,
        role: 'user',
        verified: 0
      };
    }

    const sessionResult = await createSession(dbUser, req);
    const { _encryptedPayload, ...sessionUser } = sessionResult;

    const userJson = JSON.stringify(sessionUser);

    const htmlContent = `<!DOCTYPE html>
      <html>
        <head><title>Otentikasi Berhasil</title></head>
        <body style="font-family: system-ui, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; color: #0f172a;">
          <div style="background: white; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; text-align: center; max-width: 320px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
            <div style="color: #16a34a; font-weight: bold; font-size: 14px; margin-bottom: 8px;">✓ Otentikasi Google Berhasil</div>
            <p style="color: #64748b; font-size: 12px; margin: 0;">Mengalihkan ke dasbor...</p>
            <script>
              const userData = ${userJson};
              try {
                if (userData && userData.id) {
                  localStorage.setItem('session_user', JSON.stringify(userData));
                }
              } catch (e) {}
              if (window.opener) {
                try {
                  window.opener.postMessage({ type: 'GOOGLE_AUTH_SUCCESS', user: userData }, '*');
                } catch (e) {}
                setTimeout(() => window.close(), 600);
              } else {
                setTimeout(() => window.location.href = '/dashboard', 600);
              }
            </script>
          </div>
        </body>
      </html>`;

    const response = new NextResponse(htmlContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });

    const isHttps = req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl?.protocol === 'https:' || process.env.NODE_ENV === 'production';
    if (_encryptedPayload) {
      response.cookies.set('session_user', _encryptedPayload, {
        path: '/',
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? 'none' : 'lax',
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch (err: any) {
    const errorMsg = err.message || 'Terjadi kesalahan saat memproses login Google.';
    await logSecurityEvent(null, 'GOOGLE_AUTH_ERROR', ip, ua, 'danger', errorMsg);

    const errorHtml = `<!DOCTYPE html>
      <html>
        <head><title>Otentikasi Gagal</title></head>
        <body style="font-family: system-ui, sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; color: #0f172a;">
          <div style="background: white; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; text-align: center; max-width: 320px;">
            <p style="color: #ef4444; font-weight: bold; font-size: 13px;">${errorMsg}</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'GOOGLE_AUTH_ERROR', error: '${errorMsg}' }, '*');
                setTimeout(() => window.close(), 2000);
              } else {
                setTimeout(() => window.location.href = '/login', 2500);
              }
            </script>
          </div>
        </body>
      </html>`;

    return new NextResponse(errorHtml, {
      status: 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}
