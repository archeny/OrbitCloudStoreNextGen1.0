import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const { orderId, amount } = await req.json();

    if (!orderId || !amount) {
      return NextResponse.json(
        { error: 'Order ID dan nominal diperlukan untuk simulasi.' },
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

    // Send simulation request to Pakasir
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
