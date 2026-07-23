/* Created by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus_Jakarta_Sans } from 'next/font/google';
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
  Receipt,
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
  Clock,
  Activity,
  Globe
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export default function StatusAccountPage() {
  const router = useRouter();
  
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [verifyFullname, setVerifyFullname] = useState('');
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
      if (!profileRes.ok || profileRes.status === 401) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }
      const profileData = await profileRes.json();
      if (!profileData.success || !profileData.user) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }
      setUser(profileData.user);
      localStorage.setItem('session_user', JSON.stringify(profileData.user));
      
      setVerifyFullname(profileData.user.fullname || '');
      setVerifyProvince(profileData.user.province || '');
      setVerifyCity(profileData.user.city || '');
      setVerifyAddress(profileData.user.address || '');
      setVerifyPhone(profileData.user.phone || '');
      setVerifyOccupation(profileData.user.occupation || '');
      setVerifyPurpose(profileData.user.purpose || '');
      setVerifyEmail(profileData.user.email || '');

      const notifRes = await fetch(`/api/user/notifications?userId=${userId}`);
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        if (notifData.success && notifData.notifications) {
          setNotifications(notifData.notifications);
          const unread = notifData.notifications.filter((n: any) => n.is_read === 0).length;
          setUnreadNotifCount(unread);
        }
      }
    } catch (err) {
      console.error(err);
      localStorage.removeItem('session_user');
      router.push('/login');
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
              }).catch(() => {
                localStorage.removeItem('session_user');
                router.push('/login');
              });
            }, 0);
          } else {
            localStorage.removeItem('session_user');
            router.push('/login');
          }
        } catch (e) {
          localStorage.removeItem('session_user');
          router.push('/login');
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
    }, 1000);

    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!user || user.verification_status !== 'pending' || !user.verification_submitted_at) return;

    const submittedTime = Number(user.verification_submitted_at);
    const requiredDuration = 3000; // 3 seconds fast AI audit check!

    const timer = setInterval(() => {
      const elapsed = Date.now() - submittedTime;
      const remainingSeconds = Math.max(0, Math.ceil((requiredDuration - elapsed) / 1000));
      setCountdown(remainingSeconds);
      setProgressPercent(Math.min(100, Math.floor((elapsed / requiredDuration) * 100)));
    }, 100);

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
      <div className={`${jakarta.className} min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4`}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span className="text-[10px] font-semibold text-slate-500 tracking-wide">Memuat status…</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${jakarta.className} min-h-screen bg-slate-50/90 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900`}>
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="hamburger-menu-btn"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>

              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-90 transition-opacity">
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

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (!isNotificationOpen) {
                    handleMarkNotificationsRead();
                  }
                }}
                className="relative p-1.5 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="bell-notification-btn"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                )}
              </button>

              <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 rounded-lg">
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

      {isNotificationOpen && (
        <div className="max-w-2xl mx-auto w-full px-4 relative">
          <div className="absolute right-4 top-1 z-50 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-150 pb-2">
              <span className="text-[9px] font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-blue-600" />
                Aktivitas & Notifikasi
              </span>
              <button 
                onClick={() => setIsNotificationOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-6 text-[9px] font-medium text-slate-400">
                  Belum ada aktivitas terekam.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`p-2.5 rounded-lg border text-[9px] leading-relaxed font-semibold transition-all ${
                      notif.type === 'success' 
                        ? 'bg-emerald-50/50 border-emerald-100 text-slate-700' 
                        : notif.type === 'error' 
                        ? 'bg-red-50/50 border-red-100 text-slate-700' 
                        : 'bg-slate-50 border-slate-150 text-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className={`font-extrabold uppercase text-[8px] tracking-wider ${
                        notif.type === 'success' ? 'text-emerald-700' : notif.type === 'error' ? 'text-red-700' : 'text-blue-700'
                      }`}>
                        {notif.title}
                      </span>
                      <span className="text-[7px] text-slate-400">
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

      <main className="max-w-2xl mx-auto px-4 py-5 flex-grow w-full flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-sm font-black text-slate-950 uppercase tracking-tight">Status Akun Lengkap</h1>
          <p className="text-[9px] text-slate-600 font-semibold leading-relaxed">
            Halaman audit identitas dan status validasi akun Orbit Cloud Anda.
          </p>
        </div>

        {user.verification_status === 'pending' ? (
          <div className="bg-white rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.05)] flex flex-col gap-5 text-center transition-all duration-300 hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)]">
            <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mx-auto">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Audit & Verifikasi Akun Berjalan</h2>
              <p className="text-[9.5px] text-slate-500 leading-relaxed font-medium">
                Sistem Audit AI Haiku sedang melakukan analisis kepatuhan dan validasi keaslian data profil Anda secara berkala.
              </p>
            </div>

            <div className="max-w-xs mx-auto w-full bg-slate-100 rounded-full h-2 mt-2 overflow-hidden">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-1000" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between items-center max-w-xs mx-auto w-full text-[8.5px] font-bold text-slate-500 uppercase tracking-wide mt-1">
              <span>{progressPercent}% SELESAI</span>
              <span>{Math.floor(countdown / 60)}M {countdown % 60}S TERSISA</span>
            </div>

            {/* Beautiful, multi-stage audit progress box */}
            <div className="max-w-md mx-auto w-full bg-slate-50 rounded-3xl p-5 text-left space-y-3.5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-slate-200/60 pb-2">
                <img 
                  src="https://files.catbox.moe/i4quo7.jpg" 
                  className="w-4 h-4 rounded-md object-cover shrink-0" 
                  alt="Verify"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[9.5px] font-bold text-slate-900 uppercase tracking-wide">PROSES AUDIT AKUN MULTI-STAGE</span>
              </div>
              <div className="space-y-3">
                <div className={`flex gap-3 items-start ${progressPercent < 33 ? 'opacity-100' : 'opacity-55'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold shrink-0 ${progressPercent < 33 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>1</div>
                  <div className="flex flex-col">
                    <span className="text-[9.5px] font-bold text-slate-900">TAHAP 1: Verifikasi Integritas Data & Identifikasi NIK</span>
                    <span className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-0.5">Sistem memvalidasi format struktur NIK (16-digit) dan memeriksa kecocokan wilayah administratif Indonesia secara menyeluruh.</span>
                  </div>
                </div>

                <div className={`flex gap-3 items-start ${progressPercent >= 33 && progressPercent < 67 ? 'opacity-100' : 'opacity-55'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold shrink-0 ${progressPercent >= 33 && progressPercent < 67 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>2</div>
                  <div className="flex flex-col">
                    <span className="text-[9.5px] font-bold text-slate-900">TAHAP 2: Analisis Lokasi & Kecocokan Wilayah Administratif</span>
                    <span className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-0.5">Sistem mencocokkan silang keselarasan nama lengkap, wilayah provinsi, kota domisili, dan nomor WhatsApp aktif.</span>
                  </div>
                </div>

                <div className={`flex gap-3 items-start ${progressPercent >= 67 ? 'opacity-100' : 'opacity-55'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold shrink-0 ${progressPercent >= 67 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>3</div>
                  <div className="flex flex-col">
                    <span className="text-[9.5px] font-bold text-slate-900">TAHAP 3: Audit Pola Penggunaan & Validasi Akhir Sistem AI</span>
                    <span className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-0.5">Sistem Audit AI Haiku memverifikasi keaslian deskripsi tujuan penggunaan server guna meminimalkan risiko penyalahgunaan sistem cloud.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-blue-50/40 border border-blue-100 rounded-xl max-w-md mx-auto text-left flex flex-col gap-1 text-[9px] font-medium text-slate-600 leading-normal">
              <span className="font-bold text-blue-800 uppercase tracking-wide">Langkah Selanjutnya:</span>
              <span>1. Halaman ini akan memuat ulang otomatis ketika analisis selesai.</span>
              <span>2. Hasil keputusan audit (Diterima/Ditolak) akan dikirim ke email aktif dan notifikasi Anda.</span>
              <span>3. Keputusan audit AI bersifat final dan terenkripsi aman.</span>
            </div>
          </div>
        ) : user.verified ? (
          <div className="bg-white rounded-3xl p-7 shadow-[0_20px_50px_rgba(0,0,0,0.05)] flex flex-col gap-5 transition-all duration-300 hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)]" id="verification-section">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                <img 
                  src="https://files.catbox.moe/i4quo7.jpg" 
                  className="w-10 h-10 object-cover" 
                  alt="Verified Logo"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                  Akun Terverifikasi
                </h4>
                <p className="text-[9.5px] text-slate-500 leading-relaxed font-medium">
                  Identitas Anda divalidasi 100% oleh sistem analisis AI.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Nama Lengkap Sesuai KTP</span>
                  <span className="text-[10px] font-bold text-slate-900">{user.fullname}</span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Provinsi & Kota Domisili</span>
                  <span className="text-[10px] font-bold text-slate-900">{user.province || 'DKI Jakarta'}, {user.city}</span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Nomor HP / WhatsApp</span>
                  <span className="text-[10px] font-bold text-slate-900">{user.phone}</span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Pekerjaan</span>
                  <span className="text-[10px] font-bold text-slate-900">{user.occupation || 'Profesional'}</span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Email Terverifikasi</span>
                  <span className="text-[10px] font-bold text-slate-900">{user.email}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 mt-1 pt-4 border-t border-slate-100">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Tujuan Penggunaan Orbit Cloud</span>
                <span className="text-[10px] font-medium text-slate-700 italic">&quot;{user.purpose || 'Deployment and Server hosting.'}&quot;</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-7 shadow-[0_20px_50px_rgba(0,0,0,0.05)] flex flex-col gap-5 scroll-mt-6 hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300" id="verification-section">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                <img 
                  src="https://files.catbox.moe/i4quo7.jpg" 
                  className="w-10 h-10 object-cover" 
                  alt="Verification Required"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                  {user.verification_status === 'rejected' ? 'Verifikasi Akun Ditolak' : 'Verifikasi Akun Diperlukan'}
                </h4>
                <p className="text-[9.5px] text-slate-500 leading-relaxed font-medium">
                  Harap selesaikan verifikasi profil untuk mengaktifkan seluruh fitur sewa server.
                </p>
              </div>
            </div>

            <div className="pt-2">
              {verificationError && (
                <div className="mb-4 px-3 py-2.5 rounded-xl bg-red-50 border border-red-100 text-[9.5px] font-semibold text-red-600 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0 animate-ping" />
                  <span>{verificationError}</span>
                </div>
              )}
              {verificationSuccess && (
                <div className="mb-4 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-[9.5px] font-semibold text-emerald-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full shrink-0 animate-pulse" />
                  <span>{verificationSuccess}</span>
                </div>
              )}

              {user.verification_status === 'rejected' && (
                <div className="mb-4 p-4 bg-red-50/55 border border-red-100 rounded-xl flex flex-col gap-1.5 text-[9.5px] font-medium leading-relaxed">
                  <span className="font-bold text-red-700 uppercase tracking-wide">Catatan Penolakan:</span>
                  <p className="text-slate-700">Data profil Anda ditolak karena belum memenuhi kriteria standar kepatuhan sistem audit verifikasi keamanan berkala kami. Silakan isi kembali formulir di bawah ini dengan lengkap dan benar.</p>
                </div>
              )}

              {verificationStep === 'form' ? (
                <form onSubmit={handleSendVerifyCode} className="space-y-4">
                  <div className="p-3 bg-blue-50/50 border border-blue-100/60 rounded-xl text-[9.5px] font-medium text-slate-700 flex flex-col gap-1.5">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <img 
                        src="https://files.catbox.moe/i4quo7.jpg" 
                        className="w-4 h-4 rounded-md object-cover shrink-0" 
                        alt="Verify"
                        referrerPolicy="no-referrer"
                      />
                      <span>Sistem Verifikasi AI Aktif</span>
                    </span>
                    <span className="leading-relaxed">Sistem Verifikasi AI melakukan pemeriksaan validitas data profil Anda secara real-time demi meminimalkan risiko penyalahgunaan cloud. Harap isi data Anda dengan benar.</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Nama Lengkap (Sesuai KTP)</label>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyFullname}
                          onChange={(e) => setVerifyFullname(e.target.value)}
                          placeholder="Nama lengkap sesuai kartu identitas"
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Provinsi</label>
                      <div className="relative">
                        <Map className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyProvince}
                          onChange={(e) => setVerifyProvince(e.target.value)}
                          placeholder="Provinsi tempat tinggal"
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Kota / Kabupaten</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyCity}
                          onChange={(e) => setVerifyCity(e.target.value)}
                          placeholder="Kota domisili"
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Nomor HP / WhatsApp</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="tel"
                          value={verifyPhone}
                          onChange={(e) => setVerifyPhone(e.target.value)}
                          placeholder="Contoh: 08123456789"
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Alamat Lengkap (Sesuai KTP)</label>
                    <div className="relative">
                      <Home className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={verifyAddress}
                        onChange={(e) => setVerifyAddress(e.target.value)}
                        placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kelurahan"
                        className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Pekerjaan / Jabatan</label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={verifyOccupation}
                          onChange={(e) => setVerifyOccupation(e.target.value)}
                          placeholder="Contoh: Karyawan Swasta, Mahasiswa, dll"
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Email Aktif Verifikasi</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="email"
                          value={verifyEmail}
                          onChange={(e) => setVerifyEmail(e.target.value)}
                          placeholder="Email aktif Anda"
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Alasan Penggunaan Orbit Cloud</label>
                    <div className="relative">
                      <Cpu className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={verifyPurpose}
                        onChange={(e) => setVerifyPurpose(e.target.value)}
                        placeholder="Contoh: Hosting website portfolio, Server VPN pribadi, Deploy bot Node.js"
                        className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-indigo-500 text-[10px] font-semibold rounded-xl outline-none transition-all text-slate-900 shadow-sm"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingCode}
                    className="w-full mt-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-[10px] font-bold rounded-xl transition-all shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSendingCode ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>MEMPROSES DATA VERIFIKASI AKUN...</span>
                      </>
                    ) : (
                      <>
                        <img 
                          src="https://files.catbox.moe/i4quo7.jpg" 
                          className="w-3.5 h-3.5 rounded-sm object-cover shrink-0" 
                          alt="Verify"
                          referrerPolicy="no-referrer"
                        />
                        <span>VERIFIKASI AKUN SEKARANG</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmVerifyCode} className="space-y-4">
                  <div className="flex flex-col gap-1 max-w-xs mx-auto text-center">
                    <label className="text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Masukkan 6 Digit Kode Verifikasi
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="XXXXXX"
                      className="w-full text-center py-2 bg-slate-50 border-2 border-slate-200/80 focus:bg-white focus:border-indigo-500 text-sm font-bold tracking-[0.5em] pl-[0.5em] rounded-xl outline-none transition-all text-slate-950 shadow-sm"
                      required
                    />
                    <p className="text-[8.5px] text-slate-500 font-medium leading-relaxed mt-1.5">
                      Kode dikirim ke <span className="text-slate-950 font-bold">{verifyEmail}</span>. Silakan periksa kotak masuk atau folder spam Anda.
                    </p>
                  </div>

                  {simulatedCode && (
                    <div className="max-w-xs mx-auto bg-amber-50/60 border border-amber-100 rounded-xl p-3 text-center flex flex-col gap-1 mt-1">
                      <span className="text-[7px] font-bold text-amber-700 uppercase tracking-wider">SANDBOX SIMULATION</span>
                      <span className="text-[10px] font-semibold text-slate-700">
                        Gunakan kode simulasi berikut untuk verifikasi instan:
                      </span>
                      <span className="text-sm font-bold text-amber-800 tracking-wider">
                        {simulatedCode}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5 max-w-xs mx-auto mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVerificationStep('form');
                        setVerificationError('');
                        setVerificationSuccess('');
                        setSimulatedCode(null);
                      }}
                      className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200/60 text-slate-700 text-[10px] font-bold rounded-xl transition-colors cursor-pointer text-center"
                    >
                      KEMBALI
                    </button>
                    <button
                      type="submit"
                      disabled={isConfirming || verifyCode.length !== 6}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-[10px] font-bold rounded-xl transition-all shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {isConfirming ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>VERIFIKASI...</span>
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

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-slate-400 mt-auto">
        <div className="max-w-2xl mx-auto px-4">
          <p className="text-[8px] font-medium text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex" id="sidebar-drawer-container">
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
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
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 border border-slate-700">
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
                  router.push('/product');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-catalog"
              >
                <Server className="w-4 h-4 text-indigo-400" />
                <span>Katalog Produk</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/subscriptions');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-subscriptions"
              >
                <Activity className="w-4 h-4 text-indigo-400" />
                <span>My Subscription</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/ecosystem');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
                id="menu-item-ecosystem"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-sky-400" />
                  <span>Ekosistem OrbitCloud</span>
                </div>
                <span className="px-1.5 py-0.5 bg-sky-400/10 text-sky-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  NET
                </span>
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
                  router.push('/dashboard/history-servers');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-history-servers"
              >
              <Receipt className="w-4 h-4 text-slate-400" />
              <span>Riwayat Sewa Server</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/warranty');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-warranty"
              >
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>Klaim Garansi</span>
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
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-950 border border-slate-800 text-white text-[10px] font-extrabold rounded-xl shadow-lg flex items-center gap-2 animate-fade-in" id="toast-message-container">
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
