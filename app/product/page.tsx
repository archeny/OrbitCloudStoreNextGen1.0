/* Created by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { 
  ArrowLeft, 
  ArrowRight, 
  MessageSquare, 
  Server, 
  Globe, 
  Gamepad2, 
  User, 
  Lock
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export default function ProductListPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('session_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setTimeout(() => {
            setUser(parsed);
          }, 0);
        } catch (e) {}
      }
    }
  }, []);

  return (
    <div className={`${jakarta.className} min-h-screen bg-[#fafafa] text-[#171717] antialiased selection:bg-indigo-100 selection:text-indigo-900`}>
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-85 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-6 h-6 rounded-md object-cover border border-slate-200 shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-xs font-extrabold tracking-tight text-[#171717]">
                    Orbit Cloud
                  </span>
                  <span className="text-[8px] font-bold text-slate-500 mt-0.5 uppercase tracking-wider">
                    Product Catalog
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {user ? (
                <Link 
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold text-white bg-[#171717] hover:bg-slate-800 rounded-xl transition-all shadow-sm"
                >
                  <User className="w-3 h-3" />
                  <span>Kembali ke Konsol</span>
                </Link>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Link 
                    href="/login"
                    className="px-2.5 py-1.5 text-[10px] font-bold text-slate-600 hover:text-[#171717] rounded-lg transition-colors"
                  >
                    Masuk
                  </Link>
                  <Link 
                    href="/register"
                    className="px-3 py-1.5 text-[10px] font-bold text-white bg-[#171717] hover:bg-slate-800 rounded-xl transition-all shadow-sm"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Link 
            href="/dashboard" 
            className="self-start inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-[#171717] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#171717] leading-tight">
            Katalog Produk & Layanan
          </h1>
          <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-lg">
            Infrastruktur performa tinggi otomatis untuk segala kebutuhan digital Anda. Pilih jenis produk di bawah untuk melihat pilihan paket yang tersedia.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div 
            onClick={() => router.push('/product/bot-nodejs')}
            className="p-5 bg-white border border-slate-200/60 rounded-2xl cursor-pointer hover:border-slate-400 transition-all duration-300 flex flex-col gap-3 group shadow-sm shadow-slate-100"
          >
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-500/15">
                <MessageSquare className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[8px] font-bold rounded-full border border-emerald-200/50 uppercase tracking-wide">
                Tersedia & Siap Deploy
              </span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#171717] group-hover:text-indigo-600 transition-colors flex items-center gap-1.5">
                <span>Node JS Bot Hosting Runtime</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
              </h2>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-medium">
                Runtime terisolasi khusus yang dioptimalkan penuh untuk menjalankan bot WhatsApp, Discord, dan Telegram. Dikelola sepenuhnya melalui panel interaktif Pterodactyl dengan database terintegrasi.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-600">
              <span>Mulai dari Rp 3.000 / bulan</span>
              <span className="text-indigo-600 group-hover:underline">Lihat Paket & Spek &rarr;</span>
            </div>
          </div>

          <div className="p-5 bg-white/70 border border-slate-200/40 rounded-2xl flex flex-col gap-3 relative overflow-hidden shadow-sm shadow-slate-50 opacity-80">
            <div className="absolute top-0 right-0 p-3 flex items-center gap-1.5 text-[8px] font-bold text-slate-400 bg-slate-50 border-b border-l border-slate-150 rounded-bl-xl">
              <Lock className="w-2.5 h-2.5" />
              <span>COMING SOON</span>
            </div>
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
                <Server className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-400">
                Virtual Private Server (VPS KVM)
              </h2>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed font-medium">
                Server virtual berperforma tinggi dengan virtualisasi KVM murni, dedicated IP publik, akses root penuh, SSD NVMe storage super cepat, dan proteksi DDoS tingkat lanjut.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100/50 flex items-center justify-between text-[10px] font-medium text-slate-400">
              <span>Estimasi mulai Rp 35.000 / bulan</span>
            </div>
          </div>

          <div className="p-5 bg-white/70 border border-slate-200/40 rounded-2xl flex flex-col gap-3 relative overflow-hidden shadow-sm shadow-slate-50 opacity-80">
            <div className="absolute top-0 right-0 p-3 flex items-center gap-1.5 text-[8px] font-bold text-slate-400 bg-slate-50 border-b border-l border-slate-150 rounded-bl-xl">
              <Lock className="w-2.5 h-2.5" />
              <span>COMING SOON</span>
            </div>
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-400">
                Web Hosting & Domain
              </h2>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed font-medium">
                Cloud Web Hosting cPanel / Litespeed berkecepatan tinggi yang dioptimalkan untuk performa website WordPress, landing page bisnis, dan aplikasi portfolio Anda.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100/50 flex items-center justify-between text-[10px] font-medium text-slate-400">
              <span>Estimasi mulai Rp 10.000 / bulan</span>
            </div>
          </div>

          <div className="p-5 bg-white/70 border border-slate-200/40 rounded-2xl flex flex-col gap-3 relative overflow-hidden shadow-sm shadow-slate-50 opacity-80">
            <div className="absolute top-0 right-0 p-3 flex items-center gap-1.5 text-[8px] font-bold text-slate-400 bg-slate-50 border-b border-l border-slate-150 rounded-bl-xl">
              <Lock className="w-2.5 h-2.5" />
              <span>COMING SOON</span>
            </div>
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
                <Gamepad2 className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-400">
                Dedicated Game Server Hosting
              </h2>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed font-medium">
                Server khusus dengan latensi ultra rendah dan proteksi DDoS maksimal untuk menjalankan game favorit Anda seperti Minecraft, SA-MP, CS:GO, dan server multiplayer lainnya.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-100/50 flex items-center justify-between text-[10px] font-medium text-slate-400">
              <span>Estimasi mulai Rp 50.000 / bulan</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/60 py-6 text-center bg-white">
        <div className="max-w-2xl mx-auto px-4">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            Orbit Cloud &copy; {new Date().getFullYear()} - Premium Infrastructure Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
