'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Eye, EyeOff, Loader2, Check, AlertTriangle, ArrowLeft } from 'lucide-react';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const displayError = error || (!token ? 'Token tidak ditemukan atau tautan tidak valid.' : '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!token) {
      setError('Token reset password tidak valid.');
      setIsLoading(false);
      return;
    }

    if (!password || password.length < 6) {
      setError('Password baru harus minimal 6 karakter.');
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengatur ulang kata sandi.');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative z-10 w-full max-w-[360px] bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center justify-start">
        <Link href="/login" prefetch={false} className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-blue-600 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>KEMBALI KE LOGIN</span>
        </Link>
      </div>

      <div className="flex flex-col items-center text-center gap-1 mt-1">
        <img 
          src="https://files.catbox.moe/n1c0wv.jpg" 
          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-sm shadow-slate-100 shrink-0" 
          alt="Orbit Cloud Logo"
          referrerPolicy="no-referrer"
        />
        <h2 className="text-base font-bold tracking-tight text-slate-900 mt-1">Atur Ulang Password</h2>
        <p className="text-[10px] text-slate-500 leading-normal max-w-[280px]">
          Silakan buat kata sandi baru untuk akun Orbit Cloud Anda.
        </p>
      </div>

      {displayError && (
        <div className="p-2.5 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-600 font-medium flex items-center gap-1.5 animate-fade-in">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      {success && (
        <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[10px] text-emerald-700 font-medium flex flex-col gap-1.5 animate-fade-in">
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Password berhasil diperbarui!</span>
          </div>
          <span className="text-[8px] text-emerald-600 font-semibold">Mengalihkan ke halaman login dalam beberapa detik...</span>
        </div>
      )}

      {!success && token && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="new-password">Password Baru</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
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

          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="confirm-password">Konfirmasi Password Baru</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Ketik ulang password baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                className="w-full pl-9 pr-9 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 outline-none transition-colors placeholder:text-slate-400 text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors mt-1 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Memperbarui Password...</span>
              </>
            ) : (
              <span>Ubah Password</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center p-4 selection:bg-blue-600 selection:text-white relative">
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-70 z-0"></div>
      <Suspense fallback={
        <div className="relative z-10 w-full max-w-[360px] bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 flex flex-col items-center justify-center min-h-[200px]">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-[9px] font-extrabold text-slate-500 tracking-wider mt-3">MEMUAT RESET FORM...</span>
        </div>
      }>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
