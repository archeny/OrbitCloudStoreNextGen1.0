/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { motion } from 'motion/react';
import { 
  Server, 
  Cpu, 
  HardDrive, 
  Key, 
  Globe, 
  Clock, 
  ShieldCheck, 
  Calendar, 
  Coins, 
  ArrowLeft, 
  Search, 
  SlidersHorizontal, 
  Sparkles, 
  Terminal, 
  Power, 
  RefreshCw, 
  Lock, 
  ExternalLink, 
  Wifi, 
  History, 
  Copy, 
  Check, 
  ChevronRight, 
  Menu, 
  HelpCircle, 
  Settings, 
  Wallet, 
  Gift, 
  Activity, 
  ShieldAlert, 
  AlertCircle,
  X,
  Home,
  MessageSquare,
  Receipt,
  User,
  LogOut,
  ArrowRight,
  Loader2
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

interface ServerConsoleState {
  status: string;
  logs: string[];
  isTransitioning: boolean;
  powerState?: string;
  resources?: {
    memory_bytes: number;
    cpu_absolute: number;
    disk_bytes: number;
    network_rx_bytes: number;
    network_tx_bytes: number;
  };
}

export default function MySubscriptionsPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [servers, setServers] = useState<any[]>([]);
  const [isLoadingServers, setIsLoadingServers] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [consoleStates, setConsoleStates] = useState<{ [key: number]: ServerConsoleState }>({});
  const [activeTab, setActiveTab] = useState<{ [key: number]: 'details' | 'console' | 'credentials' }>({});

  const fetchServerStatus = async (serverId: number, silent = false) => {
    if (!silent) {
      setConsoleStates(prev => ({
        ...prev,
        [serverId]: {
          ...prev[serverId],
          isTransitioning: true
        }
      }));
    }
    try {
      const res = await fetch('/api/user/servers/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId, action: 'GET_STATUS' })
      });
      const data = await res.json();
      if (data.success) {
        setConsoleStates(prev => {
          const oldLogs = prev[serverId]?.logs || [];
          const currentPowerState = data.powerState || 'offline';
          const addedLogs = [
            `[MONITOR] Mengambil telemetri waktu nyata: Status saat ini ${currentPowerState.toUpperCase()}`,
            `[MONITOR] RAM: ${(data.resources.memory_bytes / 1024 / 1024).toFixed(1)} MB, CPU: ${data.resources.cpu_absolute.toFixed(1)}%, Disk: ${(data.resources.disk_bytes / 1024 / 1024).toFixed(1)} MB`
          ];
          return {
            ...prev,
            [serverId]: {
              status: data.status,
              resources: data.resources,
              powerState: currentPowerState,
              logs: [...oldLogs, ...addedLogs],
              isTransitioning: false
            }
          };
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setConsoleStates(prev => ({
        ...prev,
        [serverId]: {
          ...prev[serverId],
          isTransitioning: false
        }
      }));
    }
  };

  const loadData = async (userId: number, silent = false) => {
    if (!silent) setIsLoadingServers(true);
    try {
      const profileRes = await fetch(`/api/user/profile?id=${userId}`);
      if (!profileRes.ok || profileRes.status === 401) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }
      const profileData = await profileRes.json();
      if (!profileData.success || !profileData.user) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }
      setUser(profileData.user);
      localStorage.setItem('session_user', JSON.stringify(profileData.user));

      const serversRes = await fetch(`/api/user/servers?user_id=${userId}`);
      const serversData = await serversRes.json();
      if (serversData.success) {
        const serverList = serversData.servers || [];
        setServers(serverList);

        const initialConsole: { [key: number]: ServerConsoleState } = {};
        const initialTabs: { [key: number]: 'details' | 'console' | 'credentials' } = {};

        serverList.forEach((srv: any) => {
          initialConsole[srv.id] = {
            status: srv.status || 'active',
            logs: [
              `[SYSTEM] Container virtualization environment online.`,
              `[SYSTEM] Allocated ${srv.ram || 'N/A'} RAM & ${srv.cpu || 'N/A'} CPU core power successfully.`,
              `[SYSTEM] Attached SSD file system storage with capacity ${srv.disk || 'N/A'}.`,
              `[SYSTEM] Platform runtime target: ${srv.node_version === 'samp' ? 'Linux SA-MP Daemon' : srv.node_version === 'samp-windows' ? 'Windows Wine Core' : 'Node.js v' + srv.node_version}.`,
              `[READY] Port mapping successful. Server process is ready.`
            ],
            isTransitioning: false
          };
          initialTabs[srv.id] = 'details';
        });

        setConsoleStates(prev => ({ ...initialConsole, ...prev }));
        setActiveTab(prev => ({ ...initialTabs, ...prev }));

        serverList.forEach((srv: any) => {
          fetchServerStatus(srv.id, true);
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingServers(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('session_user');
      if (!stored) {
        router.push('/login');
      } else {
        try {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.id) {
            setTimeout(() => {
              setUser(parsed);
              loadData(parsed.id).then(() => {
                setAuthLoading(false);
              }).catch(() => {
                localStorage.removeItem('session_user');
                router.push('/login');
              });
            }, 0);
          } else {
            localStorage.removeItem('session_user');
            router.push('/login');
          }
        } catch (e) {
          localStorage.removeItem('session_user');
          router.push('/login');
        }
      }
    }
  }, [router]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Teks berhasil disalin ke papan klip!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('session_user');
    }
    try {
      await fetch('/api/auth/logout', { method: 'GET' });
    } catch (err) {}
    router.push('/login');
  };

  const handleServerAction = async (serverId: number, action: 'START' | 'STOP' | 'RESTART') => {
    const currentState = consoleStates[serverId];
    if (!currentState || currentState.isTransitioning) return;

    setConsoleStates(prev => ({
      ...prev,
      [serverId]: {
        ...prev[serverId],
        isTransitioning: true,
        logs: [
          ...prev[serverId].logs,
          `[ACTION] Menjalankan perintah daya: ${action}`,
          `[PROCESS] Mengirim instruksi kontrol ke panel Pterodactyl...`
        ]
      }
    }));

    showToast(`Mengirim instruksi ${action} ke kontainer VM…`);

    try {
      const res = await fetch('/api/user/servers/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId, action })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setConsoleStates(prev => ({
          ...prev,
          [serverId]: {
            ...prev[serverId],
            isTransitioning: false,
            logs: [
              ...prev[serverId].logs,
              `[ERROR] Gagal mengontrol server: ${data.error || 'Request ditolak oleh panel'}`
            ]
          }
        }));
        showToast(data.error || `Gagal melakukan perintah ${action}`);
      } else {
        const addedLogs = [
          `[SYSTEM] Perintah ${action} berhasil diterima dan dijalankan oleh panel Pterodactyl.`,
          `[SYSTEM] Status kontainer saat ini: ${data.status.toUpperCase()}`
        ];
        setConsoleStates(prev => ({
          ...prev,
          [serverId]: {
            ...prev[serverId],
            status: data.status,
            isTransitioning: false,
            logs: [...prev[serverId].logs, ...addedLogs]
          }
        }));
        showToast(`Server berhasil di-${action.toLowerCase()}!`);
        setTimeout(() => {
          fetchServerStatus(serverId, true);
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setConsoleStates(prev => ({
        ...prev,
        [serverId]: {
          ...prev[serverId],
          isTransitioning: false,
          logs: [
            ...prev[serverId].logs,
            `[ERROR] Terjadi kesalahan jaringan eksternal.`
          ]
        }
      }));
      showToast('Terjadi kesalahan koneksi sistem.');
    }
  };

  const filteredServers = servers.filter(srv => {
    const matchesSearch = srv.server_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          srv.package_name.toLowerCase().includes(searchQuery.toLowerCase());
    const srvConsoleStatus = consoleStates[srv.id]?.status || srv.status;
    const matchesFilter = statusFilter === 'all' || srvConsoleStatus === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const totalActive = Object.values(consoleStates).filter(st => st.status === 'active').length;
  const totalStopped = Object.values(consoleStates).filter(st => st.status === 'stopped').length;
  const totalServers = servers.length;
  const totalAllocatedRam = servers.reduce((acc, s) => {
    const ramNum = parseInt(s.ram) || 0;
    return acc + ramNum;
  }, 0);

  if (authLoading || !user) {
    return (
      <div className={`${jakarta.className} min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4`}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span className="text-[10px] font-semibold text-slate-500 tracking-wide">Memuat rincian langganan…</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${jakarta.className} min-h-screen bg-[#fafafa] text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900`}>
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              >
                <Menu className="w-3.5 h-3.5" />
              </button>

              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-6 h-6 rounded-md object-cover border border-slate-200 shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-[11px] font-bold tracking-tight text-slate-900">
                    Orbit Cloud
                  </span>
                  <span className="text-[8px] font-semibold text-slate-500 mt-0.5">
                    Client Portal
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => router.push('/dashboard/topup')}
                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-[9px] font-bold rounded-lg border border-indigo-100/60 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Wallet className="w-3 h-3" />
                <span>Rp {Number(user.balance ?? 0).toLocaleString('id-ID')}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Link href="/dashboard" className="hover:text-slate-900 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" />
              <span>Kembali ke Konsol</span>
            </Link>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 mt-1 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600 animate-pulse" />
            <span>My Subscription Console</span>
          </h1>
          <p className="text-[10px] font-medium text-slate-500 leading-relaxed">
            Monitor, kelola runtime operasional, lihat statistik CPU/RAM, saksikan live logs terminal, serta kontrol status sewa server Anda secara real-time.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl p-3 border border-slate-200/50 shadow-[0_0_0_1px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
            <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">Total Layanan</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-extrabold text-slate-900">{totalServers}</span>
              <span className="text-[9px] font-semibold text-slate-500">Unit</span>
            </div>
            <div className="flex items-center gap-1 mt-1 text-[8.5px] font-bold text-slate-400">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span>Sewa aktif terdaftar</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-slate-200/50 shadow-[0_0_0_1px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
            <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">Runtime Online</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-extrabold text-emerald-600">{totalActive}</span>
              <span className="text-[9px] font-semibold text-slate-500">Active</span>
            </div>
            <div className="flex items-center gap-1 mt-1 text-[8.5px] font-bold text-emerald-600">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Semua kontainer sehat</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-slate-200/50 shadow-[0_0_0_1px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
            <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">RAM Teralokasi</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-extrabold text-indigo-600">{totalAllocatedRam}</span>
              <span className="text-[9px] font-semibold text-slate-500">GB RAM</span>
            </div>
            <div className="flex items-center gap-1 mt-1 text-[8.5px] font-bold text-indigo-500">
              <Cpu className="w-3 h-3 text-indigo-500" />
              <span>Virtual Memory Pool</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-slate-200/50 shadow-[0_0_0_1px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
            <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">Runtime Offline</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-extrabold text-slate-500">{totalStopped}</span>
              <span className="text-[9px] font-semibold text-slate-500">Paused</span>
            </div>
            <div className="flex items-center gap-1 mt-1 text-[8.5px] font-bold text-slate-400">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              <span>Unit diistirahatkan</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/50 shadow-[0_0_0_1px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Cari server berdasarkan nama atau paket sewa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-slate-50 rounded-xl text-[10px] font-bold text-slate-800 placeholder-slate-400 border border-slate-200/60 focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 text-[9px] font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'all' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              Semua ({totalServers})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-2.5 py-1 text-[9px] font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'active' 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              Aktif ({totalActive})
            </button>
            <button
              onClick={() => setStatusFilter('stopped')}
              className={`px-2.5 py-1 text-[9px] font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'stopped' 
                  ? 'bg-slate-800 text-white' 
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              Berhenti ({totalStopped})
            </button>
          </div>
        </div>

        {isLoadingServers ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2 bg-white rounded-2xl border border-slate-200/50 shadow-xs">
            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Memuat daftar server terdaftar…</span>
          </div>
        ) : filteredServers.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-dashed border-slate-300/80 shadow-xs gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
              <Server className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-extrabold text-slate-900">Tidak Ada Langganan Cocok</h3>
              <p className="text-[10px] text-slate-500 max-w-sm font-medium leading-relaxed mx-auto">
                {searchQuery || statusFilter !== 'all' 
                  ? 'Pencarian Anda tidak menemukan hasil yang cocok dengan kriteria filter saat ini. Coba gunakan kata kunci lain.' 
                  : 'Anda belum menyewa server aktif mana pun. Beli server pertama Anda melalui katalog produk premium kami.'}
              </p>
            </div>
            {(!searchQuery && statusFilter === 'all') && (
              <button 
                onClick={() => router.push('/product')}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-xl transition-all shadow-md shadow-indigo-500/15 cursor-pointer flex items-center gap-1.5"
              >
                <span>Sewa Server Sekarang</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredServers.map((srv) => {
              const consoleState = consoleStates[srv.id] || { status: srv.status, logs: [], isTransitioning: false };
              const currentTab = activeTab[srv.id] || 'details';

              return (
                <div 
                  key={srv.id} 
                  className="bg-white rounded-2xl border border-slate-200/50 shadow-xs overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Server className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-extrabold text-slate-900 leading-none flex items-center gap-1">
                          <span>{srv.server_name}</span>
                          {srv.is_free_tier === 1 && (
                            <span className="px-1 py-0.2 bg-blue-50 text-blue-700 border border-blue-100 text-[6.5px] font-black uppercase rounded scale-90 animate-pulse">
                              Free Tier
                            </span>
                          )}
                        </span>
                        <span className="text-[8.5px] font-extrabold text-indigo-600 uppercase tracking-widest mt-1 block">{srv.package_name}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 text-[8px] font-black uppercase tracking-wider rounded-full border ${
                        consoleState.status === 'active' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' 
                          : 'bg-slate-100 text-slate-600 border-slate-300/40'
                      }`}>
                        {consoleState.status === 'active' ? 'Online' : 'Offline'}
                      </span>
                    </div>
                  </div>

                  <div className="flex border-b border-slate-100 px-4 gap-4 bg-slate-50/20">
                    <button
                      onClick={() => setActiveTab(prev => ({ ...prev, [srv.id]: 'details' }))}
                      className={`py-2 text-[9px] font-extrabold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        currentTab === 'details' 
                          ? 'border-indigo-600 text-indigo-600' 
                          : 'border-transparent text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      Spek & VM Kontrol
                    </button>
                    <button
                      onClick={() => setActiveTab(prev => ({ ...prev, [srv.id]: 'console' }))}
                      className={`py-2 text-[9px] font-extrabold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1 ${
                        currentTab === 'console' 
                          ? 'border-indigo-600 text-indigo-600' 
                          : 'border-transparent text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Terminal className="w-3 h-3" />
                      <span>Live Console Logs</span>
                    </button>
                    <button
                      onClick={() => setActiveTab(prev => ({ ...prev, [srv.id]: 'credentials' }))}
                      className={`py-2 text-[9px] font-extrabold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1 ${
                        currentTab === 'credentials' 
                          ? 'border-indigo-600 text-indigo-600' 
                          : 'border-transparent text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>Kredensial Panel</span>
                    </button>
                  </div>

                  <div className="p-4">
                    {currentTab === 'details' && (
                      <div className="flex flex-col gap-4">
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/60">
                            <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-widest block">CPU Core</span>
                            <span className="text-xs font-black text-slate-800 mt-1 block">
                              {consoleState.resources 
                                ? `${consoleState.resources.cpu_absolute.toFixed(1)}% / ${srv.cpu}` 
                                : srv.cpu || 'N/A'}
                            </span>
                          </div>
                          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/60">
                            <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-widest block">RAM Memory</span>
                            <span className="text-xs font-black text-slate-800 mt-1 block">
                              {consoleState.resources 
                                ? `${(consoleState.resources.memory_bytes / 1024 / 1024).toFixed(0)} MB / ${srv.ram}` 
                                : srv.ram || 'N/A'}
                            </span>
                          </div>
                          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-100/60">
                            <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-widest block">SSD Storage</span>
                            <span className="text-xs font-black text-slate-800 mt-1 block">
                              {consoleState.resources 
                                ? `${(consoleState.resources.disk_bytes / 1024 / 1024).toFixed(0)} MB / ${srv.disk}` 
                                : srv.disk || 'N/A'}
                            </span>
                          </div>
                        </div>

                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100/60 flex items-center justify-between text-[9.5px]">
                          <div className="flex items-center gap-2 text-slate-600">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-semibold">Masa Berlaku Berakhir:</span>
                          </div>
                          <strong className="text-slate-900 font-extrabold">
                            {new Date(srv.expires_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </strong>
                        </div>

                        <div className="border-t border-slate-100/60 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest">
                              POWER CONTROLLERS
                            </span>
                            <button
                              disabled={consoleState.isTransitioning}
                              onClick={() => fetchServerStatus(srv.id)}
                              className="px-2 py-0.5 text-[7px] font-black rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className={`w-2 h-2 ${consoleState.isTransitioning ? 'animate-spin' : ''}`} />
                              <span>REFRESH METRIC</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              disabled={consoleState.status === 'active' || consoleState.isTransitioning}
                              onClick={() => handleServerAction(srv.id, 'START')}
                              className="px-2.5 py-1 text-[8.5px] font-extrabold rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Power className="w-3 h-3 text-emerald-600" />
                              <span>START</span>
                            </button>
                            <button
                              disabled={consoleState.status === 'stopped' || consoleState.isTransitioning}
                              onClick={() => handleServerAction(srv.id, 'STOP')}
                              className="px-2.5 py-1 text-[8.5px] font-extrabold rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <X className="w-3 h-3 text-rose-600" />
                              <span>STOP</span>
                            </button>
                            <button
                              disabled={consoleState.isTransitioning}
                              onClick={() => handleServerAction(srv.id, 'RESTART')}
                              className="px-2.5 py-1 text-[8.5px] font-extrabold rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-40"
                            >
                              <RefreshCw className={`w-3 h-3 text-slate-600 ${consoleState.isTransitioning ? 'animate-spin' : ''}`} />
                              <span>RESTART</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentTab === 'console' && (
                      <div className="flex flex-col gap-2">
                        <div className="bg-[#171717] rounded-xl p-3 text-[9px] font-mono text-slate-300 h-40 overflow-y-auto space-y-1 select-text scrollbar-thin">
                          {consoleState.logs.map((log, index) => (
                            <div key={index} className="leading-relaxed">
                              {log}
                            </div>
                          ))}
                          {consoleState.isTransitioning && (
                            <div className="text-indigo-400 animate-pulse flex items-center gap-1 mt-1">
                              <Loader2 className="w-2.5 h-2.5 animate-spin" />
                              <span>Sedang memproses instruksi runtime kontainer...</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[8px] text-slate-400 px-1 font-bold uppercase tracking-wider">
                          <span>CONSOLE INTERFACE v1.2</span>
                          <button 
                            onClick={() => {
                              setConsoleStates(prev => ({
                                ...prev,
                                [srv.id]: {
                                  ...prev[srv.id],
                                  logs: [`[SYSTEM] Console buffer cleared.`]
                                }
                              }));
                            }}
                            className="hover:text-slate-800 transition-colors cursor-pointer"
                          >
                            Hapus Riwayat Log
                          </button>
                        </div>
                      </div>
                    )}

                    {currentTab === 'credentials' && (
                      <div className="flex flex-col gap-3">
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col gap-2">
                          <div className="flex items-center justify-between text-[9.5px]">
                            <span className="text-slate-500 font-semibold">User Panel Link:</span>
                            <div className="flex items-center gap-1.5">
                              <a 
                                href={srv.panel_url} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="font-mono text-indigo-600 font-bold hover:underline flex items-center gap-0.5"
                              >
                                <span>Buka Panel</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[9.5px]">
                            <span className="text-slate-500 font-semibold">Username:</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-slate-800">{srv.panel_username}</span>
                              <button 
                                onClick={() => handleCopyText(srv.panel_username, `${srv.id}-user`)}
                                className="p-0.5 text-slate-450 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                              >
                                {copiedId === `${srv.id}-user` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[9.5px]">
                            <span className="text-slate-500 font-semibold">Password:</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-slate-800">{srv.panel_password}</span>
                              <button 
                                onClick={() => handleCopyText(srv.panel_password, `${srv.id}-pass`)}
                                className="p-0.5 text-slate-450 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                              >
                                {copiedId === `${srv.id}-pass` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-150 pt-2.5 text-[9px] text-slate-500 font-medium">
                          <span className="flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                            <span>Waktu Garansi:</span>
                            <strong className="text-slate-700">
                              {srv.warranty_active_until ? new Date(srv.warranty_active_until).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Tidak Aktif'}
                            </strong>
                          </span>
                          <Link 
                            href="/dashboard/warranty"
                            className="text-indigo-600 font-bold hover:underline uppercase tracking-wider text-[8px]"
                          >
                            Ajukan Klaim Garansi
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/50 shadow-xs p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Rincian Layanan & Produk Aktif</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[9.5px] border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold">
                  <th className="pb-2 font-bold uppercase tracking-wider">Layanan</th>
                  <th className="pb-2 font-bold uppercase tracking-wider text-center">Spesifikasi RAM/CPU</th>
                  <th className="pb-2 font-bold uppercase tracking-wider text-center">Platform/Node</th>
                  <th className="pb-2 font-bold uppercase tracking-wider text-right">Harga Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                {servers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-400 font-bold uppercase tracking-wider">
                      Belum Ada Produk yang Terdaftar
                    </td>
                  </tr>
                ) : (
                  servers.map((srv) => (
                    <tr key={srv.id} className="hover:bg-slate-50/40">
                      <td className="py-2.5">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 flex items-center gap-1">
                            <span>{srv.server_name}</span>
                            {srv.is_free_tier === 1 && (
                              <span className="px-1 py-0.2 bg-blue-50 text-blue-700 border border-blue-100 text-[6px] font-black uppercase rounded">
                                Free Tier
                              </span>
                            )}
                          </span>
                          <span className="text-[8px] text-slate-400 font-bold mt-0.5 uppercase tracking-wide">{srv.package_name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 text-center font-bold">
                        {srv.ram || 'N/A'} RAM / {srv.cpu || 'N/A'} CPU
                      </td>
                      <td className="py-2.5 text-center">
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[8px] font-extrabold rounded-md uppercase tracking-wider">
                          {srv.node_version === 'samp' ? 'Linux' : srv.node_version === 'samp-windows' ? 'Windows' : `Node v${srv.node_version}`}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-extrabold text-slate-900">
                        Rp {Number(srv.price ?? 0).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/50 py-4 text-center mt-auto bg-white/50 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-4">
          <p className="text-[8.5px] font-semibold text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div 
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
          />

          <div className="relative flex flex-col w-72 max-w-[85vw] h-full bg-slate-950 text-slate-100 shadow-2xl transition-transform duration-300 transform translate-x-0 z-10">
            <div className="flex items-center justify-between p-4 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-7 h-7 rounded-lg object-cover border border-slate-800 shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-bold tracking-tight text-white uppercase leading-none">
                    Orbit Cloud
                  </span>
                  <span className="text-[7px] font-bold text-blue-400 uppercase tracking-widest mt-0.5">
                    CONSOLE MENU
                  </span>
                </div>
              </div>

              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-900/60 border-b border-slate-800/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                <User className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-white truncate">{user.fullname}</span>
                <span className="text-[9px] font-medium text-slate-400 truncate">{user.email}</span>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              <div className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider px-2.5 pb-2">
                Menu Utama
              </div>
              
              <button
                onClick={() => {
                  router.push('/dashboard');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Home className="w-4 h-4 text-blue-400" />
                <span>Dashboard Utama</span>
              </button>

              <button
                onClick={() => {
                  router.push('/product');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Server className="w-4 h-4 text-indigo-400" />
                <span>Katalog Produk</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/subscriptions');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-white bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Activity className="w-4 h-4 text-indigo-400" />
                <span>My Subscription</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/topup');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <span>Isi Saldo / Top Up</span>
                </div>
                <span className="px-1.5 py-0.5 bg-emerald-50/10 text-emerald-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  PROMO
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/status');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Status Account</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/mycoins');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Coins className="w-4 h-4 text-yellow-400" />
                  <span>My Coins & Invites</span>
                </div>
                <span className="px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  {user.coins ?? 0}
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/free-tier');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Gift className="w-4 h-4 text-indigo-400" />
                  <span>Free Tier Catalog</span>
                </div>
                <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  GRATIS
                </span>
              </button>

              <div className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider px-2.5 pt-4 pb-2">
                Billing & Bantuan
              </div>

              <button
                onClick={() => {
                  router.push('/dashboard/history');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <History className="w-4 h-4 text-slate-400" />
                <span>Riwayat Top Up</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/history-servers');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Receipt className="w-4 h-4 text-slate-400" />
                <span>Riwayat Sewa Server</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/warranty');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>Klaim Garansi</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/settings');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Pengaturan Akun</span>
              </button>
            </nav>

            <div className="p-4 border-t border-slate-800 bg-slate-950/80">
              <button
                onClick={handleLogout}
                className="w-full py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 text-[10px] font-extrabold rounded-xl border border-red-500/20 hover:border-red-500/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>LOGOUT AKUN</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 bg-slate-900/90 backdrop-blur-sm text-white text-[10px] font-bold rounded-xl shadow-2xl shadow-slate-900/30 flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
