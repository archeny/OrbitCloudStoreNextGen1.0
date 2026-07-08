/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { pool } from '@/lib/db';
import { decryptCookie } from '@/lib/cookie-crypto';

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session_user')?.value;

  if (sessionCookie) {
    try {
      const decrypted = decryptCookie(sessionCookie);
      if (decrypted) {
        const parsed = JSON.parse(decrypted);
        if (parsed.session_token) {
          await pool.execute(
            'UPDATE user_sessions SET is_active = 0 WHERE session_token = ?',
            [parsed.session_token]
          );
        }
      }
    } catch (e) {}
  }

  cookieStore.delete('session_user');
  try {
    cookieStore.delete('pre_auth_user');
  } catch (err) {}
  
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  return NextResponse.redirect(url);
}
