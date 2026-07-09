/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { cookies } from 'next/headers';
import { sendLoginVerificationEmail } from '@/lib/gmail';
import { decryptCookie } from '@/lib/cookie-crypto';
import { initDb } from '@/lib/db-init';
import { logSecurityEvent } from '@/lib/security-logger';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';

    const cookieStore = await cookies();
    const preAuthCookie = cookieStore.get('pre_auth_user')?.value;
    if (!preAuthCookie) {
      return NextResponse.json(
        { error: 'Sesi masuk tidak valid atau telah kedaluwarsa. Silakan lakukan masuk ulang.' },
        { status: 400 }
      );
    }

    const decrypted = decryptCookie(preAuthCookie);
    if (!decrypted) {
      return NextResponse.json(
        { error: 'Sesi masuk tidak valid atau telah kedaluwarsa. Silakan lakukan masuk ulang.' },
        { status: 400 }
      );
    }

    const preAuth = JSON.parse(decrypted);
    if (!preAuth || !preAuth.userId || !preAuth.first_factor_passed || Date.now() > preAuth.expires) {
      return NextResponse.json(
        { error: 'Sesi masuk tidak valid atau telah kedaluwarsa. Silakan lakukan masuk ulang.' },
        { status: 400 }
      );
    }

    const userId = preAuth.userId;

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, otp_last_sent_at, otp_lockout_until FROM users WHERE id = ?',
      [userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: 'Pengguna tidak ditemukan.' },
        { status: 404 }
      );
    }

    const user = rows[0];

    if (user.otp_lockout_until && Date.now() < Number(user.otp_lockout_until)) {
      const secondsLeft = Math.ceil((Number(user.otp_lockout_until) - Date.now()) / 1000);
      return NextResponse.json(
        { error: `Batas percobaan terlampaui. Silakan coba lagi dalam ${secondsLeft} detik.` },
        { status: 400 }
      );
    }

    const now = Date.now();
    const lastSent = user.otp_last_sent_at ? Number(user.otp_last_sent_at) : 0;
    const timePassed = now - lastSent;
    const cooldown = 60000;

    if (timePassed < cooldown) {
      const secondsLeft = Math.ceil((cooldown - timePassed) / 1000);
      return NextResponse.json(
        { error: `Silakan tunggu ${secondsLeft} detik sebelum meminta kode baru.` },
        { status: 429 }
      );
    }

    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = now + 10 * 60 * 1000;

    await pool.execute(
      'UPDATE users SET verification_code = ?, verification_code_expires = ?, otp_last_sent_at = ? WHERE id = ?',
      [generatedCode, expiresAt, now, userId]
    );

    const emailResult = await sendLoginVerificationEmail(user.email, generatedCode, user.fullname);
    await logSecurityEvent(userId, 'LOGIN_2FA_RESENT', ip, ua, 'info', `2FA verification code resent successfully to user ID: ${userId}`);

    return NextResponse.json({
      success: true,
      simulation: emailResult.simulation || false,
      simulatedCode: emailResult.simulation ? generatedCode : undefined,
      message: 'Kode verifikasi baru telah berhasil dikirim ke email terdaftar Anda.'
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
