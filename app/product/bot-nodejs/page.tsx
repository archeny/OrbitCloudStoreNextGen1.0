/* Created by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { 
  ArrowLeft, 
  Cpu, 
  HardDrive, 
  Database, 
  Terminal, 
  Search, 
  User, 
  Flame, 
  Check, 
  Layers
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

interface BotPackage {
  id: string;
  name: string;
  price: number;
  ram: string;
  cpu: string;
  disk: string;
  dbCount: string;
  isPopular?: boolean;
  category: 'hemat' | 'starter' | 'premium' | 'enterprise';
}

const BOT_PACKAGES: BotPackage[] = [
  {
    id: 'lite-1',
    name: 'Paket Hemat Lite',
    price: 3000,
    ram: '1 GB',
    cpu: '60%',
    disk: '3 GB NVMe SSD',
    dbCount: '1 Database MySQL',
    category: 'hemat',
  },
  {
    id: 'lite-2',
    name: 'Paket Hemat Pro',
    price: 5000,
    ram: '2 GB',
    cpu: '100%',
    disk: '5 GB NVMe SSD',
    dbCount: '1 Database MySQL',
    isPopular: true,
    category: 'hemat',
  },
  {
    id: 'starter-1',
    name: 'Paket Starter Base',
    price: 8000,
    ram: '3 GB',
    cpu: '120%',
    disk: '8 GB NVMe SSD',
    dbCount: '2 Database MySQL',
    category: 'starter',
  },
  {
    id: 'starter-2',
    name: 'Paket Starter Max',
    price: 12000,
    ram: '4 GB',
    cpu: '150%',
    disk: '10 GB NVMe SSD',
    dbCount: '2 Database MySQL',
    category: 'starter',
  },
  {
    id: 'premium-1',
    name: 'Paket Bisnis Lite',
    price: 18000,
    ram: '6 GB',
    cpu: '200%',
    disk: '15 GB NVMe SSD',
    dbCount: '3 Database MySQL',
    category: 'premium',
  },
  {
    id: 'premium-2',
    name: 'Paket Bisnis Pro',
    price: 25000,
    ram: '8 GB',
    cpu: '250%',
    disk: '20 GB NVMe SSD',
    dbCount: '4 Database MySQL',
    isPopular: true,
    category: 'premium',
  },
  {
    id: 'premium-3',
    name: 'Paket Ultimate Lite',
    price: 35000,
    ram: '12 GB',
    cpu: '300%',
    disk: '30 GB NVMe SSD',
    dbCount: '5 Database MySQL',
    category: 'premium',
  },
  {
    id: 'premium-4',
    name: 'Paket Ultimate Pro',
    price: 45000,
    ram: '16 GB',
    cpu: '400%',
    disk: '40 GB NVMe SSD',
    dbCount: '5 Database MySQL',
    category: 'premium',
  },
  {
    id: 'ent-1',
    name: 'Paket Extreme Core',
    price: 60000,
    ram: '24 GB',
    cpu: '500% (Dedicated)',
    disk: '50 GB NVMe SSD',
    dbCount: 'Unlimited MySQL',
    category: 'enterprise',
  },
  {
    id: 'ent-2',
    name: 'Paket Enterprise VIP',
    price: 80000,
    ram: '32 GB',
    cpu: '600% (Dedicated)',
    disk: '80 GB NVMe SSD',
    dbCount: 'Unlimited MySQL',
    category: 'enterprise',
  },
  {
    id: 'ent-3',
    name: 'Paket Infinite Power',
    price: 120000,
    ram: '64 GB',
    cpu: '800% (Dedicated)',
    disk: '120 GB NVMe SSD',
    dbCount: 'Unlimited MySQL',
    category: 'enterprise',
  },
];

export default function BotNodeJsProductPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState('');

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

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  const filteredPackages = BOT_PACKAGES.filter((pkg) => {
    const matchesSearch = pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          pkg.ram.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          pkg.cpu.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || pkg.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`${jakarta.className} min-h-screen bg-[#fafafa] text-[#171717] antialiased selection:bg-indigo-100 selection:text-indigo-900`}>
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <Link href="/product" className="flex items-center gap-1.5 hover:opacity-85 transition-opacity">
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
                    Node JS Bot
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
            href="/product" 
            className="self-start inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-[#171717] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Produk</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[8px] font-bold rounded-full border border-indigo-200/50 uppercase tracking-wider">
              Pterodactyl Panel
            </span>
            <span className="px-2.5 py-0.5 bg-teal-50 text-teal-700 text-[8px] font-bold rounded-full border border-teal-200/50 uppercase tracking-wider">
              99.9% Uptime
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171717] leading-tight mt-1">
            Node JS Bot Hosting Runtime
          </h1>
          <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-lg">
            Sewa server instan berkapasitas tinggi untuk mendeploy script bot Node.js Anda dengan stabil, lancar, dan aman. Menggunakan storage SSD NVMe murni serta panel Pterodactyl premium untuk mempermudah monitoring.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between border-t border-b border-slate-200/60 py-3 mt-1">
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: 'Semua Paket' },
              { id: 'hemat', label: 'Hemat' },
              { id: 'starter', label: 'Starter' },
              { id: 'premium', label: 'Premium' },
              { id: 'enterprise', label: 'Enterprise' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                  activeCategory === cat.id 
                    ? 'bg-[#171717] text-white border-transparent shadow-sm' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative flex items-center min-w-[160px]">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5" />
            <input 
              type="text" 
              placeholder="Cari spek/nama..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1 bg-white border border-slate-200 rounded-xl text-[10px] font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <div className="text-center py-12 bg-white border border-slate-200 border-dashed rounded-2xl">
            <Layers className="w-6 h-6 text-slate-300 mx-auto mb-2" />
            <p className="text-[11px] font-bold text-[#171717]">Tidak ada paket ditemukan</p>
            <p className="text-[10px] text-slate-400 mt-1">Ganti filter Anda atau bersihkan pencarian Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredPackages.map((pkg) => (
              <div 
                key={pkg.id}
                className={`relative p-5 bg-white border rounded-2xl transition-all duration-300 flex flex-col justify-between shadow-sm shadow-slate-100 ${
                  pkg.isPopular 
                    ? 'border-indigo-500 ring-1 ring-indigo-500/20' 
                    : 'border-slate-200/80 hover:border-slate-400'
                }`}
              >
                {pkg.isPopular && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 bg-indigo-600 text-white text-[7.5px] font-extrabold rounded-full flex items-center gap-1 uppercase tracking-wider">
                    <Flame className="w-2 h-2 text-amber-300 fill-amber-300" />
                    Paling Laris
                  </span>
                )}

                <div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-xs font-extrabold text-[#171717]">{pkg.name}</h3>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                      Sewa Bulanan
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1 mt-1.5 mb-4">
                    <span className="text-lg font-extrabold text-[#171717]">
                      Rp {pkg.price.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[9px] font-medium text-slate-400">/ bulan</span>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-3.5">
                    <div className="flex items-center gap-2 text-[10px] text-slate-600 font-semibold">
                      <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>RAM: <strong className="text-[#171717] font-bold">{pkg.ram}</strong></span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-600 font-semibold">
                      <Cpu className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>CPU Limit: <strong className="text-[#171717] font-bold">{pkg.cpu}</strong></span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-600 font-semibold">
                      <HardDrive className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>Storage: <strong className="text-[#171717] font-bold">{pkg.disk}</strong></span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-600 font-semibold">
                      <Database className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>Database: <strong className="text-[#171717] font-bold">{pkg.dbCount}</strong></span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-600 font-semibold">
                      <Terminal className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>Management: <strong className="text-[#171717] font-bold">Pterodactyl Panel</strong></span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-50">
                  <button
                    onClick={() => triggerToast(`Segera Hadir: Sistem Pemesanan Otomatis untuk ${pkg.name} sedang dikonfigurasi!`)}
                    className={`w-full py-2 rounded-xl text-[10px] font-bold transition-all duration-250 cursor-pointer flex items-center justify-center gap-1.5 ${
                      pkg.isPopular 
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/15' 
                        : 'bg-slate-100 hover:bg-slate-200 text-[#171717]'
                    }`}
                  >
                    <span>Sewa Sekarang</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="p-4 bg-[#f8fafc] border border-slate-200/50 rounded-2xl mt-4 flex flex-col gap-2.5">
          <h4 className="text-xs font-bold text-slate-800">Kenapa Memilih Bot Runtime Orbit Cloud?</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
            {[
              'Instan Aktivasi - Langsung aktif begitu pembayaran tervalidasi.',
              'Garansi RAM & CPU dedicated penuh untuk script bot Anda.',
              'Backup Otomatis - Melindungi data script penting Anda.',
              'Pterodactyl Panel Premium - Mudah pantau konsol & kelola file.'
            ].map((text, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-[9.5px] text-slate-600 font-medium leading-normal">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{text}</span>
              </div>
            ))}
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

      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 bg-[#171717] text-white text-[10px] font-bold rounded-xl shadow-xl flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
