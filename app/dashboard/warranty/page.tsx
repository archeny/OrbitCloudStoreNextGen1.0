/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Server, 
  MessageSquare, 
  LogOut, 
  User, 
  ShieldCheck, 
  ArrowRight,
  Loader2,
  Menu,
  X,
  Wallet,
  HelpCircle,
  Settings,
  History,
  Receipt,
  Bell,
  Clock,
  Home,
  ArrowLeft,
  Shield,
  AlertTriangle,
  Cpu,
  Check,
  Copy,
  ExternalLink,
  Activity,
  HardDrive,
  RefreshCw,
  Info,
  CheckCircle2,
  Lock,
  Search,
  Zap
} from 'lucide-react';
import Link from 'next/link';

export default function WarrantyPage() {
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

  const [profile, setProfile] = useState<any>(null);
  const [servers, setServers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Confirmation Modal State
  const [claimTarget, setClaimTarget] = useState<{ id: number; name: string } | null>(null);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const [claimedServer, setClaimedServer] = useState<any>(null);
  const [isCopiedUsername, setIsCopiedUsername] = useState(false);
  const [isCopiedPanelUrl, setIsCopiedPanelUrl] = useState(false);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const loadData = async (userId: number) => {
    try {
      const pRes = await fetch(`/api/user/profile?id=${userId}`);
      if (!pRes.ok || pRes.status === 401) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }
      const pData = await pRes.json();
      if (!pData.success || !pData.user) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }
      setProfile(pData.user);
      setUser(pData.user);
      localStorage.setItem('session_user', JSON.stringify(pData.user));

      const sRes = await fetch(`/api/user/servers?user_id=${userId}`);
      if (sRes.ok) {
        const sData = await sRes.json();
        setServers(sData.servers || []);
      }

      const notifRes = await fetch(`/api/user/notifications?userId=${userId}`);
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        if (notifData.success && notifData.notifications) {
          setNotifications(notifData.notifications);
          const unread = notifData.notifications.filter((n: any) => n.is_read === 0).length;
          setUnreadNotifCount(unread);
        }
      }
    } catch (e) {
      console.error(e);
      localStorage.removeItem('session_user');
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && user.id) {
      const uid = user.id;
      setTimeout(() => {
        loadData(uid).catch(() => {
          localStorage.removeItem('session_user');
          router.push('/login');
        });
      }, 0);
    }
  }, [user?.id, authLoading]);

  const handleMarkNotificationsRead = async () => {
    if (!user || unreadNotifCount === 0) return;
    try {
      const response = await fetch('/api/user/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (response.ok) {
        setUnreadNotifCount(0);
        const updated = notifications.map(n => ({ ...n, is_read: 1 }));
        setNotifications(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmClaim = async () => {
    if (!claimTarget) return;

    const { id: serverId } = claimTarget;
    setClaimTarget(null);
    setClaiming(serverId);

    try {
      const res = await fetch('/api/user/claim-warranty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.server) {
        setClaimedServer(data.server);
        showToast('Klaim garansi berhasil diproses! Server baru siap.');
      } else {
        showToast('Klaim garansi berhasil diproses.');
      }

      if (user && user.id) {
        loadData(user.id);
      }
    } catch (e: any) {
      showToast(e.message || 'Gagal klaim garansi.');
    } finally {
      setClaiming(null);
    }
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

  const copyToClipboard = (text: string, type: 'username' | 'panelUrl') => {
    navigator.clipboard.writeText(text);
    if (type === 'username') {
      setIsCopiedUsername(true);
      setTimeout(() => setIsCopiedUsername(false), 2000);
    } else {
      setIsCopiedPanelUrl(true);
      setTimeout(() => setIsCopiedPanelUrl(false), 2000);
    }
  };

  const filteredServers = servers.filter(srv => 
    srv.server_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    srv.package_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (authLoading || loading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="text-xs font-bold text-slate-500 tracking-wide">Memuat pusat garansi…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans flex flex-col selection:bg-indigo-600 selection:text-white">
      {/* Header Glassmorphism */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              id="hamburger-menu-btn"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/dashboard" className="flex items-center gap-2.5 hover:opacity-85 transition-opacity">
              <img 
                src="https://files.catbox.moe/n1c0wv.jpg" 
                className="w-7 h-7 rounded-xl object-cover border border-slate-200/80 shrink-0 shadow-sm" 
                alt="Orbit Cloud Logo"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col leading-none">
                <span className="text-xs font-black tracking-tight text-slate-900 uppercase">
                  Orbit Cloud
                </span>
                <span className="text-[8px] font-bold text-slate-400 mt-0.5 tracking-wider uppercase">
                  Client Portal
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setIsNotificationOpen(!isNotificationOpen);
                if (!isNotificationOpen) {
                  handleMarkNotificationsRead();
                }
              }}
              className="relative p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              id="bell-notification-btn"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1 bg-slate-100/80 border border-slate-200/50 rounded-full">
              <div className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center shadow-sm">
                <User className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs font-bold text-slate-700 tracking-tight">{user.fullname}</span>
            </div>

            <button 
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer uppercase tracking-wider"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Notifications Drawer */}
      <AnimatePresence>
        {isNotificationOpen && (
          <div className="max-w-3xl mx-auto w-full px-4 relative">
            <motion.div 
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute right-4 top-2 z-50 w-72 sm:w-80 bg-white border border-slate-100 rounded-2xl shadow-xl shadow-slate-200/50 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-indigo-600" />
                  Notifikasi & Aktivitas
                </span>
                <button 
                  onClick={() => setIsNotificationOpen(false)}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Belum ada notifikasi baru.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className="p-3 rounded-xl border border-slate-100 bg-slate-50/80 text-xs leading-relaxed flex flex-col gap-1"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className={`font-extrabold text-[10px] uppercase tracking-wider ${
                          notif.type === 'success' ? 'text-emerald-600' : notif.type === 'error' ? 'text-red-600' : 'text-slate-700'
                        }`}>
                          {notif.title}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {new Date(notif.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="font-medium text-slate-600 text-[11px]">{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8 flex-grow w-full flex flex-col gap-6">
        
        {/* Navigation Breadcrumb Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link 
              href="/dashboard" 
              className="p-2.5 bg-white border border-slate-200/80 rounded-2xl text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100/80 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Automated Self-Service
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mt-0.5">
                Klaim Garansi Server
              </h1>
            </div>
          </div>

          {/* Search bar for registered servers */}
          {servers.length > 0 && (
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Cari nama server..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
              />
            </div>
          )}
        </div>

        {/* Hero Notice Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-6 shadow-xl shadow-slate-200/40 relative overflow-hidden flex flex-col gap-4"
        >
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-emerald-50 via-indigo-50/50 to-transparent rounded-bl-full opacity-60 pointer-events-none -z-10" />
          
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 shadow-inner">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-900">Garansi Penuh 100% Orbit Cloud</span>
                <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-md uppercase">Instan 24/7</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Pusat penukaran & pemulihan server otomatis apabila server Anda mengalami masalah teknis, error, atau kendala performa. Sistem akan secara otomatis menginstal ulang server baru tanpa perlu menunggu staf bantuan.
              </p>
            </div>
          </div>

          <div className="bg-amber-50/80 border border-amber-200/60 p-3.5 rounded-2xl flex items-start gap-3">
            <div className="bg-amber-100 p-1 rounded-full shrink-0">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-black text-amber-900 uppercase tracking-widest">PERHATIAN PENTING PROSEDUR KLAIM</span>
              <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
                Klaim garansi akan <strong className="font-bold underline">MENGHAPUS server lama</strong> pada panel Pterodactyl dan menggantinya dengan instans server yang baru. Pastikan Anda telah mengunduh backup file penting jika diperlukan sebelum mengklaim.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Claimed Server Success Details Banner */}
        <AnimatePresence>
          {claimedServer && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -15 }}
              className="bg-slate-900 text-white rounded-3xl border border-slate-800 p-6 sm:p-8 flex flex-col gap-6 shadow-2xl shadow-slate-950/30 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full filter blur-3xl pointer-events-none" />
              
              <div className="flex justify-between items-start border-b border-slate-800/80 pb-4">
                <div className="flex gap-3.5 items-center">
                  <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 shadow-inner">
                    <CheckCircle2 className="w-6 h-6 animate-bounce" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">KLAIM BERHASIL</span>
                    <h3 className="text-base sm:text-lg font-black text-white mt-1.5">{claimedServer.server_name}</h3>
                  </div>
                </div>
                <button 
                  onClick={() => setClaimedServer(null)}
                  className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 font-mono text-xs">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 text-slate-300">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">URL PTERODACTYL</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white select-all break-all font-semibold">{claimedServer.panel_url}</span>
                    <button 
                      onClick={() => copyToClipboard(claimedServer.panel_url, 'panelUrl')}
                      className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                    >
                      {isCopiedPanelUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 text-slate-300 border-t border-slate-800/60 pt-3">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">PANEL USERNAME</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white select-all font-bold text-sm">{claimedServer.panel_username}</span>
                    <button 
                      onClick={() => copyToClipboard(claimedServer.panel_username, 'username')}
                      className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                    >
                      {isCopiedUsername ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center text-slate-300 border-t border-slate-800/60 pt-3">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider font-sans">KATA SANDI</span>
                  <span className="font-bold text-emerald-400 text-xs font-sans">Gunakan Kata Sandi Sebelumnya</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a 
                  href={claimedServer.panel_url}
                  target="_blank"
                  rel="noreferrer"
                  className="py-3.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-wider text-center flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                  <span>Buka Panel Control</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button 
                  onClick={() => setClaimedServer(null)}
                  className="py-3.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 rounded-2xl text-xs font-bold uppercase tracking-wider text-slate-200 transition-all text-center cursor-pointer active:scale-95"
                >
                  Selesai & Tutup Informas
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Server List Container */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest">
              Daftar Server Terdaftar ({filteredServers.length})
            </h2>
          </div>

          {filteredServers.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-100 rounded-3xl p-8 sm:p-12 flex flex-col items-center justify-center text-center gap-4 shadow-xl shadow-slate-200/30"
            >
              <div className="w-16 h-16 bg-slate-50 border border-slate-200/60 rounded-full flex items-center justify-center text-slate-400 shadow-inner">
                <Server className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
                  {searchQuery ? 'Server Tidak Ditemukan' : 'Belum Ada Server Terdaftar'}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  {searchQuery 
                    ? `Tidak ada server yang cocok dengan kata kunci "${searchQuery}".` 
                    : 'Anda belum memiliki instans server aktif. Silakan sewa server terlebih dahulu melalui katalog.'
                  }
                </p>
              </div>
              {!searchQuery && (
                <Link 
                  href="/product" 
                  className="mt-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all uppercase tracking-wider shadow-lg shadow-indigo-600/20 active:scale-95 flex items-center gap-2"
                >
                  <span>Lihat Katalog Produk</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </motion.div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredServers.map((srv) => {
                const isActive = srv.status === 'active';
                const createdDate = new Date(srv.created_at);
                const isFree = srv.is_free_tier === 1;
                const defaultDays = isFree ? 15 : 30;
                const expiryDate = srv.warranty_active_until 
                  ? new Date(srv.warranty_active_until) 
                  : new Date(createdDate.getTime() + (defaultDays * 24 * 60 * 60 * 1000));
                
                const now = new Date();
                const isWarrantyExpired = now > expiryDate;
                const maxClaims = isFree ? 3 : 5;
                const remainingClaims = maxClaims - (srv.warranty_claims || 0);
                const canClaim = !isWarrantyExpired && remainingClaims > 0 && isActive;

                return (
                  <motion.div 
                    key={srv.id} 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-6 flex flex-col gap-4 shadow-xl shadow-slate-200/30 hover:shadow-2xl hover:shadow-slate-200/50 transition-all group"
                  >
                    
                    {/* Header server card */}
                    <div className="flex justify-between items-start border-b border-slate-100/80 pb-4">
                      <div className="flex gap-3.5 items-center">
                        <div className="w-11 h-11 bg-indigo-50/80 border border-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0 group-hover:scale-105 transition-transform shadow-inner">
                          <Server className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight leading-none">
                              {srv.server_name}
                            </h3>
                            {srv.is_free_tier === 1 && (
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 text-[9px] font-extrabold uppercase rounded-full">
                                Free Tier
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            {srv.package_name || 'Hosting Server'}
                          </span>
                        </div>
                      </div>

                      <span className={`px-3 py-1 text-xs font-black tracking-wider uppercase rounded-full shadow-sm ${
                        isActive 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-red-50 text-red-700 border border-red-100'
                      }`}>
                        {isActive ? 'Aktif' : 'Suspended'}
                      </span>
                    </div>

                    {/* Hardware specs bar */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="flex flex-col items-center justify-center p-3 bg-slate-50/80 border border-slate-200/50 rounded-2xl">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                          <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="text-[9px] font-black uppercase tracking-wider">CPU Limit</span>
                        </div>
                        <span className="text-xs font-extrabold text-slate-800 font-mono">{srv.cpu}</span>
                      </div>
                      <div className="flex flex-col items-center justify-center p-3 bg-slate-50/80 border border-slate-200/50 rounded-2xl">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                          <Activity className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-[9px] font-black uppercase tracking-wider">RAM Memory</span>
                        </div>
                        <span className="text-xs font-extrabold text-slate-800 font-mono">{srv.ram}</span>
                      </div>
                      <div className="flex flex-col items-center justify-center p-3 bg-slate-50/80 border border-slate-200/50 rounded-2xl">
                        <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
                          <HardDrive className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-[9px] font-black uppercase tracking-wider">Disk Storage</span>
                        </div>
                        <span className="text-xs font-extrabold text-slate-800 font-mono">{srv.disk}</span>
                      </div>
                    </div>

                    {/* Warranty Details Box */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-200/60 text-xs font-medium">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">OS Runtime:</span>
                        <span className="text-slate-800 font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-200/60 shadow-sm text-[11px]">
                          {srv.node_version === 'samp' ? 'Linux SA-MP' : srv.node_version === 'samp-windows' ? 'Windows SA-MP' : `Node.js ${srv.node_version}`}
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Sisa Batas Klaim:</span>
                        <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200/60 shadow-sm">
                          <Shield className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="text-slate-900 font-black text-[11px] font-mono">{remainingClaims}x / {maxClaims}x</span>
                        </div>
                      </div>

                      <div className="sm:col-span-2 flex justify-between items-center border-t border-slate-200/60 pt-2.5 mt-0.5">
                        <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Masa Garansi Aktif:</span>
                        <span className={`font-bold font-mono text-[11px] ${isWarrantyExpired ? "text-red-600" : "text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100"}`}>
                          {expiryDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    {/* Action Button */}
                    {canClaim ? (
                      <button
                        onClick={() => setClaimTarget({ id: srv.id, name: srv.server_name })}
                        disabled={claiming === srv.id}
                        className="w-full py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-indigo-600/20 active:scale-[0.98]"
                      >
                        {claiming === srv.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                        <span>{claiming === srv.id ? 'Memproses Klaim...' : 'KLAIM GARANSI SEKARANG'}</span>
                      </button>
                    ) : (
                      <div className="w-full py-3 bg-slate-100 text-slate-400 rounded-2xl text-xs font-black tracking-wider text-center cursor-not-allowed border border-slate-200/60 uppercase">
                        {!isActive ? 'SERVER SUSPENDED' : isWarrantyExpired ? 'GARANSI KEDALUWARSA' : 'LIMIT KLAIM HABIS'}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {claimTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setClaimTarget(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl z-10 flex flex-col gap-5 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0 shadow-inner">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600">KONFIRMASI PERGANTIAN SERVER</span>
                  <h3 className="text-base font-black text-slate-900">Klaim Garansi {claimTarget.name}?</h3>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs text-slate-600 space-y-2 leading-relaxed">
                <p>
                  Proses klaim garansi ini akan <strong className="text-slate-900 font-bold">MENGHAPUS server lama</strong> pada Pterodactyl dan membuat ulang server baru secara otomatis.
                </p>
                <div className="flex items-center gap-2 text-indigo-600 font-bold pt-1 border-t border-slate-200/60">
                  <Zap className="w-4 h-4" />
                  <span>Sisa limit klaim akan berkurang 1.</span>
                </div>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  onClick={() => setClaimTarget(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handleConfirmClaim}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/20 cursor-pointer active:scale-95"
                >
                  Ya, Klaim Garansi
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="border-t border-slate-200/50 py-4 text-center mt-auto bg-white/60">
        <div className="max-w-3xl mx-auto px-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {/* Sidebar Navigation Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50 flex" id="sidebar-drawer-container">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
              id="sidebar-backdrop"
            />

            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative flex flex-col w-72 max-w-[85vw] h-full bg-slate-950 text-slate-100 shadow-2xl z-10" 
              id="sidebar-drawer-content"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <img 
                    src="https://files.catbox.moe/n1c0wv.jpg" 
                    className="w-7 h-7 rounded-lg object-cover border border-slate-800 shrink-0" 
                    alt="Orbit Cloud Logo"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-extrabold tracking-tight text-white uppercase leading-none">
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
                  aria-label="Close menu"
                  id="close-sidebar-btn"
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
                  id="menu-item-main-dashboard"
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
                  id="menu-item-catalog"
                >
                  <Server className="w-4 h-4 text-indigo-400" />
                  <span>Katalog Produk</span>
                </button>

                <button
                  onClick={() => {
                    router.push('/dashboard/subscriptions');
                    setIsSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                  id="menu-item-subscriptions"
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
                  id="menu-item-topup"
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
                  id="menu-item-status"
                >
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <span>Status Account</span>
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
                  id="menu-item-billing"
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
                  id="menu-item-history-servers"
                >
                  <Receipt className="w-4 h-4 text-slate-400" />
                  <span>Riwayat Sewa Server</span>
                </button>

                <button
                  onClick={() => {
                    router.push('/dashboard/warranty');
                    setIsSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-white bg-slate-900 transition-colors cursor-pointer text-left"
                  id="menu-item-warranty"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Klaim Garansi</span>
                </button>

                <button
                  onClick={() => {
                    showToast('Membuka pusat bantuan...');
                    setIsSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                  id="menu-item-support"
                >
                  <HelpCircle className="w-4 h-4 text-slate-400" />
                  <span>Tiket Dukungan</span>
                </button>

                <button
                  onClick={() => {
                    router.push('/dashboard/settings');
                    setIsSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                  id="menu-item-settings"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Pengaturan Akun</span>
                </button>

                <button
                  onClick={() => {
                    router.push('/dashboard/security');
                    setIsSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                  id="menu-item-security"
                >
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  <span>Keamanan & Sesi</span>
                </button>
              </nav>

              <div className="p-4 border-t border-slate-800 bg-slate-950/80">
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 text-xs font-extrabold rounded-xl border border-red-500/20 hover:border-red-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  id="sidebar-logout-btn"
                >
                  <LogOut className="w-4 h-4" />
                  <span>LOGOUT AKUN</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Toast Message */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-2xl shadow-2xl flex items-center gap-2 uppercase tracking-wider border border-slate-800"
            id="toast-message-container"
          >
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
