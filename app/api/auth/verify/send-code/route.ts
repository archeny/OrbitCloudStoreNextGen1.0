import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { sendVerificationEmail } from '@/lib/gmail';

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

    if (!fullname || !nik || !province || !city || !address || !phone || !occupation || !purpose || !email) {
      return NextResponse.json({ error: 'Silakan isi semua data profil dengan lengkap dan benar.' }, { status: 400 });
    }

    // 1. Basic format validations
    if (nik.trim().length !== 16 || !/^\d+$/.test(nik.trim())) {
      return NextResponse.json({ error: 'Format NIK tidak valid. Harus tepat 16 digit angka.' }, { status: 400 });
    }

    const cleanedPhone = phone.trim().replace(/[^0-9+]/g, '');
    if (cleanedPhone.length < 9 || cleanedPhone.length > 15) {
      return NextResponse.json({ error: 'Nomor HP/WhatsApp tidak valid. Panjang harus 9 s.d. 15 digit.' }, { status: 400 });
    }

    // Check if user exists
    const [userRows]: any = await pool.execute(
      'SELECT id, email FROM users WHERE id = ?',
      [userId]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const user = userRows[0];

    // Check if the new email is already used by another user
    if (email.toLowerCase() !== user.email.toLowerCase()) {
      const [emailCheck]: any = await pool.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, userId]
      );
      if (emailCheck && emailCheck.length > 0) {
        return NextResponse.json({ error: 'Email aktif yang dimasukkan sudah digunakan oleh akun lain.' }, { status: 400 });
      }
    }

    // 2. Perform AI Analysis via Stenly's Claude Haiku Endpoint
    const prompt = `You must evaluate if the following Indonesian user registration/verification data is valid and legitimate.
Criteria:
1. Nama Lengkap (Full Name) "${fullname}" cannot be gibberish, letters like 'asdf', 'test', 'qwerty', 'coba', 'user', 'unknown', or random characters. It must look like a real human name.
2. NIK (Nomor Induk Kependudukan) "${nik}" must be exactly 16 numeric digits and cannot be obvious dummy sequences (like 1234567890123456, 1111111111111111, 9999999999999999, etc.).
3. Alamat (Address) "${address}" must be a plausible real Indonesian address, not just random letters, placeholder text, or single words like 'jalan' or 'rumah'.
4. Kota "${city}" and Provinsi "${province}" must be real cities and provinces in Indonesia.
5. Pekerjaan (Occupation) "${occupation}" and Alasan Penggunaan (Purpose) "${purpose}" must make sense, not placeholder text, single characters, or random words.
6. Nomor HP/WhatsApp "${phone}" must be a valid Indonesian phone number structure.

If any criteria fail, start your reply with 'STATUS: REJECTED' and then write the specific reason in Indonesian on a new line. Be very clear, detailed, and firm.
If all criteria pass, start your reply with 'STATUS: APPROVED' and write a short positive remark in Indonesian.

User Data to Evaluate:
- Nama Lengkap: ${fullname}
- NIK: ${nik}
- Provinsi: ${province}
- Kota/Kabupaten: ${city}
- Alamat Lengkap: ${address}
- Nomor HP/WhatsApp: ${phone}
- Pekerjaan: ${occupation}
- Alasan Penggunaan: ${purpose}
- Email Aktif: ${email}`;

    let aiText = '';
    try {
      const aiResponse = await fetch('https://stenly.org/api/overchat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }]
        })
      });

      if (!aiResponse.ok) {
        throw new Error(`AI API returned status ${aiResponse.status}`);
      }

      aiText = await aiResponse.text();
    } catch (aiErr: any) {
      console.error('Stenly AI connection error, falling back to local heuristic validation:', aiErr);
      // Fallback in case Stenly API is down, but let's be strict.
      // If the NIK is valid and names are not obviously "test" or "asdf", we can let it pass, but notify.
      const isFake = fullname.toLowerCase().includes('asdf') || 
                     fullname.toLowerCase().includes('test') || 
                     address.toLowerCase().includes('asdf') ||
                     nik === '1234567890123456';
      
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
      // If it doesn't contain STATUS: APPROVED, look for indicators of rejection
      if (cleanText.toUpperCase().includes('REJECTED') || cleanText.toUpperCase().includes('TIDAK VALID') || cleanText.toUpperCase().includes('PALSU')) {
        isRejected = true;
        rejectReason = cleanText;
      } else {
        // Strict fallback: if no explicit APPROVED is found, reject it
        isRejected = true;
        rejectReason = 'Sistem AI gagal melakukan analisis validitas data Anda secara meyakinkan. Silakan periksa kembali ketikan Anda.';
      }
    }

    if (isRejected) {
      return NextResponse.json({ 
        error: `Verifikasi AI Ditolak: ${rejectReason}`
      }, { status: 400 });
    }

    // Generate a 6-digit numeric code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes from now

    // Save details & code to database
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
        verification_code_expires = ? 
       WHERE id = ?`,
      [fullname, nik, province, city, address, phone, occupation, purpose, cleanText, email, code, expiresAt, userId]
    );

    // Send verification email
    const emailResult = await sendVerificationEmail(email, code, fullname);

    return NextResponse.json({
      success: true,
      simulation: emailResult.simulation || false,
      simulatedCode: emailResult.simulation ? code : undefined,
      message: emailResult.message || 'Data profil valid! Kode verifikasi telah dikirim ke email aktif Anda.'
    });

  } catch (err: any) {
    console.error('Error sending verification code:', err);
    return NextResponse.json(
      { error: err.message || 'Gagal mengirim kode verifikasi.' },
      { status: 500 }
    );
  }
}
