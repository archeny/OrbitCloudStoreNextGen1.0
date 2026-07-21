/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Sesi masuk kedaluwarsa.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('user_id');

    if (!userId || Number(userId) !== sessionUser.id) {
      return NextResponse.json({ error: 'Akses tidak sah.' }, { status: 403 });
    }

    const [rows]: any = await pool.execute(
      `SELECT id, server_name, package_id, package_name, price, ram, cpu, disk, node_version, 
              panel_url, panel_username, panel_password, status, created_at, expires_at,
              warranty_claims, warranty_active_until, is_free_tier,
              pterodactyl_server_id, pterodactyl_server_uuid
       FROM user_servers 
       WHERE user_id = ? 
       ORDER BY id DESC`,
      [sessionUser.id]
    );

    return NextResponse.json({
      success: true,
      servers: rows || []
    });

  } catch (err: any) {
    console.error('Error fetching user servers:', err);
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan internal.' }, { status: 500 });
  }
}
