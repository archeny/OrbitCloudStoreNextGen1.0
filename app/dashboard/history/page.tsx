'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  History, 
  RotateCw, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle,
  HelpCircle,
  Calendar,
  Wallet,
  Coins,
  AlertTriangle
} from 'lucide-react';

export default function HistoryPage() {
  const router = useRouter();

  // User details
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

  const [historyList, setHistoryList] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState('');
  const [selectedTx, setSelectedTx] = useState<any>(null);
  const [redirectCountdown, setRedirectCountdown] = useState(5);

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

  // Authenticate user & load session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('session_user');
      if (!stored) {
        router.push('/login');
      } else {
        try {
          const parsed = JSON.parse(stored);
          // Fetch updated profile
          fetch(`/api/user/profile?id=${parsed.id}`)
            .then(res => res.json())
            .then(data => {
              if (data.success && data.user) {
                setUser(data.user);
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

  // Fetch top-up history
  const fetchHistory = async (userId: number) => {
    setIsLoadingHistory(true);
    setError('');
    try {
      const response = await fetch(`/api/topup/history?user_id=${userId}`);
      const data = await response.json();
      if (data.success) {
        setHistoryList(data.history);
      } else {
        setError(data.error || 'Gagal memuat riwayat transaksi.');
      }
    } catch (err: any) {
      setError(err.message || 'Gagal menghubungi server.');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (user && user.id) {
      const uid = user.id;
      Promise.resolve().then(() => {
        fetchHistory(uid);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleRefresh = () => {
    if (user && user.id) {
      fetchHistory(user.id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-[8px] font-black text-emerald-700 uppercase tracking-wider">
            <CheckCircle2 className="w-2.5 h-2.5" />
            <span>SUKSES</span>
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-100 text-[8px] font-black text-amber-700 uppercase tracking-wider animate-pulse">
            <Clock className="w-2.5 h-2.5" />
            <span>PENDING</span>
          </span>
        );
      case 'expired':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[8px] font-black text-slate-500 uppercase tracking-wider">
            <XCircle className="w-2.5 h-2.5" />
            <span>KADALUARSA</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-100 text-[8px] font-black text-red-700 uppercase tracking-wider">
            <XCircle className="w-2.5 h-2.5" />
            <span>BATAL</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-[8px] font-black text-slate-600 uppercase tracking-wider">
            <AlertCircle className="w-2.5 h-2.5" />
            <span>{status.toUpperCase()}</span>
          </span>
        );
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }) + ' WIB';
    } catch (e) {
      return dateStr;
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <span className="text-[10px] font-extrabold text-slate-500 tracking-widest mt-2 uppercase">MEMBUKA RIWAYAT...</span>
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
              Maaf, Anda belum dapat melihat riwayat transaksi karena akun Anda belum terverifikasi secara penuh.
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
            onClick={() => router.push('/dashboard')}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer text-[10px] font-bold"
            id="back-to-dashboard-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>DASHBOARD</span>
          </button>
          
          <span className="text-[10px] font-extrabold tracking-widest text-slate-500 uppercase">Riwayat Top Up</span>
          
          <button
            onClick={handleRefresh}
            disabled={isLoadingHistory}
            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            aria-label="Refresh history"
            id="refresh-history-btn"
          >
            <RotateCw className={`w-4 h-4 ${isLoadingHistory ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 flex-grow w-full flex flex-col gap-5">
        
        {/* Balance Card Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[7px] font-extrabold text-slate-500 uppercase tracking-widest leading-none">Saldo Akun Anda</span>
              <span className="text-sm font-black text-slate-950 mt-1 leading-none">
                Rp {(user.balance ?? 0).toLocaleString('id-ID')}
              </span>
            </div>
          </div>
          
          <button
            onClick={() => router.push('/dashboard/topup')}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-extrabold rounded-lg tracking-wider transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
            id="topup-now-btn"
          >
            <span>TOP UP SEKARANG</span>
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="text-[9px] font-extrabold text-red-600 bg-red-50 border border-red-100 rounded-lg p-3 flex items-center gap-2 animate-fade-in">
            <HelpCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* History List Container */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">Histori Transaksi</span>
            </div>
            <span className="text-[8px] font-bold text-slate-400">
              {historyList.length} Transaksi ditemukan
            </span>
          </div>

          {isLoadingHistory && historyList.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <span className="text-[9px] font-extrabold uppercase tracking-widest">Memuat histori pembayaran...</span>
            </div>
          ) : historyList.length === 0 ? (
            <div className="py-16 px-4 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                <Coins className="w-6 h-6 text-slate-300" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-950">Belum ada transaksi</h4>
                <p className="text-[9px] text-slate-500 max-w-xs font-medium leading-normal">
                  Anda belum pernah melakukan top-up. Semua riwayat transaksi Anda melalui Pakasir API Gateway akan terekam otomatis di sini.
                </p>
              </div>
              <button
                onClick={() => router.push('/dashboard/topup')}
                className="mt-1 px-3 py-1.5 border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-[9px] font-extrabold rounded-lg text-slate-700 hover:text-blue-600 transition-all cursor-pointer"
              >
                Isi Saldo Pertama Anda
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-150">
              {historyList.map((tx) => (
                <div 
                  key={tx.order_id} 
                  className={`p-4 hover:bg-slate-50/50 transition-colors cursor-pointer ${selectedTx?.order_id === tx.order_id ? 'bg-blue-50/20' : ''}`}
                  onClick={() => setSelectedTx(selectedTx?.order_id === tx.order_id ? null : tx)}
                  id={`history-item-${tx.order_id}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] font-black text-slate-950 truncate">
                        {tx.order_id}
                      </span>
                      <span className="text-[8px] font-bold text-slate-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-2.5 h-2.5" />
                        <span>{formatDate(tx.created_at)}</span>
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-xs font-black text-slate-950">
                        Rp {tx.amount.toLocaleString('id-ID')}
                      </span>
                      {getStatusBadge(tx.status)}
                    </div>
                  </div>

                  {/* Expandable Details Container */}
                  {selectedTx?.order_id === tx.order_id && (
                    <div className="mt-3 pt-3 border-t border-slate-150 text-[9px] text-slate-600 space-y-1.5 animate-fade-in">
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-400">Order ID:</span>
                        <span className="font-mono font-bold text-slate-800">{tx.order_id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-400">Metode Pembayaran:</span>
                        <span className="font-bold text-slate-800 uppercase">{tx.payment_method}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-400">Nominal Pokok:</span>
                        <span className="font-bold text-slate-800">Rp {tx.amount.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-400">Biaya Layanan:</span>
                        <span className="font-bold text-slate-800">Rp {tx.fee.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-100 pt-1.5">
                        <span className="font-extrabold text-slate-800">Total Pembayaran:</span>
                        <span className="font-black text-slate-950">Rp {tx.total_payment.toLocaleString('id-ID')}</span>
                      </div>
                      {tx.completed_at && (
                        <div className="flex justify-between text-emerald-600 bg-emerald-50 border border-emerald-100 p-1.5 rounded-lg mt-1">
                          <span className="font-bold">Selesai Pada:</span>
                          <span className="font-extrabold">{formatDate(tx.completed_at)}</span>
                        </div>
                      )}
                      {tx.status === 'pending' && (
                        <div className="flex flex-col gap-1 text-amber-700 bg-amber-50 border border-amber-100 p-1.5 rounded-lg mt-1">
                          <p className="font-medium leading-normal">
                            Menunggu scan QRIS atau konfirmasi dari Pakasir API Gateway.
                          </p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push('/dashboard/topup');
                            }}
                            className="mt-1 py-1 bg-amber-500 hover:bg-amber-600 text-white text-[8px] font-extrabold rounded-md text-center transition-colors"
                          >
                            LIHAT QRIS PEMBAYARAN
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Help Tip */}
        <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 flex gap-2.5 items-start text-slate-500 text-[9px] leading-normal font-medium">
          <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <strong className="text-slate-700 font-bold block">Butuh bantuan transaksi?</strong>
            <p>
              Apabila saldo Anda belum bertambah setelah melakukan pembayaran QRIS, silakan tekan tombol refresh <RotateCw className="w-2.5 h-2.5 inline mx-0.5 text-slate-600" /> di pojok kanan atas untuk menyinkronkan status secara real-time langsung ke server Pakasir.
            </p>
          </div>
        </div>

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
