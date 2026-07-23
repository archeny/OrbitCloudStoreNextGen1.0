/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';
import crypto from 'crypto';
import { hashPassword, verifyPassword } from '@/lib/password';
import { sanitizeXss } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    
    const { searchParams } = new URL(req.url);
    let userId = searchParams.get('id');

    const sessionUser = await getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!userId) {
      userId = String(sessionUser.id);
    } else if (sessionUser.id !== Number(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, balance, coins, invite_code, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis, verification_status, verification_submitted_at FROM users WHERE id = ?',
      [userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let user = rows[0];

    if (user.verification_status === 'pending' && user.verification_submitted_at) {
      const elapsed = Date.now() - Number(user.verification_submitted_at);
      const requiredDuration = 3000;

      if (elapsed >= requiredDuration) {
        const analysis = user.verification_analysis || '';
        let isApproved = true;
        let rejectReason = '';

        if (analysis.toUpperCase().includes('STATUS: REJECTED')) {
          isApproved = false;
          rejectReason = 'Data profil tidak memenuhi kriteria kelayakan dan standar kepatuhan sistem audit keamanan kami. Pastikan data yang dimasukkan akurat, lengkap, dan sah.';
        } else if (analysis.toUpperCase().includes('REJECTED') || analysis.toUpperCase().includes('TIDAK VALID') || analysis.toUpperCase().includes('PALSU')) {
          isApproved = false;
          rejectReason = 'Data profil tidak memenuhi kriteria kelayakan dan standar kepatuhan sistem audit keamanan kami. Pastikan data yang dimasukkan akurat, lengkap, dan sah.';
        }

        const newStatus = isApproved ? 'approved' : 'rejected';
        const newVerified = isApproved ? 1 : 0;

        const connection = await pool.getConnection();
        try {
          await connection.beginTransaction();

          await connection.execute(
            'UPDATE users SET verified = ?, verification_status = ? WHERE id = ?',
            [newVerified, newStatus, user.id]
          );

          const notifTitle = isApproved ? 'Verifikasi Akun Berhasil!' : 'Verifikasi Akun Ditolak';
          const notifMessage = isApproved 
            ? 'Selamat! Akun Anda telah berhasil diverifikasi secara penuh oleh Sistem Audit AI. Seluruh akses transaksi, top-up, dan penyewaan server kini aktif.'
            : 'Verifikasi akun Anda ditolak karena data profil tidak memenuhi kriteria kelayakan dan standar kepatuhan sistem audit keamanan kami. Silakan ajukan ulang dengan data yang benar di halaman Status Account.';
          
          await connection.execute(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
            [user.id, notifTitle, notifMessage, isApproved ? 'success' : 'error']
          );

          await connection.commit();
        } catch (dbErr) {
          await connection.rollback();
          throw dbErr;
        } finally {
          connection.release();
        }

        const { sendVerificationResultEmail } = await import('@/lib/gmail');
        sendVerificationResultEmail(user.email, user.fullname, isApproved ? 'approved' : 'rejected', rejectReason).catch(err => {
          console.error(err);
        });

        const [updatedRows]: any = await pool.execute(
          'SELECT id, username, email, fullname, role, balance, coins, invite_code, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis, verification_status, verification_submitted_at FROM users WHERE id = ?',
          [user.id]
        );
        if (updatedRows && updatedRows.length > 0) {
          user = updatedRows[0];
        }
      }
    }

    const sanitizedUser = { ...user };
    delete sanitizedUser.verification_analysis;
    delete sanitizedUser.nik;

    return NextResponse.json({ success: true, user: sanitizedUser });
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

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser || sessionUser.id !== Number(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [users]: any = await pool.execute(
      'SELECT id, password_hash FROM users WHERE id = ?',
      [userId]
    );

    if (!users || users.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = users[0];

    const sanitizedFullname = fullname ? sanitizeXss(fullname).trim() : null;
    const sanitizedPhone = phone ? sanitizeXss(phone).trim() : null;
    const sanitizedCity = city ? sanitizeXss(city).trim() : null;
    const sanitizedAddress = address ? sanitizeXss(address).trim() : null;

    if (fullname && !sanitizedFullname) {
      return NextResponse.json({ error: 'Nama Lengkap mengandung karakter atau script berbahaya yang tidak diperbolehkan.' }, { status: 400 });
    }

    let passwordHash = user.password_hash;
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Password saat ini diperlukan untuk mengubah password baru.' }, { status: 400 });
      }
      const isMatch = verifyPassword(currentPassword, user.password_hash);
      if (!isMatch) {
        return NextResponse.json({ error: 'Password saat ini salah.' }, { status: 400 });
      }
      passwordHash = hashPassword(newPassword);
    }

    const isPasswordChanged = !!newPassword;

    await pool.execute(
      `UPDATE users 
       SET fullname = ?, phone = ?, city = ?, address = ?, password_hash = ? 
       WHERE id = ?`,
      [sanitizedFullname, sanitizedPhone, sanitizedCity, sanitizedAddress, passwordHash, userId]
    );

    try {
      if (isPasswordChanged) {
        await pool.execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [
            userId,
            'Keamanan Akun: Ubah Sandi',
            'Sandi akun Anda berhasil diubah demi privasi dan keamanan berkas Anda.',
            'success'
          ]
        );
      } else {
        await pool.execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [
            userId,
            'Profil Diperbarui',
            'Informasi nama lengkap, telepon, dan alamat tinggal Anda telah berhasil diperbarui.',
            'info'
          ]
        );
      }
    } catch (notifErr) {
      console.error(notifErr);
    }

    const [updatedUsers]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, balance, coins, invite_code, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis, verification_status, verification_submitted_at FROM users WHERE id = ?',
      [userId]
    );

    const sanitizedUser = { ...updatedUsers[0] };
    delete sanitizedUser.verification_analysis;
    delete sanitizedUser.nik;

    return NextResponse.json({ 
      success: true, 
      message: 'Profil berhasil diperbarui.',
      user: sanitizedUser
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}
