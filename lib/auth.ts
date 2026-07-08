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
      'SELECT s.is_active, s.created_at, s.last_active, u.id, u.username, u.email, u.fullname, u.role FROM user_sessions s JOIN users u ON s.user_id = u.id WHERE s.session_token = ? AND s.user_id = ?',
      [parsed.session_token, parsed.id]
    );
    if (rows && rows.length > 0) {
      const session = rows[0];
      if (session.is_active !== 1) {
        return null;
      }
      const now = Date.now();
      const createdAtTime = new Date(session.created_at).getTime();
      const lastActiveTime = new Date(session.last_active).getTime();
      const maxLifetime = 7 * 24 * 60 * 60 * 1000;
      const idleTimeout = 2 * 60 * 60 * 1000;
      if (now - createdAtTime > maxLifetime || now - lastActiveTime > idleTimeout) {
        await pool.execute(
          'UPDATE user_sessions SET is_active = 0 WHERE session_token = ?',
          [parsed.session_token]
        );
        try {
          cookieStore.delete('session_user');
        } catch (cookieErr) {}
        return null;
      }
      if (now - lastActiveTime > 5 * 60 * 1000) {
        await pool.execute(
          'UPDATE user_sessions SET last_active = CURRENT_TIMESTAMP WHERE session_token = ?',
          [parsed.session_token]
        );
      }
      return {
        id: session.id,
        username: session.username,
        email: session.email,
        fullname: session.fullname,
        role: session.role,
        session_token: parsed.session_token
      };
    }
  } catch (e) {
    return null;
  }
  return null;
}

