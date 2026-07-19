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
        <div className="max-w-xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-1.5">
              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-85 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-5 h-5 rounded-md object-cover border border-slate-200 shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-[11px] font-extrabold tracking-tight text-[#171717]">
                    Orbit Cloud
                  </span>
                  <span className="text-[7px] font-bold text-slate-500 mt-0.5 uppercase tracking-wider">
                    Product Catalog
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-1.5">
              {user ? (
                <Link 
                  href="/dashboard"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold text-white bg-[#171717] hover:bg-slate-800 rounded-lg transition-all shadow-sm"
                >
                  <User className="w-2.5 h-2.5" />
                  <span>Konsol</span>
                </Link>
              ) : (
                <div className="flex items-center gap-1">
                  <Link 
                    href="/login"
                    className="px-2 py-1 text-[9px] font-bold text-slate-600 hover:text-[#171717] rounded-md transition-colors"
                  >
                    Masuk
                  </Link>
                  <Link 
                    href="/register"
                    className="px-2.5 py-1 text-[9px] font-bold text-white bg-[#171717] hover:bg-slate-800 rounded-lg transition-all shadow-sm"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Link 
            href="/dashboard" 
            className="self-start inline-flex items-center gap-1 text-[9px] font-bold text-slate-500 hover:text-[#171717] transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Kembali ke Konsol</span>
          </Link>
          <h1 className="text-lg font-extrabold tracking-tight text-[#171717] leading-tight mt-1">
            Katalog Produk & Layanan
          </h1>
          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
            Infrastruktur otomatis berkecepatan tinggi dengan uptime terjamin untuk mendeploy bot, backend, dan web portal secara instan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <div 
            onClick={() => router.push('/product/bot-nodejs')}
            className="p-3.5 bg-white border border-slate-200/70 rounded-xl cursor-pointer hover:border-slate-400 transition-all flex flex-col gap-2.5 group shadow-sm"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs font-bold text-[#171717] group-hover:text-indigo-600 transition-colors flex items-center gap-1">
                    <span>Node JS Bot Hosting Runtime</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </h2>
                  <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-wider">
                    Pterodactyl Panel
                  </span>
                </div>
              </div>
              <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[7px] font-extrabold rounded-md border border-emerald-100 uppercase tracking-wider">
                Ready to Ship
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
              Sewa server instan berkapasitas tinggi untuk mendeploy script bot WhatsApp, Discord, dan Telegram secara stabil dengan akses database terintegrasi.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] font-bold text-slate-600">
              <span className="text-slate-500">Mulai dari <strong className="text-[#171717] font-extrabold">Rp 3.000</strong> / bulan</span>
              <span className="text-indigo-600 group-hover:underline">Buka Spek &amp; Paket &rarr;</span>
            </div>
          </div>

          <div 
            onClick={() => router.push('/product/samp-linux')}
            className="p-3.5 bg-white border border-slate-200/70 rounded-xl cursor-pointer hover:border-slate-400 transition-all flex flex-col gap-2.5 group shadow-sm animate-fade-in"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Gamepad2 className="w-4 h-4 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-xs font-bold text-[#171717] group-hover:text-blue-600 transition-colors flex items-center gap-1">
                    <span>GTA SA-MP Linux Hosting</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </h2>
                  <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-wider">
                    Pterodactyl Panel Premium
                  </span>
                </div>
              </div>
              <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-[7px] font-extrabold rounded-md border border-blue-100 uppercase tracking-wider">
                HOT PRODUCT
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
              Layanan hosting game GTA San Andreas Multiplayer (SA-MP) Linux Server super cepat, ping rendah se-Indonesia, slot pemain melimpah, dan uptime terjamin 24/7.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] font-bold text-slate-600">
              <span className="text-slate-500">Mulai dari <strong className="text-[#171717] font-extrabold">Rp 15.000</strong> / bulan</span>
              <span className="text-blue-600 group-hover:underline">Buka Spek &amp; Paket &rarr;</span>
            </div>
          </div>

          <div 
            onClick={() => router.push('/product/samp-windows')}
            className="p-3.5 bg-white border border-slate-200/70 rounded-xl cursor-pointer hover:border-slate-400 transition-all flex flex-col gap-2.5 group shadow-sm animate-fade-in"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Gamepad2 className="w-4 h-4 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-xs font-bold text-[#171717] group-hover:text-blue-600 transition-colors flex items-center gap-1">
                    <span>GTA SA-MP Windows Hosting</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </h2>
                  <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-wider">
                    Pterodactyl Panel Premium (Wine)
                  </span>
                </div>
              </div>
              <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-[7px] font-extrabold rounded-md border border-blue-100 uppercase tracking-wider">
                WINE SYSTEM
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
              Layanan hosting game GTA San Andreas Multiplayer (SA-MP) Windows Server (.exe) yang stabil menggunakan optimalisasi Wine64 emulasi cloud, ping super rendah, dan performa mulus.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] font-bold text-slate-600">
              <span className="text-slate-500">Mulai dari <strong className="text-[#171717] font-extrabold">Rp 15.000</strong> / bulan</span>
              <span className="text-blue-600 group-hover:underline">Buka Spek &amp; Paket &rarr;</span>
            </div>
          </div>

          <div className="p-3.5 bg-white/60 border border-slate-200/50 rounded-xl flex flex-col gap-2.5 relative overflow-hidden shadow-sm opacity-85">
            <div className="absolute top-0 right-0 px-2 py-0.5 text-[6.5px] font-extrabold text-slate-400 bg-slate-50 border-b border-l border-slate-150 rounded-bl-lg flex items-center gap-0.5">
              <Lock className="w-2 h-2" />
              <span>COMING SOON</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200/30">
                <Server className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-400">
                  Virtual Private Server (VPS KVM)
                </h2>
                <span className="text-[7.5px] font-extrabold text-slate-300 uppercase tracking-wider">
                  Dedicated Resource
                </span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
              Virtualisasi KVM murni dengan dedicated IP publik, akses root penuh, SSD NVMe storage super cepat, dan proteksi anti-DDoS tingkat lanjut.
            </p>
            <div className="pt-2 border-t border-slate-100/50 flex items-center justify-between text-[9px] font-medium text-slate-400">
              <span>Estimasi mulai Rp 35.000 / bulan</span>
            </div>
          </div>

          <div className="p-3.5 bg-white/60 border border-slate-200/50 rounded-xl flex flex-col gap-2.5 relative overflow-hidden shadow-sm opacity-85">
            <div className="absolute top-0 right-0 px-2 py-0.5 text-[6.5px] font-extrabold text-slate-400 bg-slate-50 border-b border-l border-slate-150 rounded-bl-lg flex items-center gap-0.5">
              <Lock className="w-2 h-2" />
              <span>COMING SOON</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200/30">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-400">
                  Cloud Web Hosting &amp; Domain
                </h2>
                <span className="text-[7.5px] font-extrabold text-slate-300 uppercase tracking-wider">
                  Litespeed Tech
                </span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
              Layanan hosting cPanel/Litespeed berkecepatan tinggi yang dioptimalkan penuh untuk landing page bisnis dan aplikasi web dinamis.
            </p>
            <div className="pt-2 border-t border-slate-100/50 flex items-center justify-between text-[9px] font-medium text-slate-400">
              <span>Estimasi mulai Rp 10.000 / bulan</span>
            </div>
          </div>

          <div className="p-3.5 bg-white/60 border border-slate-200/50 rounded-xl flex flex-col gap-2.5 relative overflow-hidden shadow-sm opacity-85">
            <div className="absolute top-0 right-0 px-2 py-0.5 text-[6.5px] font-extrabold text-slate-400 bg-slate-50 border-b border-l border-slate-150 rounded-bl-lg flex items-center gap-0.5">
              <Lock className="w-2 h-2" />
              <span>COMING SOON</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200/30">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-400">
                  Dedicated Game Server
                </h2>
                <span className="text-[7.5px] font-extrabold text-slate-300 uppercase tracking-wider">
                  Low Latency Network
                </span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
              Dukungan network latensi ultra rendah untuk menjalankan game server multiplayer seperti Minecraft dan SA-MP secara stabil 24/7.
            </p>
            <div className="pt-2 border-t border-slate-100/50 flex items-center justify-between text-[9px] font-medium text-slate-400">
              <span>Estimasi mulai Rp 50.000 / bulan</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/60 py-4 text-center bg-white">
        <div className="max-w-xl mx-auto px-4">
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">
            Orbit Cloud &copy; {new Date().getFullYear()} - Premium Infrastructure Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
