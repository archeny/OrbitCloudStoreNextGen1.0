/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';
import { sendVerificationResultEmail } from '@/lib/gmail';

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
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser || sessionUser.id !== Number(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, verified, city, address, phone, nik, province, occupation, purpose, verification_status FROM users WHERE id = ?',
      [userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const user = rows[0];

    if (user.verified !== 1 && user.verification_status !== 'approved') {
      return NextResponse.json({ 
        success: true, 
        status: 'SKIPPED', 
        message: 'User is not currently verified, skipping periodic AI audit.' 
      });
    }

    let auditStatus = 'APPROVED';
    let rejectReason = '';
    let isVp = false;

    try {
      const maskedFullname = user.fullname || '';
      const maskedNikValue = user.nik || '';
      const maskedAddressValue = user.address || '';
      const maskedPhoneValue = user.phone || '';
      const maskedEmailValue = user.email || '';

      const prompt = `Anda adalah "Sistem Audit AI Haiku", asisten audit identitas internal yang super ketat dan profesional untuk platform cloud VPS "Orbit Cloud".
Tugas Anda adalah memeriksa secara ketat apakah data profil pengguna berikut BENAR-BENAR LENGKAP dan VALID untuk seorang pengguna professional cloud server (bukan data fiktif, data testing, data dummy, atau tidak masuk akal).

Kriteria Penolakan (REJECTED):
1. Jika ada bidang wajib yang kosong, null, atau hanya berisi spasi / strip / titik / tanda tanya.
2. Jika ada bidang yang berisi data dummy/testing/fiktif, seperti: 'asdf', 'test', 'dummy', 'coba', 'qwerty', '12345', 'anonim', 'nama saya', 'alamat rumah', dsb.
3. Jika NIK tidak valid (tidak tepat 16 digit angka, atau berisi angka berulang fiktif seperti '1234567890123456', '1111111111111111', '9999999999999999', '0000000000000000', dsb).
4. Jika Nomor HP/WhatsApp tidak valid atau dummy (kurang dari 9 digit, atau hanya rangkaian angka dummy).
5. Jika Alasan Penggunaan tidak masuk akal, sangat pendek/malas (misal: hanya diisi satu kata seperti 'hosting', 'vps', 'server', 'deploy', 'tidak ada', 'ok'), atau tidak formal.
6. Jika Alamat Lengkap tidak masuk akal (misal: hanya diisi 'jalan', 'rumah', 'jakarta', 'sukabumi', atau beberapa kata acak yang bukan alamat riil).

Your Output Requirements:
1. Jika ada kriteria yang tidak terpenuhi atau mencurigakan, Anda HARUS memulai respon Anda dengan 'STATUS: REJECTED'. Pada baris berikutnya, berikan Laporan Audit yang sangat profesional, formal, dan komprehensif dalam bahasa Indonesia. Sebutkan pemeriksaan apa yang dilakukan, kesalahan atau anomali spesifik apa yang ditemukan, mengapa hal tersebut melanggar kebijakan Orbit Cloud, dan apa yang perlu diperbaiki oleh pengguna.
2. Jika semua kriteria lulus, mulailah respon Anda dengan 'STATUS: APPROVED'. Di baris berikutnya, tuliskan pernyataan validasi profesional yang menyatakan data profil lengkap dan valid.

Do NOT mention any external AI models (like "Claude-3.5-Haiku" or "Anthropic"). Always refer to yourself as "Sistem Audit AI Haiku".

User Data to Evaluate:
- Nama Lengkap: ${maskedFullname}
- NIK: ${maskedNikValue}
- Provinsi: ${user.province || ''}
- Kota/Kabupaten: ${user.city || ''}
- Alamat Lengkap: ${maskedAddressValue}
- Nomor HP/WhatsApp: ${maskedPhoneValue}
- Pekerjaan: ${user.occupation || ''}
- Alasan Penggunaan: ${user.purpose || ''}
- Email Aktif: ${maskedEmailValue}`;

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

      const aiText = await aiResponse.text();
      const cleanText = aiText.trim();

      if (cleanText.toUpperCase().startsWith('STATUS: REJECTED')) {
        auditStatus = 'REJECTED';
        const parsed = cleanText.substring('STATUS: REJECTED'.length).trim();
        rejectReason = parsed || 'Data profil Anda terdeteksi tidak lengkap atau tidak valid oleh Sistem Audit AI Haiku.';
      }
    } catch (aiErr) {
      console.error(aiErr);
      isVp = true;
    }

    if (isVp) {
      const fName = (user.fullname || '').toLowerCase();
      const addr = (user.address || '').toLowerCase();
      const pNum = (user.phone || '').replace(/[^0-9]/g, '');
      const uNik = (user.nik || '').trim();
      const occ = (user.occupation || '').toLowerCase();
      const purp = (user.purpose || '').toLowerCase();

      let reasons: string[] = [];

      if (!user.fullname || fName.length < 3 || fName.includes('test') || fName.includes('asdf') || fName.includes('coba') || fName.includes('dummy')) {
        reasons.push('Nama lengkap kosong, terlalu pendek, atau menggunakan nama fiktif/dummy.');
      }
      if (!uNik || uNik.length !== 16 || !/^\d+$/.test(uNik) || uNik === '1234567890123456' || uNik.startsWith('000000') || uNik.startsWith('111111')) {
        reasons.push('NIK tidak valid. Harus 16 digit angka asli dan bukan kombinasi dummy.');
      }
      if (!user.address || addr.length < 8 || addr.includes('test') || addr.includes('asdf') || addr === 'alamat rumah' || addr === 'jalan') {
        reasons.push('Alamat lengkap tidak valid atau terlalu pendek (kurang mendeskripsikan lokasi riil).');
      }
      if (!user.phone || pNum.length < 9 || pNum.length > 15 || pNum.startsWith('0000') || pNum.startsWith('1234')) {
        reasons.push('Nomor HP/WhatsApp tidak valid atau dummy.');
      }
      if (!user.occupation || occ.length < 3 || occ.includes('test') || occ.includes('asdf')) {
        reasons.push('Pekerjaan tidak valid.');
      }
      if (!user.purpose || purp.length < 5 || purp.includes('test') || purp.includes('asdf') || purp === 'vps' || purp === 'server' || purp === 'ok') {
        reasons.push('Alasan penggunaan Orbit Cloud tidak valid, terlalu pendek, atau malas.');
      }

      if (reasons.length > 0) {
        auditStatus = 'REJECTED';
        rejectReason = 'Audit Keamanan Berkala AI mendeteksi data tidak lengkap atau palsu: ' + reasons.join(' ');
      }
    }

    if (auditStatus === 'REJECTED') {
      const dbReason = `[BLOKIR AUDIT AI - DATA TIDAK LENGKAP] ${rejectReason}`;
      const publicReason = 'Data profil tidak memenuhi standar kepatuhan verifikasi keamanan berkala.';
      
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        await connection.execute(
          "UPDATE users SET verified = 0, verification_status = 'rejected', verification_analysis = ? WHERE id = ?",
          [dbReason, user.id]
        );

        const notifTitle = 'Peringatan Audit Keamanan AI: Akun Ditangguhkan';
        const notifMessage = 'Akun Anda telah ditangguhkan sementara karena data profil terdeteksi tidak memenuhi kriteria kelayakan dan standar kepatuhan verifikasi keamanan berkala kami. Silakan masuk ke halaman Status Account untuk memperbarui dengan data yang lengkap, benar, dan sah.';
        
        await connection.execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [user.id, notifTitle, notifMessage, 'error']
        );

        await connection.commit();
      } catch (dbErr) {
        await connection.rollback();
        throw dbErr;
      } finally {
        connection.release();
      }

      try {
        await sendVerificationResultEmail(user.email, user.fullname, 'rejected', publicReason);
      } catch (emailErr) {
        console.error(emailErr);
      }

      const [updatedRows]: any = await pool.execute(
        'SELECT id, username, email, fullname, verified, verification_status, verification_analysis FROM users WHERE id = ?',
        [userId]
      );

      return NextResponse.json({
        success: true,
        status: 'REJECTED',
        reason: publicReason,
        user: updatedRows[0]
      });
    }

    return NextResponse.json({
      success: true,
      status: 'APPROVED',
      message: 'Audit berkala selesai: Data profil valid dan lengkap.'
    });

  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
