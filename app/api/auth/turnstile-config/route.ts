/* by Stenly */
import { NextResponse } from 'next/server';
import { getTurnstileConfig } from '@/lib/turnstile';

export async function GET() {
  try {
    const config = getTurnstileConfig();
    return NextResponse.json({ siteKey: config.site_key });
  } catch (error) {
    return NextResponse.json({ siteKey: '1x00000000000000000000AA' });
  }
}
