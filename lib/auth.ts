/* by Stenly */
import { cookies } from 'next/headers';
import { pool } from './db';
import { decryptCookie } from './cookie-crypto';
import { initDb } from './db-init';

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
      'SELECT s.is_active, u.id, u.username, u.email, u.fullname, u.role FROM user_sessions s JOIN users u ON s.user_id = u.id WHERE s.session_token = ? AND s.user_id = ?',
      [parsed.session_token, parsed.id]
    );
    if (rows && rows.length > 0 && rows[0].is_active === 1) {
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
