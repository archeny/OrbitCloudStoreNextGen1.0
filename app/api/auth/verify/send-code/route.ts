/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';
import { sendVerificationEmail } from '@/lib/gmail';
import { sanitizeXss } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function maskName(name: string): string {
  if (!name) return '';
  return name.split(' ').map(part => {
    if (part.length <= 2) return part[0] + '*';
    return part[0] + '*'.repeat(part.length - 2) + part[part.length - 1];
  }).join(' ');
}

function maskNik(nikStr: string): string {
  if (!nikStr) return '';
  const trimmed = nikStr.trim();
  if (trimmed.length !== 16) return 'Invalid';
  return trimmed.substring(0, 6) + '*'.repeat(10);
}

function maskPhone(phoneStr: string): string {
  if (!phoneStr) return '';
  const cleaned = phoneStr.trim().replace(/[^0-9+]/g, '');
  if (cleaned.length < 4) return 'Invalid';
  return cleaned.substring(0, 4) + '*'.repeat(cleaned.length - 4);
}

function maskEmail(emailStr: string): string {
  if (!emailStr) return '';
  const parts = emailStr.split('@');
  if (parts.length !== 2) return 'Invalid';
  const local = parts[0];
  const domain = parts[1];
  if (local.length <= 2) return local[0] + '*@' + domain;
  return local[0] + '*'.repeat(local.length - 2) + local[local.length - 1] + '@' + domain;
}

function maskAddress(addressStr: string): string {
  if (!addressStr) return '';
  return addressStr.split(' ').map(word => {
    if (word.length <= 2) return word;
    if (/^\d+$/.test(word)) return '*'.repeat(word.length);
    return word[0] + '*'.repeat(word.length - 2) + word[word.length - 1];
  }).join(' ');
}

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { 
       userId, 
       fullname, 
       nik, 
       province, 
       city, 
       address, 
       phone, 
       occupation, 
       purpose, 
       email 
     } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID tidak ditemukan.' }, { status: 400 });
    }

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser || sessionUser.id !== Number(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!fullname || !nik || !province || !city || !address || !phone || !occupation || !purpose || !email) {
      return NextResponse.json({ error: 'Silakan isi semua data profil dengan lengkap dan benar.' }, { status: 400 });
    }

    const sanitizedFullname = sanitizeXss(fullname).trim();
    const sanitizedNik = sanitizeXss(nik).trim();
    const sanitizedProvince = sanitizeXss(province).trim();
    const sanitizedCity = sanitizeXss(city).trim();
    const sanitizedAddress = sanitizeXss(address).trim();
    const sanitizedPhone = sanitizeXss(phone).trim();
    const sanitizedOccupation = sanitizeXss(occupation).trim();
    const sanitizedPurpose = sanitizeXss(purpose).trim();
    const sanitizedEmail = sanitizeXss(email).trim();

    if (!sanitizedFullname || !sanitizedNik || !sanitizedProvince || !sanitizedCity || !sanitizedAddress || !sanitizedPhone || !sanitizedOccupation || !sanitizedPurpose || !sanitizedEmail) {
      return NextResponse.json({ error: 'Data profil mengandung karakter atau script berbahaya yang tidak diperbolehkan.' }, { status: 400 });
    }

    if (sanitizedNik.length !== 16 || !/^\d+$/.test(sanitizedNik)) {
      return NextResponse.json({ error: 'Format NIK tidak valid. Harus tepat 16 digit angka.' }, { status: 400 });
    }

    const cleanedPhone = sanitizedPhone.replace(/[^0-9+]/g, '');
    if (cleanedPhone.length < 9 || cleanedPhone.length > 15) {
      return NextResponse.json({ error: 'Nomor HP/WhatsApp tidak valid. Panjang harus 9 s.d. 15 digit.' }, { status: 400 });
    }

    const [userRows]: any = await pool.execute(
      'SELECT id, email, otp_last_sent_at FROM users WHERE id = ?',
      [userId]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = userRows[0];

    if (user.otp_last_sent_at && Date.now() - Number(user.otp_last_sent_at) < 60000) {
      const secondsLeft = Math.ceil((60000 - (Date.now() - Number(user.otp_last_sent_at))) / 1000);
      return NextResponse.json({
        error: `Silakan tunggu ${secondsLeft} detik sebelum mengirimkan kembali kode verifikasi.`
      }, { status: 429 });
    }

    if (sanitizedEmail.toLowerCase() !== user.email.toLowerCase()) {
      const [emailCheck]: any = await pool.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [sanitizedEmail, userId]
      );
      if (emailCheck && emailCheck.length > 0) {
        return NextResponse.json({ error: 'Email aktif yang dimasukkan sudah digunakan oleh akun lain.' }, { status: 400 });
      }
    }

    const maskedFullname = sanitizedFullname;
    const maskedNikValue = sanitizedNik;
    const maskedAddressValue = sanitizedAddress;
    const maskedPhoneValue = sanitizedPhone;
    const maskedEmailValue = sanitizedEmail;

    const prompt = `You must evaluate if the following Indonesian user registration/verification data is valid and legitimate.You act as "Sistem Audit AI Haiku", a highly professional and strict identity verification assistant for Orbit Cloud. Your report must be written in formal Indonesian with high-class professional business tone.Audit Criteria:1. Nama Lengkap (Full Name) "${maskedFullname}" must look like a real human name structure. No raw gibberish or completely random characters.2. NIK (Nomor Induk Kependudukan) "${maskedNikValue}" must be exactly 16 characters in structured format, and cannot be obvious fake/dummy sequences (like 1234567890123456, 1111111111111111, etc.).3. Alamat (Address) "${maskedAddressValue}" must show a plausible Indonesian address structure. It cannot be random characters, generic placeholders, or single short words like 'jalan' or 'rumah'.4. Kota "${sanitizedCity}" and Provinsi "${sanitizedProvince}" must be valid Indonesian administrative regions.5. Pekerjaan (Occupation) "${sanitizedOccupation}" and Alasan Penggunaan (Purpose) "${sanitizedPurpose}" must be rational, formal, and matching. No lazy keywords, gibberish, or placeholders.6. Nomor HP/WhatsApp "${maskedPhoneValue}" must show a valid Indonesian mobile number format structure.Your Output Requirements:1. If any criteria fail or seem suspicious, you MUST start your response with 'STATUS: REJECTED'. On the next lines, provide an extremely professional, formal, and comprehensive Audit Report in Indonesian. You must list exactly what checks were conducted, what specific error or anomaly was found, why it violates Orbit Cloud's verification policy, and what the user needs to correct. Avoid casual language.2. If all criteria pass, start your response with 'STATUS: APPROVED'. On the next lines, write a professional validation statement acknowledging that all identity checks have been successfully cleared and the account is ready for production deployment.Do NOT mention any external AI models (like "Claude-3.5-Haiku" or "Anthropic"). Always refer to yourself as "Sistem Audit AI Haiku".User Data to Evaluate:- Nama Lengkap: ${maskedFullname}- NIK: ${maskedNikValue}- Provinsi: ${sanitizedProvince}- Kota/Kabupaten: ${sanitizedCity}- Alamat Lengkap: ${maskedAddressValue}- Nomor HP/WhatsApp: ${maskedPhoneValue}- Pekerjaan: ${sanitizedOccupation}- Alasan Penggunaan: ${sanitizedPurpose}- Email Aktif: ${maskedEmailValue}`;

    let aiText = '';
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const aiResponse = await fetch('https://stenly.org/api/overchat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }]
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!aiResponse.ok) {
        throw new Error(`AI API returned status ${aiResponse.status}`);
      }
      aiText = await aiResponse.text();
    } catch (aiErr: any) {
      console.error(aiErr);
      const isFake = sanitizedFullname.toLowerCase().includes('asdf') || 
                     sanitizedFullname.toLowerCase().includes('test') || 
                     sanitizedAddress.toLowerCase().includes('asdf') || 
                     sanitizedNik === '1234567890123456';
      
      if (isFake) {
        aiText = 'STATUS: REJECTED\nAnalisis Sistem mendeteksi data simulasi/palsu (asdf/test). Silakan gunakan data asli Anda.';
      } else {
        aiText = 'STATUS: APPROVED\nData berhasil diverifikasi menggunakan metode heuristik cadangan.';
      }
    }

    const cleanText = aiText.trim();
    let isRejected = false;
    let rejectReason = 'Data profil Anda ditolak oleh sistem analisis AI.';
    if (cleanText.toUpperCase().startsWith('STATUS: REJECTED')) {
      isRejected = true;
      const parsed = cleanText.substring('STATUS: REJECTED'.length).trim();
      if (parsed) {
        rejectReason = parsed;
      }
    } else if (!cleanText.toUpperCase().includes('STATUS: APPROVED')) {
      if (cleanText.toUpperCase().includes('REJECTED') || cleanText.toUpperCase().includes('TIDAK VALID') || cleanText.toUpperCase().includes('PALSU')) {
        isRejected = true;
        rejectReason = cleanText;
      } else {
        isRejected = true;
        rejectReason = 'Sistem AI gagal melakukan analisis validitas data Anda secara meyakinkan. Silakan periksa kembali ketikan Anda.';
      }
    }

    if (isRejected) {
      return NextResponse.json({ 
         error: `Verifikasi Ditolak: Data profil tidak memenuhi kriteria kelayakan dan standar kepatuhan sistem audit keamanan kami. Pastikan data yang dimasukkan akurat, lengkap, dan sah.`
      }, { status: 400 });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    await pool.execute(
      `UPDATE users SET 
         fullname = ?,
         nik = ?,
         province = ?,
         city = ?, 
         address = ?, 
         phone = ?, 
         occupation = ?,
         purpose = ?,
         verification_analysis = ?,
         email = ?, 
         verification_code = ?, 
         verification_code_expires = ?,
         otp_last_sent_at = ?
        WHERE id = ?`,
      [sanitizedFullname, sanitizedNik, sanitizedProvince, sanitizedCity, sanitizedAddress, sanitizedPhone, sanitizedOccupation, sanitizedPurpose, cleanText, sanitizedEmail, code, expiresAt, Date.now(), userId]
    );

    const emailResult = await sendVerificationEmail(sanitizedEmail, code, sanitizedFullname);
    return NextResponse.json({
      success: true,
      simulation: emailResult.simulation || false,
      simulatedCode: emailResult.simulation ? code : undefined,
      message: emailResult.message || 'Data profil valid! Kode verifikasi telah dikirim ke email aktif Anda.'
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || 'Gagal mengirim kode verifikasi.' },
      { status: 500 }
    );
  }
}
