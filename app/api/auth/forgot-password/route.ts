/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { sendPasswordResetEmail } from '@/lib/gmail';
import { logSecurityEvent } from '@/lib/security-logger';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { email } = await req.json();

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';

    if (!email) {
      return NextResponse.json({ error: 'Alamat email wajib diisi.' }, { status: 400 });
    }

    const [userRows]: any = await pool.execute(
      'SELECT id, fullname, email FROM users WHERE LOWER(email) = ?',
      [email.toLowerCase().trim()]
    );

    if (!userRows || userRows.length === 0) {
      await logSecurityEvent(null, 'FORGOT_PASSWORD_NOT_FOUND', ip, ua, 'warning', `Forgot password requested for non-existent email: ${email}`);
      return NextResponse.json({
        success: true,
        message: 'Jika email terdaftar, tautan untuk mengatur ulang kata sandi telah dikirim ke email Anda.'
      });
    }

    const user = userRows[0];

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 30 * 60 * 1000;

    await pool.execute(
      'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
      [token, expiresAt, user.id]
    );

    const origin = req.nextUrl.origin || 'http://localhost:3000';
    const resetUrl = `${origin}/reset-password?token=${token}`;

    const emailResult = await sendPasswordResetEmail(user.email, resetUrl, user.fullname);

    await logSecurityEvent(user.id, 'FORGOT_PASSWORD_REQUESTED', ip, ua, 'info', `Forgot password token generated for user: ${user.email}`);

    return NextResponse.json({
      success: true,
      simulation: emailResult.simulation || false,
      simulatedUrl: emailResult.simulation ? resetUrl : undefined,
      message: 'Tautan reset password berhasil dikirim ke email Anda.'
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Gagal memproses permintaan reset password.' },
      { status: 500 }
    );
  }
}
