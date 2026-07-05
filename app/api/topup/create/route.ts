import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import fs from 'fs/promises';
import path from 'path';

// Global in-memory map to store last request times for basic spam prevention
const lastRequestTimes = new Map<number, number>();

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const { userId, amount } = await req.json();

    if (!userId || !amount || isNaN(amount) || amount < 1000) {
      return NextResponse.json(
        { error: 'Nominal minimal top-up adalah Rp 1.000.' },
        { status: 400 }
      );
    }

    const uId = Number(userId);

    // 1. Rate Limiting Check (Spam Prevention)
    const now = Date.now();
    const lastRequest = lastRequestTimes.get(uId);
    if (lastRequest && now - lastRequest < 5000) { // 5 seconds cooldown
      return NextResponse.json(
        { error: 'Mohon tunggu beberapa detik sebelum mengajukan top-up baru.' },
        { status: 429 }
      );
    }
    lastRequestTimes.set(uId, now);

    // 2. Active Pending Transaction Check
    // We check if this user has any active pending transactions
    const [pendingTxs]: any = await pool.execute(
      "SELECT order_id, amount, fee, total_payment, qr_string, created_at FROM topups WHERE user_id = ? AND status = 'pending' LIMIT 1",
      [uId]
    );

    if (pendingTxs && pendingTxs.length > 0) {
      const tx = pendingTxs[0];
      const expiryMs = 15 * 60 * 1000; // 15 mins expiry
      const expiredAtTime = new Date(tx.created_at).getTime() + expiryMs;
      
      if (Date.now() > expiredAtTime) {
        // Mark as expired in DB
        await pool.execute(
          "UPDATE topups SET status = 'expired' WHERE order_id = ?",
          [tx.order_id]
        );
      } else {
        return NextResponse.json({
          success: true,
          hasPending: true,
          message: 'Anda memiliki transaksi pending yang belum diselesaikan.',
          transaction: {
            orderId: tx.order_id,
            amount: tx.amount,
            fee: tx.fee,
            totalPayment: tx.total_payment,
            qrString: tx.qr_string,
            expiredAt: new Date(expiredAtTime).toISOString(),
            createdAt: tx.created_at,
          }
        });
      }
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
    if (!api_key || !project_slug) {
      return NextResponse.json(
        { error: 'Kredensial Pakasir di config-pakasir.json tidak lengkap.' },
        { status: 500 }
      );
    }

    // Generate unique order_id
    const orderId = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Call Pakasir API to create QRIS transaction
    const response = await fetch('https://app.pakasir.com/api/transactioncreate/qris', {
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

    if (!response.ok || !data.payment) {
      return NextResponse.json(
        { error: data.message || 'Gagal menghubungi payment gateway Pakasir.' },
        { status: 400 }
      );
    }

    const payment = data.payment;

    // Save transaction to local DB
    await pool.execute(
      `INSERT INTO topups (user_id, order_id, amount, fee, total_payment, status, payment_method, qr_string) 
       VALUES (?, ?, ?, ?, ?, 'pending', 'qris', ?)`,
      [
        userId,
        orderId,
        payment.amount,
        payment.fee,
        payment.total_payment,
        payment.payment_number,
      ]
    );

    try {
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          'Invoice Top Up Dibuat',
          `Menunggu pembayaran: QRIS Invoice senilai Rp ${Number(payment.total_payment).toLocaleString('id-ID')} (Invoice: ${orderId}) telah diterbitkan. Silakan pindai kode QR untuk menyelesaikan pembayaran.`,
          'info'
        ]
      );
    } catch (notifErr) {
      console.error('Failed to log topup create notification:', notifErr);
    }

    return NextResponse.json({
      success: true,
      transaction: {
        orderId,
        amount: payment.amount,
        fee: payment.fee,
        totalPayment: payment.total_payment,
        qrString: payment.payment_number,
        expiredAt: payment.expired_at,
        createdAt: new Date().toISOString(),
        sandboxMode: config.sandbox_mode || false,
      }
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan internal server.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await initDb();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const uId = Number(userId);

    // Read config-pakasir.json to see if sandbox mode is on
    let config;
    try {
      const configPath = path.resolve(process.cwd(), 'config-pakasir.json');
      const configFile = await fs.readFile(configPath, 'utf-8');
      config = JSON.parse(configFile);
    } catch (e) {
      config = {};
    }

    const [pendingTxs]: any = await pool.execute(
      "SELECT order_id, amount, fee, total_payment, qr_string, created_at FROM topups WHERE user_id = ? AND status = 'pending' LIMIT 1",
      [uId]
    );

    if (pendingTxs && pendingTxs.length > 0) {
      const tx = pendingTxs[0];
      const expiryMs = 15 * 60 * 1000; // 15 mins
      const expiredAtTime = new Date(tx.created_at).getTime() + expiryMs;

      if (Date.now() > expiredAtTime) {
        // Mark as expired in DB
        await pool.execute(
          "UPDATE topups SET status = 'expired' WHERE order_id = ?",
          [tx.order_id]
        );
      } else {
        return NextResponse.json({
          success: true,
          hasPending: true,
          transaction: {
            orderId: tx.order_id,
            amount: tx.amount,
            fee: tx.fee,
            totalPayment: tx.total_payment,
            qrString: tx.qr_string,
            expiredAt: new Date(expiredAtTime).toISOString(),
            createdAt: tx.created_at,
            sandboxMode: config.sandbox_mode || false,
          }
        });
      }
    }

    return NextResponse.json({ success: true, hasPending: false });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error' },
      { status: 500 }
    );
  }
}

