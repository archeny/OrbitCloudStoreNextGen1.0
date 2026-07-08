/* Created by Stenly */
import type { Metadata } from 'next';
import { Josefin_Sans, JetBrains_Mono } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import VpnDetector from '@/components/VpnDetector';
import CsrfInterceptor from '@/components/CsrfInterceptor';

const josefinSans = Josefin_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Orbit Cloud - Premium Automated Cloud & Bot Hosting',
  description: 'Orbit Cloud menyediakan hosting premium otomatis untuk VPS, bot WhatsApp, bot Discord, bot Telegram, dan pendaftaran domain berkualitas tinggi.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${josefinSans.variable} ${jetbrainsMono.variable}`}>
      <body suppressHydrationWarning className="bg-slate-50 text-slate-900 antialiased">
        <CsrfInterceptor />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6437201730430842"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <VpnDetector>
          {children}
        </VpnDetector>
      </body>
    </html>
  );
}
