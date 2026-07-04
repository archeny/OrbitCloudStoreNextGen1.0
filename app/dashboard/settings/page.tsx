'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Home, 
  Lock, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  ShieldCheck, 
  ShieldAlert,
  Save,
  KeyRound
} from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();

  // App states
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Form states
  const [fullname, setFullname] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  
  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Status states
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Authenticate user & load session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('session_user');
      if (!stored) {
        router.push('/login');
      } else {
        try {
          const parsed = JSON.parse(stored);
          // Fetch freshest user info to populate the form
          fetch(`/api/user/profile?id=${parsed.id}`)
            .then(res => res.json())
            .then(data => {
              if (data.success && data.user) {
                setUser(data.user);
                // Set initial form states
                setFullname(data.user.fullname || '');
                setPhone(data.user.phone || '');
                setCity(data.user.city || '');
                setAddress(data.user.address || '');
              } else {
                setUser(parsed);
                setFullname(parsed.fullname || '');
              }
              setAuthLoading(false);
            })
            .catch(() => {
              setUser(parsed);
              setFullname(parsed.fullname || '');
              setAuthLoading(false);
            });
        } catch (e) {
          localStorage.removeItem('session_user');
          router.push('/login');
        }
      }
    }
  }, [router]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    // Form validations
    if (!fullname.trim()) {
      setErrorMsg('Nama lengkap tidak boleh kosong.');
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        setErrorMsg('Silakan masukkan password saat ini untuk memverifikasi perubahan password.');
        return;
      }
      if (newPassword.length < 6) {
        setErrorMsg('Password baru harus minimal 6 karakter.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setErrorMsg('Konfirmasi password baru tidak cocok.');
        return;
      }
    }

    setIsSaving(true);

    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          fullname,
          phone,
          city,
          address,
          currentPassword: newPassword ? currentPassword : undefined,
          newPassword: newPassword ? newPassword : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Gagal memperbarui profil.');
      }

      // Update local storage and React state
      localStorage.setItem('session_user', JSON.stringify(data.user));
      setUser(data.user);
      
      // Clear password fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');

      setSuccessMsg(data.message || 'Profil berhasil diperbarui!');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMsg('');
      }, 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat menyimpan pengaturan.');
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <span className="text-[10px] font-extrabold text-slate-500 tracking-widest mt-2 uppercase">MEMBUKA PENGATURAN...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Mini Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-xl mx-auto px-4 h-12 flex items-center justify-between">
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer text-[10px] font-bold"
            id="back-to-dashboard-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>DASHBOARD</span>
          </button>
          
          <span className="text-[10px] font-extrabold tracking-widest text-slate-500 uppercase">Pengaturan Akun</span>
          
          <div className="w-16" /> {/* Spacer */}
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 flex-grow w-full flex flex-col gap-5">
        
        {/* Verification Status Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
              user.verified 
                ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                : 'bg-red-50 border-red-100 text-red-600'
            }`}>
              {user.verified ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            </div>
            <div className="flex flex-col">
              <span className="text-[7px] font-extrabold text-slate-500 uppercase tracking-widest leading-none">Status Akun</span>
              <span className={`text-[11px] font-extrabold mt-1 leading-none uppercase tracking-wider ${
                user.verified ? 'text-emerald-700' : 'text-red-700'
              }`}>
                {user.verified ? 'Terverifikasi (Gmail OTP)' : 'Belum Terverifikasi'}
              </span>
            </div>
          </div>

          {!user.verified && (
            <button
              onClick={() => {
                router.push('/dashboard#verification-section');
              }}
              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-[8px] font-extrabold rounded-lg tracking-wider uppercase transition-colors shadow-xs"
            >
              Verifikasi Sekarang
            </button>
          )}
        </div>

        {/* Form Alerts */}
        {successMsg && (
          <div className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg p-3 flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg p-3 flex items-center gap-2 animate-fade-in">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Settings Form */}
        <form onSubmit={handleSaveSettings} className="flex flex-col gap-5">
          
          {/* Section 1: Informasi Profil */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <User className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Informasi Profil</h3>
            </div>

            <div className="flex flex-col gap-3">
              {/* Email (Read Only) */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <span>Alamat Email</span>
                  <span className="text-[6.5px] bg-slate-100 text-slate-500 rounded px-1 py-0.5 leading-none">Permanen</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-300" />
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-extrabold text-slate-400 cursor-not-allowed outline-none"
                  />
                </div>
              </div>

              {/* Username (Read Only) */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Username Pengguna</label>
                <div className="relative">
                  <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-300" />
                  <input
                    type="text"
                    value={user.username || ''}
                    disabled
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-extrabold text-slate-400 cursor-not-allowed outline-none"
                  />
                </div>
              </div>

              {/* Full Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fullname-input">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    id="fullname-input"
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                    placeholder="Nama Lengkap Anda"
                    required
                    disabled={isSaving}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="phone-input">
                  Nomor HP / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="tel"
                    id="phone-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 08123456789"
                    disabled={isSaving}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                  />
                </div>
              </div>

              {/* City */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="city-input">
                  Kota Domisili
                </label>
                <div className="relative">
                  <MapPin className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    id="city-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Kota domisili Anda saat ini"
                    disabled={isSaving}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                  />
                </div>
              </div>

              {/* Complete Address */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="address-input">
                  Alamat Lengkap
                </label>
                <div className="relative">
                  <Home className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    id="address-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Alamat tempat tinggal lengkap Anda"
                    disabled={isSaving}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Keamanan / Ubah Password */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <KeyRound className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Ganti Password (Opsional)</h3>
            </div>

            <p className="text-[8px] text-slate-500 font-semibold leading-relaxed">
              Biarkan kosong jika Anda tidak ingin mengubah password akun Anda saat ini.
            </p>

            <div className="flex flex-col gap-3">
              {/* Current Password */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="current-password">
                  Password Saat Ini
                </label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="password"
                    id="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Masukkan password saat ini"
                    disabled={isSaving}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                  />
                </div>
              </div>

              {/* New Password */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="new-password">
                  Password Baru
                </label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="password"
                    id="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    disabled={isSaving}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                  />
                </div>
              </div>

              {/* Confirm New Password */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="confirm-new-password">
                  Konfirmasi Password Baru
                </label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="password"
                    id="confirm-new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Ketik ulang password baru Anda"
                    disabled={isSaving}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-[10px] font-extrabold rounded-lg outline-none transition-all text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-[10px] font-extrabold rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>MENYIMPAN PERUBAHAN...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>SIMPAN PENGATURAN</span>
              </>
            )}
          </button>
        </form>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3.5 text-center text-slate-400 mt-auto">
        <div className="max-w-xl mx-auto px-4">
          <p className="text-[8px] font-medium text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}
