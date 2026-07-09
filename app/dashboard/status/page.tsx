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
  Map,
  Bell,
  CheckCircle,
  Clock
} from 'lucide-react';

export default function StatusAccountPage() {
  const router = useRouter();
  
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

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

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const [countdown, setCountdown] = useState(60);
  const [progressPercent, setProgressPercent] = useState(0);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const loadProfileAndNotifications = async (userId: number) => {
    try {
      const profileRes = await fetch(`/api/user/profile?id=${userId}`);
      const profileData = await profileRes.json();
      if (profileData.success && profileData.user) {
        setUser(profileData.user);
        localStorage.setItem('session_user', JSON.stringify(profileData.user));
        
        setVerifyFullname(profileData.user.fullname || '');
        setVerifyNik(profileData.user.nik || '');
        setVerifyProvince(profileData.user.province || '');
        setVerifyCity(profileData.user.city || '');
        setVerifyAddress(profileData.user.address || '');
        setVerifyPhone(profileData.user.phone || '');
        setVerifyOccupation(profileData.user.occupation || '');
        setVerifyPurpose(profileData.user.purpose || '');
        setVerifyEmail(profileData.user.email || '');
      }

      const notifRes = await fetch(`/api/user/notifications?userId=${userId}`);
      const notifData = await notifRes.json();
      if (notifData.success && notifData.notifications) {
        setNotifications(notifData.notifications);
        const unread = notifData.notifications.filter((n: any) => n.is_read === 0).length;
        setUnreadNotifCount(unread);
      }
    } catch (err) {
      console.error(err);
    }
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
            setTimeout(() => {
              loadProfileAndNotifications(parsed.id).then(() => {
                setIsLoading(false);
              });
            }, 0);
          }
        } catch (e) {
          setTimeout(() => {
            setIsLoading(false);
          }, 0);
        }
      }
    }
  }, [router]);

  useEffect(() => {
    if (!user || user.verification_status !== 'pending') return;

    const interval = setInterval(() => {
      if (user && user.id) {
        fetch(`/api/user/profile?id=${user.id}`)
          .then(res => res.json())
          .then(data => {
            if (data.success && data.user) {
              setUser(data.user);
              localStorage.setItem('session_user', JSON.stringify(data.user));

              if (data.user.verification_status !== 'pending') {
                loadProfileAndNotifications(data.user.id);
                showToast(data.user.verification_status === 'approved' ? 'Akun Anda berhasil diverifikasi!' : 'Verifikasi akun Anda ditolak.');
              }
            }
          })
          .catch(err => console.error(err));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!user || user.verification_status !== 'pending' || !user.verification_submitted_at) return;

    const submittedTime = Number(user.verification_submitted_at);
    const seed = (submittedTime % 1000) + (user.id * 17);
    const requiredDuration = 180000 + (seed % 121) * 1000;

    const timer = setInterval(() => {
      const elapsed = Date.now() - submittedTime;
      const remainingSeconds = Math.max(0, Math.ceil((requiredDuration - elapsed) / 1000));
      setCountdown(remainingSeconds);
      setProgressPercent(Math.min(100, Math.floor((elapsed / requiredDuration) * 100)));
    }, 1000);

    return () => clearInterval(timer);
  }, [user]);

  const handleMarkNotificationsRead = async () => {
    if (!user || unreadNotifCount === 0) return;
    try {
      const response = await fetch('/api/user/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (response.ok) {
        setUnreadNotifCount(0);
        const updated = notifications.map(n => ({ ...n, is_read: 1 }));
        setNotifications(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('session_user');
    }
    try {
      await fetch('/api/auth/logout', { method: 'GET' });
    } catch (err) {}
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

      setVerificationSuccess(data.message || 'Email Anda berhasil diverifikasi!');
      
      const profileRes = await fetch(`/api/user/profile?id=${user.id}`);
      const profileData = await profileRes.json();
      if (profileData.success && profileData.user) {
        setUser(profileData.user);
        localStorage.setItem('session_user', JSON.stringify(profileData.user));
      }

      setVerificationStep('form');
      setVerifyCode('');
      setSimulatedCode(null);
      showToast('Data berhasil dikirim untuk audit AI.');
    } catch (err: any) {
      setVerificationError(err.message || 'Verifikasi gagal.');
    } finally {
      setIsConfirming(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50/90 flex flex-col justify-center items-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-[10px] font-bold text-slate-500 tracking-wide">MEMUAT STATUS…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/90 text-slate-900 font-sans flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto px-3.5">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="hamburger-menu-btn"
              >
                <Menu className="w-3.5 h-3.5" />
              </button>

              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-6 h-6 rounded-md object-cover border border-slate-200 shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-[11px] font-bold tracking-tight text-slate-900">
                    Orbit Cloud
                  </span>
                  <span className="text-[8px] font-semibold text-slate-500 mt-0.5">
                    Client Portal
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (!isNotificationOpen) {
                    handleMarkNotificationsRead();
                  }
                }}
                className="relative p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="bell-notification-btn"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-indigo-600 rounded-full ring-2 ring-white" />
                )}
              </button>

              <div className="hidden sm:flex items-center gap-1.5 pl-2 pr-2.5 py-1 bg-white/70 border border-slate-200/80 rounded-full shadow-sm shadow-slate-200/40">
                <div className="w-4.5 h-4.5 rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center">
                  <User className="w-2.5 h-2.5 text-white" />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-[9.5px] font-bold text-slate-800">{user.fullname}</span>
                  <span className="text-[8px] font-medium text-slate-500 mt-0.5">{user.email}</span>
                </div>
              </div>

              <button 
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[9.5px] font-bold text-slate-600 hover:text-red-600 hover:bg-red-50/80 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {isNotificationOpen && (
        <div className="max-w-2xl mx-auto w-full px-3.5 relative">
          <div className="absolute right-3.5 top-2 z-50 w-72 bg-white/90 backdrop-blur-sm border border-slate-200/70 rounded-2xl shadow-2xl shadow-slate-300/30 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
              <span className="text-[10px] font-bold text-slate-900 flex items-center gap-1.5">
                <Bell className="w-3 h-3 text-indigo-600" />
                Aktivitas & Notifikasi
              </span>
              <button 
                onClick={() => setIsNotificationOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-7 text-[9.5px] font-semibold text-slate-500">
                  Belum ada aktivitas terekam.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className="p-2.5 rounded-xl border border-slate-200/50 bg-slate-50/70 text-[9.5px] leading-relaxed"
                  >
                    <div className="flex justify-between items-start mb-1 gap-2">
                      <span className={`font-bold text-[8.5px] ${
                        notif.type === 'success' ? 'text-emerald-600' : notif.type === 'error' ? 'text-red-600' : 'text-indigo-600'
                      }`}>
                        {notif.title}
                      </span>
                      <span className="text-[8px] text-slate-500 shrink-0">
                        {new Date(notif.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="font-medium text-slate-600">{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-2xl mx-auto px-3.5 py-5 flex-grow w-full flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-sm font-black text-slate-900 tracking-tight">Status Akun Lengkap</h1>
          <p className="text-[9.5px] text-slate-500 font-medium leading-relaxed">
            Halaman audit identitas dan status validasi akun Orbit Cloud Anda.
          </p>
        </div>

        {user.verification_status === 'pending' ? (
          <div className="bg-white/90 backdrop-blur-sm border border-blue-200/60 shadow-xl shadow-slate-300/20 rounded-2xl p-5 flex flex-col gap-4 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 border border-blue-100/30 flex items-center justify-center text-white mx-auto shadow-md shadow-blue-500/20">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
            <div className="space-y-1 max-w-md mx-auto text-center">
              <h2 className="text-xs font-extrabold text-blue-800 uppercase tracking-wider">Audit & Verifikasi Akun Berjalan</h2>
              <p className="text-[9.5px] text-slate-500 leading-relaxed font-medium">
                Sistem Audit AI Haiku sedang melakukan analisis kepatuhan dan validasi keaslian data profil Anda secara berkala.
              </p>
            </div>

            <div className="max-w-xs mx-auto w-full bg-slate-100/80 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-1000" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between items-center max-w-xs mx-auto w-full text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">
              <span>{progressPercent}% SELESAI</span>
              <span>{Math.floor(countdown / 60)}M {countdown % 60}S TERSISA</span>
            </div>

            <div className="max-w-md mx-auto w-full bg-white/70 backdrop-blur-sm border border-slate-200/60 rounded-2xl p-3.5 text-left space-y-2.5 shadow-sm shadow-slate-200/30">
              <div className="flex items-center gap-2 border-b border-slate-200/60 pb-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span className="text-[9px] font-extrabold text-slate-800 uppercase tracking-wider">PROSES AUDIT AKUN MULTI-STAGE</span>
              </div>
              <div className="space-y-2.5">
                <div className={`flex gap-2.5 items-start ${progressPercent < 33 ? 'opacity-100' : 'opacity-55'}`}>
                  <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] font-black shrink-0 ${progressPercent < 33 ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/30' : 'bg-slate-200 text-slate-600'}`}>1</div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-extrabold text-slate-800">TAHAP 1: Verifikasi Integritas Data & Identifikasi NIK</span>
                    <span className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-0.5">Sistem memvalidasi format struktur NIK (16-digit) dan memeriksa kecocokan wilayah administratif Indonesia secara menyeluruh.</span>
                  </div>
                </div>

                <div className={`flex gap-2.5 items-start ${progressPercent >= 33 && progressPercent < 67 ? 'opacity-100' : 'opacity-55'}`}>
                  <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] font-black shrink-0 ${progressPercent >= 33 && progressPercent < 67 ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/30' : 'bg-slate-200 text-slate-600'}`}>2</div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-extrabold text-slate-800">TAHAP 2: Analisis Lokasi & Kecocokan Wilayah Administratif</span>
                    <span className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-0.5">Sistem mencocokkan silang keselarasan nama lengkap, wilayah provinsi, kota domisili, dan nomor WhatsApp aktif.</span>
                  </div>
                </div>

                <div className={`flex gap-2.5 items-start ${progressPercent >= 67 ? 'opacity-100' : 'opacity-55'}`}>
                  <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] font-black shrink-0 ${progressPercent >= 67 ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/30' : 'bg-slate-200 text-slate-600'}`}>3</div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-extrabold text-slate-800">TAHAP 3: Audit Pola Penggunaan & Validasi Akhir Sistem AI</span>
                    <span className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-0.5">Sistem Audit AI Haiku memverifikasi keaslian deskripsi tujuan penggunaan server guna meminimalkan risiko penyalahgunaan sistem cloud.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-blue-50/60 backdrop-blur-sm border border-blue-200/60 rounded-2xl max-w-md mx-auto text-left flex flex-col gap-1.5 text-[9px] font-medium text-slate-600 leading-normal shadow-sm shadow-blue-500/5">
              <span className="font-extrabold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3 h-3" />
                Langkah Selanjutnya:
              </span>
              <span>1. Halaman ini akan memuat ulang otomatis ketika analisis selesai.</span>
              <span>2. Hasil keputusan audit (Diterima/Ditolak) akan dikirim ke email aktif dan notifikasi Anda.</span>
              <span>3. Keputusan audit AI bersifat final dan terenkripsi aman.</span>
            </div>
          </div>
        ) : user.verified ? (
          <div className="bg-white/90 backdrop-blur-sm border border-emerald-200/60 shadow-xl shadow-slate-300/20 rounded-2xl p-4 flex flex-col gap-3.5 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5" id="verification-section">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-green-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h4 className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  Akun Terverifikasi (Sistem Audit AI Haiku)
                </h4>
                <p className="text-[9.5px] text-slate-500 leading-relaxed font-medium">
                  Semua data identitas Anda telah divalidasi secara real-time dan dinyatakan valid 100% oleh sistem analisis AI kami.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200/60 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Nama Lengkap Sesuai KTP</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.fullname}</span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Nomor NIK KTP (Terproteksi)</span>
                  <span className="text-[10px] font-mono font-extrabold text-slate-900">
                    {user.nik ? `${user.nik.substring(0, 6)}**********${user.nik.substring(12)}` : 'Terverifikasi'}
                  </span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Provinsi & Kota Domisili</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.province || 'DKI Jakarta'}, {user.city}</span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Nomor HP / WhatsApp</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.phone}</span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Pekerjaan</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.occupation || 'Profesional'}</span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Email Terverifikasi</span>
                  <span className="text-[10px] font-extrabold text-slate-900">{user.email}</span>
                </div>
              </div>

              <div className="flex flex-col gap-0.5 mt-3.5 pt-3 border-t border-slate-200/60">
                <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Tujuan Penggunaan Orbit Cloud</span>
                <span className="text-[10px] font-extrabold text-slate-800 italic">&quot;{user.purpose || 'Deployment and Server hosting.'}&quot;</span>
              </div>

              {user.verification_analysis && (
                <div className="mt-4 p-3.5 bg-slate-900/90 backdrop-blur-sm border border-slate-800 rounded-2xl flex flex-col gap-2 shadow-lg shadow-slate-900/20">
                  <span className="text-[8px] font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Laporan Audit & Analisis AI Haiku
                  </span>
                  <div className="text-[8.5px] text-slate-300 font-mono leading-relaxed whitespace-pre-wrap max-h-32 overflow-y-auto pr-1 p-2.5 bg-slate-950/50 rounded-xl border border-slate-800/50">
                    {user.verification_analysis}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white/90 backdrop-blur-sm border border-red-200/60 shadow-xl shadow-slate-300/20 rounded-2xl p-4 flex flex-col gap-3.5 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5" id="verification-section">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center text-white shadow-md shadow-red-500/20 shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h4 className="text-[10px] font-extrabold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                  {user.verification_status === 'rejected' ? 'Verifikasi Akun Ditolak' : 'Verifikasi Akun Diperlukan'}
                </h4>
                <p className="text-[9.5px] text-slate-500 leading-relaxed font-medium">
                  Silakan isi data profile dan verifikasi akun Anda di bawah ini agar semua fitur top-up dan sewa server aktif sepenuhnya.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200/60 pt-3">
              {verificationError && (
                <div className="mb-3.5 px-3.5 py-2 rounded-xl bg-red-50/80 border border-red-200/60 text-[9px] font-semibold text-red-600 flex items-center gap-1.5 backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0 animate-ping" />
                  <span>{verificationError}</span>
                </div>
              )}
              {verificationSuccess && (
                <div className="mb-3.5 px-3.5 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/60 text-[9px] font-semibold text-emerald-700 flex items-center gap-1.5 backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full shrink-0 animate-pulse" />
                  <span>{verificationSuccess}</span>
                </div>
              )}

              {user.verification_status === 'rejected' && user.verification_analysis && (
                <div className="mb-4 p-3.5 bg-red-50/60 backdrop-blur-sm border border-red-200/60 rounded-2xl flex flex-col gap-1.5 text-[9px] font-medium leading-relaxed shadow-sm shadow-red-500/5">
                  <span className="font-extrabold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldAlert className="w-3 h-3" />
                    Catatan Penolakan AI:
                  </span>
                  <p className="text-slate-700">{user.verification_analysis}</p>
                </div>
              )}

              {verificationStep === 'form' ? (
                <form onSubmit={handleSendVerifyCode} className="space-y-3.5">
                  <div className="p-3.5 bg-blue-50/60 backdrop-blur-sm border border-blue-200/60 rounded-2xl text-[9px] font-medium text-blue-700 flex flex-col gap-1 shadow-sm shadow-blue-500/5">
                    <span className="font-extrabold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Sistem Verifikasi AI Aktif</span>
                    </span>
                    <span>Semua data wajib diisi secara valid dan akurat sesuai identitas KTP Anda. Sistem Audit AI Haiku akan menguji validitas informasi secara real-time. Informasi palsu atau fiktif akan langsung ditolak otomatis.</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Nama Lengkap (Sesuai KTP)</label>
                      <div className="relative">
                        <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyFullname}
                          onChange={(e) => setVerifyFullname(e.target.value)}
                          placeholder="Nama lengkap sesuai kartu identitas"
                          className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                          required
                        />
                      </div>
                    </div>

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
                          className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Provinsi</label>
                      <div className="relative">
                        <Map className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyProvince}
                          onChange={(e) => setVerifyProvince(e.target.value)}
                          placeholder="Provinsi tempat tinggal"
                          className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Kota / Kabupaten</label>
                      <div className="relative">
                        <MapPin className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyCity}
                          onChange={(e) => setVerifyCity(e.target.value)}
                          placeholder="Kota domisili"
                          className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Nomor HP / WhatsApp</label>
                      <div className="relative">
                        <Phone className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="tel"
                          value={verifyPhone}
                          onChange={(e) => setVerifyPhone(e.target.value)}
                          placeholder="Contoh: 08123456789"
                          className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Alamat Lengkap (Sesuai KTP)</label>
                    <div className="relative">
                      <Home className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={verifyAddress}
                        onChange={(e) => setVerifyAddress(e.target.value)}
                        placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kelurahan"
                        className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Pekerjaan / Jabatan</label>
                      <div className="relative">
                        <Briefcase className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyOccupation}
                          onChange={(e) => setVerifyOccupation(e.target.value)}
                          placeholder="Contoh: Karyawan Swasta, Mahasiswa, dll"
                          className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Email Aktif Verifikasi</label>
                      <div className="relative">
                        <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="email"
                          value={verifyEmail}
                          onChange={(e) => setVerifyEmail(e.target.value)}
                          placeholder="Email aktif Anda"
                          className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Alasan Penggunaan Orbit Cloud</label>
                    <div className="relative">
                      <Cpu className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={verifyPurpose}
                        onChange={(e) => setVerifyPurpose(e.target.value)}
                        placeholder="Contoh: Hosting website portfolio, Server VPN pribadi, Deploy bot Node.js"
                        className="w-full pl-8 pr-3 py-1.5 bg-white/70 border border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-[10px] font-extrabold rounded-xl outline-none transition-all text-slate-900 shadow-sm shadow-slate-200/30"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingCode}
                    className="w-full mt-2 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 disabled:from-slate-300 disabled:to-slate-300 text-white text-[9px] font-extrabold rounded-xl transition-all duration-200 shadow-md shadow-red-500/20 hover:shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isSendingCode ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>MEMPROSES DATA VERIFIKASI AKUN…</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>VERIFIKASI AKUN SEKARANG</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmVerifyCode} className="space-y-3">
                  <div className="flex flex-col gap-1 max-w-xs mx-auto text-center">
                    <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                      Masukkan 6 Digit Kode Verifikasi
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="XXXXXX"
                      className="w-full text-center py-2.5 bg-white/70 border-2 border-slate-200/70 focus:bg-white/90 focus:border-indigo-400 text-sm font-black tracking-[0.5em] pl-[0.5em] rounded-xl outline-none transition-all text-slate-950 shadow-sm shadow-slate-200/30"
                      required
                    />
                    <p className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-1.5">
                      Kode dikirim ke <span className="text-slate-900 font-bold">{verifyEmail}</span>. Silakan periksa kotak masuk atau folder spam Anda.
                    </p>
                  </div>

                  {simulatedCode && (
                    <div className="max-w-xs mx-auto bg-amber-50/80 backdrop-blur-sm border border-amber-200/60 rounded-2xl p-3 text-center flex flex-col gap-1 shadow-sm shadow-amber-500/10">
                      <span className="text-[7px] font-extrabold text-amber-700 uppercase tracking-wider">SANDBOX SIMULATION</span>
                      <span className="text-[9.5px] font-bold text-slate-700">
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
                      className="flex-1 py-1.5 bg-white/70 hover:bg-slate-100 border border-slate-200/70 text-slate-700 text-[9px] font-extrabold rounded-xl transition-all duration-200 cursor-pointer text-center shadow-sm shadow-slate-200/30"
                    >
                      KEMBALI
                    </button>
                    <button
                      type="submit"
                      disabled={isConfirming || verifyCode.length !== 6}
                      className="flex-1 py-1.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-300 text-white text-[9px] font-extrabold rounded-xl transition-all duration-200 shadow-md shadow-indigo-500/20 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {isConfirming ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>VERIFIKASI…</span>
                        </>
                      ) : (
                        <span>VERIFIKASI SEKARANG</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/60 py-4 text-center mt-auto bg-white/50 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-3.5">
          <p className="text-[8.5px] font-semibold text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex" id="sidebar-drawer-container">
          <div 
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
            id="sidebar-backdrop"
          />

          <div className="relative flex flex-col w-72 max-w-[85vw] h-full bg-slate-950 text-slate-100 shadow-2xl transition-transform duration-300 transform translate-x-0 z-10" id="sidebar-drawer-content">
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

              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                aria-label="Close menu"
                id="close-sidebar-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-900/60 border-b border-slate-800/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                <User className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-white truncate">{user.fullname}</span>
                <span className="text-[9px] font-medium text-slate-400 truncate">{user.email}</span>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              <div className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider px-2.5 pb-2">
                Menu Utama
              </div>
              
              <button
                onClick={() => {
                  router.push('/dashboard');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-main-dashboard"
              >
                <Home className="w-4 h-4 text-blue-400" />
                <span>Dashboard Utama</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/topup');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-350 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
                id="menu-item-topup"
              >
                <div className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <span>Isi Saldo / Top Up</span>
                </div>
                <span className="px-1.5 py-0.5 bg-emerald-50/10 text-emerald-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  PROMO
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/status');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-white bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-status"
              >
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Status Account</span>
              </button>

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

      {toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 bg-slate-900/90 backdrop-blur-sm text-white text-[10px] font-bold rounded-xl shadow-2xl shadow-slate-900/30 flex items-center gap-2" id="toast-message-container">
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
