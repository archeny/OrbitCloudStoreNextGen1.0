import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { sendVerificationEmail } from '@/lib/gmail';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { userId, city, address, phone, email } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID tidak ditemukan.' }, { status: 400 });
    }

    if (!city || !address || !phone || !email) {
      return NextResponse.json({ error: 'Silakan isi semua data dengan lengkap.' }, { status: 400 });
    }

    // Check if user exists
    const [userRows]: any = await pool.execute(
      'SELECT id, fullname, email FROM users WHERE id = ?',
      [userId]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = userRows[0];

    // Check if the new email is already used by another user
    if (email.toLowerCase() !== user.email.toLowerCase()) {
      const [emailCheck]: any = await pool.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, userId]
      );
      if (emailCheck && emailCheck.length > 0) {
        return NextResponse.json({ error: 'Email aktif yang dimasukkan sudah digunakan oleh akun lain.' }, { status: 400 });
      }
    }

    // Generate a 6-digit numeric code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes from now

    // Save details & code to database
    await pool.execute(
      'UPDATE users SET city = ?, address = ?, phone = ?, email = ?, verification_code = ?, verification_code_expires = ? WHERE id = ?',
      [city, address, phone, email, code, expiresAt, userId]
    );

    // Send verification email
    const emailResult = await sendVerificationEmail(email, code, user.fullname);

    return NextResponse.json({
      success: true,
      simulation: emailResult.simulation || false,
      simulatedCode: emailResult.simulation ? code : undefined,
      message: emailResult.message || 'Kode verifikasi telah dikirim ke email Anda.'
    });

  } catch (err: any) {
    console.error('Error sending verification code:', err);
    return NextResponse.json(
      { error: err.message || 'Gagal mengirim kode verifikasi.' },
      { status: 500 }
    );
  }
}
