/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';

function maskEmail(email: string) {
  if (!email) return '';
  const [local, domain] = email.split('@');
  if (!domain) return email;
  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }
  return `${local.substring(0, 2)}***${local.substring(local.length - 1)}@${domain}`;
}

function maskName(name: string) {
  if (!name) return '';
  const parts = name.split(' ');
  return parts.map((p, i) => {
    if (i > 0) return '***';
    if (p.length <= 2) return p;
    return `${p.substring(0, 2)}***`;
  }).join(' ');
}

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
      `SELECT i.id, i.status, i.suspicion_reason, i.created_at, u.fullname, u.email 
       FROM invites i 
       JOIN users u ON i.referred_id = u.id 
       WHERE i.referrer_id = ? 
       ORDER BY i.created_at DESC`,
      [userId]
    );

    const formattedInvites = rows.map((row: any) => ({
      id: row.id,
      fullname: maskName(row.fullname),
      email: maskEmail(row.email),
      status: row.status,
      suspicion_reason: row.suspicion_reason,
      created_at: row.created_at
    }));

    const validCount = formattedInvites.filter((inv: any) => inv.status === 'valid').length;

    return NextResponse.json({ 
      success: true, 
      invites: formattedInvites,
      validCount
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error' },
      { status: 500 }
    );
  }
}
