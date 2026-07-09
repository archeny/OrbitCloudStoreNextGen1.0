/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { cookies } from 'next/headers';
import { decryptCookie } from '@/lib/cookie-crypto';
import { initDb } from '@/lib/db-init';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

async function checkIsSandbox() {
  const configPath = path.resolve(process.cwd(), 'config-gmail.json');
  try {
    const data = await fs.readFile(configPath, 'utf-8');
    const config = JSON.parse(data);
    if (!config.user || !config.pass) {
      return true;
    }
    return false;
  } catch (err) {
    return true;
  }
}

export async function GET(req: NextRequest) {
  try {
    await initDb();

    const cookieStore = await cookies();
    const preAuthCookie = cookieStore.get('pre_auth_user')?.value;
    if (!preAuthCookie) {
      return NextResponse.json({ active: false });
    }

    const decrypted = decryptCookie(preAuthCookie);
    if (!decrypted) {
      return NextResponse.json({ active: false });
    }

    const preAuth = JSON.parse(decrypted);
    if (!preAuth || !preAuth.userId || !preAuth.first_factor_passed || Date.now() > preAuth.expires) {
      return NextResponse.json({ active: false });
    }

    const userId = preAuth.userId;

    const [rows]: any = await pool.execute(
      'SELECT id, username, email, fullname, verification_code, verification_code_expires, otp_last_sent_at, otp_lockout_until FROM users WHERE id = ?',
      [userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ active: false });
    }

    const user = rows[0];

    // Calculate resend cooldown
    const now = Date.now();
    const lastSent = user.otp_last_sent_at ? Number(user.otp_last_sent_at) : 0;
    const timePassed = now - lastSent;
    const cooldown = 60000;
    const resendCooldown = timePassed < cooldown ? Math.ceil((cooldown - timePassed) / 1000) : 0;

    const isSandbox = await checkIsSandbox();
    const hasValidOtp = user.verification_code && user.verification_code_expires && now < Number(user.verification_code_expires);

    return NextResponse.json({
      active: true,
      userId: user.id,
      email: user.email,
      fullname: user.fullname,
      resendCooldown,
      isSandbox,
      simulatedCode: (isSandbox && hasValidOtp) ? user.verification_code : undefined
    });

  } catch (err: any) {
    return NextResponse.json({ active: false, error: err.message });
  }
}
