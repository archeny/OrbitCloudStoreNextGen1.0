/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';

const PTERODACTYL_DOMAIN = 'https://public.stenly.org';
const PTERODACTYL_API_KEY = 'ptla_T0bbpXjb2Fn15L9yseqqLLL6sFhhVL346OInVfWzBis';

async function callPteroClient(uuid: string, endpoint: string, method: string, body?: any) {
  const keys = [
    PTERODACTYL_API_KEY,
    PTERODACTYL_API_KEY.replace('ptla_', 'ptlc_'),
    process.env.PTERODACTYL_CLIENT_KEY
  ].filter(Boolean);

  let lastError: any = null;
  for (const key of keys) {
    try {
      const res = await fetch(`${PTERODACTYL_DOMAIN}/api/client/servers/${uuid}/${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${key}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: body ? JSON.stringify(body) : undefined
      });
      if (res.ok) {
        return res;
      }
      lastError = await res.text();
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(String(lastError || 'Unauthorized'));
}

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Sesi masuk kedaluwarsa.' }, { status: 401 });
    }

    const body = await req.json();
    const { serverId, action } = body;

    if (!serverId || !action) {
      return NextResponse.json({ error: 'Parameter tidak lengkap.' }, { status: 400 });
    }

    const [rows]: any = await pool.execute(
      `SELECT id, server_name, pterodactyl_server_id, pterodactyl_server_uuid, status, is_free_tier 
       FROM user_servers 
       WHERE id = ? AND user_id = ?`,
      [serverId, sessionUser.id]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'Server tidak ditemukan atau bukan milik Anda.' }, { status: 404 });
    }

    const srv = rows[0];
    const uuid = srv.pterodactyl_server_uuid;

    if (!uuid) {
      return NextResponse.json({ error: 'Server ini belum terhubung dengan panel Pterodactyl.' }, { status: 400 });
    }

    if (action === 'GET_STATUS') {
      try {
        const res = await callPteroClient(uuid, 'resources', 'GET');
        const data = await res.json();
        const currentPowerState = data.attributes?.current_state || 'unknown';
        const resources = data.attributes?.resources || {
          memory_bytes: 0,
          cpu_absolute: 0,
          disk_bytes: 0,
          network_rx_bytes: 0,
          network_tx_bytes: 0
        };

        let localStatus = 'active';
        if (currentPowerState === 'offline') {
          localStatus = 'stopped';
        } else if (currentPowerState === 'starting' || currentPowerState === 'stopping') {
          localStatus = 'transitioning';
        }

        if (localStatus !== srv.status) {
          await pool.execute(
            'UPDATE user_servers SET status = ? WHERE id = ?',
            [localStatus, serverId]
          );
        }

        return NextResponse.json({
          success: true,
          powerState: currentPowerState,
          resources,
          status: localStatus
        });
      } catch (err: any) {
        console.error('Error fetching ptero resources:', err);
        return NextResponse.json({
          success: true,
          powerState: 'offline',
          resources: {
            memory_bytes: 0,
            cpu_absolute: 0,
            disk_bytes: 0,
            network_rx_bytes: 0,
            network_tx_bytes: 0
          },
          status: 'stopped'
        });
      }
    }

    let signal = '';
    if (action === 'START') signal = 'start';
    else if (action === 'STOP') signal = 'stop';
    else if (action === 'RESTART') signal = 'restart';
    else {
      return NextResponse.json({ error: 'Aksi tidak valid.' }, { status: 400 });
    }

    try {
      await callPteroClient(uuid, 'power', 'POST', { signal });
      const newStatus = signal === 'stop' ? 'stopped' : 'active';
      await pool.execute(
        'UPDATE user_servers SET status = ? WHERE id = ?',
        [newStatus, serverId]
      );

      return NextResponse.json({
        success: true,
        status: newStatus,
        message: `Instruksi ${action} berhasil dikirim ke server.`
      });
    } catch (err: any) {
      console.error('Error sending power action:', err);
      return NextResponse.json({ error: 'Gagal mengontrol server pada panel Pterodactyl.' }, { status: 500 });
    }

  } catch (err: any) {
    console.error('Error in control route:', err);
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan internal.' }, { status: 500 });
  }
}
