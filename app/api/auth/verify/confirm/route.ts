/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { userId, code } = await req.json();

    if (!userId || !code) {
      return NextResponse.json({ error: 'Data tidak lengkap.' }, { status: 400 });
    }

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser || sessionUser.id !== Number(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [userRows]: any = await pool.execute(
      'SELECT id, verification_code, verification_code_expires, otp_attempts, otp_lockout_until FROM users WHERE id = ?',
      [userId]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = userRows[0];

    if (user.otp_lockout_until && Date.now() < Number(user.otp_lockout_until)) {
      const secondsLeft = Math.ceil((Number(user.otp_lockout_until) - Date.now()) / 1000);
      return NextResponse.json({
        error: `Batas percobaan terlampaui. Silakan coba lagi dalam ${secondsLeft} detik.`
      }, { status: 400 });
    }

    if (Date.now() > Number(user.verification_code_expires)) {
      return NextResponse.json({ error: 'Kode verifikasi telah kedaluwarsa. Silakan kirim ulang kode baru.' }, { status: 400 });
    }

    if (!user.verification_code || user.verification_code !== code) {
      const nextAttempts = (user.otp_attempts || 0) + 1;
      if (nextAttempts >= 5) {
        const lockoutTime = Date.now() + 5 * 60 * 1000;
        await pool.execute(
          'UPDATE users SET otp_attempts = ?, otp_lockout_until = ? WHERE id = ?',
          [nextAttempts, lockoutTime, userId]
        );
        return NextResponse.json({
          error: 'Terlalu banyak percobaan salah. Verifikasi dikunci sementara selama 5 menit.'
        }, { status: 400 });
      } else {
        await pool.execute(
          'UPDATE users SET otp_attempts = ? WHERE id = ?',
          [nextAttempts, userId]
        );
        return NextResponse.json({
          error: `Kode verifikasi salah atau tidak valid. Sisa percobaan: ${5 - nextAttempts}.`
        }, { status: 400 });
      }
    }

    const submittedAt = Date.now();
    await pool.execute(
      `UPDATE users SET 
         verified = 0, 
         verification_status = 'pending', 
         verification_submitted_at = ?, 
         verification_code = NULL, 
         verification_code_expires = NULL,
         otp_attempts = 0,
         otp_lockout_until = NULL
        WHERE id = ?`,
      [submittedAt, userId]
    );

    try {
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          'Audit Berkas Dimulai',
          'Sesi verifikasi berhasil: Kode verifikasi email berhasil dicocokkan. Dokumen registrasi Anda saat ini sedang diproses oleh sistem Audit AI.',
          'info'
        ]
      );
    } catch (notifErr) {
      console.error(notifErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Email berhasil diverifikasi! Akun Anda sedang dalam proses audit AI selama 3-5 menit.'
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Gagal memverifikasi kode.' },
      { status: 500 }
    );
  }
}
