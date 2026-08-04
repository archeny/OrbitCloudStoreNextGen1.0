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
    const { userId, orderId } = await req.json();

    if (!userId || !orderId) {
      return NextResponse.json(
        { error: 'User ID dan Order ID diperlukan.' },
        { status: 400 }
      );
    }

    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser || sessionUser.id !== Number(userId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows]: any = await pool.execute(
      'SELECT id, user_id, amount, status, created_at, TIMESTAMPDIFF(SECOND, created_at, NOW()) as elapsed_seconds FROM topups WHERE order_id = ? AND user_id = ?',
      [orderId, userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: 'Transaksi tidak ditemukan atau tidak milik Anda.' },
        { status: 404 }
      );
    }

    const tx = rows[0];

    const elapsedSeconds = tx.elapsed_seconds || 0;
    const cooldownSeconds = 60;
    if (elapsedSeconds < cooldownSeconds) {
      const remainingSeconds = cooldownSeconds - elapsedSeconds;
      return NextResponse.json(
        { error: `Spam Protection: Anda harus menunggu minimal 1 menit sebelum dapat membatalkan transaksi ini. Silakan coba lagi dalam ${remainingSeconds} detik.` },
        { status: 400 }
      );
    }

    if (tx.status === 'completed') {
      return NextResponse.json(
        { error: 'Transaksi sudah sukses dan tidak dapat dibatalkan.' },
        { status: 400 }
      );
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

    try {
      await fetch('https://app.pakasir.com/api/transactioncancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project: project_slug,
          order_id: orderId,
          amount: Number(tx.amount),
          api_key: api_key,
        }),
      });
    } catch (apiErr) {
      console.error(apiErr);
    }

    await pool.execute(
      "UPDATE topups SET status = 'cancelled' WHERE order_id = ?",
      [orderId]
    );

    try {
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          'Top Up Dibatalkan',
          `Transaksi top-up sebesar Rp ${Number(tx.amount).toLocaleString('id-ID')} dengan Kode Invoice ${orderId} telah berhasil dibatalkan oleh pengguna.`,
          'error'
        ]
      );
    } catch (notifErr) {
      console.error(notifErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Transaksi berhasil dibatalkan.',
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan internal server.' },
      { status: 500 }
    );
  }
}
