import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { token, newPassword } = await req.json();

    if (!token) {
      return NextResponse.json({ error: 'Token reset password diperlukan.' }, { status: 400 });
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: 'Password baru harus minimal 6 karakter.' }, { status: 400 });
    }

    // Find the user by token and ensure token is not expired
    const currentTime = Date.now();
    const [userRows]: any = await pool.execute(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > ?',
      [token, currentTime]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ 
        error: 'Tautan reset password tidak valid atau telah kedaluwarsa. Silakan lakukan permintaan ulang.' 
      }, { status: 400 });
    }

    const user = userRows[0];

    // Hash the new password with SHA-256
    const passwordHash = crypto.createHash('sha256').update(newPassword).digest('hex');

    // Update the password and invalidate the token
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
      console.error('Failed to log reset password notification:', notifErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Password Anda berhasil diubah! Silakan login kembali dengan password baru Anda.'
    });

  } catch (err: any) {
    console.error('Error resetting password:', err);
    return NextResponse.json(
      { error: err.message || 'Gagal mengatur ulang kata sandi Anda.' },
      { status: 500 }
    );
  }
}
