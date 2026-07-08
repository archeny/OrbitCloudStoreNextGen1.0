/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import crypto from 'crypto';
import { hashPassword } from '@/lib/password';
import { logSecurityEvent } from '@/lib/security-logger';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { token, newPassword } = await req.json();

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';

    if (!token) {
      return NextResponse.json({ error: 'Token reset password diperlukan.' }, { status: 400 });
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: 'Password baru harus minimal 6 karakter.' }, { status: 400 });
    }

    const currentTime = Date.now();
    const [userRows]: any = await pool.execute(
      'SELECT id, email FROM users WHERE reset_token = ? AND reset_token_expires > ?',
      [token, currentTime]
    );

    if (!userRows || userRows.length === 0) {
      await logSecurityEvent(null, 'RESET_PASSWORD_FAILED', ip, ua, 'warning', `Reset password attempt with invalid or expired token: ${token}`);
      return NextResponse.json({ 
        error: 'Tautan reset password tidak valid atau telah kedaluwarsa. Silakan lakukan permintaan ulang.' 
      }, { status: 400 });
    }

    const user = userRows[0];

    const passwordHash = hashPassword(newPassword);

    await pool.execute(
      `UPDATE users 
       SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL 
       WHERE id = ?`,
      [passwordHash, user.id]
    );

    try {
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          user.id,
          'Reset Password Berhasil',
          'Kata sandi akun Anda telah berhasil diatur ulang menggunakan tautan pemulihan email.',
          'success'
        ]
      );
    } catch (notifErr) {
      console.error(notifErr);
    }

    await logSecurityEvent(user.id, 'RESET_PASSWORD_SUCCESS', ip, ua, 'info', `Password successfully reset for user: ${user.email}`);

    return NextResponse.json({
      success: true,
      message: 'Password Anda berhasil diubah! Silakan login kembali dengan password baru Anda.'
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Gagal mengatur ulang kata sandi Anda.' },
      { status: 500 }
    );
  }
}
