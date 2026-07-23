/* by Stenly */
import { NextRequest } from 'next/server';
import { pool } from '@/lib/db';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { encryptCookie } from '@/lib/cookie-crypto';
import { logSecurityEvent } from '@/lib/security-logger';

export function parseUserAgent(ua: string): string {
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

export async function createSession(user: any, req: NextRequest) {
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
    const prompt = `Anda adalah "Sistem Audit Keamanan Sesi AI", asisten analisis keamanan sesi masuk berikut secara objektif dan cepat:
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
    const notifMessage = `Sesi masuk baru berhasil diautentikasi (Google OAuth) dari alamat IP: ${ip} (${locationStr}). Analisis keamanan AI: ${riskStatus.toUpperCase()} (Skor: ${riskScore}/100).`;
    await pool.execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [user.id, 'Login Google Berhasil', notifMessage, riskStatus === 'bahaya' ? 'error' : riskStatus === 'waspada' ? 'error' : 'info']
    );
  } catch (notifErr) {
    console.error(notifErr);
  }

  await logSecurityEvent(user.id, 'LOGIN_SUCCESS_GOOGLE', ip, userAgent, riskStatus === 'bahaya' ? 'danger' : riskStatus === 'waspada' ? 'warning' : 'info', `Google OAuth login successful. Device: ${deviceName}, Location: ${locationStr}, Risk Score: ${riskScore}`);

  const isHttps = req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl?.protocol === 'https:' || process.env.NODE_ENV === 'production';
  const cookieStore = await cookies();
  const sessionPayload = JSON.stringify({
    id: user.id,
    username: user.username,
    email: user.email,
    fullname: user.fullname,
    role: user.role,
    session_token: sessionToken
  });
  const encryptedPayload = encryptCookie(sessionPayload);
  cookieStore.set('session_user', encryptedPayload, {
    path: '/',
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    maxAge: 60 * 60 * 24 * 7,
  });

  return {
    ...user,
    session_token: sessionToken,
    _encryptedPayload: encryptedPayload
  };
}
