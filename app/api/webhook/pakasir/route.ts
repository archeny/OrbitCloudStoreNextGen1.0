import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const payload = await req.json();

    const { order_id, status } = payload;

    if (!order_id || !status) {
      return NextResponse.json({ error: 'Payload tidak lengkap.' }, { status: 400 });
    }

    if (status === 'completed') {
      // Find the local transaction
      const [rows]: any = await pool.execute(
        'SELECT id, user_id, amount, status FROM topups WHERE order_id = ?',
        [order_id]
      );

      if (rows && rows.length > 0) {
        const tx = rows[0];

        // Only process if currently pending
        if (tx.status === 'pending') {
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
              [order_id]
            );

            // 3. Create a permanent success notification log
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
          } catch (dbErr) {
            await connection.rollback();
            throw dbErr;
          } finally {
            connection.release();
          }
        }
      }
    }

    return NextResponse.json({ success: true, received: true });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan pada webhook.' },
      { status: 500 }
    );
  }
}
