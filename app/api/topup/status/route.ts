import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import fs from 'fs/promises';
import path from 'path';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('order_id');

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID required' }, { status: 400 });
    }

    // Find the local transaction
    const [rows]: any = await pool.execute(
      'SELECT id, user_id, amount, status FROM topups WHERE order_id = ?',
      [orderId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    const tx = rows[0];

    // If already completed, return immediately
    if (tx.status === 'completed') {
      return NextResponse.json({ success: true, status: 'completed' });
    }

    // Read config-pakasir.json
    let config;
    try {
      const configPath = path.resolve(process.cwd(), 'config-pakasir.json');
      const configFile = await fs.readFile(configPath, 'utf-8');
      config = JSON.parse(configFile);
    } catch (e) {
      return NextResponse.json(
        { error: 'Kredensial Pakasir tidak ditemukan atau tidak valid.' },
        { status: 500 }
      );
    }

    const { api_key, project_slug } = config;

    // Call Pakasir Transaction Detail API to check the definitive status
    const detailUrl = `https://app.pakasir.com/api/transactiondetail?project=${project_slug}&amount=${tx.amount}&order_id=${orderId}&api_key=${api_key}`;
    const response = await fetch(detailUrl);
    const data = await response.json();

    if (response.ok && data.transaction) {
      const pakasirStatus = data.transaction.status;

      if (pakasirStatus === 'completed' && tx.status !== 'completed') {
        // Start a database connection to perform both updates reliably
        const connection = await pool.getConnection();
        try {
          await connection.beginTransaction();

          // 1. Update user balance
          await connection.execute(
            'UPDATE users SET balance = balance + ? WHERE id = ?',
            [tx.amount, tx.user_id]
          );

          // 2. Update topups status
          await connection.execute(
            "UPDATE topups SET status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE order_id = ?",
            [orderId]
          );

          // 3. Create a permanent success notification log
          await connection.execute(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
            [
              tx.user_id,
              'Top Up Berhasil!',
              `Saldo sebesar Rp ${Number(tx.amount).toLocaleString('id-ID')} berhasil masuk ke akun Anda (Invoice: ${orderId}). Terima kasih!`,
              'success'
            ]
          );

          await connection.commit();
        } catch (dbErr) {
          await connection.rollback();
          throw dbErr;
        } finally {
          connection.release();
        }

        return NextResponse.json({ success: true, status: 'completed' });
      } else if (pakasirStatus && pakasirStatus !== tx.status) {
        // Update local status if different (e.g. cancelled)
        await pool.execute(
          'UPDATE topups SET status = ? WHERE order_id = ?',
          [pakasirStatus, orderId]
        );
        return NextResponse.json({ success: true, status: pakasirStatus });
      }
    }

    return NextResponse.json({ success: true, status: tx.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error' },
      { status: 500 }
    );
  }
}
