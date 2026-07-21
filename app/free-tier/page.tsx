/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { 
  ArrowLeft, 
  Coins, 
  Sparkles, 
  ArrowRight, 
  Gift, 
  Zap, 
  Users, 
  ShieldCheck, 
  MessageSquare, 
  Server, 
  Info,
  ExternalLink,
  ChevronRight,
  Home,
  Bot,
  Terminal,
  Cpu,
  HardDrive,
  Globe,
  Hourglass,
  X,
  Loader2,
  Copy
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export default function FreeTierPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [serverName, setServerName] = useState('');
  const [serverPassword, setServerPassword] = useState('');
  const [nodeVersion, setNodeVersion] = useState('24');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentials, setCredentials] = useState<any | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('session_user');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setTimeout(() => {
            setUser(parsed);
          }, 0);
        } catch (e) {}
      }
    }
  }, []);

  const freeProducts = [
    {
      id: 'bot-starter',
      name: 'Bot Node.js Starter',
      type: 'Bot Node.js',
      desc: 'Cocok untuk menjalankan bot WhatsApp personal (Baileys/Whiskeysockets), Discord.js ringan, atau Telegram bot personal 24 jam nonstop.',
      priceCoins: 100,
      specs: {
        ram: '500 MB DDR4 RAM',
        cpu: '40% vCPU Core',
        disk: '5 GB NVMe SSD',
        network: '100 Mbps Unmetered'
      }
    },
    {
      id: 'bot-pro',
      name: 'Bot Node.js Premium',
      type: 'Bot Node.js',
      desc: 'Performa tangguh dengan kapasitas RAM ganda untuk multi-bot, bot berskala produksi, atau bot dengan lalu lintas percakapan padat.',
      priceCoins: 180,
      specs: {
        ram: '1 GB DDR4 RAM',
        cpu: '80% vCPU Core',
        disk: '10 GB NVMe SSD',
        network: '150 Mbps Unmetered'
      }
    },
    {
      id: 'samp-lite',
      name: 'SAMP Linux Lite',
      type: 'SAMP Linux',
      desc: 'Server San Andreas Multiplayer berbasis Linux ideal untuk komunitas kecil, server testing development, atau latihan scripting.',
      priceCoins: 120,
      specs: {
        ram: '512 MB DDR4 RAM',
        cpu: '50% vCPU Core',
        disk: '8 GB NVMe SSD',
        network: '100 Mbps Bandwidth'
      }
    },
    {
      id: 'samp-ultimate',
      name: 'SAMP Linux Ultimate',
      type: 'SAMP Linux',
      desc: 'Server SAMP Linux berkapasitas tinggi untuk puluhan pemain aktif secara bersamaan, didukung proteksi DDoS standard bawaan.',
      priceCoins: 220,
      specs: {
        ram: '1.5 GB DDR4 RAM',
        cpu: '100% vCPU Core',
        disk: '15 GB NVMe SSD',
        network: '200 Mbps Bandwidth'
      }
    },
    {
      id: 'samp-windows',
      name: 'SAMP Windows Edition',
      type: 'SAMP Windows',
      desc: 'Server GTA SA-MP bersistem operasi Windows Server dengan kemudahan konfigurasi jarak jauh serta kompatibilitas penuh.',
      priceCoins: 250,
      specs: {
        ram: '2 GB DDR4 RAM',
        cpu: '120% vCPU Core',
        disk: '20 GB NVMe SSD',
        network: '250 Mbps Bandwidth'
      }
    }
  ];

  const handlePurchaseAttempt = (prod: any) => {
    if (!user) {
      router.push('/login?redirect=/free-tier');
      return;
    }
    if ((user.coins ?? 0) < prod.priceCoins) {
      showToast(`Koin Anda tidak mencukupi untuk menukar paket "${prod.name}" seharga ${prod.priceCoins} Koin.`);
      return;
    }
    setSelectedProduct(prod);
    setServerName('');
    setServerPassword('');
    setNodeVersion('24');
    setErrorMessage('');
    setIsOrderModalOpen(true);
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    if (!serverName.trim()) {
      setErrorMessage('Nama server wajib diisi.');
      return;
    }
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/user/purchase-server', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: selectedProduct.id,
          serverName: serverName.trim(),
          serverPassword: serverPassword.trim() || undefined,
          nodeVersion: selectedProduct.type.includes('Bot') ? nodeVersion : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMessage(data.error || 'Gagal mendeploy server.');
      } else {
        const updatedCoins = (user.coins ?? 0) - selectedProduct.priceCoins;
        const updatedUser = { ...user, coins: updatedCoins };
        setUser(updatedUser);
        localStorage.setItem('session_user', JSON.stringify(updatedUser));
        
        setCredentials(data.credentials);
        setIsOrderModalOpen(false);
        setIsSuccessModalOpen(true);
        showToast('Server Free Tier berhasil dibuat secara otomatis!');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Terjadi kesalahan koneksi sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
  };

  return (
    <div className={`${jakarta.className} min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 flex flex-col relative`}>
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-70 z-0"></div>

      <header className="relative z-10 bg-white/85 backdrop-blur-md border-b border-slate-200/60 py-3">
        <div className="max-w-3xl mx-auto px-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img 
              src="https://files.catbox.moe/n1c0wv.jpg" 
              className="w-7 h-7 rounded-lg object-cover border border-slate-200 shrink-0 shadow-sm" 
              alt="Orbit Cloud Logo"
              referrerPolicy="no-referrer"
            />
            <span className="text-xs font-black tracking-tight text-slate-900 uppercase">Orbit Cloud</span>
          </Link>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link 
                href="/dashboard/mycoins" 
                className="px-3 py-1.5 bg-slate-950 text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 border border-slate-800 transition-transform active:scale-95"
              >
                <Coins className="w-3.5 h-3.5 text-yellow-400" />
                <span>Koin Saya: {user.coins ?? 0}</span>
              </Link>
            ) : (
              <Link 
                href="/login" 
                className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-[10px] font-bold shadow-md shadow-indigo-600/10 transition-transform active:scale-95"
              >
                Masuk Portal
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 py-8 flex-grow w-full flex flex-col gap-8">
        
        <div className="flex items-center justify-start">
          <Link 
            href={user ? '/dashboard' : '/'} 
            className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>KEMBALI KE {user ? 'DASHBOARD' : 'BERANDA'}</span>
          </Link>
        </div>

        <div className="flex flex-col items-center text-center gap-3">
          <div className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[9px] font-black rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <Gift className="w-3 h-3 text-indigo-600 shrink-0" />
            <span>Koin Spesial Free Tier</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-none">
            Orbit Cloud Free Tier
          </h1>
          <p className="text-xs text-slate-500 font-medium max-w-[480px] leading-relaxed">
            Selamat datang di infrastruktur gratis generasi terbaru. Di Orbit Cloud, Anda dapat mendeploy server bot dan cloud VPS secara gratis tanpa saldo rupiah, melainkan murni menggunakan <strong className="font-extrabold text-indigo-600">Koin Reward</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 text-indigo-600 mb-3 shadow-xs">
              <Zap className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-extrabold text-slate-900">Apa itu Free Tier?</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium mt-1.5">
              Free Tier adalah program penyediaan server ramah developer. Daripada membayar menggunakan transfer uang atau e-wallet, Anda dapat berbelanja produk khusus Free Tier menggunakan <strong className="font-extrabold text-slate-900">Koin</strong> yang didapatkan dari sistem rujukan sah.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0 text-emerald-600 mb-3 shadow-xs">
              <Coins className="w-4.5 h-4.5" />
            </div>
            <h3 className="text-xs font-extrabold text-slate-900">Bagaimana Cara Mendapatkan Koin?</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium mt-1.5">
              Sederhana saja! Anda cukup mengundang teman mendaftar di Orbit Cloud menggunakan tautan rujukan unik Anda. Setiap <strong className="font-extrabold text-slate-900">5 pendaftar sah (lolos audit fraud)</strong>, Anda secara otomatis menerima bonus <strong className="font-extrabold text-slate-900">100 Koin</strong> langsung ke akun.
            </p>
            {user && (
              <button 
                onClick={() => router.push('/dashboard/mycoins')}
                className="mt-3.5 inline-flex items-center gap-1 text-[9px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                <span>Buka My Coins & Dapatkan Koin Anda</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
              <Server className="w-4 h-4 text-indigo-600" />
              Katalog Produk Free Tier
            </h2>
            <span className="text-[9px] font-extrabold text-slate-500 uppercase">Hanya belanja via Koin</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {freeProducts.map((prod) => (
              <div 
                key={prod.id} 
                className="bg-white rounded-3xl p-5 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300 group"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 bg-yellow-50 text-[8px] font-black text-yellow-800 rounded-full border border-yellow-100 flex items-center gap-1 uppercase tracking-wider">
                      <Coins className="w-2.5 h-2.5 text-yellow-600" />
                      <span>{prod.priceCoins} Koin</span>
                    </span>
                    <span className="text-[8px] font-extrabold text-slate-400 uppercase">1 BULAN</span>
                  </div>

                  <h3 className="text-xs font-black text-slate-900 mt-2 flex items-center gap-1.5">
                    {prod.type.includes('Bot') ? (
                      <Bot className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    ) : (
                      <Terminal className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    )}
                    <span>{prod.name}</span>
                  </h3>
                  <p className="text-[9.5px] text-slate-500 leading-normal font-medium mt-1">
                    {prod.desc}
                  </p>

                  <div className="mt-3.5 bg-slate-50 rounded-2xl p-3 space-y-1 font-mono text-[8px] text-slate-600 shadow-inner">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">RAM:</span>
                      <span className="font-medium">{prod.specs.ram}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Processor:</span>
                      <span className="font-medium">{prod.specs.cpu}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Storage:</span>
                      <span className="font-medium">{prod.specs.disk}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Bandwidth:</span>
                      <span className="font-medium">{prod.specs.network}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handlePurchaseAttempt(prod)}
                  className="w-full mt-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-extrabold text-[9px] rounded-xl tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer"
                >
                  <Coins className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Tukarkan {prod.priceCoins} Koin</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-indigo-950 text-white rounded-3xl p-6 shadow-[0_20px_50px_rgba(30,41,59,0.3)] relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:12px_12px] opacity-45"></div>
          <div className="relative z-10 flex flex-col gap-2">
            <h3 className="text-xs font-extrabold text-indigo-300 uppercase tracking-wider">Langkah Mudah Memulai Free Tier</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4.5 mt-2">
              <div className="flex flex-col gap-1">
                <span className="w-5 h-5 rounded-full bg-indigo-800 flex items-center justify-center font-bold text-[10px]">1</span>
                <span className="text-[10px] font-bold text-white leading-tight mt-1">Dapatkan Tautan Rujukan</span>
                <p className="text-[8.5px] text-indigo-300 font-medium leading-relaxed">
                  Masuk ke portal dashboard lalu salin tautan rujukan unik Anda di halaman <strong className="font-extrabold text-indigo-300">My Coins</strong>.
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <span className="w-5 h-5 rounded-full bg-indigo-800 flex items-center justify-center font-bold text-[10px]">2</span>
                <span className="text-[10px] font-bold text-white leading-tight mt-1">Undang Teman Bergabung</span>
                <p className="text-[8.5px] text-indigo-300 font-medium leading-relaxed">
                  Teman mendaftar melalui tautan Anda. Sistem kami memverifikasi rujukan secara instan.
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <span className="w-5 h-5 rounded-full bg-indigo-800 flex items-center justify-center font-bold text-[10px]">3</span>
                <span className="text-[10px] font-bold text-white leading-tight mt-1">Redeem Koin ke Server</span>
                <p className="text-[8.5px] text-indigo-300 font-medium leading-relaxed">
                  Kumpulkan kelipatan 100 koin lalu belanjakan untuk mendeploy NodeJS Bot atau VPS gratis di sini!
                </p>
              </div>
            </div>
          </div>
        </div>

      </main>

      <footer className="border-t border-slate-200/60 py-4 text-center mt-auto bg-white/50 backdrop-blur-sm relative z-10">
        <div className="max-w-3xl mx-auto px-4">
          <p className="text-[8.5px] font-semibold text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {isOrderModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            onClick={() => !isSubmitting && setIsOrderModalOpen(false)}
          />

          <div className="relative bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-100 z-10 flex flex-col gap-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex flex-col">
                <span className="text-[8px] font-bold text-indigo-600 uppercase tracking-widest">Koin Redemption</span>
                <h3 className="text-sm font-black text-slate-900 mt-0.5">Konfigurasi Server Baru</h3>
              </div>
              <button 
                type="button"
                onClick={() => !isSubmitting && setIsOrderModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                disabled={isSubmitting}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmOrder} className="flex flex-col gap-4">
              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-3.5 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Paket Dipilih</span>
                  <span className="text-[11px] font-bold text-slate-900 mt-0.5">{selectedProduct.name}</span>
                </div>
                <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-[9px] font-bold text-indigo-700 rounded-lg flex items-center gap-1 shrink-0">
                  <Coins className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  <span>{selectedProduct.priceCoins} Koin</span>
                </span>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-[9.5px] font-bold text-red-700 leading-normal">
                  {errorMessage}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">Nama Server</label>
                <input 
                  type="text"
                  placeholder="Contoh: server-bot-saya"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 text-[11px] font-semibold text-slate-800 outline-none transition-all"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">Password Panel (Opsional)</label>
                <input 
                  type="password"
                  placeholder="Kosongkan untuk auto-generate"
                  value={serverPassword}
                  onChange={(e) => setServerPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 text-[11px] font-semibold text-slate-800 outline-none transition-all"
                  disabled={isSubmitting}
                />
              </div>

              {selectedProduct.type.includes('Bot') && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">Versi Node.js</label>
                  <select
                    value={nodeVersion}
                    onChange={(e) => setNodeVersion(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 text-[11px] font-bold text-slate-800 outline-none transition-all cursor-pointer"
                    disabled={isSubmitting}
                  >
                    <option value="18">Node.js v18 (Stable)</option>
                    <option value="20">Node.js v20 (LTS)</option>
                    <option value="22">Node.js v22 (LTS Recommended)</option>
                    <option value="24">Node.js v24 (Current)</option>
                    <option value="25">Node.js v25 (Experimental)</option>
                  </select>
                </div>
              )}

              <div className="border-t border-slate-100 pt-3 mt-1 flex items-center justify-end gap-2.5">
                <button 
                  type="button"
                  onClick={() => setIsOrderModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-[10px] font-bold text-slate-600 transition-colors cursor-pointer"
                  disabled={isSubmitting}
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-indigo-600/10"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Mendeploy...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 text-indigo-200" />
                      <span>Konfirmasi Pembelian</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSuccessModalOpen && credentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity" />

          <div className="relative bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-100 z-10 flex flex-col gap-4 animate-fade-in">
            <div className="flex flex-col items-center text-center gap-2 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-sm font-black text-slate-900 leading-none">Deployment Berhasil!</h3>
              <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                Layanan Free Tier Anda Telah Aktif Secara Otomatis
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block">Kredensial Panel Pterodactyl</span>

              <div className="bg-slate-50 rounded-2xl border border-slate-200/60 p-4 space-y-2.5 font-mono text-[9px] text-slate-700 relative">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-400">Panel URL:</span>
                  <a 
                    href={credentials.panelUrl} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="font-bold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    <span>{credentials.panelUrl}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>

                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-400">Username:</span>
                  <span className="font-bold text-slate-900 select-all">{credentials.panelUsername}</span>
                </div>

                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-400">Password:</span>
                  <span className="font-bold text-slate-900 select-all">{credentials.panelPassword}</span>
                </div>

                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-400">Aktif Selama:</span>
                  <span className="font-bold text-emerald-600">28 Hari (Free Tier)</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-400">Proteksi Garansi:</span>
                  <span className="font-bold text-indigo-600">3x Klaim / 15 Hari</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200/40 rounded-2xl flex items-start gap-2 text-[9px] text-emerald-800 leading-normal font-medium">
                <Info className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Kredensial lengkap di atas telah sukses dikirim ke kotak masuk email Anda yang terdaftar!</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-end gap-2">
              <button 
                type="button"
                onClick={() => {
                  const text = `Panel URL: ${credentials.panelUrl}\nUsername: ${credentials.panelUsername}\nPassword: ${credentials.panelPassword}\nDurasi: 28 Hari\nGaransi: 15 Hari`;
                  navigator.clipboard.writeText(text);
                  showToast('Kredensial berhasil disalin!');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Kredensial</span>
              </button>
              <button 
                type="button"
                onClick={() => {
                  setIsSuccessModalOpen(false);
                  router.push('/dashboard');
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-bold transition-colors cursor-pointer"
              >
                Tutup & Buka Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-950 text-white text-[9px] font-bold rounded-xl shadow-2xl flex items-center gap-2 uppercase tracking-wide border border-slate-800 animate-fade-in max-w-sm text-center">
          <Info className="w-4.5 h-4.5 text-indigo-400 shrink-0 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
