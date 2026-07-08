/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import crypto from 'crypto';
import { verifyTurnstile } from '@/lib/turnstile';
import { hashPassword } from '@/lib/password';
import { initDb } from '@/lib/db-init';
import { logSecurityEvent } from '@/lib/security-logger';
import { sanitizeXss } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { fullname, email, password, turnstileToken } = await req.json();

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';

    if (!turnstileToken) {
      await logSecurityEvent(null, 'REGISTER_CAPTCHA_FAILED', ip, ua, 'warning', 'Registration attempt blocked: Turnstile token missing');
      return NextResponse.json(
        { error: 'Silakan selesaikan verifikasi Captcha.' },
        { status: 400 }
      );
    }

    const isHuman = await verifyTurnstile(turnstileToken);
    if (!isHuman) {
      await logSecurityEvent(null, 'REGISTER_CAPTCHA_FAILED', ip, ua, 'warning', 'Registration attempt blocked: Turnstile verification failed');
      return NextResponse.json(
        { error: 'Verifikasi Captcha gagal. Silakan coba lagi.' },
        { status: 400 }
      );
    }

    if (!fullname || !email || !password) {
      return NextResponse.json(
        { error: 'Silakan lengkapi seluruh kolom.' },
        { status: 400 }
      );
    }

    const sanitizedFullname = sanitizeXss(fullname).trim();
    if (!sanitizedFullname) {
      return NextResponse.json(
        { error: 'Nama Lengkap tidak valid atau mengandung karakter berbahaya.' },
        { status: 400 }
      );
    }

    const [existing]: any = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing && existing.length > 0) {
      await logSecurityEvent(null, 'REGISTER_DUPLICATE_EMAIL', ip, ua, 'warning', `Registration attempt failed: email ${email} already registered`);
      return NextResponse.json(
        { error: 'Email sudah terdaftar.' },
        { status: 400 }
      );
    }

    const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const username = `${emailPrefix}_${randomSuffix}`;

    const passwordHash = hashPassword(password);

    const [result]: any = await pool.execute(
      'INSERT INTO users (username, email, password_hash, fullname) VALUES (?, ?, ?, ?)',
      [username, email, passwordHash, sanitizedFullname]
    );

    const userId = result.insertId;

    try {
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          'Pendaftaran Berhasil',
          'Selamat datang di Orbit Cloud! Akun Anda berhasil dibuat. Silakan lakukan verifikasi profil di halaman Status Account untuk membuka akses seluruh fitur.',
          'success'
        ]
      );
    } catch (notifErr) {
      console.error(notifErr);
    }

    await logSecurityEvent(userId, 'REGISTER_SUCCESS', ip, ua, 'info', `Registration successful for user: ${email}`);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
