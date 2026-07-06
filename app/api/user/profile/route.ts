/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { cookies } from 'next/headers';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session_user')?.value;
    if (sessionCookie) {
      try {
        const parsed = JSON.parse(sessionCookie);
        if (parsed.id === Number(userId) && parsed.session_token) {
          const [sessionRows]: any = await pool.execute(
            'SELECT is_active FROM user_sessions WHERE session_token = ? AND user_id = ?',
            [parsed.session_token, parsed.id]
          );
          if (sessionRows && sessionRows.length > 0 && sessionRows[0].is_active === 0) {
            return NextResponse.json({ error: 'Sesi telah dinonaktifkan.', revoked: true }, { status: 401 });
          }
        }
      } catch (e) {}
    }

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, balance, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis, verification_status, verification_submitted_at FROM users WHERE id = ?',
      [userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let user = rows[0];

    if (user.verification_status === 'pending' && user.verification_submitted_at) {
      const elapsed = Date.now() - Number(user.verification_submitted_at);
      
      const submittedTime = Number(user.verification_submitted_at);
      const seed = (submittedTime % 1000) + (user.id * 17);
      // Random duration between 180,000 ms (3 mins) and 300,000 ms (5 mins)
      const requiredDuration = 180000 + (seed % 121) * 1000;

      if (elapsed >= requiredDuration) {
        const analysis = user.verification_analysis || '';
        let isApproved = true;
        let rejectReason = '';

        if (analysis.toUpperCase().includes('STATUS: REJECTED')) {
          isApproved = false;
          const marker = 'STATUS: REJECTED';
          rejectReason = analysis.substring(analysis.toUpperCase().indexOf(marker) + marker.length).trim();
          if (!rejectReason) {
            rejectReason = 'Data profil Anda ditolak oleh sistem audit AI.';
          }
        } else if (analysis.toUpperCase().includes('REJECTED') || analysis.toUpperCase().includes('TIDAK VALID') || analysis.toUpperCase().includes('PALSU')) {
          isApproved = false;
          rejectReason = 'Data Anda terdeteksi tidak valid oleh sistem audit AI.';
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
            ? 'Selamat! Akun Anda telah berhasil diverifikasi secara penuh oleh Sistem Audit AI Haiku. Seluruh akses transaksi, top-up, dan penyewaan server kini aktif.'
            : `Verifikasi akun Anda ditolak dengan alasan: ${rejectReason}. Silakan ajukan ulang dengan data yang benar di halaman Status Account.`;
          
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
          console.error('Error sending result email:', err);
        });

        const [updatedRows]: any = await pool.execute(
          'SELECT id, username, email, fullname, role, balance, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis, verification_status, verification_submitted_at FROM users WHERE id = ?',
          [user.id]
        );
        if (updatedRows && updatedRows.length > 0) {
          user = updatedRows[0];
        }
      }
    }

    return NextResponse.json({ success: true, user });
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

    const [users]: any = await pool.execute(
      'SELECT id, password_hash FROM users WHERE id = ?',
      [userId]
    );

    if (!users || users.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = users[0];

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

    const isPasswordChanged = !!newPassword;

    await pool.execute(
      `UPDATE users 
       SET fullname = ?, phone = ?, city = ?, address = ?, password_hash = ? 
       WHERE id = ?`,
      [fullname || null, phone || null, city || null, address || null, passwordHash, userId]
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
      console.error('Failed to log profile change notification:', notifErr);
    }

    const [updatedUsers]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, balance, verified, city, address, phone, nik, province, occupation, purpose, verification_analysis, verification_status, verification_submitted_at FROM users WHERE id = ?',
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

