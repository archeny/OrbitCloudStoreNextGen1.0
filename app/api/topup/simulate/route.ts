/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';
import fs from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { orderId, amount } = await req.json();

    if (!orderId || !amount) {
      return NextResponse.json(
        { error: 'Order ID dan nominal diperlukan untuk simulasi.' },
        { status: 400 }
      );
    }

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows]: any = await pool.execute(
      'SELECT user_id FROM topups WHERE order_id = ?',
      [orderId]
    );
    if (!rows || rows.length === 0 || rows[0].user_id !== sessionUser.id) {
      return NextResponse.json({ error: 'Unauthorized or Transaction not found' }, { status: 401 });
    }

    let config;
    try {
      const configPath = path.resolve(process.cwd(), 'config-pakasir.json');
      const configFile = await fs.readFile(configPath, 'utf-8');
      config = JSON.parse(configFile);
    } catch (e) {
      return NextResponse.json(
        { error: 'Kredensial Pakasir tidak ditemukan.' },
        { status: 500 }
      );
    }

    const { api_key, project_slug } = config;

    const response = await fetch('https://app.pakasir.com/api/paymentsimulation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        project: project_slug,
        order_id: orderId,
        amount: Number(amount),
        api_key: api_key,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || 'Simulasi pembayaran gagal di sisi Pakasir.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: 'Simulasi pembayaran dikirim ke Pakasir.' });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan internal server.' },
      { status: 500 }
    );
  }
}
