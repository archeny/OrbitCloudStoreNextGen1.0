'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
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

    const txCreatedAt = new Date(activeTx.createdAt).getTime();
    
    const updateCooldown = () => {
      const elapsed = Date.now() - txCreatedAt;
      const remainingMs = 60000 - elapsed;
      if (remainingMs <= 0) {
        setCancelCooldown(0);
      } else {
        setCancelCooldown(Math.ceil(remainingMs / 1000));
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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Header Premium - Gorgeous Light Mode */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button 
            onClick={() => {
              router.push('/dashboard');
            }}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors flex items-center gap-2 cursor-pointer text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
            <span>Dasbor</span>
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-xs font-black tracking-widest text-indigo-600 uppercase">TOP UP SALDO</span>
            <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Automatic QRIS Gateway</span>
          </div>
          
          <div className="flex items-center gap-2 text-xs bg-slate-100 border border-slate-200 rounded-full px-3 py-1">
            <Wallet className="w-3.5 h-3.5 text-indigo-600" />
            <span className="font-mono text-slate-700 font-bold">Rp {Number(user.balance || 0).toLocaleString('id-ID')}</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 flex-grow w-full flex flex-col gap-6">
        
        {/* Step 1: Input Amount Form - Highly Structured Light Mode */}
        {!activeTx && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Wallet className="w-5 h-5 animate-pulse" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-extrabold text-indigo-600 uppercase tracking-widest">SISTEM DEPOSIT</span>
                  <span className="text-xs sm:text-sm font-black text-slate-800">QRIS Real-Time Otomatis 24 Jam</span>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-[10px] font-bold">
                <Zap className="w-3 h-3 text-emerald-600 fill-emerald-600 animate-bounce" />
                <span>Instan</span>
              </div>
            </div>

            <form onSubmit={handleCreateInvoice} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="amount-input">
                    Nominal Deposit (Rupiah)
                  </label>
                  <span className="text-[9px] text-indigo-600 font-extrabold">Min Rp 1.000</span>
                </div>
                
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-slate-400 font-mono">Rp</span>
                  <input
                    type="number"
                    id="amount-input"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Masukkan nominal, contoh: 10000"
                    disabled={isSubmitting}
                    className="w-full pl-12 pr-4 py-3 text-base font-black text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all font-mono shadow-sm"
                  />
                </div>

                {/* Spelled-out Currency Description (Indonesian "Terbilang") */}
                {amount && Number(amount) > 0 && (
                  <div className="mt-1 bg-indigo-50/50 border border-indigo-100/80 rounded-lg p-2.5 animate-fade-in flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] uppercase tracking-widest text-indigo-600 font-extrabold">Terbilang (Konfirmasi Nilai)</span>
                      <p className="text-[11px] text-indigo-950 font-bold capitalize italic leading-relaxed">
                        {terbilang(Number(amount))}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Presets Grid */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Preset Nominal Cepat:</span>
                <div className="grid grid-cols-4 gap-2">
                  {presets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setAmount(val.toString())}
                      className={`py-2 text-[10px] font-black border rounded-lg transition-all cursor-pointer text-center ${
                        amount === val.toString()
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-350 hover:bg-slate-100'
                      }`}
                    >
                      Rp {val.toLocaleString('id-ID')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Information Alert */}
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-start gap-2.5">
                <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] font-extrabold text-slate-700 uppercase tracking-widest">Sarat & Batasan Transaksi</span>
                  <p className="text-[10px] text-slate-500 leading-normal font-medium">
                    Setiap request top-up akan membuat invoice QRIS eksklusif yang berlaku selama 15 menit. Anda hanya diizinkan memiliki 1 invoice aktif dan <strong className="text-slate-700 font-bold">tidak dapat dibatalkan dalam waktu 1 menit pertama</strong> setelah dibuat untuk menghindari overload sistem.
                  </p>
                </div>
              </div>

              {error && (
                <div className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2.5 animate-fade-in">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg shadow-indigo-600/10"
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
          </div>
        )}

        {/* Step 2: Pay Invoice via QRIS (Active Transaction Layout) */}
        {activeTx && (
          <div className="flex flex-col gap-5 animate-fade-in">
            {/* Real-time Stepper State */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex justify-between items-center shadow-sm">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 text-[10px] font-black">1</div>
                <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Invoice Terbit</span>
              </div>
              <div className="h-px bg-slate-200 flex-grow mx-2"></div>
              <div className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  txStatus === 'pending'
                    ? 'bg-indigo-600 text-white animate-pulse'
                    : 'bg-emerald-100 border border-emerald-200 text-emerald-700'
                }`}>2</div>
                <span className={`text-[10px] font-black uppercase tracking-wider ${
                  txStatus === 'pending' ? 'text-indigo-600' : 'text-slate-500'
                }`}>Pindai QRIS</span>
              </div>
              <div className="h-px bg-slate-200 flex-grow mx-2"></div>
              <div className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                  txStatus === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 border border-slate-200 text-slate-400'
                }`}>3</div>
                <span className={`text-[10px] font-black uppercase tracking-wider ${
                  txStatus === 'completed' ? 'text-emerald-600' : 'text-slate-400'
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
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col items-center text-center gap-4 animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-md">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold text-emerald-700 tracking-widest uppercase bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">TRANSAKSI SELESAI</span>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">Top Up Saldo Berhasil!</h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                    Dana sebesar <strong className="text-slate-900 font-bold">Rp {activeTx.amount.toLocaleString('id-ID')}</strong> berhasil diverifikasi dan telah dikreditkan ke dompet Orbit Cloud Anda. Terima kasih atas kerja sama Anda!
                  </p>
                </div>

                <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-left text-xs font-mono">
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="text-slate-400">Invoice ID</span>
                    <span className="font-bold">{activeTx.orderId}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-200 pt-2 text-slate-600">
                    <span className="text-slate-400">Metode Deposit</span>
                    <span className="font-semibold">QRIS Real-Time</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-200 pt-2 text-slate-800">
                    <span className="font-semibold">Jumlah Ditambahkan</span>
                    <span className="text-emerald-600 font-black">Rp {activeTx.amount.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-md"
                >
                  KEMBALI KE DASBOR UTAMA
                </button>
              </div>
            )}

            {/* Pending QRIS State */}
            {txStatus === 'pending' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col gap-5 items-center">
                
                {/* Total Payment Details Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 w-full flex flex-col gap-3">
                  <div className="flex justify-between items-start border-b border-slate-200 pb-3">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest">TOTAL PEMBAYARAN</span>
                      <span className="text-xl font-black text-indigo-600 font-mono tracking-tight mt-0.5">
                        Rp {activeTx.totalPayment.toLocaleString('id-ID')}
                      </span>
                    </div>
                    
                    {/* Expiration Timer Card */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-100 rounded-xl text-red-600">
                      <Clock className="w-4 h-4 animate-pulse shrink-0 text-red-500" />
                      <div className="flex flex-col">
                        <span className="text-[6px] font-black tracking-widest uppercase">Batas Bayar</span>
                        <span className="text-xs font-black font-mono leading-none">{timeLeft || '--:--'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[8px] font-bold uppercase">Nominal Deposit</span>
                      <span className="text-slate-700 font-semibold">Rp {activeTx.amount.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-slate-400 text-[8px] font-bold uppercase">Biaya QRIS Admin</span>
                      <span className="text-slate-700 font-semibold">Rp {activeTx.fee.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="col-span-2 border-t border-slate-200 pt-2 flex flex-col">
                      <span className="text-slate-400 text-[8px] font-bold uppercase">Invoice ID</span>
                      <span className="text-slate-600 font-bold break-all">{activeTx.orderId}</span>
                    </div>
                  </div>
                </div>

                {/* QR Code Graphic Frame */}
                <div className="flex flex-col items-center gap-2.5 w-full">
                  <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest animate-pulse">PINDAI KODE QR BERIKUT</span>
                  
                  <div className="relative border-4 border-slate-100 p-4 rounded-2xl bg-white shadow-md flex items-center justify-center">
                    {qrCodeUrl ? (
                      <div className="relative group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={qrCodeUrl} 
                          alt="QRIS QR Code" 
                          className="w-48 h-48 sm:w-52 sm:h-52 select-none"
                        />
                        {/* Interactive Scan Overlay */}
                        <div className="absolute inset-0 border-2 border-dashed border-indigo-500/20 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                      </div>
                    ) : (
                      <div className="w-48 h-48 sm:w-52 sm:h-52 flex flex-col justify-center items-center gap-2 text-slate-400 bg-slate-50 rounded-lg">
                        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
                        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Mempersiapkan QRIS...</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-2 mt-1">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 text-[9px] font-bold">
                      <QrCode className="w-3.5 h-3.5 text-indigo-600 animate-bounce" />
                      <span>Mendukung GoPay, OVO, ShopeePay, Dana, LinkAja & M-Banking</span>
                    </div>

                    {/* Copy Raw Code String for Single-Device user ease */}
                    {activeTx.qrString && (
                      <button
                        type="button"
                        onClick={handleCopyRawString}
                        className="text-[9px] text-slate-500 hover:text-indigo-600 transition-colors flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer font-bold"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600 font-extrabold">Berhasil Disalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-slate-400" />
                            <span>Salin String QRIS (Untuk Pembayaran Mandiri)</span>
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
                <div className="w-full border-t border-slate-200 pt-4 flex flex-col gap-2">
                  <div className="flex flex-col gap-1.5">
                    {cancelCooldown > 0 ? (
                      <div className="text-[9px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <span>
                          Anti-Spam Lock Aktif: Tombol pembatalan dikunci selama <strong className="text-indigo-600 font-bold font-mono">{cancelCooldown}</strong> detik demi mencegah banjir request payment gateway.
                        </span>
                      </div>
                    ) : null}

                    <button
                      onClick={handleCancelInvoice}
                      disabled={isCancelling || cancelCooldown > 0}
                      className={`w-full py-2.5 border rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer text-[10px] font-bold shadow-sm ${
                        cancelCooldown > 0
                          ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                          : 'border-red-200 bg-red-50 hover:bg-red-100/60 text-red-600 hover:border-red-300'
                      }`}
                      id="cancel-invoice-btn"
                    >
                      {isCancelling ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>MEMBATALKAN INVOICE DI GATEWAY...</span>
                        </>
                      ) : (
                        <>
                          <span>BATALKAN INVOICE PEMBAYARAN</span>
                          {cancelCooldown > 0 ? ` (${cancelCooldown}s)` : null}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Error Banner inside Pending Frame */}
                {error && (
                  <div className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 w-full flex items-center gap-2 animate-fade-in">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Detailed Payment Guide Accordion */}
                <div className="w-full text-slate-600 space-y-2 border-t border-slate-200 pt-4 text-left">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span className="text-[9px] font-bold text-slate-700 uppercase tracking-widest">PANDUAN TRANSAKSI SECURE QRIS:</span>
                  </div>
                  <ol className="list-decimal list-inside text-[10px] text-slate-500 font-medium space-y-1.5 leading-relaxed">
                    <li>Buka e-wallet (<strong className="text-slate-800 font-semibold">GoPay, OVO, Dana, LinkAja, ShopeePay</strong>) atau aplikasi mobile banking (<strong className="text-slate-800 font-semibold">BCA, Mandiri, BRI, BNI</strong>, dll) Anda.</li>
                    <li>Gunakan fitur <strong className="text-slate-800 font-semibold">Scan QRIS</strong> atau unggah screenshot kode QR ini di aplikasi pembayaran tersebut.</li>
                    <li>Pastikan nilai nominal yang tertera pada aplikasi Anda sama persis dengan total tagihan: <strong className="text-indigo-600 font-black font-mono">Rp {activeTx.totalPayment.toLocaleString('id-ID')}</strong>.</li>
                    <li>Selesaikan pembayaran. Sistem cerdas Orbit Cloud akan mendeteksi rilis dana dan mengkreditkan saldo secara <strong className="text-emerald-600 font-bold">Otomatis & Real-Time</strong> dalam 3 - 10 detik setelah transaksi sukses.</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Cancelled or Expired State */}
            {(txStatus === 'cancelled' || txStatus === 'expired') && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col items-center text-center gap-4 animate-fade-in">
                <div className="w-14 h-14 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600 shadow-sm">
                  <AlertTriangle className="w-8 h-8 animate-pulse text-red-500" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[9px] font-bold text-red-600 tracking-widest uppercase bg-red-50 border border-red-100 px-3 py-1 rounded-full">TRANSAKSI GAGAL</span>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    {txStatus === 'expired' ? 'Invoice Deposit Kadaluarsa' : 'Invoice Deposit Dibatalkan'}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Tagihan deposit Anda telah berakhir atau berhasil dibatalkan secara permanen di database pembayaran. Silakan ajukan ulang dengan nominal baru.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setActiveTx(null);
                    setAmount('');
                    setError('');
                  }}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-sm"
                >
                  COBA DEPOSIT KEMBALI
                </button>
              </div>
            )}
          </div>
        )}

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
