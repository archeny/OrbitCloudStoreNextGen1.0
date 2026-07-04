import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { userId, code } = await req.json();

    if (!userId || !code) {
      return NextResponse.json({ error: 'Data tidak lengkap.' }, { status: 400 });
    }

    // Check code in database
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

    // Mark as verified
    await pool.execute(
      'UPDATE users SET verified = 1, verification_code = NULL, verification_code_expires = NULL WHERE id = ?',
      [userId]
    );

    return NextResponse.json({
      success: true,
      message: 'Selamat! Akun Anda berhasil diverifikasi secara penuh.'
    });

  } catch (err: any) {
    console.error('Error confirming verification code:', err);
    return NextResponse.json(
      { error: err.message || 'Gagal memverifikasi kode.' },
      { status: 500 }
    );
  }
}
