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
  Check 
} from 'lucide-react';
import QRCode from 'qrcode';

export default function TopUpPage() {
  const router = useRouter();
  
  // App states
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

  const [authLoading, setAuthLoading] = useState(() => {
    if (typeof window !== 'undefined') {
      return !localStorage.getItem('session_user');
    }
    return true;
  });
  
  const [amount, setAmount] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [redirectCountdown, setRedirectCountdown] = useState(5);
  
  // Active transaction state
  const [activeTx, setActiveTx] = useState<any>(null); // { orderId, amount, fee, totalPayment, qrString, expiredAt, sandboxMode }
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [txStatus, setTxStatus] = useState<'pending' | 'completed' | 'cancelled' | 'expired'>('pending');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('');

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
          // Fetch real user info to get the latest balance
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
      router.push('/dashboard');
    }
  }, [redirectCountdown, user, router]);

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

  // Preset amounts handlers
  const presets = [10000, 25000, 50000, 100000, 250000, 500000];

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 5000) {
      setError('Nominal minimal top-up adalah Rp 5.000');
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

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <span className="text-[10px] font-extrabold text-slate-500 tracking-widest mt-2 uppercase">MEMBUKA BILLING...</span>
      </div>
    );
  }

  if (user && !user.verified) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600 animate-bounce">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-tight">Verifikasi Akun Diperlukan</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">
              Maaf, Anda belum dapat melakukan top-up karena akun Anda belum terverifikasi secara penuh.
            </p>
            <p className="text-[10px] text-slate-400 leading-relaxed font-medium mt-1">
              Silakan isi data profil dan verifikasi kode OTP Gmail Anda di halaman utama dashboard terlebih dahulu.
            </p>
          </div>
          
          <div className="w-full bg-slate-50 border border-slate-100 rounded-lg py-2.5 px-4 text-[10px] text-slate-600 font-bold">
            Mengarahkan kembali ke Dashboard Utama dalam <span className="text-red-600 font-black text-xs">{redirectCountdown}</span> detik...
          </div>

          <button
            onClick={() => router.push('/dashboard')}
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold rounded-lg transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
            id="back-to-dashboard-btn"
          >
            <span>KEMBALI KE DASHBOARD SEKARANG</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Mini Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-xl mx-auto px-4 h-12 flex items-center justify-between">
          <button 
            onClick={() => {
              router.push('/dashboard');
            }}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer text-[10px] font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>KEMBALI</span>
          </button>
          
          <span className="text-[10px] font-extrabold tracking-widest text-slate-500 uppercase">Top Up Saldo</span>
          
          <div className="w-16" /> {/* Spacer */}
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 flex-grow w-full flex flex-col gap-5">
        
        {/* Step 1: Input Amount */}
        {!activeTx && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-[7px] font-extrabold text-slate-500 uppercase tracking-widest">Metode Pembayaran</span>
                <span className="text-[11px] font-bold text-slate-950">QRIS Real-Time Otomatis</span>
              </div>
            </div>

            <form onSubmit={handleCreateInvoice} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="amount-input">
                  Nominal Top Up (Rp)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rp</span>
                  <input
                    type="number"
                    id="amount-input"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Minimal 5.000"
                    disabled={isSubmitting}
                    className="w-full pl-9 pr-3 py-1.5 text-xs font-bold text-slate-950 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Presets Grid */}
              <div className="grid grid-cols-3 gap-1.5">
                {presets.map((val) => (
                  <button
                    key={val}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setAmount(val.toString())}
                    className="py-1 text-[10px] font-extrabold border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 rounded-lg transition-all text-slate-800 hover:text-blue-600 cursor-pointer"
                  >
                    Rp {val.toLocaleString('id-ID')}
                  </button>
                ))}
              </div>

              {error && (
                <div className="text-[9px] font-extrabold text-red-600 bg-red-50 border border-red-100 rounded-lg p-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-[10px] font-extrabold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>MEMPROSES INVOICE...</span>
                  </>
                ) : (
                  <>
                    <span>BUAT INVOICE QRIS</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Pay Invoice via QRIS */}
        {activeTx && (
          <div className="flex flex-col gap-4">
            {/* Sandbox Banner */}
            {activeTx.sandboxMode && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-col gap-1.5 text-amber-800 animate-fade-in">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="text-[10px] font-black tracking-wider uppercase">Sandbox Mode Aktif</span>
                </div>
                <p className="text-[9px] font-medium leading-normal">
                  Invoice ini dibuat dalam lingkungan pengujian. Klik tombol simulasi di bawah untuk mengirimkan sinyal pembayaran sukses dari Pakasir.
                </p>
              </div>
            )}

            {/* Success State */}
            {txStatus === 'completed' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col items-center text-center gap-3 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-extrabold text-emerald-600 tracking-widest uppercase">Pembayaran Sukses</span>
                  <h3 className="text-sm font-extrabold text-slate-950">Top Up Saldo Berhasil!</h3>
                  <p className="text-[9px] text-slate-500 font-medium max-w-sm">
                    Selamat, saldo Anda sebesar <strong className="text-slate-950 font-bold">Rp {activeTx.amount.toLocaleString('id-ID')}</strong> telah ditambahkan secara real-time ke akun Anda.
                  </p>
                </div>

                <div className="w-full bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 my-1 text-left space-y-1">
                  <div className="flex justify-between text-[9px] text-slate-500 font-medium">
                    <span>Order ID</span>
                    <span className="font-mono font-bold text-slate-800">{activeTx.orderId}</span>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-500 font-medium">
                    <span>Metode Pembayaran</span>
                    <span className="font-bold text-slate-800">QRIS Pakasir</span>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-500 font-medium">
                    <span>Jumlah Ditambahkan</span>
                    <span className="font-extrabold text-emerald-600">Rp {activeTx.amount.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold rounded-lg transition-colors cursor-pointer"
                >
                  KEMBALI KE DASHBOARD
                </button>
              </div>
            )}

            {/* Pending QRIS State */}
            {txStatus === 'pending' && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col items-center gap-4">
                <div className="flex items-center justify-between w-full border-b border-slate-100 pb-3">
                  <div className="flex flex-col">
                    <span className="text-[7px] font-extrabold text-slate-500 uppercase tracking-widest">Total Tagihan</span>
                    <span className="text-sm font-black text-slate-950">
                      Rp {activeTx.totalPayment.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[7px] text-slate-400 mt-0.5">Biaya admin: Rp {activeTx.fee.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 border border-red-100 rounded-lg text-red-600">
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    <span className="text-[10px] font-black tracking-wider leading-none font-mono">{timeLeft || '--:--'}</span>
                  </div>
                </div>

                {/* QR Code Container */}
                <div className="relative border border-slate-200 p-2.5 rounded-xl bg-white flex items-center justify-center shrink-0">
                  {qrCodeUrl ? (
                    <img 
                      src={qrCodeUrl} 
                      alt="QRIS QR Code" 
                      className="w-48 h-48 sm:w-56 sm:h-56"
                    />
                  ) : (
                    <div className="w-48 h-48 sm:w-56 sm:h-56 flex flex-col justify-center items-center gap-1.5 text-slate-400 bg-slate-50 rounded-lg">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                      <span className="text-[8px] font-bold uppercase tracking-wider">Membuat QR...</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-150 rounded-lg">
                  <QrCode className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-[9px] font-extrabold text-slate-600 uppercase tracking-wider">SCAN DENGAN APLIKASI PEMBAYARAN APA PUN</span>
                </div>

                {/* Sandbox Payment Simulator Trigger */}
                {activeTx.sandboxMode && (
                  <button
                    onClick={handleSimulatePayment}
                    disabled={isSimulating}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white text-[10px] font-extrabold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    {isSimulating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>MENGIRIMKAN SINYAL SIMULASI PEMBAYARAN...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>BAYAR SEKARANG (SIMULASI)</span>
                      </>
                    )}
                  </button>
                )}

                {/* Cancel Top Up Invoice */}
                <button
                  onClick={handleCancelInvoice}
                  disabled={isCancelling}
                  className="w-full py-2 border border-red-200 hover:border-red-350 bg-red-50/20 hover:bg-red-50/60 text-red-600 text-[10px] font-extrabold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  id="cancel-invoice-btn"
                >
                  {isCancelling ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>MEMBATALKAN INVOICE...</span>
                    </>
                  ) : (
                    <>
                      <span>BATALKAN INVOICE PEMBAYARAN</span>
                    </>
                  )}
                </button>

                <div className="w-full text-slate-400 space-y-1.5 text-left border-t border-slate-100 pt-3">
                  <span className="text-[8px] font-extrabold text-slate-500 uppercase tracking-widest block">Panduan Pembayaran:</span>
                  <ol className="list-decimal list-inside text-[8px] text-slate-500 font-medium space-y-0.5 leading-normal">
                    <li>Buka aplikasi GoPay, OVO, Dana, LinkAja, BCA, ShopeePay, atau Bank M-Banking Anda.</li>
                    <li>Pilih menu <strong className="text-slate-700 font-bold">Bayar</strong> atau <strong className="text-slate-700 font-bold">Scan QRIS</strong>.</li>
                    <li>Arahkan kamera ke QR Code di atas.</li>
                    <li>Sistem pembayaran kita akan mendeteksi transaksi secara <strong className="text-slate-700 font-bold">Otomatis & Real-Time</strong> ketika berhasil.</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Cancelled or Expired State */}
            {(txStatus === 'cancelled' || txStatus === 'expired') && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col items-center text-center gap-3 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-extrabold text-red-600 tracking-widest uppercase">Gagal</span>
                  <h3 className="text-sm font-extrabold text-slate-950">
                    {txStatus === 'expired' ? 'Transaksi Kadaluarsa' : 'Transaksi Dibatalkan'}
                  </h3>
                  <p className="text-[9px] text-slate-500 font-medium max-w-sm">
                    Pembayaran ini tidak berhasil diselesaikan atau telah melewati batas waktu kadaluarsa pembayaran. Silakan coba kembali.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTx(null)}
                  className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold rounded-lg transition-colors cursor-pointer"
                >
                  COBA TOP UP LAGI
                </button>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3 text-center text-slate-400 mt-auto">
        <div className="max-w-xl mx-auto px-4">
          <p className="text-[8px] font-medium text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}
