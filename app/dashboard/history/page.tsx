/* Created by Stenly - Modified for Premium Detail & Rich Light Mode UX */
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
  AlertTriangle,
  Search,
  Filter,
  Copy,
  Check,
  Receipt,
  Download,
  ExternalLink,
  Info,
  TrendingUp,
  Sparkles,
  Printer,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function HistoryPage() {
  const router = useRouter();

  // User States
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

  // History & Filters
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState('');
  
  // Tab control & Server Purchases
  const [activeTab, setActiveTab] = useState<'topup' | 'servers'>('topup');
  const [serverHistoryList, setServerHistoryList] = useState<any[]>([]);
  const [isLoadingServers, setIsLoadingServers] = useState(false);

  // Interactive detail expansion & modal states
  const [selectedTx, setSelectedTx] = useState<any>(null);
  const [receiptTx, setReceiptTx] = useState<any>(null); // For receipt popup modal
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  
  // Search & Status filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending' | 'failed'>('all');
  const [redirectCountdown, setRedirectCountdown] = useState(5);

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

  useEffect(() => {
    if (user && !user.verified && redirectCountdown === 0) {
      router.push('/dashboard/status');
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
        setHistoryList(data.history || []);
      } else {
        setError(data.error || 'Gagal memuat riwayat transaksi.');
      }
    } catch (err: any) {
      setError(err.message || 'Gagal menghubungi server.');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Fetch server history
  const fetchServerHistory = async (userId: number) => {
    setIsLoadingServers(true);
    try {
      const response = await fetch(`/api/user/servers?user_id=${userId}`);
      const data = await response.json();
      if (data.success) {
        setServerHistoryList(data.servers || []);
      }
    } catch (err) {
      console.error('Failed to load server purchase history:', err);
    } finally {
      setIsLoadingServers(false);
    }
  };

  useEffect(() => {
    if (user && user.id) {
      const uid = user.id;
      Promise.resolve().then(() => {
        fetchHistory(uid);
        fetchServerHistory(uid);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleRefresh = () => {
    if (user && user.id) {
      if (activeTab === 'topup') {
        fetchHistory(user.id);
      } else {
        fetchServerHistory(user.id);
      }
    }
  };

  // Copy helper
  const handleCopyText = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedOrderId(text);
    setTimeout(() => setCopiedOrderId(null), 2000);
  };

  // Filter & Search Logic
  const filteredHistory = historyList.filter(tx => {
    const matchesSearch = tx.order_id.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (statusFilter === 'all') return true;
    if (statusFilter === 'completed') return tx.status === 'completed';
    if (statusFilter === 'pending') return tx.status === 'pending';
    if (statusFilter === 'failed') return tx.status === 'expired' || tx.status === 'cancelled';
    return true;
  });

  // Calculator Statistics Widgets
  const successfulTx = historyList.filter(tx => tx.status === 'completed');
  const totalDepositSuccessful = successfulTx.reduce((sum, tx) => sum + Number(tx.amount), 0);
  const totalPendingCount = historyList.filter(tx => tx.status === 'pending').length;
  const averageDepositValue = successfulTx.length > 0 ? Math.round(totalDepositSuccessful / successfulTx.length) : 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-extrabold text-emerald-700 uppercase tracking-wider shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>SUKSES</span>
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[9px] font-extrabold text-amber-700 uppercase tracking-wider animate-pulse shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
            <span>PENDING</span>
          </span>
        );
      case 'expired':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            <span>EXPIRED</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-[9px] font-extrabold text-red-600 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            <span>BATAL</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[9px] font-extrabold text-slate-600 uppercase tracking-wider">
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
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-[10px] font-extrabold text-slate-500 tracking-widest mt-3 uppercase">MEMBUKA RIWAYAT...</span>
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
              Maaf, Anda belum dapat mengakses riwayat transaksi karena akun Anda belum terverifikasi secara penuh.
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
              Silakan lakukan pengisian data profil dan verifikasi akun Anda di halaman Status Akun terlebih dahulu.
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
      {/* Header Premium - Beautiful Light Mode */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors flex items-center gap-2 cursor-pointer text-xs font-semibold"
            id="back-to-dashboard-btn"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
            <span>Dasbor</span>
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-xs font-black tracking-widest text-indigo-600 uppercase">RIWAYAT TOP UP</span>
            <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Laporan Keuangan Otomatis</span>
          </div>
          
          <button
            onClick={handleRefresh}
            disabled={isLoadingHistory}
            className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center"
            aria-label="Refresh history"
            id="refresh-history-btn"
          >
            <RotateCw className={`w-4 h-4 text-slate-600 ${isLoadingHistory ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 flex-grow w-full flex flex-col gap-6">
        
        {/* Balance Status Banner */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-extrabold text-indigo-600 uppercase tracking-widest leading-none">DOMPET DIGITAL ORBIT</span>
              <span className="text-lg font-black text-slate-900 mt-1.5 leading-none">
                Rp {(user.balance ?? 0).toLocaleString('id-ID')}
              </span>
            </div>
          </div>
          
          <button
            onClick={() => router.push('/dashboard/topup')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black rounded-xl tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10 shrink-0 self-start sm:self-center"
            id="topup-now-btn"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>DEPOSIT SALDO BARU</span>
          </button>
        </div>

        {/* Premium Dashboard Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* Card 1: Total Deposit */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-1.5 shadow-sm hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between text-emerald-600">
              <span className="text-[7px] font-extrabold text-slate-400 uppercase tracking-widest">Total Sukses</span>
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            </div>
            <span className="text-xs sm:text-sm font-black text-slate-800 tracking-tight font-mono">
              Rp {totalDepositSuccessful.toLocaleString('id-ID')}
            </span>
            <span className="text-[8px] text-slate-400 font-semibold leading-none">Semua deposit berhasil</span>
          </div>

          {/* Card 2: Active Invoice */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-1.5 shadow-sm hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between text-amber-500">
              <span className="text-[7px] font-extrabold text-slate-400 uppercase tracking-widest">Invoice Pending</span>
              <Clock className="w-3.5 h-3.5 shrink-0" />
            </div>
            <span className="text-xs sm:text-sm font-black text-slate-800 tracking-tight font-mono">
              {totalPendingCount} Transaksi
            </span>
            <span className="text-[8px] text-slate-400 font-semibold leading-none">Butuh penyelesaian</span>
          </div>

          {/* Card 3: Avg Deposit */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-1.5 shadow-sm hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between text-indigo-500">
              <span className="text-[7px] font-extrabold text-slate-400 uppercase tracking-widest">Rata-rata Depo</span>
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            </div>
            <span className="text-xs sm:text-sm font-black text-slate-800 tracking-tight font-mono">
              Rp {averageDepositValue.toLocaleString('id-ID')}
            </span>
            <span className="text-[8px] text-slate-400 font-semibold leading-none font-sans">Per transaksi sukses</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('topup')}
            className={`flex-1 py-1.5 text-center text-[10px] font-black rounded-lg transition-all cursor-pointer uppercase ${
              activeTab === 'topup'
                ? 'bg-white text-[#171717] shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Top Up Saldo
          </button>
          <button
            onClick={() => setActiveTab('servers')}
            className={`flex-1 py-1.5 text-center text-[10px] font-black rounded-lg transition-all cursor-pointer uppercase ${
              activeTab === 'servers'
                ? 'bg-white text-[#171717] shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Pembelian Server ({serverHistoryList.length})
          </button>
        </div>

        {activeTab === 'topup' ? (
          <>
            {/* Dynamic Controls: Filter by Status & Live Text Search */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3.5">
              {/* Status Selectors */}
              <div className="flex flex-col gap-2">
                <label className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Filter className="w-3 h-3 text-indigo-600" />
                  <span>Saring Status Transaksi:</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black tracking-wider transition-all cursor-pointer ${
                      statusFilter === 'all'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    SEMUA
                  </button>
                  <button
                    onClick={() => setStatusFilter('completed')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black tracking-wider transition-all cursor-pointer ${
                      statusFilter === 'completed'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    SUKSES ({successfulTx.length})
                  </button>
                  <button
                    onClick={() => setStatusFilter('pending')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black tracking-wider transition-all cursor-pointer ${
                      statusFilter === 'pending'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    PENDING ({totalPendingCount})
                  </button>
                  <button
                    onClick={() => setStatusFilter('failed')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black tracking-wider transition-all cursor-pointer ${
                      statusFilter === 'failed'
                        ? 'bg-red-500 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    BATAL / EXPIRED
                  </button>
                </div>
              </div>

              {/* Search Box */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari berdasarkan Order ID invoice..."
                  className="w-full pl-10 pr-4 py-2.5 text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-xs placeholder-slate-400 text-slate-800"
                />
              </div>
            </div>

            {/* Error message banner */}
            {error && (
              <div className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2.5 animate-fade-in">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Core History List */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-indigo-600" />
                  <span className="text-[9px] font-extrabold text-slate-700 uppercase tracking-widest">DAFTAR TRANSAKSI</span>
                </div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-slate-200 px-2 py-0.5 rounded">
                  {filteredHistory.length} Transaksi Sesuai Filter
                </span>
              </div>

              {isLoadingHistory && filteredHistory.length === 0 ? (
                <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                  <span className="text-[9px] font-extrabold uppercase tracking-widest">Sinkronisasi data database...</span>
                </div>
              ) : filteredHistory.length === 0 ? (
                <div className="py-16 px-4 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                    <Coins className="w-6 h-6 text-slate-300" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800">Tidak ada transaksi ditemukan</h4>
                    <p className="text-[10px] text-slate-500 max-w-xs font-medium leading-normal">
                      Sistem tidak menemukan transaksi {statusFilter !== 'all' ? `berstatus ${statusFilter}` : ''} yang cocok dengan pencarian Anda.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setStatusFilter('all');
                      setSearchQuery('');
                    }}
                    className="mt-2 px-3.5 py-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-[9px] font-extrabold rounded-lg text-slate-600 transition-all cursor-pointer uppercase tracking-wider"
                  >
                    Reset Filter Pencarian
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredHistory.map((tx) => {
                    const isExpanded = selectedTx?.order_id === tx.order_id;
                    return (
                      <div 
                        key={tx.order_id} 
                        className={`transition-all ${isExpanded ? 'bg-indigo-50/15' : 'hover:bg-slate-50/50'}`}
                      >
                        {/* Header Item */}
                        <div 
                          className="p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer select-none"
                          onClick={() => setSelectedTx(isExpanded ? null : tx)}
                          id={`history-item-${tx.order_id}`}
                        >
                          <div className="flex flex-col min-w-0 gap-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-black text-slate-800 truncate font-mono tracking-tight">
                                {tx.order_id}
                              </span>
                              <span className="text-slate-300">|</span>
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">QRIS</span>
                            </div>
                            <span className="text-[9px] font-medium text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>{formatDate(tx.created_at)}</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-4 shrink-0">
                            <div className="flex flex-col items-end gap-1">
                              <span className="text-xs font-black text-slate-900 font-mono">
                                Rp {tx.amount.toLocaleString('id-ID')}
                              </span>
                              {getStatusBadge(tx.status)}
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-slate-400" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                        </div>

                        {/* Expandable detailed breakdown panel */}
                        {isExpanded && (
                          <div className="px-4 pb-5 sm:px-5 border-t border-slate-100 pt-4 bg-slate-50/40 text-[10px] text-slate-600 flex flex-col gap-3.5 animate-fade-in">
                            <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-b border-slate-100 pb-3 font-mono">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">ID Transaksi / Order</span>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-slate-700 break-all">{tx.order_id}</span>
                                  <button
                                    onClick={(e) => handleCopyText(tx.order_id, e)}
                                    className="p-1 hover:bg-slate-200 rounded transition-colors"
                                    title="Salin Order ID"
                                  >
                                    {copiedOrderId === tx.order_id ? (
                                      <Check className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3 h-3 text-slate-400" />
                                    )}
                                  </button>
                                </div>
                              </div>
                              
                              <div className="flex flex-col gap-0.5 text-right">
                                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider text-right">Metode Pembayaran</span>
                                <span className="font-bold text-slate-700 uppercase">Automatic {tx.payment_method || 'QRIS Gateway'}</span>
                              </div>

                              <div className="flex flex-col gap-0.5 mt-1">
                                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Rincian Nominal Pokok</span>
                                <span className="font-semibold text-slate-700">Rp {tx.amount.toLocaleString('id-ID')}</span>
                              </div>

                              <div className="flex flex-col gap-0.5 mt-1 text-right">
                                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider text-right">Biaya Layanan Web</span>
                                <span className="font-semibold text-slate-700">Rp {tx.fee.toLocaleString('id-ID')}</span>
                              </div>
                            </div>

                            {/* Total Payment and Status Section */}
                            <div className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">TOTAL TAGIHAN INVOICE</span>
                                <span className="text-sm font-black text-indigo-600 font-mono">
                                  Rp {tx.total_payment.toLocaleString('id-ID')}
                                </span>
                              </div>

                              <div className="flex gap-2">
                                {/* Receipt button (Only for successful) */}
                                {tx.status === 'completed' && (
                                  <button
                                    onClick={() => setReceiptTx(tx)}
                                    className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer text-[9px] shadow-xs transition-colors"
                                  >
                                    <Receipt className="w-3.5 h-3.5" />
                                    <span>TANDA TERIMA</span>
                                  </button>
                                )}

                                {/* Payment recovery button for pending transactions */}
                                {tx.status === 'pending' && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      router.push('/dashboard/topup');
                                    }}
                                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer text-[9px] shadow-xs transition-colors"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>BAYAR / PERIKSA QRIS</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {tx.completed_at && (
                              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-start gap-2.5 text-emerald-800">
                                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-[8px] font-extrabold uppercase tracking-widest text-emerald-700">SINKRONISASI SUKSES</span>
                                  <p className="font-semibold">
                                    Pembayaran terverifikasi penuh dan saldo telah masuk otomatis pada {formatDate(tx.completed_at)}.
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          /* Server purchases list */
          <div className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden animate-fade-in">
            <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600" />
                <span className="text-[9px] font-extrabold text-slate-700 uppercase tracking-widest">RIWAYAT PEMBELIAN SERVER</span>
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-slate-200 px-2 py-0.5 rounded">
                {serverHistoryList.length} Server Dideploy
              </span>
            </div>

            {isLoadingServers ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                <span className="text-[9px] font-extrabold uppercase tracking-widest">Memuat riwayat server...</span>
              </div>
            ) : serverHistoryList.length === 0 ? (
              <div className="py-16 px-4 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                  <History className="w-6 h-6 text-slate-300" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-800">Tidak ada riwayat pembelian</h4>
                  <p className="text-[10px] text-slate-500 max-w-xs font-medium leading-normal">
                    Anda belum pernah melakukan pembelian/penyewaan server Pterodactyl.
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 font-sans">
                {serverHistoryList.map((srv: any) => (
                  <div key={srv.id} className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <strong className="text-[11px] font-black text-slate-800 font-mono">{srv.server_name}</strong>
                        <span className="text-[7.5px] font-bold text-slate-400 px-1.5 py-0.5 bg-slate-100 rounded border border-slate-150 uppercase tracking-wide">
                          {srv.node_version ? `Node.js v${srv.node_version}` : 'Node.js'}
                        </span>
                      </div>
                      <span className="text-[9px] font-extrabold text-indigo-600 uppercase tracking-wide">{srv.package_name}</span>
                      <span className="text-[9px] text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Sewa: {formatDate(srv.created_at)}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                      <div className="text-right flex flex-col gap-0.5">
                        <strong className="text-xs font-black text-slate-800 font-mono">Rp {Number(srv.price || 0).toLocaleString('id-ID')}</strong>
                        <span className="text-[8px] font-extrabold text-emerald-600 uppercase tracking-widest">{srv.status === 'active' ? '● Aktif' : srv.status}</span>
                      </div>
                      <a 
                        href={srv.panel_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 bg-[#171717] hover:bg-slate-800 text-white rounded-lg text-[8px] font-bold tracking-wider uppercase shadow-xs flex items-center gap-1 transition-colors"
                      >
                        <span>Panel</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Secure & Support Alert Info */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex gap-3 items-start text-slate-500 text-[10px] leading-relaxed shadow-sm">
          <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-slate-700 font-bold block uppercase tracking-wider text-[9px]">Layanan Bantuan Transaksi:</strong>
            <p className="font-medium text-slate-500">
              Setiap pembayaran diproses secara asinkron lewat end-to-end webhook gateway. Jika saldo Anda tidak kunjung bertambah, tekan tombol refresh di atas untuk memeriksa status ulang. Layanan integrasi dilindungi standar enkripsi PCI-DSS Orbit Gateway 24/7.
            </p>
          </div>
        </div>

      </main>

      {/* FOOTER */}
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

      {/* HIGH-FIDELITY DIGITAL RECEIPT MODAL (LUNAS STAMPED) */}
      {receiptTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div className="relative bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-indigo-600 text-white px-5 py-3.5 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4" />
                <span className="text-[10px] font-black tracking-widest uppercase">E-Resit Resmi Pembayaran</span>
              </div>
              <button 
                onClick={() => setReceiptTx(null)}
                className="text-white/80 hover:text-white hover:bg-white/10 rounded-lg p-1 transition-all cursor-pointer text-xs font-bold"
              >
                TUTUP
              </button>
            </div>

            {/* Receipt Frame (Clean Printable White Canvas) */}
            <div className="p-6 sm:p-8 flex-grow overflow-y-auto space-y-6 relative bg-white" id="receipt-print-area">
              
              {/* PAID LUNAS Diagonal Watermark Stamp */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none pointer-events-none rotate-12 opacity-[0.06] border-[6px] border-emerald-600 p-3 rounded-xl flex flex-col items-center gap-0.5">
                <span className="text-6xl font-black tracking-widest text-emerald-600">PAID</span>
                <span className="text-3xl font-black tracking-widest text-emerald-600 leading-none">LUNAS</span>
              </div>

              {/* Company Logo & Invoice Meta */}
              <div className="flex justify-between items-start gap-4">
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-md bg-indigo-600 flex items-center justify-center text-white font-black text-xs">O</div>
                    <span className="text-xs font-black tracking-wider text-slate-800">ORBIT CLOUD</span>
                  </div>
                  <span className="text-[8px] text-slate-400 font-bold mt-1 uppercase tracking-widest leading-none">PAKASIR BILLING NETWORK</span>
                </div>
                
                <div className="flex flex-col text-right">
                  <span className="text-[8px] font-black tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded self-end">SUCCESSFUL PAYMENT</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-1.5">{receiptTx.order_id}</span>
                </div>
              </div>

              {/* Receipt Body Line Details */}
              <div className="border-t-2 border-dashed border-slate-200 pt-5 space-y-4">
                <div className="grid grid-cols-2 gap-y-3 text-[10px]">
                  
                  {/* Customer Information */}
                  <div className="flex flex-col gap-0.5">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px]">Diterbitkan Untuk:</span>
                    <span className="text-slate-800 font-black truncate">{user.email || 'Pelanggan Orbit Cloud'}</span>
                    <span className="text-slate-500 font-semibold">{user.username || 'User Verified'}</span>
                  </div>

                  {/* Payment Time */}
                  <div className="flex flex-col gap-0.5 text-right">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px] text-right">Waktu Pembayaran:</span>
                    <span className="text-slate-800 font-bold font-mono">{formatDate(receiptTx.completed_at || receiptTx.created_at)}</span>
                  </div>

                  {/* Transaction Gateway */}
                  <div className="flex flex-col gap-0.5">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px]">Gateway Referensi:</span>
                    <span className="text-slate-700 font-bold uppercase">{receiptTx.payment_method || 'QRIS Webhook'}</span>
                  </div>

                  {/* Status */}
                  <div className="flex flex-col gap-0.5 text-right">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px] text-right">Status Deposit:</span>
                    <span className="text-emerald-600 font-black uppercase tracking-wider">Lunas & Masuk</span>
                  </div>
                </div>

                {/* Pricing Table Item Breakdown */}
                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">RINCIAN STRUK BELANJA</span>
                  
                  {/* Base Amount Row */}
                  <div className="flex justify-between items-center text-[10px] text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                      <span className="font-semibold">Top Up Saldo Kredit Orbit</span>
                    </div>
                    <span className="font-bold font-mono">Rp {receiptTx.amount.toLocaleString('id-ID')}</span>
                  </div>

                  {/* Service Fee Row */}
                  <div className="flex justify-between items-center text-[10px] text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                      <span className="font-semibold">Biaya QRIS Merchant Admin</span>
                    </div>
                    <span className="font-bold font-mono">Rp {receiptTx.fee.toLocaleString('id-ID')}</span>
                  </div>

                  {/* Final Sum Total Row */}
                  <div className="border-t-2 border-dashed border-slate-200 pt-3.5 flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-800 uppercase tracking-wider">TOTAL TERBAYAR</span>
                    <span className="text-base font-black text-indigo-600 font-mono">
                      Rp {receiptTx.total_payment.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              {/* PCI DSS Secure Badging */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center text-[8px] text-slate-400 space-y-1">
                <span className="font-extrabold text-slate-500 uppercase tracking-widest block">KODE DIGITAL VERIFIKASI RESMI</span>
                <p className="font-mono select-all truncate break-all bg-white py-1 px-2 border border-slate-200 rounded font-bold text-slate-600">
                  {receiptTx.order_id}-OK-{new Date(receiptTx.completed_at || receiptTx.created_at).getTime()}
                </p>
                <span className="font-semibold text-slate-400 block mt-1">PCI-DSS Compliant &bull; SSL Encrypted Certificate</span>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="bg-slate-50 border-t border-slate-200 p-4 shrink-0 flex gap-2">
              <button
                onClick={(e) => handleCopyText(`${receiptTx.order_id}-OK-${new Date(receiptTx.completed_at || receiptTx.created_at).getTime()}`, e)}
                className="flex-1 py-2 border border-slate-200 hover:border-slate-300 bg-white text-slate-600 text-[10px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>SALIN TANDA VERIFIKASI</span>
              </button>
              
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>CETAK STRUK</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
