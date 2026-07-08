/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';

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
      'SELECT id, verification_code, verification_code_expires FROM users WHERE id = ?',
      [userId]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = userRows[0];

    if (!user.verification_code || user.verification_code !== code) {
      return NextResponse.json({ error: 'Kode verifikasi salah atau tidak valid.' }, { status: 400 });
    }

    if (Date.now() > Number(user.verification_code_expires)) {
      return NextResponse.json({ error: 'Kode verifikasi telah kedaluwarsa. Silakan kirim ulang kode baru.' }, { status: 400 });
    }

    const submittedAt = Date.now();
    await pool.execute(
      `UPDATE users SET 
         verified = 0, 
         verification_status = 'pending', 
         verification_submitted_at = ?, 
         verification_code = NULL, 
         verification_code_expires = NULL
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
