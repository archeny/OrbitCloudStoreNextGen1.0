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
  Layers,
  Lock,
  Server,
  Wallet,
  AlertCircle,
  ExternalLink,
  Copy,
  X,
  Loader2,
  CheckCircle2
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
    dbCount: '1 DB MySQL',
    category: 'hemat',
  },
  {
    id: 'lite-2',
    name: 'Paket Hemat Pro',
    price: 5000,
    ram: '2 GB',
    cpu: '100%',
    disk: '5 GB NVMe SSD',
    dbCount: '1 DB MySQL',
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
    dbCount: '2 DB MySQL',
    category: 'starter',
  },
  {
    id: 'starter-2',
    name: 'Paket Starter Max',
    price: 12000,
    ram: '4 GB',
    cpu: '150%',
    disk: '10 GB NVMe SSD',
    dbCount: '2 DB MySQL',
    category: 'starter',
  },
  {
    id: 'premium-1',
    name: 'Paket Bisnis Lite',
    price: 18000,
    ram: '6 GB',
    cpu: '200%',
    disk: '15 GB NVMe SSD',
    dbCount: '3 DB MySQL',
    category: 'premium',
  },
  {
    id: 'premium-2',
    name: 'Paket Bisnis Pro',
    price: 25000,
    ram: '8 GB',
    cpu: '250%',
    disk: '20 GB NVMe SSD',
    dbCount: '4 DB MySQL',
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
    dbCount: '5 DB MySQL',
    category: 'premium',
  },
  {
    id: 'premium-4',
    name: 'Paket Ultimate Pro',
    price: 45000,
    ram: '16 GB',
    cpu: '400%',
    disk: '40 GB NVMe SSD',
    dbCount: '5 DB MySQL',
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

// Helper to generate secure random password outside of the component body to satisfy purity rules
const generateRandomPassword = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$';
  let generatedPass = '';
  for (let i = 0; i < 12; i++) {
    generatedPass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return generatedPass;
};

export default function BotNodeJsProductPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState('');
  const [copiedText, setCopiedText] = useState(false);

  // Purchasing Form States
  const [selectedPkg, setSelectedPkg] = useState<BotPackage | null>(null);
  const [serverName, setServerName] = useState('');
  const [serverPassword, setServerPassword] = useState('');
  const [nodeVersion, setNodeVersion] = useState('24');
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<any>(null);

  const fetchUserProfile = async (userId: number) => {
    try {
      const res = await fetch(`/api/user/profile?id=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUserProfile(data.user);
        }
      }
    } catch (e) {
      console.error('Failed to fetch user profile:', e);
    }
  };

  // Authenticate & Load User Session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('session_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          Promise.resolve().then(() => {
            setUser(parsed);
            fetchUserProfile(parsed.id);
          });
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Open Purchasing Modal
  const handleOpenPurchase = (pkg: BotPackage) => {
    if (!user) {
      triggerToast('Silakan masuk (login) terlebih dahulu untuk menyewa server!');
      router.push('/login');
      return;
    }
    
    // Check verification status
    if (userProfile && userProfile.verification_status !== 'approved') {
      triggerToast('Akun Anda belum terverifikasi KYC. Silakan selesaikan KYC di menu Status terlebih dahulu!');
      router.push('/dashboard/status');
      return;
    }

    setSelectedPkg(pkg);
    setServerName(`Bot-${user.username || 'Client'}-${pkg.id}`);
    
    // Generate secure and elegant password
    setServerPassword(generateRandomPassword());
    setNodeVersion('24'); // Default version
    setOrderError('');
    setOrderSuccess(null);
  };

  // Process purchasing automatic creation API
  const handleConfirmOrder = async () => {
    if (!selectedPkg || !serverName) return;
    setIsOrdering(true);
    setOrderError('');
    
    try {
      const response = await fetch('/api/user/purchase-server', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': document.cookie.match(/(?:^|; )csrf_token=([^;]*)/)?.[1] || ''
        },
        body: JSON.stringify({
          packageId: selectedPkg.id,
          serverName,
          serverPassword,
          nodeVersion
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setOrderSuccess(data.credentials);
        // Refresh balance
        if (user) {
          fetchUserProfile(user.id);
        }
      } else {
        setOrderError(data.error || 'Terjadi kesalahan saat membuat server.');
      }
    } catch (err: any) {
      setOrderError(err.message || 'Gagal menghubungi server.');
    } finally {
      setIsOrdering(false);
    }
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
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <Link href="/product" className="flex items-center gap-1.5 hover:opacity-85 transition-opacity">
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
                    Node JS Bot
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-1.5">
              {user ? (
                <div className="flex items-center gap-2">
                  {userProfile && (
                    <div className="flex flex-col text-right leading-none shrink-0">
                      <span className="text-[7px] font-bold text-slate-400 uppercase tracking-wider">Saldo</span>
                      <span className="text-[10px] font-extrabold text-emerald-600">
                        Rp {Number(userProfile.balance).toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}
                  <Link 
                    href="/dashboard"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold text-white bg-[#171717] hover:bg-slate-800 rounded-lg transition-all shadow-sm"
                  >
                    <User className="w-2.5 h-2.5" />
                    <span>Konsol</span>
                  </Link>
                </div>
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
            href="/product" 
            className="self-start inline-flex items-center gap-1 text-[9px] font-bold text-slate-500 hover:text-[#171717] transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Katalog Produk</span>
          </Link>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[7px] font-extrabold rounded-md border border-indigo-100 uppercase tracking-wider">
              Pterodactyl Panel
            </span>
            <span className="px-2 py-0.5 bg-teal-50 text-teal-700 text-[7px] font-extrabold rounded-md border border-teal-100 uppercase tracking-wider">
              99.9% Uptime
            </span>
          </div>
          <h1 className="text-lg font-extrabold tracking-tight text-[#171717] leading-tight mt-1">
            Node JS Bot Hosting Runtime
          </h1>
          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
            Sewa server instan berkapasitas tinggi untuk mendeploy script bot Node.js Anda dengan stabil, lancar, dan aman. Menggunakan storage SSD NVMe murni serta panel Pterodactyl premium untuk mempermudah monitoring.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between border-t border-b border-slate-200/60 py-2.5 mt-1">
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'hemat', label: 'Hemat' },
              { id: 'starter', label: 'Starter' },
              { id: 'premium', label: 'Premium' },
              { id: 'enterprise', label: 'Enterprise' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border transition-all cursor-pointer ${
                  activeCategory === cat.id 
                    ? 'bg-[#171717] text-white border-transparent shadow-sm' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative flex items-center min-w-[130px]">
            <Search className="w-2.5 h-2.5 text-slate-400 absolute left-2" />
            <input 
              type="text" 
              placeholder="Cari..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-6 pr-2 py-0.5 bg-white border border-slate-200 rounded-lg text-[9px] font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <div className="text-center py-8 bg-white border border-slate-200 border-dashed rounded-xl">
            <Layers className="w-5 h-5 text-slate-300 mx-auto mb-1.5" />
            <p className="text-[10px] font-bold text-[#171717]">Tidak ada paket ditemukan</p>
            <p className="text-[9px] text-slate-400 mt-0.5">Ganti filter Anda atau bersihkan pencarian Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredPackages.map((pkg) => (
              <div 
                key={pkg.id}
                className={`relative p-3.5 bg-white border rounded-xl transition-all flex flex-col justify-between shadow-sm ${
                  pkg.isPopular 
                    ? 'border-indigo-500 ring-1 ring-indigo-500/10' 
                    : 'border-slate-200/70 hover:border-slate-350'
                }`}
              >
                {pkg.isPopular && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-indigo-600 text-white text-[6.5px] font-extrabold rounded flex items-center gap-0.5 uppercase tracking-wider">
                    <Flame className="w-2 h-2 text-amber-300 fill-amber-300" />
                    Hot
                  </span>
                )}

                <div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-[11px] font-extrabold text-[#171717]">{pkg.name}</h3>
                    <span className="text-[7.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Sewa Bulanan
                    </span>
                  </div>

                  <div className="flex items-baseline gap-0.5 mt-1 mb-2.5">
                    <span className="text-sm font-extrabold text-[#171717]">
                      Rp {pkg.price.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[8px] font-medium text-slate-400">/ bulan</span>
                  </div>

                  <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
                    <div className="flex items-center gap-1.5 text-[9px] text-slate-600 font-semibold">
                      <Layers className="w-3 h-3 text-indigo-500 shrink-0" />
                      <span>RAM: <strong className="text-[#171717] font-bold">{pkg.ram}</strong></span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] text-slate-600 font-semibold">
                      <Cpu className="w-3 h-3 text-indigo-500 shrink-0" />
                      <span>CPU: <strong className="text-[#171717] font-bold">{pkg.cpu}</strong></span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] text-slate-600 font-semibold">
                      <HardDrive className="w-3 h-3 text-indigo-500 shrink-0" />
                      <span>Storage: <strong className="text-[#171717] font-bold">{pkg.disk}</strong></span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] text-slate-600 font-semibold">
                      <Database className="w-3 h-3 text-indigo-500 shrink-0" />
                      <span>Database: <strong className="text-[#171717] font-bold">{pkg.dbCount}</strong></span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] text-slate-600 font-semibold">
                      <Terminal className="w-3 h-3 text-indigo-500 shrink-0" />
                      <span>Panel: <strong className="text-[#171717] font-bold">Pterodactyl</strong></span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 pt-2 border-t border-slate-50">
                  <button
                    onClick={() => handleOpenPurchase(pkg)}
                    className={`w-full py-1.5 rounded-lg text-[9px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      pkg.isPopular 
                        ? 'bg-[#171717] hover:bg-slate-800 text-white shadow-sm' 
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

        <div className="p-3 bg-[#f8fafc] border border-slate-200/50 rounded-xl mt-2 flex flex-col gap-2">
          <h4 className="text-[10px] font-bold text-slate-800">Kenapa Memilih Bot Runtime Orbit Cloud?</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {[
              'Instan Aktivasi - Langsung aktif begitu pembayaran tervalidasi.',
              'Garansi RAM & CPU dedicated penuh untuk script bot Anda.',
              'Backup Otomatis - Melindungi data script penting Anda.',
              'Pterodactyl Panel Premium - Mudah pantau konsol & kelola file.'
            ].map((text, idx) => (
              <div key={idx} className="flex items-start gap-1 text-[8.5px] text-slate-600 font-medium leading-normal">
                <Check className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Purchasing Modal (Pterodactyl Server Creation Form) */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto flex flex-col relative">
            <header className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Server className="w-4 h-4 text-indigo-600" />
                <h2 className="text-[12px] font-extrabold text-[#171717]">Formulir Sewa Server</h2>
              </div>
              <button 
                onClick={() => setSelectedPkg(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {!orderSuccess ? (
              <div className="p-5 flex flex-col gap-4">
                {/* Package Recap */}
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-extrabold text-[#171717]">{selectedPkg.name}</span>
                    <span className="text-[10px] font-extrabold text-indigo-600">
                      Rp {selectedPkg.price.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[8.5px] text-slate-500 font-semibold">
                    <div className="flex items-center gap-1">
                      <Layers className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>RAM: {selectedPkg.ram}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Cpu className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>CPU: {selectedPkg.cpu}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <HardDrive className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>Disk: {selectedPkg.disk}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Database className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>Database: {selectedPkg.dbCount}</span>
                    </div>
                  </div>
                </div>

                {/* User Balance Check */}
                <div className="flex items-center justify-between p-2 px-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-[9px]">
                  <div className="flex items-center gap-1 text-slate-600 font-bold">
                    <Wallet className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Saldo Anda Saat Ini:</span>
                  </div>
                  <strong className={`font-extrabold ${userProfile && userProfile.balance >= selectedPkg.price ? 'text-emerald-600' : 'text-red-500'}`}>
                    Rp {userProfile ? Number(userProfile.balance).toLocaleString('id-ID') : '0'}
                  </strong>
                </div>

                {/* Balance Insufficient Warning */}
                {userProfile && userProfile.balance < selectedPkg.price && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-[9px] text-red-600 font-medium flex items-start gap-1.5 leading-relaxed">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Saldo Tidak Mencukupi</p>
                      <p className="mt-0.5">Saldo Anda kurang Rp {(selectedPkg.price - userProfile.balance).toLocaleString('id-ID')}. Silakan isi ulang saldo Anda terlebih dahulu.</p>
                      <Link 
                        href="/dashboard/topup"
                        className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-md uppercase tracking-wider text-[7.5px]"
                      >
                        Top Up Saldo
                      </Link>
                    </div>
                  </div>
                )}

                {/* Main Input Forms */}
                {userProfile && userProfile.balance >= selectedPkg.price && (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9.5px] font-extrabold text-slate-600">Nama Server Bot</label>
                      <input 
                        type="text" 
                        placeholder="Nama Server Anda..."
                        value={serverName}
                        onChange={(e) => setServerName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] font-medium focus:outline-none focus:border-indigo-500 transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[9.5px] font-extrabold text-slate-600">Kata Sandi Akses Panel</label>
                        <button 
                          onClick={() => {
                            const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$';
                            let g = '';
                            for (let i = 0; i < 12; i++) g += chars.charAt(Math.floor(Math.random() * chars.length));
                            setServerPassword(g);
                          }}
                          className="text-[8px] font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          Acak Sandi
                        </button>
                      </div>
                      <div className="relative">
                        <input 
                          type="text" 
                          placeholder="Sandi Rahasia..."
                          value={serverPassword}
                          onChange={(e) => setServerPassword(e.target.value)}
                          className="w-full pl-3 pr-8 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                        <Lock className="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[9.5px] font-extrabold text-slate-600">Versi Node.js Runtime</label>
                      <select 
                        value={nodeVersion}
                        onChange={(e) => setNodeVersion(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] font-bold focus:outline-none focus:border-indigo-500 transition-colors"
                      >
                        <option value="18">Node.js 18</option>
                        <option value="20">Node.js 20</option>
                        <option value="22">Node.js 22</option>
                        <option value="24">Node.js 24 (Rekomendasi Default)</option>
                        <option value="25">Node.js 25</option>
                      </select>
                      <p className="text-[8px] text-slate-400 font-semibold mt-0.5">Mendukung setup multi-package npm dan library bot WhatsApp modern.</p>
                    </div>
                  </div>
                )}

                {orderError && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 font-medium text-[9px] rounded-lg flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span>{orderError}</span>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex items-center gap-2 mt-2">
                  <button 
                    type="button"
                    onClick={() => setSelectedPkg(null)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-[#171717] text-[10px] font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  {userProfile && userProfile.balance >= selectedPkg.price && (
                    <button 
                      type="button"
                      disabled={isOrdering || !serverName}
                      onClick={handleConfirmOrder}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-[10px] font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      {isOrdering ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Membuat Server...</span>
                        </>
                      ) : (
                        <span>Beli & Deploy</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Success Receipt and Credentials Details */
              <div className="p-5 flex flex-col gap-4 animate-fade-in">
                <div className="text-center flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-500 mb-2">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-[12px] font-extrabold text-[#171717]">Pembelian & Aktivasi Sukses!</h3>
                  <p className="text-[8.5px] text-slate-400 font-semibold mt-0.5">Server bot telah dideploy dan aktif pada Pterodactyl Panel.</p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex flex-col gap-2">
                  <div className="flex justify-between border-b border-slate-200/50 pb-1.5 text-[9px]">
                    <span className="text-slate-500 font-semibold">Nama Server:</span>
                    <strong className="text-[#171717] font-bold">{orderSuccess.serverName}</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/50 pb-1.5 text-[9px]">
                    <span className="text-slate-500 font-semibold">Spesifikasi Paket:</span>
                    <strong className="text-indigo-600 font-bold">{orderSuccess.packageName}</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/50 pb-1.5 text-[9px]">
                    <span className="text-slate-500 font-semibold">Versi Node.js:</span>
                    <strong className="text-slate-700 font-extrabold">v{orderSuccess.nodeVersion}</strong>
                  </div>
                  <div className="flex justify-between text-[9px]">
                    <span className="text-slate-500 font-semibold">Masa Berlaku:</span>
                    <strong className="text-slate-700 font-bold">{new Date(orderSuccess.expiresAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                  </div>
                </div>

                {/* Panel Access Credentials Box */}
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex flex-col gap-2.5">
                  <h4 className="text-[9.5px] font-extrabold text-[#171717] border-b border-indigo-100/60 pb-1 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-indigo-600" />
                    <span>KREDENSIAL AKSES PANEL</span>
                  </h4>
                  
                  <div className="flex flex-col gap-1.5 text-[9px]">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-semibold">URL Panel:</span>
                      <a 
                        href={orderSuccess.panelUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-indigo-600 font-extrabold hover:underline flex items-center gap-0.5"
                      >
                        <span>stenly.org</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-semibold">Username:</span>
                      <div className="flex items-center gap-1">
                        <strong className="font-mono text-slate-800">{orderSuccess.panelUsername}</strong>
                        <button onClick={() => copyToClipboard(orderSuccess.panelUsername)} className="p-0.5 hover:bg-indigo-100 rounded cursor-pointer">
                          <Copy className="w-2.5 h-2.5 text-slate-400 hover:text-indigo-600" />
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-semibold">Password:</span>
                      <div className="flex items-center gap-1">
                        <strong className="font-mono text-slate-800">{orderSuccess.panelPassword}</strong>
                        <button onClick={() => copyToClipboard(orderSuccess.panelPassword)} className="p-0.5 hover:bg-indigo-100 rounded cursor-pointer">
                          <Copy className="w-2.5 h-2.5 text-slate-400 hover:text-indigo-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-teal-50 border border-teal-100 rounded-lg text-[8.5px] text-teal-700 font-medium leading-relaxed flex items-start gap-1">
                  <Check className="w-3 h-3 text-teal-600 shrink-0 mt-0.5" />
                  <span>Kredensial lengkap ini telah kami kirimkan ke alamat email terdaftar Anda (<strong>{user?.email}</strong>) sebagai bukti tanda terima sah.</span>
                </div>

                <div className="flex flex-col gap-1.5 mt-1">
                  <a 
                    href={orderSuccess.panelUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-full py-2 bg-[#171717] hover:bg-slate-800 text-white text-[10px] font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-1"
                  >
                    <span>Masuk ke Panel Pterodactyl</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button 
                    onClick={() => {
                      setSelectedPkg(null);
                      router.push('/dashboard');
                    }}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-xl transition-all"
                  >
                    Buka Dashboard Layanan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 bg-[#171717] text-white text-[9px] font-bold rounded-lg shadow-xl flex items-center gap-1.5">
          <div className="w-1 h-1 bg-emerald-400 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {copiedText && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 bg-emerald-600 text-white text-[9px] font-bold rounded-lg shadow-xl">
          Berhasil disalin ke papan klip!
        </div>
      )}
    </div>
  );
}
