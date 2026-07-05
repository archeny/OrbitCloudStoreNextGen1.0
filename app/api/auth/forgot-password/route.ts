import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { sendPasswordResetEmail } from '@/lib/gmail';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Alamat email wajib diisi.' }, { status: 400 });
    }

    // Check if the email exists in the database
    const [userRows]: any = await pool.execute(
      'SELECT id, fullname, email FROM users WHERE LOWER(email) = ?',
      [email.toLowerCase().trim()]
    );

    if (!userRows || userRows.length === 0) {
      // For security, don't explicitly say "email not found". 
      // Instead, we can say "Jika email terdaftar, instruksi reset akan dikirim."
      // But a clearer message for a friendly admin panel is better, or a subtle message.
      // Let's return a success message so attackers can't easily enumerate emails,
      // or standard user friendly error. Let's go with a friendly but secure message:
      return NextResponse.json({
        success: true,
        message: 'Jika email terdaftar, tautan untuk mengatur ulang kata sandi telah dikirim ke email Anda.'
      });
    }

    const user = userRows[0];

    // Generate a secure random token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 30 * 60 * 1000; // 30 minutes from now

    // Save token & expiration to database for this user
    await pool.execute(
      'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
      [token, expiresAt, user.id]
    );

    // Build the reset URL
    // We can fetch origin dynamically from headers or nextUrl
    const origin = req.nextUrl.origin || 'http://localhost:3000';
    const resetUrl = `${origin}/reset-password?token=${token}`;

    // Send the password reset email
    const emailResult = await sendPasswordResetEmail(user.email, resetUrl, user.fullname);

    return NextResponse.json({
      success: true,
      simulation: emailResult.simulation || false,
      simulatedUrl: emailResult.simulation ? resetUrl : undefined,
      message: 'Tautan reset password berhasil dikirim ke email Anda.'
    });

  } catch (err: any) {
    console.error('Error requesting password reset:', err);
    return NextResponse.json(
      { error: err.message || 'Gagal memproses permintaan reset password.' },
      { status: 500 }
    );
  }
}
