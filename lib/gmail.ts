import nodemailer from 'nodemailer';
import fs from 'fs/promises';
import path from 'path';

export interface GmailConfig {
  user: string;
  pass: string;
}

let transporterInstance: any = null;
let gmailConfig: GmailConfig | null = null;

async function getTransporter() {
  if (transporterInstance) {
    return { transporter: transporterInstance, config: gmailConfig };
  }

  const configPath = path.resolve(process.cwd(), 'config-gmail.json');
  try {
    const data = await fs.readFile(configPath, 'utf-8');
    const config = JSON.parse(data) as GmailConfig;
    
    if (!config.user || !config.pass) {
      console.warn('config-gmail.json exists but user or pass is empty.');
      return { transporter: null, config: null };
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true, // true for port 465
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });

    transporterInstance = transporter;
    gmailConfig = config;
    return { transporter, config };
  } catch (err) {
    console.warn('config-gmail.json not found or failed to parse. Email sending will run in Sandbox Simulation Mode.');
    return { transporter: null, config: null };
  }
}

export async function sendVerificationEmail(toEmail: string, code: string, fullname: string) {
  const { transporter, config } = await getTransporter();

  const subject = `[Orbit Cloud] Kode Verifikasi Akun Anda: ${code}`;
  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; rounded-lg; color: #0f172a; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://files.catbox.moe/n1c0wv.jpg" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover;" alt="Orbit Cloud Logo">
        <h2 style="font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 10px; color: #1e3a8a;">Orbit Cloud</h2>
      </div>
      
      <p style="font-size: 13px; font-weight: 500; color: #475569;">Halo <strong>${fullname}</strong>,</p>
      
      <p style="font-size: 12px; line-height: 1.5; color: #475569;">
        Terima kasih telah melakukan pendaftaran di Orbit Cloud. Untuk mengaktifkan akun Anda dan membuka semua fitur termasuk transaksi top-up, silakan gunakan kode verifikasi di bawah ini:
      </p>
      
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-family: monospace; font-size: 28px; font-weight: 900; letter-spacing: 0.25em; color: #2563eb;">${code}</span>
        <p style="font-size: 9px; color: #64748b; margin-top: 8px; font-weight: 600; text-transform: uppercase;">Berlaku selama 15 menit</p>
      </div>

      <p style="font-size: 11px; line-height: 1.5; color: #64748b; margin-bottom: 20px;">
        Jangan berikan kode ini kepada siapapun termasuk staf Orbit Cloud. Keamanan akun Anda adalah prioritas utama kami.
      </p>

      <hr style="border: 0; border-top: 1px solid #f1f5f9; margin-bottom: 16px;">
      
      <p style="font-size: 9px; text-align: center; color: #94a3b8; font-weight: 500; margin: 0;">
        &copy; ${new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
      </p>
    </div>
  `;

  if (!transporter || !config) {
    // Return mock success for development/simulation
    console.log(`[SIMULATOR] Verification email sent to ${toEmail} with code ${code}`);
    return {
      success: true,
      simulation: true,
      code,
      message: 'Email dikirim via SIMULASI (config-gmail.json belum di-set). Gunakan kode simulasi di atas.'
    };
  }

  try {
    await transporter.sendMail({
      from: `"Orbit Cloud Support" <${config.user}>`,
      to: toEmail,
      subject: subject,
      html: htmlContent,
    });

    return {
      success: true,
      simulation: false,
      message: 'Kode verifikasi berhasil dikirim ke email Anda.'
    };
  } catch (err: any) {
    console.error('Error sending email through Nodemailer:', err);
    throw new Error(`Gagal mengirim email: ${err.message || 'Error tidak diketahui'}`);
  }
}
