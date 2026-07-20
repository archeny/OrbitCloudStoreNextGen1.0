/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import crypto from 'crypto';
import { verifyTurnstile } from '@/lib/turnstile';
import { hashPassword } from '@/lib/password';
import { initDb } from '@/lib/db-init';
import { logSecurityEvent } from '@/lib/security-logger';
import { sanitizeXss } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { fullname, email, password, turnstileToken, inviteCode } = await req.json();

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';

    if (!turnstileToken) {
      await logSecurityEvent(null, 'REGISTER_CAPTCHA_FAILED', ip, ua, 'warning', 'Registration attempt blocked: Turnstile token missing');
      return NextResponse.json(
        { error: 'Silakan selesaikan verifikasi Captcha.' },
        { status: 400 }
      );
    }

    const isHuman = await verifyTurnstile(turnstileToken);
    if (!isHuman) {
      await logSecurityEvent(null, 'REGISTER_CAPTCHA_FAILED', ip, ua, 'warning', 'Registration attempt blocked: Turnstile verification failed');
      return NextResponse.json(
        { error: 'Verifikasi Captcha gagal. Silakan coba lagi.' },
        { status: 400 }
      );
    }

    if (!fullname || !email || !password) {
      return NextResponse.json(
        { error: 'Silakan lengkapi seluruh kolom.' },
        { status: 400 }
      );
    }

    const sanitizedFullname = sanitizeXss(fullname).trim();
    if (!sanitizedFullname) {
      return NextResponse.json(
        { error: 'Nama Lengkap tidak valid atau mengandung karakter berbahaya.' },
        { status: 400 }
      );
    }

    const [existing]: any = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing && existing.length > 0) {
      await logSecurityEvent(null, 'REGISTER_DUPLICATE_EMAIL', ip, ua, 'warning', `Registration attempt failed: email ${email} already registered`);
      return NextResponse.json(
        { error: 'Email sudah terdaftar.' },
        { status: 400 }
      );
    }

    const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const username = `${emailPrefix}_${randomSuffix}`;

    const passwordHash = hashPassword(password);
    const myInviteCode = 'INV' + Math.floor(100000 + Math.random() * 900000);

    const [result]: any = await pool.execute(
      'INSERT INTO users (username, email, password_hash, fullname, invite_code) VALUES (?, ?, ?, ?, ?)',
      [username, email, passwordHash, sanitizedFullname, myInviteCode]
    );

    const userId = result.insertId;

    // Process Invite / Referral if inviteCode is supplied
    if (inviteCode) {
      const sanitizedInvite = inviteCode.trim().toUpperCase();
      const [referrerRows]: any = await pool.execute(
        'SELECT id, fullname, coins FROM users WHERE invite_code = ?',
        [sanitizedInvite]
      );

      if (referrerRows && referrerRows.length > 0) {
        const referrer = referrerRows[0];
        
        // Anti-Fraud Checks
        let inviteStatus = 'valid';
        let suspicionReason = null;

        const deviceFingerprint = crypto.createHash('md5').update(ua).digest('hex');
        const isLocalhost = ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.');

        // Check duplicate IP/Fingerprint in invites table
        const [dupInvites]: any = await pool.execute(
          'SELECT id FROM invites WHERE referrer_id = ? AND (ip_address = ? OR device_fingerprint = ?)',
          [referrer.id, ip, deviceFingerprint]
        );

        // Check if same IP as referrer's sessions (if they logged in)
        const [referrerSessions]: any = await pool.execute(
          'SELECT id FROM user_sessions WHERE user_id = ? AND ip_address = ?',
          [referrer.id, ip]
        );

        if (!isLocalhost && (dupInvites.length > 0 || referrerSessions.length > 0)) {
          inviteStatus = 'suspicious';
          suspicionReason = dupInvites.length > 0 ? 'IP atau Perangkat terdeteksi duplikat pada rujukan.' : 'IP sama dengan akun pengundang (Self-Referral).';
        }

        // Insert into invites table
        await pool.execute(
          'INSERT INTO invites (referrer_id, referred_id, ip_address, user_agent, device_fingerprint, status, suspicion_reason) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [referrer.id, userId, ip, ua, deviceFingerprint, inviteStatus, suspicionReason]
        );

        // If valid, count valid referrers to award 100 coins per 5 users
        if (inviteStatus === 'valid') {
          const [countRows]: any = await pool.execute(
            'SELECT COUNT(*) as valid_count FROM invites WHERE referrer_id = ? AND status = "valid"',
            [referrer.id]
          );
          const validCount = countRows[0].valid_count;

          if (validCount > 0 && validCount % 5 === 0) {
            // Award 100 coins
            await pool.execute('UPDATE users SET coins = coins + 100 WHERE id = ?', [referrer.id]);

            // Add notification to referrer
            await pool.execute(
              'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
              [
                referrer.id,
                'Koin Berhasil Diperoleh!',
                `Selamat! Anda memperoleh 100 Koin tambahan karena telah mengundang 5 pengguna sah bergabung ke Orbit Cloud. Total sah: ${validCount} pengguna.`,
                'success'
              ]
            );
          } else {
            // Regular referral notification for User A
            await pool.execute(
              'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
              [
                referrer.id,
                'Teman Bergabung',
                `Seseorang bergabung ke Orbit Cloud melalui tautan undangan Anda. Sisa untuk kelipatan 5: ${5 - (validCount % 5)} pengguna sah lagi.`,
                'info'
              ]
            );
          }
        } else {
          // Suspicious registration notification for User A (without rewarding coins)
          await pool.execute(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
            [
              referrer.id,
              'Rujukan Ditangguhkan (Kecurigaan Fraud)',
              `Seseorang mencoba mendaftar melalui tautan Anda, namun sistem mendeteksi aktivitas mencurigakan (perangkat atau IP duplikat). Rujukan ditolak dalam penghitungan koin.`,
              'warning'
            ]
          );
        }
      }
    }

    try {
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          'Pendaftaran Berhasil',
          'Selamat datang di Orbit Cloud! Akun Anda berhasil dibuat. Silakan lakukan verifikasi profil di halaman Status Account untuk membuka akses seluruh fitur.',
          'success'
        ]
      );
    } catch (notifErr) {
      console.error(notifErr);
    }

    await logSecurityEvent(userId, 'REGISTER_SUCCESS', ip, ua, 'info', `Registration successful for user: ${email}`);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
