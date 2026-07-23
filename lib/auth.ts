/* by Stenly */
import { cookies, headers } from 'next/headers';
import { NextRequest } from 'next/server';
import { pool } from './db';
import { decryptCookie } from './cookie-crypto';
import { initDb } from './db-init';

export async function getAuthenticatedUser(req?: NextRequest) {
  try {
    await initDb();
    let sessionToken: string | null = null;
    let expectedUserId: number | null = null;

    try {
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get('session_user')?.value;
      if (sessionCookie) {
        const decrypted = decryptCookie(sessionCookie);
        if (decrypted) {
          const parsed = JSON.parse(decrypted);
          if (parsed.session_token) {
            sessionToken = parsed.session_token;
            if (parsed.id) expectedUserId = Number(parsed.id);
          }
        }
      }
    } catch (e) {}

    if (!sessionToken) {
      try {
        const reqHeaders = await headers();
        const headerToken = reqHeaders.get('x-session-token') || reqHeaders.get('authorization');
        if (headerToken) {
          sessionToken = headerToken.replace(/^Bearer\s+/i, '').trim();
        }
      } catch (e) {}
    }

    if (!sessionToken && req) {
      const headerToken = req.headers.get('x-session-token') || req.headers.get('authorization');
      if (headerToken) {
        sessionToken = headerToken.replace(/^Bearer\s+/i, '').trim();
      }
    }

    if (!sessionToken) {
      return null;
    }

    let query = 'SELECT s.is_active, s.created_at, s.last_active, u.id, u.username, u.email, u.fullname, u.role FROM user_sessions s JOIN users u ON s.user_id = u.id WHERE s.session_token = ?';
    let params: any[] = [sessionToken];
    if (expectedUserId) {
      query += ' AND s.user_id = ?';
      params.push(expectedUserId);
    }

    const [rows]: any = await pool.execute(query, params);
    if (rows && rows.length > 0) {
      const session = rows[0];
      if (Number(session.is_active) !== 1) {
        return null;
      }

      const now = Date.now();

      const parseTimestamp = (val: any) => {
        if (!val) return now;
        if (val instanceof Date) return val.getTime();
        if (typeof val === 'number') return val;
        const str = String(val);
        if (/^\d+$/.test(str)) return Number(str);
        const iso = str.replace(' ', 'T') + (str.includes('Z') || str.includes('+') ? '' : 'Z');
        const parsedTime = new Date(iso).getTime();
        if (!isNaN(parsedTime)) return parsedTime;
        const fallback = new Date(str).getTime();
        return isNaN(fallback) ? now : fallback;
      };

      let createdAtTime = parseTimestamp(session.created_at);
      let lastActiveTime = parseTimestamp(session.last_active);

      if (createdAtTime > now) createdAtTime = now;
      if (lastActiveTime > now) lastActiveTime = now;

      const maxLifetime = 14 * 24 * 60 * 60 * 1000;
      const idleTimeout = 24 * 60 * 60 * 1000;

      const age = Math.max(0, now - createdAtTime);
      const idle = Math.max(0, now - lastActiveTime);

      if (age > maxLifetime || idle > idleTimeout) {
        await pool.execute(
          'UPDATE user_sessions SET is_active = 0 WHERE session_token = ?',
          [sessionToken]
        );
        try {
          const cookieStore = await cookies();
          cookieStore.delete('session_user');
        } catch (cookieErr) {}
        return null;
      }

      if (idle > 5 * 60 * 1000) {
        await pool.execute(
          'UPDATE user_sessions SET last_active = CURRENT_TIMESTAMP WHERE session_token = ?',
          [sessionToken]
        );
      }

      return {
        id: session.id,
        username: session.username,
        email: session.email,
        fullname: session.fullname,
        role: session.role,
        session_token: sessionToken
      };
    }
  } catch (e) {
    return null;
  }
  return null;
}


