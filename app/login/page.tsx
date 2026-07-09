/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Eye, EyeOff, Lock, Mail, ArrowLeft, Loader2, Check, RefreshCw } from 'lucide-react';
import TurnstileWidget from '@/components/TurnstileWidget';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');

  const [view, setView] = useState<'login' | 'forgot' | '2fa'>('login');
  const [forgotEmail, setForgotEmail] = useState('');
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [simulatedResetUrl, setSimulatedResetUrl] = useState('');

  const [twoFaUserId, setTwoFaUserId] = useState<number | null>(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [isTwoFaLoading, setIsTwoFaLoading] = useState(false);
  const [twoFaError, setTwoFaError] = useState('');
  const [simulated2FaCode, setSimulated2FaCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState('');
  const [resendError, setResendError] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const isUnauthorized = params.get('unauthorized') === '1';

      if (isUnauthorized) {
        localStorage.removeItem('session_user');
        setTimeout(() => {
          setError('Sesi Anda telah kedaluwarsa atau tidak valid. Silakan masuk kembali.');
        }, 0);
      } else {
        const storedUser = localStorage.getItem('session_user');
        if (storedUser) {
          try {
            JSON.parse(storedUser);
            router.push('/dashboard');
            return;
          } catch (e) {
            localStorage.removeItem('session_user');
          }
        }

        // Cek apakah ada sesi 2FA/pre-auth yang aktif di server
        fetch('/api/auth/login/check-preauth')
          .then((res) => res.json())
          .then((data) => {
            if (data && data.active) {
              setTwoFaUserId(data.userId);
              if (data.simulatedCode) {
                setSimulated2FaCode(data.simulatedCode);
              }
              if (data.resendCooldown) {
                setResendCooldown(data.resendCooldown);
              }
              setView('2fa');
            }
          })
          .catch((err) => console.error('Gagal memuat sesi pre-auth:', err));
      }
    }
  }, [router]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    if (!email || !password) {
      setError('Silakan lengkapi seluruh field.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, turnstileToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Email atau password salah.');
      }

      if (data.requires2FA) {
        setTwoFaUserId(data.userId);
        if (data.simulation && data.simulatedCode) {
          setSimulated2FaCode(data.simulatedCode);
        } else {
          setSimulated2FaCode('');
        }
        setView('2fa');
        setIsLoading(false);
        return;
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('session_user', JSON.stringify(data.user));
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Email atau password salah.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsForgotLoading(true);
    setForgotError('');
    setForgotSuccess('');
    setSimulatedResetUrl('');

    if (!forgotEmail) {
      setForgotError('Silakan masukkan alamat email Anda.');
      setIsForgotLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengirim email reset password.');
      }

      setForgotSuccess(data.message || 'Tautan reset password telah dikirim!');
      if (data.simulation && data.simulatedUrl) {
        setSimulatedResetUrl(data.simulatedUrl);
      }
    } catch (err: any) {
      setForgotError(err.message || 'Terjadi kesalahan.');
    } finally {
      setIsForgotLoading(false);
    }
  };

  const handle2FaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTwoFaLoading(true);
    setTwoFaError('');

    if (!twoFaCode || twoFaCode.length !== 6) {
      setTwoFaError('Silakan masukkan 6 digit kode verifikasi.');
      setIsTwoFaLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code: twoFaCode, 
          userId: twoFaUserId 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Kode verifikasi salah atau kedaluwarsa.');
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('session_user', JSON.stringify(data.user));
      }

      setSuccess(true);
      setView('login');
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    } catch (err: any) {
      setTwoFaError(err.message || 'Terjadi kesalahan.');
    } finally {
      setIsTwoFaLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setResendError('');
    setResendSuccess('');
    try {
      const response = await fetch('/api/auth/login/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengirim ulang kode OTP.');
      }
      setResendSuccess(data.message || 'Kode verifikasi baru telah dikirim!');
      if (data.simulation && data.simulatedCode) {
        setSimulated2FaCode(data.simulatedCode);
      } else {
        setSimulated2FaCode('');
      }
      setResendCooldown(60);
    } catch (err: any) {
      setResendError(err.message || 'Terjadi kesalahan saat mengirim ulang OTP.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center p-4 selection:bg-blue-600 selection:text-white relative">
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-70 z-0"></div>

      <div className="relative z-10 w-full max-w-[360px] bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 flex flex-col gap-4 transition-all duration-300">
        
        {view === 'login' && (
          <>
            <div className="flex items-center justify-start">
              <Link href="/" prefetch={false} className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-blue-600 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>KEMBALI</span>
              </Link>
            </div>

            <div className="flex flex-col items-center text-center gap-1 mt-1">
              <img 
                src="https://files.catbox.moe/n1c0wv.jpg" 
                className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-sm shadow-slate-100 shrink-0" 
                alt="Orbit Cloud Logo"
                referrerPolicy="no-referrer"
              />
              <h2 className="text-base font-bold tracking-tight text-slate-900 mt-1">Masuk Orbit Cloud</h2>
              <p className="text-[10px] text-slate-500 leading-normal max-w-[280px]">
                Kelola VPS, bot obrolan otomatis, dan registrasi domain Anda dalam satu dasbor terpadu.
              </p>
            </div>

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-600 font-medium animate-fade-in">
                {error}
              </div>
            )}

            {success && (
              <div className="p-2.5 bg-green-50 border border-green-100 rounded-lg text-[10px] text-green-600 font-medium flex items-center gap-1.5 animate-fade-in">
                <Check className="w-3.5 h-3.5 text-green-600" />
                <span>Login sukses! Mengalihkan...</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">Alamat Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 outline-none transition-colors placeholder:text-slate-400 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">Kata Sandi</label>
                  <button 
                    type="button" 
                    onClick={() => {
                      setView('forgot');
                      setForgotError('');
                      setForgotSuccess('');
                      setSimulatedResetUrl('');
                    }}
                    className="text-[9px] font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Lupa Sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 outline-none transition-colors placeholder:text-slate-400 text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <TurnstileWidget onVerify={setTurnstileToken} />

              <button
                type="submit"
                disabled={isLoading || success || !turnstileToken}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors mt-1 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <span>Masuk Sekarang</span>
                )}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-100">
              <p className="text-[10px] text-slate-500">
                Belum memiliki akun?{' '}
                <Link href="/register" prefetch={false} className="font-bold text-blue-600 hover:underline">
                  Daftar Gratis
                </Link>
              </p>
            </div>
          </>
        )}

        {view === 'forgot' && (
          <>
            <div className="flex items-center justify-start">
              <button 
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>KEMBALI KE LOGIN</span>
              </button>
            </div>

            <div className="flex flex-col items-center text-center gap-1 mt-1">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold tracking-tight text-slate-900 mt-1">Lupa Kata Sandi?</h2>
              <p className="text-[10px] text-slate-500 leading-normal max-w-[280px]">
                Masukkan alamat email yang terdaftar pada akun Anda. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi Anda.
              </p>
            </div>

            {forgotError && (
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-600 font-medium animate-fade-in">
                {forgotError}
              </div>
            )}

            {forgotSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[10px] text-emerald-700 font-medium flex flex-col gap-1.5 animate-fade-in">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{forgotSuccess}</span>
                </div>
              </div>
            )}

            {simulatedResetUrl && (
              <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-lg text-[9px] text-amber-800 font-bold flex flex-col gap-1.5 animate-fade-in">
                <span className="uppercase text-[7.5px] tracking-widest text-amber-700 leading-none">Sandbox Reset Link (Simulation):</span>
                <p className="text-[8px] font-semibold text-slate-600 leading-normal">
                  Gmail belum di-setting, gunakan link simulasi ini di tab baru untuk me-reset password:
                </p>
                <Link 
                  href={simulatedResetUrl} 
                  prefetch={false}
                  target="_blank" 
                  className="p-1.5 bg-white border border-amber-200 rounded text-blue-600 font-mono text-[8px] break-all hover:underline"
                >
                  {simulatedResetUrl}
                </Link>
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">Alamat Email Terdaftar</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    disabled={isForgotLoading}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 outline-none transition-colors placeholder:text-slate-400 text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isForgotLoading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors mt-1 cursor-pointer"
              >
                {isForgotLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mengirim Tautan...</span>
                  </>
                ) : (
                  <span>Kirim Tautan Reset</span>
                )}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-100">
              <button 
                type="button"
                onClick={() => setView('login')}
                className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Kembali ke Form Login
              </button>
            </div>
          </>
        )}

        {view === '2fa' && (
          <>
            <div className="flex items-center justify-start">
              <button 
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>BATALKAN MASUK</span>
              </button>
            </div>

            <div className="flex flex-col items-center text-center gap-1.5 mt-1">
              <div className="relative">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-md shrink-0 animate-pulse" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-600 rounded-full border-2 border-white flex items-center justify-center text-white">
                  <Shield className="w-2.5 h-2.5" />
                </div>
              </div>
              <h2 className="text-base font-bold tracking-tight text-slate-900 mt-1">Verifikasi Dua Langkah (2FA)</h2>
              <p className="text-[10px] text-slate-500 leading-normal max-w-[280px]">
                Keamanan tingkat lanjut aktif. Masukkan 6 digit kode keamanan yang telah dikirimkan ke email terdaftar Anda untuk melanjutkan.
              </p>
            </div>

            {twoFaError && (
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-600 font-medium animate-fade-in">
                {twoFaError}
              </div>
            )}

            {resendError && (
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-600 font-medium animate-fade-in">
                {resendError}
              </div>
            )}

            {resendSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[10px] text-emerald-700 font-medium flex items-center gap-1.5 animate-fade-in">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{resendSuccess}</span>
              </div>
            )}

            {simulated2FaCode && (
              <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-lg text-[9px] text-amber-800 font-bold flex flex-col gap-1.5 animate-fade-in">
                <span className="uppercase text-[7.5px] tracking-widest text-amber-700 leading-none">Sandbox 2FA Code (Simulation):</span>
                <p className="text-[8px] font-semibold text-slate-600 leading-normal">
                  Gmail SMTP belum di-setting, silakan salin kode simulasi di bawah untuk verifikasi masuk:
                </p>
                <div className="p-2 bg-white border border-amber-200 rounded text-center text-slate-900 font-mono text-xl font-black tracking-widest selection:bg-slate-950 selection:text-white">
                  {simulated2FaCode}
                </div>
              </div>
            )}

            <form onSubmit={handle2FaSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Kode Keamanan</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={twoFaCode}
                  onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, ''))}
                  disabled={isTwoFaLoading}
                  className="w-full text-center py-2.5 text-lg font-mono font-bold tracking-widest bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-300 text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={isTwoFaLoading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors mt-1 cursor-pointer"
              >
                {isTwoFaLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <span>Verifikasi & Masuk</span>
                )}
              </button>
            </form>

            <div className="flex flex-col items-center justify-center gap-2 mt-1 pt-3 border-t border-slate-100">
              <p className="text-[10px] text-slate-400">Tidak menerima kode OTP?</p>
              <button
                type="button"
                disabled={resendCooldown > 0 || isResending}
                onClick={handleResendOtp}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-700 disabled:text-slate-400 hover:underline flex items-center gap-1 cursor-pointer transition-colors"
              >
                {isResending ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Mengirim...</span>
                  </>
                ) : resendCooldown > 0 ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-slate-400" />
                    <span>Kirim Ulang ({resendCooldown}s)</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3 h-3" />
                    <span>Kirim Ulang OTP</span>
                  </>
                )}
              </button>
            </div>

            <div className="text-center pt-2 border-t border-slate-100">
              <button 
                type="button"
                onClick={() => setView('login')}
                className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Kembali ke Form Login
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
