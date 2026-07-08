/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { logSecurityEvent } from '@/lib/security-logger';
import fs from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim() || '127.0.0.1';
    const ua = req.headers.get('user-agent') || 'Unknown';
    
    const payload = await req.json();
    const { order_id, status } = payload;

    if (!order_id || !status) {
      await logSecurityEvent(null, 'WEBHOOK_INVALID_PAYLOAD', ip, ua, 'warning', 'Webhook received with incomplete payload');
      return NextResponse.json({ error: 'Payload tidak lengkap.' }, { status: 400 });
    }

    const [rows]: any = await pool.execute(
      'SELECT id, user_id, amount, status FROM topups WHERE order_id = ?',
      [order_id]
    );

    if (!rows || rows.length === 0) {
      await logSecurityEvent(null, 'WEBHOOK_TRANSACTION_NOT_FOUND', ip, ua, 'warning', `Webhook received for non-existent order: ${order_id}`);
      return NextResponse.json({ error: 'Transaksi tidak ditemukan.' }, { status: 404 });
    }

    const tx = rows[0];

    if (tx.status === 'completed') {
      return NextResponse.json({ success: true, message: 'Transaksi sudah diselesaikan sebelumnya.' });
    }

    if (status === 'completed') {
      let config;
      try {
        const configPath = path.resolve(process.cwd(), 'config-pakasir.json');
        const configFile = await fs.readFile(configPath, 'utf-8');
        config = JSON.parse(configFile);
      } catch (e) {
        await logSecurityEvent(tx.user_id, 'WEBHOOK_CONFIG_ERROR', ip, ua, 'danger', 'Failed to read Pakasir config file');
        return NextResponse.json({ error: 'Kredensial Pakasir tidak ditemukan.' }, { status: 500 });
      }

      const { api_key, project_slug } = config;

      const detailUrl = `https://app.pakasir.com/api/transactiondetail?project=${project_slug}&amount=${tx.amount}&order_id=${order_id}&api_key=${api_key}`;
      const response = await fetch(detailUrl);
      const data = await response.json();

      if (response.ok && data.transaction && data.transaction.status === 'completed') {
        const connection = await pool.getConnection();
        try {
          await connection.beginTransaction();

          await connection.execute(
            'UPDATE users SET balance = balance + ? WHERE id = ?',
            [tx.amount, tx.user_id]
          );

          await connection.execute(
            "UPDATE topups SET status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE order_id = ?",
            [order_id]
          );

          await connection.execute(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
            [
              tx.user_id,
              'Top Up Berhasil!',
              `Saldo sebesar Rp ${Number(tx.amount).toLocaleString('id-ID')} berhasil masuk ke akun Anda (Invoice: ${order_id}). Terima kasih!`,
              'success'
            ]
          );

          await connection.commit();
          
          await logSecurityEvent(tx.user_id, 'WEBHOOK_VERIFIED_SUCCESS', ip, ua, 'info', `Webhook verified successfully for order: ${order_id}, credited Rp ${tx.amount}`);
        } catch (dbErr) {
          await connection.rollback();
          throw dbErr;
        } finally {
          connection.release();
        }
      } else {
        await logSecurityEvent(tx.user_id, 'WEBHOOK_SPOOF_ATTEMPT', ip, ua, 'danger', `Webhook spoofing detected! Payload status completed but Pakasir API returned status: ${data?.transaction?.status || 'unknown'}`);
        return NextResponse.json({ error: 'Otorisasi webhook tidak sah atau transaksi belum dibayar.' }, { status: 403 });
      }
    } else {
      await pool.execute(
        'UPDATE topups SET status = ? WHERE order_id = ?',
        [status, order_id]
      );
      await logSecurityEvent(tx.user_id, 'WEBHOOK_STATUS_UPDATE', ip, ua, 'info', `Webhook updated transaction status to: ${status}`);
    }

    return NextResponse.json({ success: true, received: true });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada webhook.' },
      { status: 500 }
    );
  }
}
