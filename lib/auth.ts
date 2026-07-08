/* by Stenly */
import { cookies, headers } from 'next/headers';
import { pool } from './db';
import { decryptCookie } from './cookie-crypto';
import { initDb } from './db-init';

function isIpCompatible(ipA: string, ipB: string): boolean {
  if (ipA === ipB) return true;
  if (ipA === '127.0.0.1' || ipB === '127.0.0.1' || ipA === '::1' || ipB === '::1') return true;
  
  const partsA = ipA.split('.');
  const partsB = ipB.split('.');
  if (partsA.length === 4 && partsB.length === 4) {
    return partsA[0] === partsB[0] && partsA[1] === partsB[1];
  }
  
  const segmentsA = ipA.split(':');
  const segmentsB = ipB.split(':');
  if (segmentsA.length > 2 && segmentsB.length > 2) {
    return segmentsA[0] === segmentsB[0] && segmentsA[1] === segmentsB[1];
  }
  
  return false;
}

export async function getAuthenticatedUser() {
  try {
    await initDb();
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session_user')?.value;
    if (!sessionCookie) {
      return null;
    }
    const decrypted = decryptCookie(sessionCookie);
    if (!decrypted) {
      return null;
    }
    const parsed = JSON.parse(decrypted);
    if (!parsed.id || !parsed.session_token) {
      return null;
    }
    const [rows]: any = await pool.execute(
      'SELECT s.is_active, s.ip_address, s.user_agent, u.id, u.username, u.email, u.fullname, u.role FROM user_sessions s JOIN users u ON s.user_id = u.id WHERE s.session_token = ? AND s.user_id = ?',
      [parsed.session_token, parsed.id]
    );
    if (rows && rows.length > 0 && rows[0].is_active === 1) {
      const headerStore = await headers();
      const currentIp = headerStore.get('x-forwarded-for')?.split(',')[0].trim() || headerStore.get('x-real-ip') || '127.0.0.1';
      const currentUa = headerStore.get('user-agent') || 'Unknown';

      if (rows[0].user_agent !== currentUa) {
        return null;
      }

      if (!isIpCompatible(rows[0].ip_address, currentIp)) {
        return null;
      }

      return {
        id: rows[0].id,
        username: rows[0].username,
        email: rows[0].email,
        fullname: rows[0].fullname,
        role: rows[0].role,
        session_token: parsed.session_token
      };
    }
  } catch (e) {
    return null;
  }
  return null;
}
