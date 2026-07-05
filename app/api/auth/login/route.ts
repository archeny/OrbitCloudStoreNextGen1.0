/* Created by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import crypto from 'crypto';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Silakan lengkapi seluruh field.' },
        { status: 400 }
      );
    }

    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, role FROM users WHERE email = ? AND password_hash = ?',
      [email, passwordHash]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    const user = rows[0];

    // Log successful login session permanently with IP and geo-location
    try {
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || '127.0.0.1';
      let locationStr = 'Localhost';
      if (ip !== '127.5.0.1' && ip !== '127.0.0.1' && ip !== '::1' && !ip.startsWith('10.') && !ip.startsWith('192.168.')) {
        try {
          const geoRes = await fetch(`https://ipwho.is/${ip}`);
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            if (geoData.success) {
              const parts = [geoData.city, geoData.country].filter(Boolean);
              locationStr = parts.join(', ') || 'Lokasi tidak diketahui';
            }
          }
        } catch (e) {
          locationStr = 'Mendeteksi...';
        }
      }
      
      const notifMessage = `Sesi masuk baru berhasil diautentikasi dari alamat IP: ${ip} (${locationStr}).`;
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [user.id, 'Login Berhasil', notifMessage, 'info']
      );
    } catch (notifErr) {
      console.error('Failed to log login notification:', notifErr);
    }

    const cookieStore = await cookies();
    cookieStore.set('session_user', JSON.stringify({
      id: user.id,
      username: user.username,
      email: user.email,
      fullname: user.fullname,
      role: user.role
    }), {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({ success: true, user });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
