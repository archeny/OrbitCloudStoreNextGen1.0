/* by Stenly */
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

export async function sendVerificationResultEmail(toEmail: string, fullname: string, status: 'approved' | 'rejected', reason?: string) {
  const { transporter, config } = await getTransporter();

  const isApproved = status === 'approved';
  const subject = isApproved ? `[Orbit Cloud] Verifikasi Akun Berhasil!` : `[Orbit Cloud] Verifikasi Akun Ditolak`;
  
  const statusBadgeColor = isApproved ? '#10b981' : '#ef4444';
  const statusBadgeText = isApproved ? 'TERVERIFIKASI / APPROVED' : 'DITOLAK / REJECTED';

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; color: #0f172a; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://files.catbox.moe/n1c0wv.jpg" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover;" alt="Orbit Cloud Logo">
        <h2 style="font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 10px; color: #1e3a8a;">Orbit Cloud</h2>
      </div>
      
      <p style="font-size: 13px; font-weight: 500; color: #475569;">Halo <strong>${fullname}</strong>,</p>
      
      <p style="font-size: 12px; line-height: 1.5; color: #475569;">
        Sistem analisis AI kami telah selesai melakukan evaluasi dan audit terhadap data profil identitas yang Anda ajukan.
      </p>
      
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0;">
        <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; tracking-wider; color: #64748b; margin-bottom: 6px;">Status Verifikasi</div>
        <span style="font-size: 14px; font-weight: 900; color: ${statusBadgeColor}; padding: 6px 16px; border-radius: 9999px; background-color: ${isApproved ? '#ecfdf5' : '#fef2f2'}; border: 1px solid ${isApproved ? '#a7f3d0' : '#fecaca'}; display: inline-block;">
          ${statusBadgeText}
        </span>
        ${!isApproved && reason ? `
          <div style="margin-top: 14px; text-align: left; background-color: #ffffff; border: 1px solid #fee2e2; padding: 12px; border-radius: 6px;">
            <p style="font-size: 9px; font-weight: 800; color: #ef4444; text-transform: uppercase; margin: 0 0 4px 0;">Alasan Penolakan AI:</p>
            <p style="font-size: 11px; color: #475569; margin: 0; font-weight: 600; line-height: 1.4;">${reason}</p>
          </div>
        ` : ''}
      </div>

      <p style="font-size: 12px; line-height: 1.5; color: #475569;">
        ${isApproved 
          ? 'Selamat! Akun Anda telah aktif sepenuhnya. Anda sekarang dapat menikmati layanan top-up saldo dan deployment cloud server kami secara bebas.' 
          : 'Silakan masuk ke halaman Status Akun di panel dashboard Anda untuk memperbarui data pendaftaran dengan informasi yang sah dan valid.'}
      </p>

      <hr style="border: 0; border-top: 1px solid #f1f5f9; margin-top: 24px; margin-bottom: 16px;">
      
      <p style="font-size: 9px; text-align: center; color: #94a3b8; font-weight: 500; margin: 0;">
        &copy; ${new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
      </p>
    </div>
  `;

  if (!transporter || !config) {
    console.log(`[SIMULATOR] Verification result email sent to ${toEmail} with status ${status}. Reason: ${reason || 'N/A'}`);
    return {
      success: true,
      simulation: true,
      message: 'Email dikirim via SIMULASI (config-gmail.json belum di-set).'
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
      message: 'Email hasil verifikasi berhasil dikirim.'
    };
  } catch (err: any) {
    console.error('Error sending verification result email through Nodemailer:', err);
    throw new Error(`Gagal mengirim email: ${err.message || 'Error tidak diketahui'}`);
  }
}

export async function sendPasswordResetEmail(toEmail: string, resetUrl: string, fullname: string) {
  const { transporter, config } = await getTransporter();

  const subject = `[Orbit Cloud] Atur Ulang Kata Sandi Akun Anda`;
  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; color: #0f172a; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://files.catbox.moe/n1c0wv.jpg" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover;" alt="Orbit Cloud Logo">
        <h2 style="font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 10px; color: #1e3a8a;">Orbit Cloud</h2>
      </div>
      
      <p style="font-size: 13px; font-weight: 500; color: #475569;">Halo <strong>${fullname}</strong>,</p>
      
      <p style="font-size: 12px; line-height: 1.5; color: #475569;">
        Kami menerima permintaan untuk mengatur ulang kata sandi (password) akun Orbit Cloud Anda. Silakan klik tombol di bawah ini untuk mengatur ulang kata sandi Anda:
      </p>
      
      <div style="text-align: center; margin: 24px 0;">
        <a href="${resetUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; font-size: 12px; font-weight: 800; text-decoration: none; border-radius: 8px; display: inline-block; text-transform: uppercase; letter-spacing: 0.05em; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);">
          Atur Ulang Password
        </a>
      </div>

      <p style="font-size: 11px; line-height: 1.5; color: #475569;">
        Tautan (link) ini hanya berlaku selama <strong>30 menit</strong>. Jika Anda tidak merasa melakukan permintaan ini, silakan abaikan email ini dan password Anda akan tetap aman.
      </p>

      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin: 20px 0;">
        <p style="font-size: 9px; color: #64748b; margin: 0; word-break: break-all; font-family: monospace;">
          Jika tombol tidak berfungsi, salin dan tempel tautan berikut ke browser Anda:<br>
          <a href="${resetUrl}" style="color: #2563eb; text-decoration: underline;">${resetUrl}</a>
        </p>
      </div>

      <hr style="border: 0; border-top: 1px solid #f1f5f9; margin-bottom: 16px;">
      
      <p style="font-size: 9px; text-align: center; color: #94a3b8; font-weight: 500; margin: 0;">
        &copy; ${new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
      </p>
    </div>
  `;

  if (!transporter || !config) {
    // Return mock success for development/simulation
    console.log(`[SIMULATOR] Password reset email sent to ${toEmail} with url ${resetUrl}`);
    return {
      success: true,
      simulation: true,
      resetUrl,
      message: 'Email dikirim via SIMULASI (config-gmail.json belum di-set). Gunakan tautan simulasi di atas.'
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
      message: 'Tautan reset password telah dikirim ke email Anda.'
    };
  } catch (err: any) {
    console.error('Error sending reset email through Nodemailer:', err);
    throw new Error(`Gagal mengirim email: ${err.message || 'Error tidak diketahui'}`);
  }
}

export async function sendLoginVerificationEmail(toEmail: string, code: string, fullname: string) {
  const { transporter, config } = await getTransporter();

  const subject = `[Orbit Cloud] Kode Verifikasi Masuk Akun Anda: ${code}`;
  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; color: #0f172a; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://files.catbox.moe/n1c0wv.jpg" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover;" alt="Orbit Cloud Logo">
        <h2 style="font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 10px; color: #1e3a8a;">Orbit Cloud</h2>
      </div>
      
      <p style="font-size: 13px; font-weight: 500; color: #475569;">Halo <strong>${fullname}</strong>,</p>
      
      <p style="font-size: 12px; line-height: 1.5; color: #475569;">
        Sebagai bagian dari pengamanan akun terverifikasi Anda, silakan gunakan kode keamanan di bawah ini untuk menyelesaikan proses masuk (login) ke panel dashboard Anda:
      </p>
      
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-family: monospace; font-size: 28px; font-weight: 900; letter-spacing: 0.25em; color: #2563eb;">${code}</span>
        <p style="font-size: 9px; color: #64748b; margin-top: 8px; font-weight: 600; text-transform: uppercase;">Berlaku selama 10 menit</p>
      </div>
 
      <p style="font-size: 11px; line-height: 1.5; color: #64748b; margin-bottom: 20px;">
        Demi keamanan akun Anda, jangan bagikan kode ini kepada pihak manapun.
      </p>

      <hr style="border: 0; border-top: 1px solid #f1f5f9; margin-bottom: 16px;">
      
      <p style="font-size: 9px; text-align: center; color: #94a3b8; font-weight: 500; margin: 0;">
        &copy; ${new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
      </p>
    </div>
  `;

  if (!transporter || !config) {
    console.log(`[SIMULATOR] Login verification email sent to ${toEmail} with code ${code}`);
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
    console.error('Error sending login email through Nodemailer:', err);
    throw new Error(`Gagal mengirim email: ${err.message || 'Error tidak diketahui'}`);
  }
}

export async function sendServerCredentialsEmail(
  toEmail: string,
  fullname: string,
  serverName: string,
  packageName: string,
  ram: string,
  cpu: string,
  disk: string,
  nodeVersion: string,
  panelUrl: string,
  panelUsername: string,
  panelPassword: string
) {
  const { transporter, config } = await getTransporter();

  const subject = `[Orbit Cloud] Server Aktif: Kredensial untuk ${serverName}`;
  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 550px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; color: #0f172a; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://files.catbox.moe/n1c0wv.jpg" style="width: 48px; height: 48px; border-radius: 8px; object-fit: cover;" alt="Orbit Cloud Logo">
        <h2 style="font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 10px; color: #1e3a8a;">Orbit Cloud</h2>
      </div>
      
      <p style="font-size: 13px; font-weight: 500; color: #475569;">Halo <strong>${fullname}</strong>,</p>
      
      <p style="font-size: 12px; line-height: 1.5; color: #475569;">
        Selamat! Server bot Node.js Anda telah berhasil dibuat secara otomatis di platform kami. Berikut adalah rincian server dan kredensial akses Pterodactyl Panel Anda:
      </p>
      
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <h3 style="font-size: 11px; font-weight: 800; text-transform: uppercase; margin-top: 0; color: #0f172a; border-b: 1px solid #e2e8f0; padding-bottom: 6px;">Detail Layanan</h3>
        <table style="width: 100%; font-size: 11px; border-collapse: collapse; margin-top: 8px;">
          <tr>
            <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Nama Server:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${serverName}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Paket:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${packageName}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Alokasi RAM:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${ram}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Batas CPU:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${cpu}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Disk SSD:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${disk}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #64748b; font-weight: 600;">${nodeVersion === 'samp' ? 'Platform' : 'Node.js'}:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a;">${nodeVersion === 'samp' ? 'SA-MP Linux (GTA SA)' : 'v' + nodeVersion}</td>
          </tr>
        </table>
      </div>

      <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <h3 style="font-size: 11px; font-weight: 800; text-transform: uppercase; margin-top: 0; color: #1e40af; border-b: 1px solid #bfdbfe; padding-bottom: 6px;">Kredensial Akses Panel</h3>
        <table style="width: 100%; font-size: 11px; border-collapse: collapse; margin-top: 8px;">
          <tr>
            <td style="padding: 4px 0; color: #1e40af; font-weight: 600;">URL Panel:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #1d4ed8;"><a href="${panelUrl}" target="_blank" style="color: #1d4ed8; text-decoration: underline;">${panelUrl}</a></td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #1e40af; font-weight: 600;">Username:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a; font-family: monospace;">${panelUsername}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #1e40af; font-weight: 600;">Password:</td>
            <td style="padding: 4px 0; font-weight: 700; color: #0f172a; font-family: monospace;">${panelPassword}</td>
          </tr>
        </table>
        <p style="font-size: 9px; color: #1e40af; margin-top: 10px; font-weight: 600; line-height: 1.4;">
          *Silakan masuk menggunakan URL dan kredensial di atas. Kami sarankan Anda segera mengubah kata sandi setelah masuk pertama kali.
        </p>
      </div>

      <p style="font-size: 11px; line-height: 1.5; color: #64748b; margin-bottom: 20px;">
        Jika Anda membutuhkan bantuan teknis, Anda dapat menghubungi kami melalui Menu Tiket Bantuan atau kontak CS Orbit Cloud.
      </p>

      <hr style="border: 0; border-top: 1px solid #f1f5f9; margin-bottom: 16px;">
      
      <p style="font-size: 9px; text-align: center; color: #94a3b8; font-weight: 500; margin: 0;">
        &copy; ${new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
      </p>
    </div>
  `;

  if (!transporter || !config) {
    console.log(`[SIMULATOR] Server credentials email simulated to ${toEmail} for ${serverName}`);
    return {
      success: true,
      simulation: true,
      message: 'Email kredensial dikirim via SIMULASI (config-gmail.json belum di-set).'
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
      message: 'Email kredensial berhasil dikirim.'
    };
  } catch (err: any) {
    console.error('Error sending server credentials email through Nodemailer:', err);
    throw new Error(`Gagal mengirim email: ${err.message || 'Error tidak diketahui'}`);
  }
}


