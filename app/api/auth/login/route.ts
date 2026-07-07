/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { sendLoginVerificationEmail } from '@/lib/gmail';
import { verifyTurnstile } from '@/lib/turnstile';

function parseUserAgent(ua: string): string {
  const lowercase = ua.toLowerCase();
  let os = 'Sistem Operasi Tidak Dikenal';
  let browser = 'Browser Tidak Dikenal';

  if (lowercase.includes('windows')) os = 'Windows';
  else if (lowercase.includes('macintosh') || lowercase.includes('mac os')) os = 'macOS';
  else if (lowercase.includes('linux')) os = 'Linux';
  else if (lowercase.includes('android')) os = 'Android';
  else if (lowercase.includes('iphone') || lowercase.includes('ipad')) os = 'iOS';

  if (lowercase.includes('chrome') || lowercase.includes('crios')) browser = 'Chrome';
  else if (lowercase.includes('firefox') || lowercase.includes('fxios')) browser = 'Firefox';
  else if (lowercase.includes('safari') && !lowercase.includes('chrome')) browser = 'Safari';
  else if (lowercase.includes('edge') || lowercase.includes('edg')) browser = 'Edge';

  return `${browser} on ${os}`;
}

async function createSession(user: any, req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || '127.0.0.1';
  const userAgent = req.headers.get('user-agent') || 'Unknown';
  const deviceName = parseUserAgent(userAgent);
  
  let locationStr = 'Localhost';
  let ispName = 'Local ISP';
  let isVpn = false;

  if (ip !== '127.5.0.1' && ip !== '127.0.0.1' && ip !== '::1' && !ip.startsWith('10.') && !ip.startsWith('192.168.')) {
    try {
      const geoRes = await fetch(`https://ipwho.is/${ip}`);
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        if (geoData.success) {
          const parts = [geoData.city, geoData.country].filter(Boolean);
          locationStr = parts.join(', ') || 'Lokasi tidak diketahui';
          ispName = geoData.connection?.isp || geoData.connection?.org || 'ISP Tidak Diketahui';
          if (geoData.security?.vpn || geoData.security?.proxy || geoData.security?.tor) {
            isVpn = true;
          }
        }
      }
    } catch (e) {
      locationStr = 'Mendeteksi...';
    }
  }

  let riskScore = isVpn ? 75 : 15;
  let riskStatus = isVpn ? 'waspada' : 'aman';
  let aiCriteria = isVpn 
    ? ['Penggunaan VPN Terdeteksi', 'Koneksi Terenkripsi', 'Sistem Operasi Konsisten', 'Lokasi Geografis Normal']
    : ['Koneksi Non-VPN Lulus', 'Sistem Operasi Konsisten', 'Geolokasi Domestik Lulus', 'ISP Residensial Terpercaya'];

  try {
    const prompt = `Anda adalah "Sistem Audit Keamanan Sesi AI", asisten analisis keamanan sesi internal untuk platform "Orbit Cloud".
Analisis keamanan sesi masuk berikut secara objektif dan cepat:
- Alamat IP: ${ip}
- Lokasi: ${locationStr}
- ISP: ${ispName}
- User Agent: ${userAgent}
- Perangkat: ${deviceName}
- Status VPN Heuristik: ${isVpn ? 'Terdeteksi' : 'Tidak Terdeteksi'}

Berikan respons hanya berupa JSON murni dengan format berikut:
{
  "score": <skor_risiko_0_hingga_100>,
  "status": "aman" | "waspada" | "bahaya",
  "criteria": ["kriteria_1", "kriteria_2", "kriteria_3", "kriteria_4"]
}

Aturan kriteria:
- Berikan minimal 4 kriteria dalam bahasa Indonesia yang menilai keamanan sesi ini.
- Kriteria harus berupa tag singkat, contoh: "Koneksi Residensial Aman", "Sistem Operasi Stabil", "Penggunaan VPN Terdeteksi", "Anomali Lokasi Geografis", "ISP Komersial Terpercaya".
- Jangan tampilkan teks analisis lain atau pembuka/penutup markdown. Berikan JSON murni.`;

    const aiResponse = await fetch('https://stenly.org/api/overchat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (aiResponse.ok) {
      const aiText = await aiResponse.text();
      const jsonMatch = aiText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        riskScore = parsed.score ?? riskScore;
        riskStatus = parsed.status ?? riskStatus;
        aiCriteria = parsed.criteria ?? aiCriteria;
      }
    }
  } catch (aiErr) {
    if (ip === '127.0.0.1' || ip === '::1') {
      riskScore = 5;
      riskStatus = 'aman';
      aiCriteria = ['Koneksi Lokal Aman', 'Sistem Operasi Konsisten', 'Lulus Verifikasi Loopback', 'Lingkungan Pengembangan'];
    }
  }

  const sessionToken = crypto.randomUUID();
  const criteriaStr = JSON.stringify(aiCriteria);

  await pool.execute(
    `INSERT INTO user_sessions (session_token, user_id, ip_address, user_agent, device_name, location, isp, risk_score, risk_status, ai_criteria, is_active) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [sessionToken, user.id, ip, userAgent, deviceName, locationStr, ispName, riskScore, riskStatus, criteriaStr]
  );

  try {
    const notifMessage = `Sesi masuk baru berhasil diautentikasi dari alamat IP: ${ip} (${locationStr}). Analisis keamanan AI: ${riskStatus.toUpperCase()} (Skor: ${riskScore}/100).`;
    await pool.execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [user.id, 'Login Berhasil', notifMessage, riskStatus === 'bahaya' ? 'error' : riskStatus === 'waspada' ? 'error' : 'info']
    );
  } catch (notifErr) {
    console.error(notifErr);
  }

  const cookieStore = await cookies();
  cookieStore.set('session_user', JSON.stringify({
    id: user.id,
    username: user.username,
    email: user.email,
    fullname: user.fullname,
    role: user.role,
    session_token: sessionToken
  }), {
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  });

  return {
    ...user,
    session_token: sessionToken
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, code, userId, turnstileToken } = body;

    if (!code && !userId) {
      if (!turnstileToken) {
        return NextResponse.json(
          { error: 'Silakan selesaikan verifikasi Captcha.' },
          { status: 400 }
        );
      }
      const isHuman = await verifyTurnstile(turnstileToken);
      if (!isHuman) {
        return NextResponse.json(
          { error: 'Verifikasi Captcha gagal. Silakan coba lagi.' },
          { status: 400 }
        );
      }
    }

    if (code && userId) {
      const [rows]: any = await pool.execute(
        'SELECT id, username, email, fullname, role, verified, verification_code, verification_code_expires FROM users WHERE id = ?',
        [userId]
      );

      if (!rows || rows.length === 0) {
        return NextResponse.json(
          { error: 'Pengguna tidak ditemukan.' },
          { status: 404 }
        );
      }

      const user = rows[0];

      if (!user.verification_code || user.verification_code !== code) {
        return NextResponse.json(
          { error: 'Kode verifikasi salah atau tidak valid.' },
          { status: 400 }
        );
      }

      if (Date.now() > Number(user.verification_code_expires)) {
        return NextResponse.json(
          { error: 'Kode verifikasi telah kedaluwarsa. Silakan lakukan masuk ulang.' },
          { status: 400 }
        );
      }

      await pool.execute(
        'UPDATE users SET verification_code = NULL, verification_code_expires = NULL WHERE id = ?',
        [userId]
      );

      const loggedUser = await createSession(user, req);
      return NextResponse.json({ success: true, user: loggedUser });
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Silakan lengkapi seluruh field.' },
        { status: 400 }
      );
    }

    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, role, verified FROM users WHERE email = ? AND password_hash = ?',
      [email, passwordHash]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    const user = rows[0];

    if (user.verified === 1) {
      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 10 * 60 * 1000;

      await pool.execute(
        'UPDATE users SET verification_code = ?, verification_code_expires = ? WHERE id = ?',
        [generatedCode, expiresAt, user.id]
      );

      const emailResult = await sendLoginVerificationEmail(user.email, generatedCode, user.fullname);

      return NextResponse.json({
        requires2FA: true,
        userId: user.id,
        email: user.email,
        simulation: emailResult.simulation || false,
        simulatedCode: emailResult.simulation ? generatedCode : undefined,
        message: 'Kode verifikasi masuk telah dikirim ke email terdaftar Anda.'
      });
    }

    const loggedUser = await createSession(user, req);
    return NextResponse.json({ success: true, user: loggedUser });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
