'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Wallet, 
  ChevronRight, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  QrCode, 
  Clock, 
  Check,
  Copy,
  Info,
  ShieldCheck,
  Zap,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import QRCode from 'qrcode';

// Indonesian number speller for luxury UI detail
function terbilang(nominal: number): string {
  if (nominal <= 0 || isNaN(nominal)) return '';
  const units = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
  
  const hitung = (n: number): string => {
    if (n < 12) return units[n];
    if (n < 20) return hitung(n - 10) + ' Belas';
    if (n < 100) return hitung(Math.floor(n / 10)) + ' Puluh ' + hitung(n % 10);
    if (n < 200) return 'Seratus ' + hitung(n - 100);
    if (n < 1000) return hitung(Math.floor(n / 100)) + ' Ratus ' + hitung(n % 100);
    if (n < 2000) return 'Seribu ' + hitung(n - 1000);
    if (n < 1000000) return hitung(Math.floor(n / 1000)) + ' Ribu ' + hitung(n % 1000);
    if (n < 1000000000) return hitung(Math.floor(n / 1000000)) + ' Juta ' + hitung(n % 1000000);
    return '';
  };
  
  const hasil = hitung(nominal).replace(/\s+/g, ' ').trim();
  return hasil ? `${hasil} Rupiah` : '';
}

export default function TopUpPage() {
  const router = useRouter();
  
  // App states
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [amount, setAmount] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [redirectCountdown, setRedirectCountdown] = useState(5);
  
  // Active transaction state
  const [activeTx, setActiveTx] = useState<any>(null); // { orderId, amount, fee, totalPayment, qrString, expiredAt, createdAt, sandboxMode }
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [txStatus, setTxStatus] = useState<'pending' | 'completed' | 'cancelled' | 'expired'>('pending');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [cancelCooldown, setCancelCooldown] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const pollingIntervalRef = useRef<any>(null);
  const countdownIntervalRef = useRef<any>(null);

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  const stopCountdown = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  };

  // Polling helper
  const startPolling = (orderId: string) => {
    stopPolling();
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/topup/status?order_id=${orderId}`);
        const data = await res.json();
        if (data.success) {
          if (data.status === 'completed') {
            setTxStatus('completed');
            stopPolling();
            stopCountdown();
            // Refetch profile to update topnav/dashboard balance when user goes back
            if (user && user.id) {
              fetch(`/api/user/profile?id=${user.id}`)
                .then(r => r.json())
                .then(d => {
                  if (d.success && d.user) {
                    setUser(d.user);
                  }
                });
            }
          } else if (data.status === 'cancelled' || data.status === 'expired') {
            setTxStatus(data.status);
            stopPolling();
            stopCountdown();
          }
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 3000); // Poll every 3 seconds
  };

  // Countdown timer helper
  const startCountdown = (expiredAtStr: string) => {
    stopCountdown();
    const expireTime = new Date(expiredAtStr).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = expireTime - now;

      if (distance < 0) {
        setTimeLeft('WAKTU HABIS');
        setTxStatus('expired');
        stopPolling();
        stopCountdown();
        return;
      }

      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    };

    updateTimer();
    countdownIntervalRef.current = setInterval(updateTimer, 1000);
  };

  // Authenticate user & load session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('session_user');
      if (!stored) {
        router.push('/login');
      } else {
        try {
          const parsed = JSON.parse(stored);
          // Fetch real user info to get latest balance
          fetch(`/api/user/profile?id=${parsed.id}`)
            .then(res => res.json())
            .then(data => {
              if (data.success && data.user) {
                setUser(data.user);
                // ALSO fetch existing active pending top-up if any
                fetch(`/api/topup/create?userId=${data.user.id}`)
                  .then(txRes => txRes.json())
                  .then(txData => {
                    if (txData.success && txData.hasPending && txData.transaction) {
                      setActiveTx(txData.transaction);
                      setTxStatus('pending');
                    }
                  })
                  .catch(err => console.error('Gagal mengambil top-up aktif:', err));
              }
              setAuthLoading(false);
            })
            .catch(() => {
              setAuthLoading(false);
            });
        } catch (e) {
          localStorage.removeItem('session_user');
          router.push('/login');
        }
      }
    }
  }, [router]);

  // Automatic redirect countdown for unverified users
  useEffect(() => {
    if (user && !user.verified) {
      const interval = setInterval(() => {
        setRedirectCountdown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Handle redirect when countdown reaches 0
  useEffect(() => {
    if (user && !user.verified && redirectCountdown === 0) {
      router.push('/dashboard/status');
    }
  }, [redirectCountdown, user, router]);

  // Live cancellation cooldown effect (1 minute)
  useEffect(() => {
    if (!activeTx || !activeTx.createdAt) {
      const resetId = setTimeout(() => {
        setCancelCooldown(0);
      }, 0);
      return () => clearTimeout(resetId);
    }

    const updateCooldown = () => {
      const txCreatedAt = new Date(activeTx.createdAt).getTime();
      const now = Date.now();
      // If txCreatedAt is in the future (due to timezone mismatch), treat elapsed as 0.
      const elapsed = Math.max(0, now - txCreatedAt);
      
      // If elapsed is somehow completely out of bounds (e.g. > 1 day) due to severe timezone offset,
      // we assume cooldown is over.
      if (elapsed > 86400000) {
        setCancelCooldown(0);
        return;
      }

      const remainingMs = 60000 - elapsed;
      if (remainingMs <= 0) {
        setCancelCooldown(0);
      } else {
        // Cap the maximum cooldown to 60 seconds to prevent crazy numbers
        setCancelCooldown(Math.min(60, Math.ceil(remainingMs / 1000)));
      }
    };

    // Run in timeout to prevent synchronous state updates during rendering
    const delayId = setTimeout(updateCooldown, 0);
    const interval = setInterval(updateCooldown, 1000);
    return () => {
      clearTimeout(delayId);
      clearInterval(interval);
    };
  }, [activeTx]);

  // Handle transaction creation success: Generate QR Code image & Start Polling/Countdown
  useEffect(() => {
    if (activeTx && activeTx.qrString) {
      // Generate QR Code image url from QR string
      QRCode.toDataURL(activeTx.qrString, { 
        width: 300, 
        margin: 2,
        color: {
          dark: '#0f172a', // Slate-900
          light: '#ffffff'
        }
      })
        .then(url => setQrCodeUrl(url))
        .catch(err => console.error('Error generating QR code:', err));

      // Start Polling Status
      startPolling(activeTx.orderId);

      // Start Countdown Timer
      startCountdown(activeTx.expiredAt);
    }

    return () => {
      stopPolling();
      stopCountdown();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTx]);

  // Preset amounts handlers - complete and detailed starting from Rp 1.000
  const presets = [1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000];

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 1000) {
      setError('Nominal minimal top-up adalah Rp 1.000');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/topup/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, amount: numAmount }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal membuat invoice top-up.');
      }

      if (data.hasPending) {
        // Active pending invoice exists! Show warning but load it immediately
        setActiveTx(data.transaction);
        setTxStatus('pending');
        setError('Spam Protection: Anda memiliki transaksi tertunda yang aktif. Silakan selesaikan atau batalkan terlebih dahulu.');
        return;
      }

      setActiveTx(data.transaction);
      setTxStatus('pending');
    } catch (err: any) {
      setError(err.message || 'Gagal memproses transaksi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelInvoice = async () => {
    if (!activeTx) return;

    if (cancelCooldown > 0) {
      setError(`Spam Protection: Anda belum bisa membatalkan transaksi. Silakan tunggu ${cancelCooldown} detik lagi.`);
      return;
    }

    if (!confirm('Apakah Anda yakin ingin membatalkan transaksi top-up ini?')) return;

    setIsCancelling(true);
    setError('');

    try {
      const response = await fetch('/api/topup/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, orderId: activeTx.orderId }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal membatalkan transaksi.');
      }

      // Reset transaction states
      stopPolling();
      stopCountdown();
      setActiveTx(null);
      setQrCodeUrl('');
      setAmount('');
      setTxStatus('pending');
    } catch (err: any) {
      setError(err.message || 'Gagal membatalkan transaksi.');
    } finally {
      setIsCancelling(false);
    }
  };

  // Simulate Sandbox payment
  const handleSimulatePayment = async () => {
    if (!activeTx) return;
    setIsSimulating(true);
    setError('');

    try {
      const response = await fetch('/api/topup/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: activeTx.orderId, amount: activeTx.amount }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mensimulasikan pembayaran.');
      }
      
      // Let polling update state naturally!
    } catch (err: any) {
      setError(err.message || 'Gagal mengirimkan sinyal simulasi.');
      setIsSimulating(false);
    }
  };

  const handleCopyRawString = () => {
    if (!activeTx || !activeTx.qrString) return;
    navigator.clipboard.writeText(activeTx.qrString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-[10px] font-bold text-slate-500 tracking-widest mt-3 uppercase">MEMBUKA INSTANT BILLING...</span>
      </div>
    );
  }

  if (user && !user.verified) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 shadow-xl flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600 animate-bounce">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Verifikasi Akun Diperlukan</h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Maaf, Anda belum dapat melakukan top-up karena akun Anda belum terverifikasi secara penuh.
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
              Silakan lakukan pengisian data profil dan verifikasi akun Anda di halaman Status Akun terlebih dahulu demi keamanan transaksi.
            </p>
          </div>
          
          <div className="w-full bg-slate-100 border border-slate-200 rounded-xl py-3 px-4 text-[10px] text-slate-700 font-semibold">
            Mengarahkan ke Status Akun dalam <span className="text-red-600 font-black text-xs">{redirectCountdown}</span> detik...
          </div>

          <button
            onClick={() => router.push('/dashboard/status')}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer shadow-md flex items-center justify-center gap-1.5"
            id="back-to-status-btn"
          >
            <span>MASUK KE HALAMAN STATUS AKUN</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Header Premium - Gorgeous Light Mode */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => {
              router.push('/dashboard');
            }}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors flex items-center gap-2 cursor-pointer text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
            <span>Dasbor</span>
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-xs font-black tracking-widest text-indigo-600 uppercase">TOP UP SALDO</span>
            <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Automatic QRIS Gateway</span>
          </div>
          
          <div className="flex items-center gap-2 text-xs bg-indigo-50/80 border border-indigo-100/50 rounded-full px-4 py-1.5 shadow-sm">
            <Wallet className="w-4 h-4 text-indigo-600" />
            <span className="font-mono text-indigo-900 font-bold tracking-tight">Rp {Number(user.balance || 0).toLocaleString('id-ID')}</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 sm:py-10 flex-grow w-full flex flex-col gap-6">
        <AnimatePresence mode="wait">
        {/* Step 1: Input Amount Form - Highly Structured Light Mode */}
        {!activeTx && (
          <motion.div 
            key="input-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/40 flex flex-col gap-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-50 to-transparent rounded-bl-full opacity-60 pointer-events-none -z-10"></div>
            <div className="flex items-center justify-between border-b border-slate-100/60 pb-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100/50 flex items-center justify-center text-indigo-600 shadow-inner">
                  <Wallet className="w-6 h-6 animate-pulse" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] font-extrabold text-indigo-600 uppercase tracking-widest">SISTEM DEPOSIT</span>
                  <span className="text-sm sm:text-base font-black text-slate-800">QRIS Real-Time Otomatis</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100/50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600 animate-bounce" />
                <span>Instan</span>
              </div>
            </div>

            <form onSubmit={handleCreateInvoice} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="amount-input">
                    Nominal Deposit (Rupiah)
                  </label>
                  <span className="text-[10px] text-indigo-600 font-extrabold bg-indigo-50 px-2 py-0.5 rounded-md">Min Rp 1.000</span>
                </div>
                
                <div className="relative group">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl font-black text-slate-400 font-mono group-focus-within:text-indigo-600 transition-colors">Rp</span>
                  <input
                    type="number"
                    id="amount-input"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Masukkan nominal"
                    disabled={isSubmitting}
                    className="w-full pl-14 pr-5 py-4 text-lg font-black text-slate-900 bg-slate-50/50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all font-mono shadow-sm hover:border-slate-300"
                  />
                </div>

                {/* Spelled-out Currency Description (Indonesian "Terbilang") */}
                <AnimatePresence>
                {amount && Number(amount) > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    className="bg-indigo-50/80 border border-indigo-100/80 rounded-xl p-3 flex items-start gap-2.5 overflow-hidden"
                  >
                    <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[9px] uppercase tracking-widest text-indigo-600 font-extrabold">Terbilang (Konfirmasi Nilai)</span>
                      <p className="text-xs text-indigo-950 font-bold capitalize italic leading-relaxed">
                        {terbilang(Number(amount))}
                      </p>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Presets Grid */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-1">Pilih Nominal Cepat:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {presets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setAmount(val.toString())}
                      className={`py-3 text-xs font-black border rounded-xl transition-all cursor-pointer text-center active:scale-95 ${
                        amount === val.toString()
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-md shadow-indigo-600/10 scale-[1.02]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm'
                      }`}
                    >
                      Rp {val.toLocaleString('id-ID')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Information Alert */}
              <div className="bg-slate-50/80 border border-slate-200/60 p-4 rounded-2xl flex items-start gap-3">
                <div className="bg-white p-1 rounded-full shadow-sm border border-slate-200">
                  <Info className="w-4 h-4 text-slate-500 shrink-0" />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-extrabold text-slate-700 uppercase tracking-widest">Sarat & Batasan Transaksi</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    Setiap request top-up akan membuat invoice QRIS eksklusif yang berlaku selama 15 menit. Anda hanya diizinkan memiliki 1 invoice aktif dan <strong className="text-slate-700 font-bold">tidak dapat dibatalkan dalam waktu 1 menit pertama</strong> setelah dibuat untuk menghindari overload sistem.
                  </p>
                </div>
              </div>

              <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-3"
                >
                  <AlertTriangle className="w-5 h-5 shrink-0 text-red-500" />
                  <span>{error}</span>
                </motion.div>
              )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:scale-100 text-white text-sm font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-xl shadow-indigo-600/20 mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>MEMPROSES INVOICE...</span>
                  </>
                ) : (
                  <>
                    <span>BUAT INVOICE QRIS SEKARANG</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}

        {/* Step 2: Pay Invoice via QRIS (Active Transaction Layout) */}
        {activeTx && (
          <motion.div 
            key="active-tx"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            {/* Real-time Stepper State */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 flex justify-between items-center shadow-md shadow-slate-200/30">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 text-[10px] font-black shadow-sm">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span className="hidden sm:inline-block text-[11px] font-black text-slate-700 uppercase tracking-wider">Invoice Terbit</span>
              </div>
              <div className="h-px bg-slate-200 flex-grow mx-3 sm:mx-4"></div>
              <div className="flex items-center gap-2.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shadow-sm ${
                  txStatus === 'pending'
                    ? 'bg-indigo-600 text-white shadow-indigo-600/30'
                    : 'bg-emerald-100 border border-emerald-200 text-emerald-700'
                }`}>
                  {txStatus === 'pending' ? '2' : <Check className="w-3.5 h-3.5" />}
                </div>
                <span className={`text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${
                  txStatus === 'pending' ? 'text-indigo-600' : 'text-slate-500 hidden sm:inline-block'
                }`}>Pindai QRIS</span>
              </div>
              <div className="h-px bg-slate-200 flex-grow mx-3 sm:mx-4"></div>
              <div className="flex items-center gap-2.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shadow-sm ${
                  txStatus === 'completed'
                    ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                    : 'bg-slate-100 border border-slate-200 text-slate-400'
                }`}>3</div>
                <span className={`text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${
                  txStatus === 'completed' ? 'text-emerald-600' : 'text-slate-400 hidden sm:inline-block'
                }`}>Selesai</span>
              </div>
            </div>

            {/* Sandbox Banner */}
            {activeTx.sandboxMode && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col gap-1.5 text-amber-800 animate-pulse">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="text-[10px] font-black tracking-wider uppercase">Sandbox Mode Aktif</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                  Sistem billing sedang berada di lingkungan Sandbox (Pengujian). Anda tidak perlu mentransfer uang sungguhan. Cukup klik tombol simulasi <strong className="text-amber-700 font-bold">Bayar Sekarang (Simulasi)</strong> di bawah ini untuk mensimulasikan rilis pembayaran sukses.
                </p>
              </div>
            )}

            {/* Success State */}
            {txStatus === 'completed' && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-xl shadow-slate-200/40 flex flex-col items-center text-center gap-6"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-100 flex items-center justify-center text-emerald-600 shadow-md">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <span className="inline-block text-[10px] font-extrabold text-emerald-700 tracking-widest uppercase bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full mb-2">TRANSAKSI SELESAI</span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Top Up Berhasil!</h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Dana sebesar <strong className="text-slate-900 font-black">Rp {activeTx.amount.toLocaleString('id-ID')}</strong> berhasil diverifikasi dan telah dikreditkan ke dompet Orbit Cloud Anda.
                  </p>
                </div>

                <div className="w-full bg-slate-50 border border-slate-200/60 rounded-2xl p-5 space-y-3 text-left text-sm font-mono shadow-sm">
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="text-slate-400">Invoice ID</span>
                    <span className="font-bold text-xs break-all text-right ml-4">{activeTx.orderId}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-200/60 pt-3 text-slate-600">
                    <span className="text-slate-400">Metode Deposit</span>
                    <span className="font-semibold text-xs">QRIS Real-Time</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-200/60 pt-3 text-slate-800">
                    <span className="font-semibold">Jumlah Ditambahkan</span>
                    <span className="text-emerald-600 font-black text-base">Rp {activeTx.amount.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-2xl transition-all active:scale-95 cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  KEMBALI KE DASBOR UTAMA
                </button>
              </motion.div>
            )}

            {/* Pending QRIS State */}
            {txStatus === 'pending' && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-8 shadow-xl shadow-slate-200/40 flex flex-col gap-6 items-center"
              >
                
                {/* Total Payment Details Card */}
                <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-5 w-full flex flex-col gap-4 shadow-sm">
                  <div className="flex justify-between items-start border-b border-slate-200/80 pb-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">TOTAL PEMBAYARAN</span>
                      <span className="text-2xl sm:text-3xl font-black text-indigo-600 font-mono tracking-tighter mt-1">
                        Rp {activeTx.totalPayment.toLocaleString('id-ID')}
                      </span>
                    </div>
                    
                    {/* Expiration Timer Card */}
                    <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-100 rounded-xl text-red-600 shadow-sm">
                      <Clock className="w-5 h-5 animate-pulse shrink-0 text-red-500" />
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black tracking-widest uppercase">Batas Bayar</span>
                        <span className="text-sm font-black font-mono leading-none mt-0.5">{timeLeft || '--:--'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm font-mono">
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Nominal Deposit</span>
                      <span className="text-slate-700 font-bold mt-0.5">Rp {activeTx.amount.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Biaya QRIS Admin</span>
                      <span className="text-slate-700 font-bold mt-0.5">Rp {activeTx.fee.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="col-span-2 border-t border-slate-200/80 pt-3 flex flex-col">
                      <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Invoice ID</span>
                      <span className="text-slate-600 font-bold break-all mt-0.5">{activeTx.orderId}</span>
                    </div>
                  </div>
                </div>

                {/* QR Code Graphic Frame */}
                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full border border-indigo-100">
                    <QrCode className="w-4 h-4 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">PINDAI KODE QR BERIKUT</span>
                  </div>
                  
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="relative border-[6px] border-slate-50 p-4 rounded-3xl bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center ring-1 ring-slate-200"
                  >
                    {qrCodeUrl ? (
                      <div className="relative group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={qrCodeUrl} 
                          alt="QRIS QR Code" 
                          className="w-56 h-56 sm:w-64 sm:h-64 select-none object-contain"
                        />
                        {/* Interactive Scan Overlay */}
                        <div className="absolute inset-0 border-4 border-indigo-500/0 rounded-xl opacity-0 group-hover:opacity-100 group-hover:border-indigo-500/20 transition-all pointer-events-none duration-300"></div>
                      </div>
                    ) : (
                      <div className="w-56 h-56 sm:w-64 sm:h-64 flex flex-col justify-center items-center gap-3 text-slate-400 bg-slate-50/50 rounded-2xl border border-slate-100">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Menghasilkan QRIS...</span>
                      </div>
                    )}
                  </motion.div>

                  <div className="flex flex-col items-center gap-3 mt-1 w-full max-w-sm">
                    <div className="flex flex-col gap-2 items-center justify-center p-3 bg-slate-50/80 border border-slate-200/70 rounded-2xl w-full shadow-sm">
                      <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest">Didukung Oleh</span>
                      <div className="flex items-center justify-center gap-4 flex-wrap">
                        {/* GoPay */}
                        <img src="https://upload.wikimedia.org/wikipedia/commons/8/86/Gopay_logo.svg" alt="GoPay" className="h-3.5 object-contain opacity-90 hover:opacity-100 transition-opacity" />
                        {/* OVO */}
                        <img src="https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_ovo_purple.svg" alt="OVO" className="h-3.5 object-contain opacity-90 hover:opacity-100 transition-opacity" />
                        {/* DANA */}
                        <img src="https://upload.wikimedia.org/wikipedia/commons/7/72/Logo_dana_blue.svg" alt="DANA" className="h-3.5 object-contain opacity-90 hover:opacity-100 transition-opacity" />
                        {/* ShopeePay */}
                        <img src="https://upload.wikimedia.org/wikipedia/commons/f/fe/Shopee.svg" alt="ShopeePay" className="h-4 object-contain opacity-90 hover:opacity-100 transition-opacity grayscale-[20%]" />
                        {/* QRIS */}
                        <img src="https://upload.wikimedia.org/wikipedia/commons/a/a2/Logo_QRIS.svg" alt="QRIS" className="h-4 object-contain opacity-90 hover:opacity-100 transition-opacity" />
                      </div>
                    </div>

                    {/* Copy Raw Code String for Single-Device user ease */}
                    {activeTx.qrString && (
                      <button
                        type="button"
                        onClick={handleCopyRawString}
                        className="w-full text-xs text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors flex items-center justify-center gap-2 bg-white border border-slate-200 px-4 py-3 rounded-xl cursor-pointer font-bold shadow-sm active:scale-[0.98]"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-600" />
                            <span className="text-emerald-600 font-black">Berhasil Disalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                            <span>Salin Kode QRIS (Pembayaran Satu HP)</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Sandbox Payment Simulator Trigger */}
                {activeTx.sandboxMode && (
                  <div className="w-full border-t border-slate-200 pt-4 flex flex-col gap-2">
                    <span className="text-[8px] font-bold text-amber-600 uppercase tracking-widest text-center block">SISTEM DEPOSIT TESTING</span>
                    <button
                      onClick={handleSimulatePayment}
                      disabled={isSimulating}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      {isSimulating ? (
                        <>
                          <Loader2 className="w-4.5 h-4.5 animate-spin text-white" />
                          <span>MENGIRIMKAN SINYAL SIMULASI PEMBAYARAN...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 text-white fill-white" />
                          <span>BAYAR SEKARANG (SIMULASI SUKSES)</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Cancel Top Up Invoice Action */}
                <div className="w-full border-t border-slate-100 pt-5 flex flex-col gap-3">
                  <AnimatePresence>
                  {cancelCooldown > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-[10px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-start gap-2 overflow-hidden"
                    >
                      <AlertCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="leading-relaxed">
                        Anti-Spam: Pembatalan dikunci sementara selama <strong className="text-indigo-600 font-bold font-mono">{cancelCooldown}</strong> detik.
                      </span>
                    </motion.div>
                  )}
                  </AnimatePresence>

                  <button
                    onClick={handleCancelInvoice}
                    disabled={isCancelling || cancelCooldown > 0}
                    className={`w-full py-3.5 border rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer text-xs font-bold shadow-sm active:scale-[0.98] ${
                      cancelCooldown > 0
                        ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-80'
                        : 'border-red-200 bg-white hover:bg-red-50 text-red-600 hover:border-red-300'
                    }`}
                    id="cancel-invoice-btn"
                  >
                    {isCancelling ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>MEMBATALKAN INVOICE...</span>
                      </>
                    ) : (
                      <>
                        <span>BATALKAN INVOICE PEMBAYARAN</span>
                        {cancelCooldown > 0 ? ` (${cancelCooldown}s)` : null}
                      </>
                    )}
                  </button>
                </div>

                {/* Error Banner inside Pending Frame */}
                <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 w-full flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{error}</span>
                  </motion.div>
                )}
                </AnimatePresence>

                {/* Detailed Payment Guide Accordion */}
                <div className="w-full text-slate-600 space-y-3 border-t border-slate-100 pt-5 text-left bg-slate-50/50 p-4 rounded-2xl border">
                  <div className="flex items-center gap-2">
                    <div className="bg-emerald-100 p-1 rounded-full">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">PANDUAN TRANSAKSI AMAN</span>
                  </div>
                  <ol className="list-decimal list-inside text-[11px] text-slate-500 font-medium space-y-2 leading-relaxed ml-1">
                    <li>Buka e-wallet (<strong className="text-slate-700">GoPay, OVO, Dana, ShopeePay</strong>) atau mobile banking (<strong className="text-slate-700">BCA, Mandiri, BRI</strong>, dll).</li>
                    <li>Gunakan fitur <strong className="text-slate-700">Scan QRIS</strong> atau unggah gambar QR ini.</li>
                    <li>Pastikan nominal sesuai: <strong className="text-indigo-600 font-black font-mono">Rp {activeTx.totalPayment.toLocaleString('id-ID')}</strong>.</li>
                    <li>Selesaikan pembayaran. Saldo masuk secara otomatis dalam <strong className="text-emerald-600">3 - 10 detik</strong>.</li>
                  </ol>
                </div>
              </motion.div>
            )}

            {/* Cancelled or Expired State */}
            {(txStatus === 'cancelled' || txStatus === 'expired') && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-xl shadow-slate-200/40 flex flex-col items-center text-center gap-6"
              >
                <div className="w-20 h-20 rounded-full bg-red-50 border-4 border-red-100 flex items-center justify-center text-red-600 shadow-sm">
                  <AlertTriangle className="w-10 h-10 text-red-500" />
                </div>
                <div className="space-y-2">
                  <span className="inline-block text-[10px] font-extrabold text-red-600 tracking-widest uppercase bg-red-50 border border-red-100 px-3 py-1 rounded-full mb-2">TRANSAKSI GAGAL</span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {txStatus === 'expired' ? 'Invoice Kadaluarsa' : 'Invoice Dibatalkan'}
                  </h3>
                  <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                    Tagihan deposit Anda telah berakhir atau dibatalkan. Silakan buat invoice baru jika Anda masih ingin melakukan deposit.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setActiveTx(null);
                    setAmount('');
                    setError('');
                  }}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-2xl transition-all active:scale-95 cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  COBA DEPOSIT KEMBALI
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
        </AnimatePresence>

      </main>

      {/* Footer Premium */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-slate-400 mt-auto">
        <div className="max-w-xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[10px]">
          <p className="font-semibold text-slate-400">
            &copy; {new Date().getFullYear()} Orbit Cloud Premium. All rights reserved.
          </p>
          <div className="flex items-center gap-3 text-[9px] font-semibold text-slate-400">
            <span>PCI-DSS Secured</span>
            <span>&bull;</span>
            <span>256-bit SSL</span>
            <span>&bull;</span>
            <span>Auto-Release 24/7</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
