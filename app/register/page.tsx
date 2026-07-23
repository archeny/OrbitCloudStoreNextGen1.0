/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Eye, EyeOff, Lock, Mail, User, Loader2, Check } from 'lucide-react';
import TurnstileWidget from '@/components/TurnstileWidget';
import { Plus_Jakarta_Sans } from 'next/font/google';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export default function RegisterPage() {
  const router = useRouter();
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('session_user');
      if (storedUser) {
        try {
          JSON.parse(storedUser);
          router.push('/dashboard');
        } catch (e) {
          localStorage.removeItem('session_user');
        }
      }

      // Parse invite code
      const urlParams = new URLSearchParams(window.location.search);
      const ref = urlParams.get('ref') || urlParams.get('invite');
      if (ref) {
        const cleaned = ref.toUpperCase().trim();
        setTimeout(() => {
          setInviteCode(cleaned);
        }, 0);
      }
    }
  }, [router]);

  const handleGoogleAuth = async () => {
    if (!turnstileToken) {
      setError('Silakan selesaikan verifikasi Captcha terlebih dahulu.');
      return;
    }

    setIsGoogleLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/google/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ turnstileToken })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Gagal memulai otentikasi Google.');
      }

      const width = 500;
      const height = 600;
      const left = typeof window !== 'undefined' ? window.screenX + (window.outerWidth - width) / 2 : 100;
      const top = typeof window !== 'undefined' ? window.screenY + (window.outerHeight - height) / 2 : 100;

      const popup = window.open(
        data.url,
        'google_oauth_popup',
        `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes,scrollbars=yes`
      );

      if (!popup) {
        window.location.href = data.url;
        return;
      }

      const handleMessage = (event: MessageEvent) => {
        if (event.data?.type === 'GOOGLE_AUTH_SUCCESS' && event.data?.user) {
          window.removeEventListener('message', handleMessage);
          setIsGoogleLoading(false);
          if (typeof window !== 'undefined') {
            localStorage.setItem('session_user', JSON.stringify(event.data.user));
          }
          setSuccess(true);
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 300);
        } else if (event.data?.type === 'GOOGLE_AUTH_ERROR') {
          window.removeEventListener('message', handleMessage);
          setIsGoogleLoading(false);
          setError(event.data?.error || 'Gagal mendaftar via Google.');
        }
      };

      window.addEventListener('message', handleMessage);

      const checkPopup = setInterval(() => {
        if (popup && popup.closed) {
          clearInterval(checkPopup);
          window.removeEventListener('message', handleMessage);
          setIsGoogleLoading(false);
        }
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat otentikasi Google.');
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!fullname || !email || !password) {
      setError('Silakan lengkapi seluruh kolom formulir.');
      setIsLoading(false);
      return;
    }

    if (!agreeTerms) {
      setError('Anda harus menyetujui syarat & ketentuan layanan.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullname, email, password, turnstileToken, inviteCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat mendaftar.');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mendaftar. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center p-4 selection:bg-blue-600 selection:text-white relative ${jakarta.className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-70 z-0"></div>

      <div className="relative z-10 w-full max-w-[380px] bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-200/50 p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-start">
          <Link href="/" prefetch={false} className="inline-flex items-center text-[10px] font-extrabold tracking-wider text-slate-500 hover:text-indigo-600 transition-colors uppercase">
            <span>KEMBALI</span>
          </Link>
        </div>

        <div className="flex flex-col items-center text-center gap-1 mt-1">
          <img 
            src="https://files.catbox.moe/n1c0wv.jpg" 
            className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shadow-sm shadow-slate-100 shrink-0" 
            alt="Orbit Cloud Logo"
            referrerPolicy="no-referrer"
          />
          <h2 className="text-base font-black tracking-tight text-slate-900 mt-1 uppercase">Daftar Akun Baru</h2>
          <p className="text-[10px] font-medium text-slate-500 leading-normal max-w-[280px]">
            Hanya butuh 30 detik untuk bergabung dan mendapatkan akses penuh ke infrastruktur server instan.
          </p>
        </div>

        {error && (
          <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-600 font-medium">
            {error}
          </div>
        )}

        {success && (
          <div className="p-2.5 bg-green-50 border border-green-100 rounded-lg text-[10px] text-green-600 font-medium flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-green-600" />
            <span>Pendaftaran sukses! Mengalihkan...</span>
          </div>
        )}

        {inviteCode && (
          <div className="p-2.5 bg-blue-50/80 border border-blue-100 rounded-lg text-[10px] text-blue-600 font-semibold flex items-center justify-between">
            <span>Dirujuk oleh undangan:</span>
            <span className="font-extrabold bg-blue-600 text-white px-2 py-0.5 rounded text-[9px] tracking-wider">{inviteCode}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">Nama Lengkap</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                required
                placeholder="Stenly Christian"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 outline-none transition-colors placeholder:text-slate-400 text-slate-900"
              />
            </div>
          </div>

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
            <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">Kata Sandi</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Minimal 8 karakter"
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

          <div className="flex items-start gap-1.5 pt-1">
            <input
              type="checkbox"
              id="terms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 w-3.5 h-3.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="terms" className="text-[9px] text-slate-500 leading-snug select-none cursor-pointer">
              Saya setuju dengan <a href="#" className="font-bold text-blue-600 hover:underline">Ketentuan Layanan</a> & <a href="#" className="font-bold text-blue-600 hover:underline">Kebijakan Privasi</a> Orbit Cloud.
            </label>
          </div>

          <TurnstileWidget onVerify={setTurnstileToken} />

          <button
            type="submit"
            disabled={isLoading || success || !agreeTerms || !turnstileToken}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors mt-1 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Mendaftar...</span>
              </>
            ) : (
              <span>Daftar Akun Baru</span>
            )}
          </button>
        </form>

        <div className="relative my-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-[9px] uppercase">
            <span className="bg-white px-2 text-slate-400 font-bold tracking-wider">Atau Daftar Dengan</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={!turnstileToken || isGoogleLoading || isLoading || success}
          className="w-full py-2.5 bg-white hover:bg-slate-50 disabled:bg-slate-100 border border-slate-200 text-slate-700 font-bold rounded-lg text-xs shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed group relative"
        >
          {isGoogleLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
              <span>Menghubungkan Google...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Daftar via Google</span>
            </>
          )}
        </button>

        <div className="text-center pt-2 border-t border-slate-100">
          <p className="text-[10px] text-slate-500">
            Sudah memiliki akun?{' '}
            <Link href="/login" prefetch={false} className="font-bold text-blue-600 hover:underline">
              Masuk Sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

