/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { cookies } from 'next/headers';
import { sendLoginVerificationEmail } from '@/lib/gmail';
import { verifyTurnstile } from '@/lib/turnstile';
import { encryptCookie, decryptCookie } from '@/lib/cookie-crypto';
import { hashPassword, verifyPassword } from '@/lib/password';
import { initDb } from '@/lib/db-init';
import { logSecurityEvent } from '@/lib/security-logger';
import { createSession } from '@/lib/session-helper';


export async function POST(req: NextRequest) {
  try {
    await initDb();
    const body = await req.json();
    const { email, password, code, userId, turnstileToken } = body;

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';

    if (!code && !userId) {
      if (!turnstileToken) {
        await logSecurityEvent(null, 'LOGIN_CAPTCHA_FAILED', ip, ua, 'warning', 'Login attempt blocked: Turnstile token missing');
        return NextResponse.json(
          { error: 'Silakan selesaikan verifikasi Captcha.' },
          { status: 400 }
        );
      }
      const isHuman = await verifyTurnstile(turnstileToken);
      if (!isHuman) {
        await logSecurityEvent(null, 'LOGIN_CAPTCHA_FAILED', ip, ua, 'warning', 'Login attempt blocked: Turnstile verification failed');
        return NextResponse.json(
          { error: 'Verifikasi Captcha gagal. Silakan coba lagi.' },
          { status: 400 }
        );
      }
    }

    if (code && userId) {
      const cookieStore = await cookies();
      const preAuthCookie = cookieStore.get('pre_auth_user')?.value;
      if (!preAuthCookie) {
        await logSecurityEvent(null, 'LOGIN_2FA_BYPASS_ATTEMPT', ip, ua, 'danger', `2FA verification attempt without first factor session for user ID: ${userId}`);
        return NextResponse.json(
          { error: 'Sesi masuk tidak valid atau telah kedaluwarsa. Silakan lakukan masuk ulang.' },
          { status: 400 }
        );
      }

      const decrypted = decryptCookie(preAuthCookie);
      if (!decrypted) {
        await logSecurityEvent(null, 'LOGIN_2FA_BYPASS_ATTEMPT', ip, ua, 'danger', `2FA verification attempt with corrupted pre-auth cookie for user ID: ${userId}`);
        return NextResponse.json(
          { error: 'Sesi masuk tidak valid atau telah kedaluwarsa. Silakan lakukan masuk ulang.' },
          { status: 400 }
        );
      }

      const preAuth = JSON.parse(decrypted);
      if (!preAuth || preAuth.userId !== Number(userId) || !preAuth.first_factor_passed || Date.now() > preAuth.expires) {
        await logSecurityEvent(null, 'LOGIN_2FA_BYPASS_ATTEMPT', ip, ua, 'danger', `2FA verification attempt failed validation for user ID: ${userId}`);
        return NextResponse.json(
          { error: 'Sesi masuk tidak valid atau telah kedaluwarsa. Silakan lakukan masuk ulang.' },
          { status: 400 }
        );
      }

      const [rows]: any = await pool.execute(
        'SELECT id, username, email, fullname, role, verified, verification_code, verification_code_expires, otp_attempts, otp_lockout_until FROM users WHERE id = ?',
        [userId]
      );

      if (!rows || rows.length === 0) {
        await logSecurityEvent(null, 'LOGIN_USER_NOT_FOUND', ip, ua, 'warning', `Login attempt for invalid user ID: ${userId}`);
        return NextResponse.json(
          { error: 'Pengguna tidak ditemukan.' },
          { status: 404 }
        );
      }

      const user = rows[0];

      if (user.otp_lockout_until && Date.now() < Number(user.otp_lockout_until)) {
        const secondsLeft = Math.ceil((Number(user.otp_lockout_until) - Date.now()) / 1000);
        await logSecurityEvent(user.id, 'LOGIN_LOCKOUT', ip, ua, 'danger', 'Login attempt blocked: user is locked out');
        return NextResponse.json(
          { error: `Batas percobaan terlampaui. Silakan coba lagi dalam ${secondsLeft} detik.` },
          { status: 400 }
        );
      }

      if (Date.now() > Number(user.verification_code_expires)) {
        await logSecurityEvent(user.id, 'LOGIN_2FA_EXPIRED', ip, ua, 'warning', '2FA code verification expired');
        return NextResponse.json(
          { error: 'Kode verifikasi telah kedaluwarsa. Silakan lakukan masuk ulang.' },
          { status: 400 }
        );
      }

      if (!user.verification_code || user.verification_code !== code) {
        const nextAttempts = (user.otp_attempts || 0) + 1;
        if (nextAttempts >= 5) {
          const lockoutTime = Date.now() + 5 * 60 * 1000;
          await pool.execute(
            'UPDATE users SET otp_attempts = ?, otp_lockout_until = ? WHERE id = ?',
            [nextAttempts, lockoutTime, userId]
          );
          await logSecurityEvent(user.id, 'LOGIN_LOCKOUT_TRIGGERED', ip, ua, 'danger', 'Login 2FA failed 5 times, locking account for 5 minutes');
          return NextResponse.json(
            { error: 'Terlalu banyak percobaan salah. Akses verifikasi dikunci selama 5 menit.' },
            { status: 400 }
          );
        } else {
          await pool.execute(
            'UPDATE users SET otp_attempts = ? WHERE id = ?',
            [nextAttempts, userId]
          );
          await logSecurityEvent(user.id, 'LOGIN_2FA_INCORRECT', ip, ua, 'warning', `Login 2FA code incorrect: attempt ${nextAttempts}`);
          return NextResponse.json(
            { error: `Kode verifikasi salah. Sisa percobaan: ${5 - nextAttempts}.` },
            { status: 400 }
          );
        }
      }

      await pool.execute(
        'UPDATE users SET verification_code = NULL, verification_code_expires = NULL, otp_attempts = 0, otp_lockout_until = NULL WHERE id = ?',
        [userId]
      );

      try {
        cookieStore.delete('pre_auth_user');
      } catch (cookieErr) {}

      const loggedUser = await createSession(user, req);
      return NextResponse.json({ success: true, user: loggedUser });
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Silakan lengkapi seluruh field.' },
        { status: 400 }
      );
    }

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, verified, password_hash, otp_last_sent_at, otp_attempts, otp_lockout_until FROM users WHERE email = ?',
      [email]
    );

    if (!rows || rows.length === 0) {
      await logSecurityEvent(null, 'LOGIN_EMAIL_NOT_FOUND', ip, ua, 'warning', `Failed login attempt: email ${email} not found`);
      return NextResponse.json(
        { error: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    const user = rows[0];

    if (user.otp_lockout_until && Date.now() < Number(user.otp_lockout_until)) {
      const secondsLeft = Math.ceil((Number(user.otp_lockout_until) - Date.now()) / 1000);
      await logSecurityEvent(user.id, 'LOGIN_LOCKOUT', ip, ua, 'danger', 'Failed login attempt: account is locked out');
      return NextResponse.json(
        { error: `Terlalu banyak percobaan salah. Silakan coba lagi dalam ${secondsLeft} detik.` },
        { status: 400 }
      );
    }

    const isMatch = verifyPassword(password, user.password_hash);
    if (!isMatch) {
      const nextAttempts = (user.otp_attempts || 0) + 1;
      if (nextAttempts >= 5) {
        const lockoutTime = Date.now() + 5 * 60 * 1000;
        await pool.execute(
          'UPDATE users SET otp_attempts = ?, otp_lockout_until = ? WHERE id = ?',
          [nextAttempts, lockoutTime, user.id]
        );
        await logSecurityEvent(user.id, 'LOGIN_LOCKOUT_TRIGGERED', ip, ua, 'danger', 'Login failed 5 times, locking account for 5 minutes');
        return NextResponse.json(
          { error: 'Terlalu banyak percobaan salah. Akun Anda dikunci sementara selama 5 menit.' },
          { status: 400 }
        );
      } else {
        await pool.execute(
          'UPDATE users SET otp_attempts = ? WHERE id = ?',
          [nextAttempts, user.id]
        );
        await logSecurityEvent(user.id, 'LOGIN_PASSWORD_INCORRECT', ip, ua, 'warning', `Login password incorrect (attempt ${nextAttempts})`);
        return NextResponse.json(
          { error: `Email atau password salah. Sisa percobaan: ${5 - nextAttempts}.` },
          { status: 401 }
        );
      }
    }

    if ((user.otp_attempts || 0) > 0 || user.otp_lockout_until !== null) {
      await pool.execute(
        'UPDATE users SET otp_attempts = 0, otp_lockout_until = NULL WHERE id = ?',
        [user.id]
      );
    }

    if (!user.password_hash.startsWith('pbkdf2:')) {
      const secureHash = hashPassword(password);
      await pool.execute(
        'UPDATE users SET password_hash = ? WHERE id = ?',
        [secureHash, user.id]
      );
    }

    if (user.verified === 1) {
      const isCooldownActive = user.otp_last_sent_at && (Date.now() - Number(user.otp_last_sent_at) < 60000);
      
      if (isCooldownActive) {
        const secondsLeft = Math.ceil((60000 - (Date.now() - Number(user.otp_last_sent_at))) / 1000);
        return NextResponse.json(
          { error: `Silakan tunggu ${secondsLeft} detik sebelum meminta kode baru.` },
          { status: 429 }
        );
      }

      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 10 * 60 * 1000;

      await pool.execute(
        'UPDATE users SET verification_code = ?, verification_code_expires = ?, otp_last_sent_at = ? WHERE id = ?',
        [generatedCode, expiresAt, Date.now(), user.id]
      );

      const emailResult = await sendLoginVerificationEmail(user.email, generatedCode, user.fullname);
      await logSecurityEvent(user.id, 'LOGIN_2FA_SENT', ip, ua, 'info', '2FA code sent to user email successfully');

      const cookieStore = await cookies();
      const preAuthPayload = JSON.stringify({
        userId: user.id,
        email: user.email,
        first_factor_passed: true,
        expires: Date.now() + 10 * 60 * 1000
      });
      const encryptedPreAuth = encryptCookie(preAuthPayload);
      cookieStore.set('pre_auth_user', encryptedPreAuth, {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 600,
        sameSite: 'lax'
      });

      return NextResponse.json({
        requires2FA: true,
        userId: user.id,
        email: user.email,
        simulation: emailResult.simulation || false,
        simulatedCode: emailResult.simulation ? generatedCode : undefined,
        message: 'Kode verifikasi masuk telah dikirim ke email terdaftar Anda.'
      });
    }

    const loggedUser = await createSession(user, req);
    return NextResponse.json({ success: true, user: loggedUser });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
