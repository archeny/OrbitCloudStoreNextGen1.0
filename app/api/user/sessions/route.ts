/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser || sessionUser.id !== Number(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows]: any = await pool.execute(
      `SELECT id, session_token, ip_address, user_agent, device_name, location, isp, risk_score, risk_status, ai_criteria, created_at, last_active, is_active 
       FROM user_sessions 
       WHERE user_id = ? AND is_active = 1
       ORDER BY last_active DESC`,
      [userId]
    );

    return NextResponse.json({ 
      success: true, 
      sessions: rows,
      currentToken: sessionUser.session_token 
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { action, sessionId, userId, sessionToken } = await req.json();

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (action === 'revoke') {
      if (!sessionId) {
        return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
      }

      const [sessionRows]: any = await pool.execute(
        'SELECT user_id, device_name, ip_address FROM user_sessions WHERE id = ?',
        [sessionId]
      );

      if (!sessionRows || sessionRows.length === 0) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }

      if (sessionRows[0].user_id !== sessionUser.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      await pool.execute(
        'UPDATE user_sessions SET is_active = 0 WHERE id = ?',
        [sessionId]
      );

      const s = sessionRows[0];
      try {
        await pool.execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [
            s.user_id,
            'Keamanan Sesi: Sesi Dikeluarkan',
            `Sesi aktif pada perangkat ${s.device_name} (IP: ${s.ip_address}) telah dipaksa keluar secara manual demi keamanan akun Anda.`,
            'warning'
          ]
        );
      } catch (e) {}

      return NextResponse.json({ success: true, message: 'Sesi berhasil dinonaktifkan.' });
    }

    if (action === 'revoke_all') {
      if (!userId || !sessionToken) {
        return NextResponse.json({ error: 'User ID and current session token required' }, { status: 400 });
      }

      if (sessionUser.id !== Number(userId) || sessionUser.session_token !== sessionToken) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      await pool.execute(
        'UPDATE user_sessions SET is_active = 0 WHERE user_id = ? AND session_token != ?',
        [userId, sessionToken]
      );

      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          'Keamanan Sesi: Semua Sesi Lain Dikeluarkan',
          'Seluruh sesi aktif lainnya di luar perangkat saat ini telah berhasil dinonaktifkan secara massal.',
          'warning'
        ]
      );

      return NextResponse.json({ success: true, message: 'Seluruh sesi lain berhasil dinonaktifkan.' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error' },
      { status: 500 }
    );
  }
}
