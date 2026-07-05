/* Created by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Server, 
  MessageSquare, 
  LogOut, 
  User, 
  ShieldCheck, 
  ArrowRight,
  Plus,
  Loader2,
  Mail,
  HardDrive,
  Menu,
  X,
  Wallet,
  CreditCard,
  HelpCircle,
  Settings,
  History,
  ShieldAlert,
  MapPin,
  Home,
  Phone,
  KeyRound,
  Briefcase,
  Cpu,
  FileText,
  Map
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  
  const [user, setUser] = useState<any>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('session_user');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          return null;
        }
      }
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState(() => {
    if (typeof window !== 'undefined') {
      return !localStorage.getItem('session_user');
    }
    return true;
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Verification System States
  const [verifyFullname, setVerifyFullname] = useState('');
  const [verifyNik, setVerifyNik] = useState('');
  const [verifyProvince, setVerifyProvince] = useState('');
  const [verifyCity, setVerifyCity] = useState('');
  const [verifyAddress, setVerifyAddress] = useState('');
  const [verifyPhone, setVerifyPhone] = useState('');
  const [verifyOccupation, setVerifyOccupation] = useState('');
  const [verifyPurpose, setVerifyPurpose] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [verificationStep, setVerificationStep] = useState<'form' | 'otp'>('form');
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [verificationSuccess, setVerificationSuccess] = useState('');
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('session_user');
      if (!storedUser) {
        router.push('/login');
      } else {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed && parsed.id) {
            fetch(`/api/user/profile?id=${parsed.id}`)
              .then(res => res.json())
              .then(data => {
                if (data.success && data.user) {
                  setUser(data.user);
                  setVerifyFullname(data.user.fullname || '');
                  setVerifyNik(data.user.nik || '');
                  setVerifyProvince(data.user.province || '');
                  setVerifyCity(data.user.city || '');
                  setVerifyAddress(data.user.address || '');
                  setVerifyPhone(data.user.phone || '');
                  setVerifyOccupation(data.user.occupation || '');
                  setVerifyPurpose(data.user.purpose || '');
                  setVerifyEmail(data.user.email || '');
                }
              })
              .catch(err => console.error('Error loading profile:', err));
          }
        } catch (e) {
          // ignore
        }
      }
    }
  }, [router]);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('session_user');
    }
    // Also trigger the API logout to clear cookies if any
    try {
      await fetch('/api/auth/logout', { method: 'GET' });
    } catch (err) {
      // ignore
    }
    router.push('/login');
  };

  const handleSendVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !verifyFullname.trim() ||
      !verifyNik.trim() ||
      !verifyProvince.trim() ||
      !verifyCity.trim() ||
      !verifyAddress.trim() ||
      !verifyPhone.trim() ||
      !verifyOccupation.trim() ||
      !verifyPurpose.trim() ||
      !verifyEmail.trim()
    ) {
      setVerificationError('Silakan isi seluruh formulir profil Anda dengan lengkap dan benar.');
      return;
    }

    if (verifyNik.trim().length !== 16 || !/^\d+$/.test(verifyNik.trim())) {
      setVerificationError('Nomor NIK harus tepat 16 digit angka.');
      return;
    }

    setIsSendingCode(true);
    setVerificationError('');
    setVerificationSuccess('');
    setSimulatedCode(null);

    try {
      const response = await fetch('/api/auth/verify/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          fullname: verifyFullname,
          nik: verifyNik,
          province: verifyProvince,
          city: verifyCity,
          address: verifyAddress,
          phone: verifyPhone,
          occupation: verifyOccupation,
          purpose: verifyPurpose,
          email: verifyEmail
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengirimkan kode verifikasi.');
      }

      setVerificationSuccess(data.message || 'Data profil Anda valid! Kode verifikasi telah dikirim ke email Anda.');
      setVerificationStep('otp');
      if (data.simulation && data.simulatedCode) {
        setSimulatedCode(data.simulatedCode);
      }
    } catch (err: any) {
      setVerificationError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleConfirmVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode.trim()) {
      setVerificationError('Silakan masukkan kode verifikasi 6 digit.');
      return;
    }
    setIsConfirming(true);
    setVerificationError('');
    setVerificationSuccess('');

    try {
      const response = await fetch('/api/auth/verify/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          code: verifyCode
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Kode verifikasi salah atau kedaluwarsa.');
      }

      setVerificationSuccess(data.message || 'Akun Anda berhasil diverifikasi!');
      
      // Fetch latest profile & update local storage
      const profileRes = await fetch(`/api/user/profile?id=${user.id}`);
      const profileData = await profileRes.json();
      if (profileData.success && profileData.user) {
        setUser(profileData.user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('session_user', JSON.stringify(profileData.user));
        }
      }

      // Reset states
      setVerificationStep('form');
      setVerifyCode('');
      setSimulatedCode(null);
      showToast('Verifikasi sukses! Akun Anda telah aktif sepenuhnya.');
    } catch (err: any) {
      setVerificationError(err.message || 'Verifikasi gagal.');
    } finally {
      setIsConfirming(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-xs font-bold text-slate-500 tracking-wider">MEMUAT KONSOL...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            {/* Left controls: Hamburger + Logo */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                aria-label="Open menu"
                id="hamburger-menu-btn"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>

              <Link href="/" prefetch={false} className="flex items-center gap-1.5 hover:opacity-90 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-7 h-7 rounded-lg object-cover border border-slate-200 shadow-xs shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col">
                  <span className="text-[10px] font-extrabold tracking-tight text-slate-950 uppercase leading-none">
                    Orbit Cloud
                  </span>
                  <span className="text-[7px] font-bold text-blue-600 uppercase tracking-widest mt-0.5">
                    Client Portal
                  </span>
                </div>
              </Link>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 rounded-lg">
                <User className="w-3 h-3 text-slate-500" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-extrabold text-slate-800 leading-none">{user.fullname}</span>
                  <span className="text-[7px] font-bold text-slate-500 mt-0.5">{user.email}</span>
                </div>
              </div>

              <button 
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-extrabold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all border border-transparent hover:border-red-100 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>KELUAR</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="max-w-2xl mx-auto px-4 py-5 flex-grow w-full flex flex-col gap-5">
        {/* Profile Card & Info */}
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-wider">Data Pengguna</span>
              <h2 className="text-sm font-bold text-slate-950 leading-tight">{user.fullname}</h2>
              <div className="flex items-center gap-2 text-[9px] text-slate-500 font-medium mt-0.5">
                <span className="flex items-center gap-0.5">
                  <Mail className="w-2.5 h-2.5 text-slate-400" />
                  <span>{user.email}</span>
                </span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span>ID Akun: #{user.id || 'N/A'}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:items-end gap-1.5 self-start sm:self-center">
            {user.verified ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-[7px] font-extrabold text-emerald-700 uppercase tracking-wider flex items-center gap-1 shadow-xs">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>AKUN TERVERIFIKASI</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-red-50 border border-red-100 text-[7px] font-extrabold text-red-700 uppercase tracking-wider flex items-center gap-1 shadow-xs animate-pulse">
                <ShieldAlert className="w-2.5 h-2.5 text-red-600" />
                <span>BELUM TERVERIFIKASI</span>
              </span>
            )}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-blue-50/50 border border-blue-100/80 rounded-lg px-2 py-1">
                <Wallet className="w-3.5 h-3.5 text-blue-600" />
                <div className="flex flex-col">
                  <span className="text-[7px] font-extrabold text-blue-600 uppercase tracking-widest leading-none">Saldo Akun</span>
                  <span className="text-xs font-black text-slate-950 mt-1 leading-none">
                    Rp {(user.balance ?? 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => router.push('/dashboard/history')}
                className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-lg text-[9px] font-extrabold text-slate-700 transition-colors cursor-pointer flex items-center gap-1"
                id="quick-history-btn"
              >
                <History className="w-3 h-3" />
                <span>Riwayat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Action Title */}
        <div className="flex flex-col gap-1">
          <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Layanan Komputasi & Hosting</h3>
          <p className="text-[9px] text-slate-600 font-medium leading-relaxed">
            Pilih dan aktifkan infrastruktur Anda dalam hitungan detik. Semua server kami berjalan di atas platform SSD NVMe murni dengan jaminan kestabilan penuh.
          </p>
        </div>

        {/* Services Showcase Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto w-full">
          {/* VPS Hosting */}
          <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs hover:border-blue-300 transition-all hover:shadow-xs flex flex-col gap-3" id="vps-hosting-card">
            <div className="flex justify-between items-start">
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Server className="w-4 h-4" />
              </div>
              <span className="px-1.5 py-0.5 bg-blue-50 border border-blue-100 text-[7px] font-bold text-blue-700 rounded-full">
                MULAI Rp 35k
              </span>
            </div>
            <div>
              <h4 className="text-[11px] font-extrabold text-slate-950">Virtual Private Server</h4>
              <p className="text-[9px] text-slate-500 mt-0.5 leading-relaxed font-medium">
                Akses root penuh, virtualisasi KVM murni, dan dedicated IP publik untuk web app Anda.
              </p>
            </div>
            <button 
              onClick={() => {
                if (!user.verified) {
                  showToast('Akses ditolak: Silakan verifikasi akun Anda terlebih dahulu.');
                  document.getElementById('verification-section')?.scrollIntoView({ behavior: 'smooth' });
                  return;
                }
                showToast('Inisialisasi pemesanan VPS...');
              }}
              className="mt-2 w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-extrabold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Beli VPS Baru</span>
            </button>
          </div>
 
          {/* Bot Hosting */}
          <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs hover:border-teal-300 transition-all hover:shadow-xs flex flex-col gap-3" id="bot-hosting-card">
            <div className="flex justify-between items-start">
              <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="px-1.5 py-0.5 bg-teal-50 border border-teal-100 text-[7px] font-bold text-teal-700 rounded-full">
                MULAI Rp 25k
              </span>
            </div>
            <div>
              <h4 className="text-[11px] font-extrabold text-slate-950">Bot Hosting Runtime</h4>
              <p className="text-[9px] text-slate-500 mt-0.5 leading-relaxed font-medium">
                Runtime khusus Node.js & Python terisolasi untuk bot WhatsApp, Discord, & Telegram Anda.
              </p>
            </div>
            <button 
              onClick={() => {
                if (!user.verified) {
                  showToast('Akses ditolak: Silakan verifikasi akun Anda terlebih dahulu.');
                  document.getElementById('verification-section')?.scrollIntoView({ behavior: 'smooth' });
                  return;
                }
                showToast('Inisialisasi deployment bot...');
              }}
              className="mt-2 w-full py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-[9px] font-extrabold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Deploy Bot Baru</span>
            </button>
          </div>
        </div>
 
        {/* Active Services - Honest Clean UI */}
        <div className="flex flex-col gap-2" id="active-services-section">
          <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Layanan Aktif Anda</h3>
          
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col items-center text-center gap-2">
            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <HardDrive className="w-4.5 h-4.5" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-[11px] font-extrabold text-slate-950">Belum Ada Layanan Aktif</h4>
              <p className="text-[9px] text-slate-500 leading-normal max-w-sm font-medium">
                Anda belum berlangganan layanan komputasi apa pun saat ini. Mulailah dengan membuat VPS baru atau mendeploy bot runtime baru Anda.
              </p>
            </div>
            <button 
              onClick={() => {
                if (!user.verified) {
                  showToast('Akses ditolak: Silakan verifikasi akun Anda terlebih dahulu.');
                  document.getElementById('verification-section')?.scrollIntoView({ behavior: 'smooth' });
                  return;
                }
                showToast('Membuka katalog paket...');
              }}
              className="mt-1 px-3 py-1 text-[9px] font-extrabold text-blue-600 hover:text-white border border-blue-200 hover:bg-blue-600 hover:border-blue-600 rounded-lg transition-all inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Jelajahi Katalog Paket</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        {/* Verification System Section */}
        {!user.verified ? (
          <div className="bg-white border border-red-200 rounded-xl p-4 shadow-xs flex flex-col gap-3 scroll-mt-6" id="verification-section">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h4 className="text-[10px] font-extrabold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                  Verifikasi Akun Diperlukan (Gmail OTP)
                </h4>
                <p className="text-[9px] text-slate-500 leading-relaxed font-semibold">
                  Silakan isi data profile dan verifikasi akun Anda di bawah ini agar semua fitur top-up dan sewa server aktif sepenuhnya.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              {verificationError && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-red-50 border border-red-100 text-[9px] font-semibold text-red-600 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0 animate-ping" />
                  <span>{verificationError}</span>
                </div>
              )}
              {verificationSuccess && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100 text-[9px] font-semibold text-emerald-700 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full shrink-0 animate-pulse" />
                  <span>{verificationSuccess}</span>
                </div>
              )}

              {/* Step 1: Fill Profile Form */}
              {verificationStep === 'form' ? (
                <form onSubmit={handleSendVerifyCode} className="space-y-3.5">
                  <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-[9px] font-semibold text-blue-700 flex flex-col gap-1">
                    <span className="font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Sistem Analisis AI Otomatis Aktif</span>
                    </span>
                    <span>Semua data wajib diisi secara valid dan akurat sesuai KTP. Sistem AI Claude-3.5-Haiku akan memverifikasi keaslian data Anda secara realtime. Data fiktif atau asal-asalan akan langsung ditolak otomatis.</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Full Name */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Nama Lengkap (Sesuai KTP)</label>
                      <div className="relative">
                        <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyFullname}
                          onChange={(e) => setVerifyFullname(e.target.value)}
                          placeholder="Nama lengkap sesuai kartu identitas"
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                          required
                        />
                      </div>
                    </div>

                    {/* NIK */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Nomor NIK KTP (16 Digit)</label>
                      <div className="relative">
                        <FileText className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          maxLength={16}
                          value={verifyNik}
                          onChange={(e) => setVerifyNik(e.target.value.replace(/\D/g, ''))}
                          placeholder="Contoh: 3174012345678901"
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Province */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Provinsi</label>
                      <div className="relative">
                        <Map className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyProvince}
                          onChange={(e) => setVerifyProvince(e.target.value)}
                          placeholder="Provinsi tempat tinggal"
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                          required
                        />
                      </div>
                    </div>

                    {/* City */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Kota / Kabupaten</label>
                      <div className="relative">
                        <MapPin className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyCity}
                          onChange={(e) => setVerifyCity(e.target.value)}
                          placeholder="Kota domisili"
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                          required
                        />
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Nomor HP / WhatsApp</label>
                      <div className="relative">
                        <Phone className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="tel"
                          value={verifyPhone}
                          onChange={(e) => setVerifyPhone(e.target.value)}
                          placeholder="Contoh: 08123456789"
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Alamat Lengkap (Sesuai KTP)</label>
                    <div className="relative">
                      <Home className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={verifyAddress}
                        onChange={(e) => setVerifyAddress(e.target.value)}
                        placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kelurahan"
                        className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Occupation */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Pekerjaan / Jabatan</label>
                      <div className="relative">
                        <Briefcase className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyOccupation}
                          onChange={(e) => setVerifyOccupation(e.target.value)}
                          placeholder="Contoh: Karyawan Swasta, Mahasiswa, dll"
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                          required
                        />
                      </div>
                    </div>

                    {/* Active Email */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Email Aktif (Menerima OTP)</label>
                      <div className="relative">
                        <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="email"
                          value={verifyEmail}
                          onChange={(e) => setVerifyEmail(e.target.value)}
                          placeholder="Email aktif untuk menerima OTP"
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Purpose */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Alasan Penggunaan Orbit Cloud</label>
                    <div className="relative">
                      <Cpu className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={verifyPurpose}
                        onChange={(e) => setVerifyPurpose(e.target.value)}
                        placeholder="Contoh: Hosting website portfolio, Server VPN pribadi, Deploy bot Node.js"
                        className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingCode}
                    className="w-full mt-2 py-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white text-[9px] font-extrabold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isSendingCode ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>MENGANALISIS DATA DENGAN AI & MENGIRIM OTP...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>KIRIM DATA & OTP VERIFIKASI (ANALISIS AI)</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* Step 2: Input Verification Code */
                <form onSubmit={handleConfirmVerifyCode} className="space-y-3">
                  <div className="flex flex-col gap-1 max-w-xs mx-auto text-center">
                    <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                      Masukkan 6 Digit Kode OTP
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="XXXXXX"
                      className="w-full text-center py-2 bg-slate-50 border-2 border-slate-200 focus:bg-white focus:border-blue-500 text-sm font-black tracking-[0.5em] pl-[0.5em] rounded-lg outline-none transition-all text-slate-950"
                      required
                    />
                    <p className="text-[8px] text-slate-500 font-semibold leading-relaxed mt-1.5">
                      Kode dikirim ke <span className="text-slate-900 font-bold">{verifyEmail}</span>. Silakan periksa kotak masuk atau folder spam Anda.
                    </p>
                  </div>

                  {simulatedCode && (
                    <div className="max-w-xs mx-auto bg-amber-50 border border-amber-100 rounded-lg p-2.5 text-center flex flex-col gap-1 mt-1">
                      <span className="text-[7px] font-extrabold text-amber-700 uppercase tracking-wider">SANDBOX SIMULATION</span>
                      <span className="text-[10px] font-bold text-slate-700">
                        Gunakan kode simulasi berikut untuk verifikasi instan:
                      </span>
                      <span className="text-sm font-black text-amber-800 tracking-wider">
                        {simulatedCode}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 max-w-xs mx-auto mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVerificationStep('form');
                        setVerificationError('');
                        setVerificationSuccess('');
                        setSimulatedCode(null);
                      }}
                      className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-250 border border-slate-200 text-slate-700 text-[9px] font-extrabold rounded-lg transition-colors cursor-pointer text-center"
                    >
                      KEMBALI
                    </button>
                    <button
                      type="submit"
                      disabled={isConfirming || verifyCode.length !== 6}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-[9px] font-extrabold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {isConfirming ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>VERIFIKASI...</span>
                        </>
                      ) : (
                        <span>KONFIRMASI OTP</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Show a beautiful panel with AI-verified details if they are verified */
          <div className="bg-white border border-emerald-200 rounded-xl p-5 shadow-xs flex flex-col gap-4 scroll-mt-6" id="verification-section">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h4 className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  Akun Anda Terverifikasi AI (Claude-3.5-Haiku)
                </h4>
                <p className="text-[9px] text-slate-500 leading-relaxed font-semibold">
                  Semua data identitas Anda telah divalidasi secara real-time dan dinyatakan valid 100% oleh sistem analisis AI kami.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
                {/* Full Name */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Nama Lengkap Sesuai KTP</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.fullname}</span>
                </div>

                {/* NIK */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Nomor NIK KTP (Terproteksi)</span>
                  <span className="text-[10px] font-mono font-extrabold text-slate-900">
                    {user.nik ? `${user.nik.substring(0, 6)}**********${user.nik.substring(12)}` : 'Terverifikasi'}
                  </span>
                </div>

                {/* Province & City */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Provinsi & Kota Domisili</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.province || 'DKI Jakarta'}, {user.city}</span>
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Nomor HP / WhatsApp</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.phone}</span>
                </div>

                {/* Occupation */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Pekerjaan</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.occupation || 'Profesional'}</span>
                </div>

                {/* Active Email */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Email Terverifikasi</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.email}</span>
                </div>
              </div>

              {/* Purpose */}
              <div className="flex flex-col gap-0.5 mt-3.5 pt-3 border-t border-slate-50">
                <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Tujuan Penggunaan Orbit Cloud</span>
                <span className="text-[10px] font-extrabold text-slate-800 italic">&quot;{user.purpose || 'Deployment and Server hosting.'}&quot;</span>
              </div>

              {/* AI Report Logs */}
              {user.verification_analysis && (
                <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-col gap-2">
                  <span className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Laporan Analisis Validasi Claude AI
                  </span>
                  <div className="text-[9px] text-slate-600 font-semibold leading-relaxed whitespace-pre-wrap max-h-32 overflow-y-auto pr-1">
                    {user.verification_analysis}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-slate-400 mt-auto">
        <div className="max-w-2xl mx-auto px-4">
          <p className="text-[8px] font-medium text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {/* Black Elegant Sidebar Drawer with Backdrop */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex" id="sidebar-drawer-container">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
            id="sidebar-backdrop"
          />

          {/* Drawer Content */}
          <div className="relative flex flex-col w-72 max-w-[85vw] h-full bg-slate-950 text-slate-100 shadow-2xl transition-transform duration-300 transform translate-x-0 z-10" id="sidebar-drawer-content">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-7 h-7 rounded-lg object-cover border border-slate-800 shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold tracking-tight text-white uppercase leading-none">
                    Orbit Cloud
                  </span>
                  <span className="text-[7px] font-bold text-blue-400 uppercase tracking-widest mt-0.5">
                    CONSOLE MENU
                  </span>
                </div>
              </div>

              {/* Close Button */}
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                aria-label="Close menu"
                id="close-sidebar-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Summary in Sidebar */}
            <div className="p-4 bg-slate-900/60 border-b border-slate-800/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 border border-slate-700">
                <User className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-white truncate">{user.fullname}</span>
                <span className="text-[9px] font-medium text-slate-400 truncate">{user.email}</span>
              </div>
            </div>

            {/* Sidebar Navigation Items */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              <div className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider px-2.5 pb-2">
                Menu Utama
              </div>
              
              {/* Top Up Item */}
              <button
                onClick={() => {
                  router.push('/dashboard/topup');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-200 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
                id="menu-item-topup"
              >
                <div className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <span>Isi Saldo / Top Up</span>
                </div>
                <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  PROMO
                </span>
              </button>

              {/* VPS Hosting Item */}
              <button
                onClick={() => {
                  showToast('Mengakses Virtual Private Server...');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-vps"
              >
                <Server className="w-4 h-4 text-blue-400" />
                <span>Virtual Private Server</span>
              </button>

              {/* Bot Hosting Item */}
              <button
                onClick={() => {
                  showToast('Mengakses Bot Hosting Runtime...');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-bot"
              >
                <MessageSquare className="w-4 h-4 text-teal-400" />
                <span>Bot Hosting Runtime</span>
              </button>

              <div className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider px-2.5 pt-4 pb-2">
                Billing & Bantuan
              </div>

              {/* Riwayat Transaksi */}
              <button
                onClick={() => {
                  router.push('/dashboard/history');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-billing"
              >
                <History className="w-4 h-4 text-slate-400" />
                <span>Riwayat Top Up</span>
              </button>

              {/* Dukungan Tiket */}
              <button
                onClick={() => {
                  showToast('Membuka pusat bantuan...');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-support"
              >
                <HelpCircle className="w-4 h-4 text-slate-400" />
                <span>Tiket Dukungan</span>
              </button>

              {/* Pengaturan Akun */}
              <button
                onClick={() => {
                  router.push('/dashboard/settings');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-settings"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Pengaturan Akun</span>
              </button>
            </nav>

            {/* Sidebar Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/80">
              <button
                onClick={handleLogout}
                className="w-full py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 text-[10px] font-extrabold rounded-xl border border-red-500/20 hover:border-red-500/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                id="sidebar-logout-btn"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>LOGOUT AKUN</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-950 border border-slate-800 text-white text-[10px] font-extrabold rounded-xl shadow-lg flex items-center gap-2 animate-fade-in" id="toast-message-container">
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
