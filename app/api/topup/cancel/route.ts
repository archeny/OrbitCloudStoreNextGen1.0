import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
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

    // Find the local transaction
    const [rows]: any = await pool.execute(
      'SELECT id, user_id, amount, status, created_at FROM topups WHERE order_id = ? AND user_id = ?',
      [orderId, userId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: 'Transaksi tidak ditemukan atau tidak milik Anda.' },
        { status: 404 }
      );
    }

    const tx = rows[0];

    // Prevent immediate cancellation (must wait at least 60 seconds / 1 minute)
    const createdAt = new Date(tx.created_at).getTime();
    const elapsedMs = Date.now() - createdAt;
    const cooldownMs = 60000; // 60 seconds
    if (elapsedMs < cooldownMs) {
      const remainingSeconds = Math.ceil((cooldownMs - elapsedMs) / 1000);
      return NextResponse.json(
        { error: `Spam Protection: Anda harus menunggu minimal 1 menit sebelum dapat membatalkan transaksi ini. Silakan coba lagi dalam ${remainingSeconds} detik.` },
        { status: 400 }
      );
    }

    // If already cancelled or completed, error out
    if (tx.status === 'completed') {
      return NextResponse.json(
        { error: 'Transaksi sudah sukses dan tidak dapat dibatalkan.' },
        { status: 400 }
      );
    }

    // Read config-pakasir.json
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

    // Call Pakasir Cancel API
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
      console.error('Error calling Pakasir cancel API:', apiErr);
      // We still update local DB to unblock user even if Pakasir is unreachable or has already cancelled it
    }

    // Update state to 'cancelled' locally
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
      console.error('Failed to log topup cancel notification:', notifErr);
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
