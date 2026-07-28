/* Created by Stenly - Premium Server Purchase History with Rich Receipt and TRX details */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  History, 
  RotateCw, 
  Loader2, 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  Calendar, 
  Wallet, 
  Search, 
  Filter, 
  Copy, 
  Check, 
  Receipt, 
  ExternalLink, 
  TrendingUp, 
  Sparkles, 
  Printer, 
  ChevronDown, 
  ChevronUp,
  Server,
  Cpu,
  HardDrive
} from 'lucide-react';

export default function HistoryServersPage() {
  const router = useRouter();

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

  const [serverHistoryList, setServerHistoryList] = useState<any[]>([]);
  const [isLoadingServers, setIsLoadingServers] = useState(false);
  const [error, setError] = useState('');

  const [selectedSrv, setSelectedSrv] = useState<any>(null);
  const [receiptSrv, setReceiptSrv] = useState<any>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');

  const fetchServerHistory = async (userId: number) => {
    setIsLoadingServers(true);
    setError('');
    try {
      const response = await fetch(`/api/user/servers?user_id=${userId}`);
      const data = await response.json();
      if (data.success) {
        setServerHistoryList(data.servers || []);
      } else {
        setError(data.error || 'Gagal memuat riwayat pembelian server.');
      }
    } catch (err: any) {
      setError(err.message || 'Gagal menghubungi server.');
    } finally {
      setIsLoadingServers(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && user.id) {
      const uid = user.id;
      Promise.resolve().then(() => {
        fetchServerHistory(uid);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, authLoading]);

  const handleRefresh = () => {
    if (user && user.id) {
      fetchServerHistory(user.id);
    }
  };

  const handleCopyText = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  };

  const filteredServers = serverHistoryList.filter(srv => {
    const serverName = srv?.server_name || '';
    const packageName = srv?.package_name || '';
    const matchesSearch = serverName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          packageName.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (statusFilter === 'all') return true;
    return srv?.status === statusFilter;
  });

  const totalSpent = serverHistoryList.reduce((sum, srv) => sum + Number(srv?.price || 0), 0);
  const activeCount = serverHistoryList.filter(srv => srv?.status === 'active').length;
  const avgSrvPrice = serverHistoryList.length > 0 ? Math.round(totalSpent / serverHistoryList.length) : 0;

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-9 h-9 animate-spin text-indigo-600" />
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Memverifikasi Keamanan Sesi...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-indigo-600 selection:text-white print:bg-white print:text-black">
      
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm print:hidden">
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
            <span className="text-xs font-black tracking-widest text-indigo-600 uppercase">RIWAYAT SEWA SERVER</span>
            <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Laporan Pembelian Pterodactyl</span>
          </div>
          
          <button
            onClick={handleRefresh}
            disabled={isLoadingServers}
            className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer flex items-center justify-center"
            aria-label="Refresh history"
            id="refresh-history-btn"
          >
            <RotateCw className={`w-4 h-4 text-slate-600 ${isLoadingServers ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 flex-grow w-full flex flex-col gap-6 print:py-0 print:px-0">
        
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <Server className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-extrabold text-indigo-600 uppercase tracking-widest leading-none">TOTAL SERVER AKTIF</span>
              <span className="text-lg font-black text-slate-900 mt-1.5 leading-none">
                {activeCount} Bot Hosting Server
              </span>
            </div>
          </div>
          
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black rounded-xl tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10 shrink-0 self-start sm:self-center"
            id="order-server-btn"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>BUAT SERVER BARU</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 print:hidden">
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-1.5 shadow-sm hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between text-emerald-600">
              <span className="text-[7px] font-extrabold text-slate-400 uppercase tracking-widest">Total Belanja</span>
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            </div>
            <span className="text-xs sm:text-sm font-black text-slate-800 tracking-tight font-mono">
              Rp {totalSpent.toLocaleString('id-ID')}
            </span>
            <span className="text-[8px] text-slate-400 font-semibold leading-none">Total investasi server</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-1.5 shadow-sm hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between text-indigo-500">
              <span className="text-[7px] font-extrabold text-slate-400 uppercase tracking-widest">Server Aktif</span>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            </div>
            <span className="text-xs sm:text-sm font-black text-slate-800 tracking-tight font-mono">
              {activeCount} Server
            </span>
            <span className="text-[8px] text-slate-400 font-semibold leading-none">Status online di panel</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col gap-1.5 shadow-sm hover:border-slate-300 transition-all">
            <div className="flex items-center justify-between text-indigo-500">
              <span className="text-[7px] font-extrabold text-slate-400 uppercase tracking-widest">Rata-rata Harga</span>
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            </div>
            <span className="text-xs sm:text-sm font-black text-slate-800 tracking-tight font-mono">
              Rp {avgSrvPrice.toLocaleString('id-ID')}
            </span>
            <span className="text-[8px] text-slate-400 font-semibold leading-none font-sans">Per paket server</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3.5 print:hidden">
          <div className="flex flex-col gap-2">
            <label className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Filter className="w-3 h-3 text-indigo-600" />
              <span>Saring Status Server:</span>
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
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black tracking-wider transition-all cursor-pointer ${
                  statusFilter === 'active'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                AKTIF ({activeCount})
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan nama server atau paket..."
              className="w-full pl-10 pr-4 py-2.5 text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-xs placeholder-slate-400 text-slate-800"
            />
          </div>
        </div>

        {error && (
          <div className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2.5 animate-fade-in print:hidden">
            <HelpCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-200 flex items-center justify-between print:hidden">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-600" />
              <span className="text-[9px] font-extrabold text-slate-700 uppercase tracking-widest">DAFTAR PEMBELIAN SERVER</span>
            </div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-slate-200 px-2 py-0.5 rounded">
              {filteredServers.length} Server Dideploy
            </span>
          </div>

          {isLoadingServers && filteredServers.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3 print:hidden">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <span className="text-[9px] font-extrabold uppercase tracking-widest">Sinkronisasi data database...</span>
            </div>
          ) : filteredServers.length === 0 ? (
            <div className="py-16 px-4 flex flex-col items-center justify-center text-center gap-3 print:hidden">
              <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                <Server className="w-6 h-6 text-slate-300" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800">Tidak ada server ditemukan</h4>
                <p className="text-[10px] text-slate-500 max-w-xs font-medium leading-normal">
                  Sistem tidak menemukan riwayat server yang cocok dengan pencarian Anda.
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
              {filteredServers.map((srv) => {
                const isExpanded = selectedSrv?.id === srv.id;
                const createdTime = srv?.created_at ? new Date(srv.created_at).getTime() : Date.now();
                const timeSuffix = isNaN(createdTime) ? '000000' : createdTime.toString().slice(-6);
                const trxId = `TRX-SRV-${srv?.id || '0'}-${timeSuffix}`;
                return (
                  <div 
                    key={srv.id} 
                    className={`transition-all ${isExpanded ? 'bg-indigo-50/15' : 'hover:bg-slate-50/50'} print:bg-transparent`}
                  >
                    <div 
                      className="p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer select-none print:p-2"
                      onClick={() => setSelectedSrv(isExpanded ? null : srv)}
                    >
                      <div className="flex flex-col min-w-0 gap-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-[11px] font-black text-slate-800 font-mono tracking-tight">{srv.server_name}</strong>
                          <span className="text-[7.5px] font-bold text-slate-400 px-1.5 py-0.5 bg-slate-100 rounded border border-slate-150 uppercase tracking-wide">
                            {srv.node_version === 'samp' ? 'SA-MP Linux' : srv.node_version === 'samp-windows' ? 'SA-MP Windows' : `Node.js v${srv.node_version}`}
                          </span>
                        </div>
                        <span className="text-[9px] font-extrabold text-indigo-600 uppercase tracking-wide">{srv.package_name}</span>
                        <span className="text-[9px] text-slate-400 font-semibold flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>Deploy: {formatDate(srv.created_at)}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-xs font-black text-slate-900 font-mono">
                            {srv.is_free_tier === 1 ? 'Free Tier (Koin)' : `Rp ${Number(srv.price || 0).toLocaleString('id-ID')}`}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[8px] font-extrabold text-emerald-700 uppercase tracking-wider">
                            ACTIVE
                          </span>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 print:hidden" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 print:hidden" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-5 sm:px-5 border-t border-slate-100 pt-4 bg-slate-50/40 text-[10px] text-slate-600 flex flex-col gap-3.5 animate-fade-in print:bg-transparent">
                        <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 border-b border-slate-100 pb-3 font-mono">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">ID Transaksi (TRX ID)</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-700 break-all">{trxId}</span>
                              <button
                                onClick={(e) => handleCopyText(trxId, e)}
                                className="p-1 hover:bg-slate-200 rounded transition-colors print:hidden"
                                title="Salin TRX ID"
                              >
                                {copiedText === trxId ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-0.5 text-right">
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider text-right">Metode Pembayaran</span>
                            <span className="font-bold text-slate-700 uppercase">
                              {srv.is_free_tier === 1 ? 'Koin Reward (Free Tier)' : 'Orbit Wallet (Saldo)'}
                            </span>
                          </div>

                          <div className="flex flex-col gap-0.5 mt-1">
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Server Specifications</span>
                            <span className="font-semibold text-slate-700 uppercase flex items-center gap-1">
                              <Cpu className="w-3 h-3 text-indigo-500" /> {srv.cpu} | <HardDrive className="w-3 h-3 text-indigo-500" /> {srv.ram} RAM | {srv.disk} DISK
                            </span>
                          </div>

                          <div className="flex flex-col gap-0.5 mt-1 text-right">
                            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider text-right">Biaya Layanan PPN/Sistem</span>
                            <span className="font-semibold text-slate-700">Rp 0 (Bebas Biaya)</span>
                          </div>
                        </div>

                        <div className="border-b border-slate-100 pb-3">
                          <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Informasi Kredensial Panel</span>
                          <div className="bg-slate-100/80 p-2.5 rounded-xl border border-slate-200 space-y-1.5 font-mono text-[9px]">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">URL PANEL:</span>
                              <div className="flex items-center gap-1">
                                <a href={srv.panel_url} target="_blank" rel="noreferrer" className="text-indigo-600 font-bold hover:underline flex items-center gap-0.5">
                                  <span>{srv.panel_url}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">USERNAME:</span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-slate-800 font-bold">{srv.panel_username || 'Tersinkronisasi otomatis'}</span>
                                {srv.panel_username && (
                                  <button onClick={(e) => handleCopyText(srv.panel_username, e)} className="p-0.5 hover:bg-slate-200 rounded transition-colors print:hidden">
                                    {copiedText === srv.panel_username ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-slate-400" />}
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">SANDI BARU:</span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-slate-800 font-bold">{srv.panel_password || '••••••••'}</span>
                                {srv.panel_password && (
                                  <button onClick={(e) => handleCopyText(srv.panel_password, e)} className="p-0.5 hover:bg-slate-200 rounded transition-colors print:hidden">
                                    {copiedText === srv.panel_password ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-slate-400" />}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">
                              {srv.is_free_tier === 1 ? 'TOTAL POTONGAN KOIN' : 'TOTAL POTONGAN SALDO'}
                            </span>
                            <span className="text-sm font-black text-indigo-600 font-mono">
                              {srv.is_free_tier === 1 ? 'Free Tier' : `Rp ${Number(srv.price || 0).toLocaleString('id-ID')}`}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => setReceiptSrv(srv)}
                              className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer text-[9px] shadow-xs transition-colors print:hidden"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>TANDA TERIMA</span>
                            </button>

                            <a 
                              href={srv.panel_url}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-[#171717] hover:bg-slate-800 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer text-[9px] shadow-xs transition-colors print:hidden"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>BUKA PANEL</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex gap-3 items-start text-slate-500 text-[10px] leading-relaxed shadow-sm print:hidden">
          <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-slate-700 font-bold block uppercase tracking-wider text-[9px]">Sistem Berlangganan Server:</strong>
            <p className="font-medium text-slate-500">
              Setiap server Pterodactyl dideploy secara real-time dan dipotong langsung dari saldo Orbit Anda. Perpanjangan server dilakukan manual sebelum tanggal jatuh tempo di panel utama. Jika server Anda suspended, silakan hubungi tim tiket dukungan kami.
            </p>
          </div>
        </div>
      </main>

      {receiptSrv && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative flex flex-col gap-5 print:border-none print:shadow-none print:p-0">
            
            <div className="flex flex-col items-center text-center gap-1.5 border-b border-slate-150 pb-4">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100 print:hidden">
                <Receipt className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black text-slate-800 tracking-tight uppercase mt-1">BUKTI PEMBELIAN SERVER</h3>
              <p className="text-[8px] text-slate-400 font-extrabold uppercase tracking-widest">ORBIT CLOUD HOSTING GATEWAY</p>
            </div>

            <div className="space-y-3 font-mono text-[9px] leading-relaxed">
              <div className="flex justify-between items-start gap-3">
                <span className="text-slate-400 shrink-0 uppercase">ID TRANSAKSI:</span>
                <span className="text-slate-800 font-bold text-right break-all">
                  TRX-SRV-{receiptSrv.id}-{new Date(receiptSrv.created_at).getTime().toString().slice(-6)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-slate-400 uppercase">TANGGAL DEPLOY:</span>
                <span className="text-slate-800 font-bold text-right">
                  {new Date(receiptSrv.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400 uppercase">STATUS BAYAR:</span>
                <span className="text-emerald-700 font-extrabold uppercase bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                  {receiptSrv.is_free_tier === 1 ? 'SUKSES REDEEM' : 'LUNAS SUKSES'}
                </span>
              </div>

              <div className="border-t border-dashed border-slate-200 pt-3 flex flex-col gap-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">NAMA SERVER:</span>
                  <span className="text-slate-800 font-bold text-right">{receiptSrv.server_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">PAKET TERPILIH:</span>
                  <span className="text-slate-800 font-bold text-right uppercase text-indigo-600">{receiptSrv.package_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">ALOKASI CPU:</span>
                  <span className="text-slate-800 font-bold text-right uppercase">{receiptSrv.cpu}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">ALOKASI RAM:</span>
                  <span className="text-slate-800 font-bold text-right uppercase">{receiptSrv.ram}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">ALOKASI DISK:</span>
                  <span className="text-slate-800 font-bold text-right uppercase">{receiptSrv.disk}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">
                    {receiptSrv.node_version === 'samp' || receiptSrv.node_version === 'samp-windows' ? 'PLATFORM:' : 'VERSI NODE.JS:'}
                  </span>
                  <span className="text-slate-800 font-bold text-right">
                    {receiptSrv.node_version === 'samp' ? 'Linux' : receiptSrv.node_version === 'samp-windows' ? 'Windows (Wine)' : `v${receiptSrv.node_version}`}
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-200 pt-3 space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500 font-bold uppercase">HARGA POKOK:</span>
                  <span className="text-slate-900 font-bold">
                    {receiptSrv.is_free_tier === 1 ? 'Free Tier (Redeem Koin)' : `Rp ${Number(receiptSrv.price || 0).toLocaleString('id-ID')}`}
                  </span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-500 font-bold uppercase">ADMIN LAYANAN:</span>
                  <span className="text-slate-900 font-bold">Rp 0</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-[11px]">
                  <span className="text-slate-800 font-black uppercase">TOTAL TRANSAKSI:</span>
                  <span className="text-indigo-600 font-black">
                    {receiptSrv.is_free_tier === 1 ? '0 Rupiah' : `Rp ${Number(receiptSrv.price || 0).toLocaleString('id-ID')}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50/80 p-3 rounded-2xl text-center space-y-1 border border-slate-150 print:hidden">
              <span className="text-[7.5px] font-black text-indigo-600 block uppercase tracking-widest leading-none">TERIMA KASIH TELAH MENGGUNAKAN ORBIT</span>
              <p className="text-[7.5px] text-slate-400 font-bold leading-normal uppercase">
                Invoice ini sah diterbitkan otomatis oleh sistem Orbit Cloud Gateway. Simpan struk ini sebagai bukti pembayaran resmi Anda.
              </p>
            </div>

            <div className="flex gap-2 print:hidden mt-1">
              <button
                onClick={() => setReceiptSrv(null)}
                className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-[10px] font-bold text-slate-600 tracking-wider transition-all cursor-pointer uppercase"
              >
                TUTUP
              </button>
              
              <button
                onClick={handlePrint}
                className="flex-1 py-2 bg-[#171717] hover:bg-slate-800 text-white rounded-xl text-[10px] font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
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
