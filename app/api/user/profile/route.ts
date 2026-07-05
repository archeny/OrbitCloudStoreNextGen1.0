import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, balance, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis FROM users WHERE id = ?',
      [userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user: rows[0] });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { userId, fullname, phone, city, address, currentPassword, newPassword } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID tidak ditemukan.' }, { status: 400 });
    }

    // Ambil data user saat ini untuk verifikasi password (jika merubah password)
    const [users]: any = await pool.execute(
      'SELECT id, password_hash FROM users WHERE id = ?',
      [userId]
    );

    if (!users || users.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = users[0];

    // Jika ingin mengganti password, pastikan password lama dimasukkan dan valid
    let passwordHash = user.password_hash;
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Password saat ini diperlukan untuk mengubah password baru.' }, { status: 400 });
      }
      const hashedCurrent = crypto.createHash('sha256').update(currentPassword).digest('hex');
      if (hashedCurrent !== user.password_hash) {
        return NextResponse.json({ error: 'Password saat ini salah.' }, { status: 400 });
      }
      passwordHash = crypto.createHash('sha256').update(newPassword).digest('hex');
    }

    // Update data profil pengguna
    await pool.execute(
      `UPDATE users 
       SET fullname = ?, phone = ?, city = ?, address = ?, password_hash = ? 
       WHERE id = ?`,
      [fullname || null, phone || null, city || null, address || null, passwordHash, userId]
    );

    // Ambil data profil terbaru untuk di-return dan diupdate di session client
    const [updatedUsers]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, balance, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis FROM users WHERE id = ?',
      [userId]
    );

    return NextResponse.json({ 
      success: true, 
      message: 'Profil berhasil diperbarui.',
      user: updatedUsers[0]
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}
