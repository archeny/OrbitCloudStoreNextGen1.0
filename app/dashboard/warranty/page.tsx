/* Created by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { 
  Server, 
  MessageSquare, 
  LogOut, 
  User, 
  ShieldCheck, 
  ArrowRight,
  Plus,
  Loader2,
  Mail,
  HardDrive,
  Menu,
  X,
  Wallet,
  HelpCircle,
  Settings,
  History,
  Receipt,
  ShieldAlert,
  Bell,
  Clock,
  Globe,
  MapPin,
  Home,
  Gamepad2,
  ArrowLeft,
  Shield,
  AlertTriangle,
  Cpu
} from 'lucide-react';
import Link from 'next/link';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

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

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const loadData = async (userId: number) => {
    try {
      const pRes = await fetch(`/api/user/profile?id=${userId}`);
      if (pRes.ok) {
        const pData = await pRes.json();
        if (pData.success && pData.user) {
          setProfile(pData.user);
          setUser(pData.user);
          localStorage.setItem('session_user', JSON.stringify(pData.user));
        }
      }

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
      Promise.resolve().then(() => {
        loadData(uid);
      });
    }
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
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

  const handleClaim = async (serverId: number, serverName: string) => {
    if (!confirm(`Apakah Anda yakin ingin klaim garansi untuk server "${serverName}"?\n\nPENTING: Ini akan menghapus server lama Anda di panel dan membuat instans server baru dengan paket yang sama. Data pada server lama mungkin hilang jika Anda belum melakukan backup.`)) return;

    setClaiming(serverId);
    try {
      const res = await fetch('/api/user/claim-warranty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert(data.message || 'Garansi berhasil diklaim.');
      if (user && user.id) {
        loadData(user.id);
      }
    } catch (e: any) {
      alert(e.message || 'Gagal klaim garansi.');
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

  if (authLoading || loading || !user) {
    return (
      <div className={`${jakarta.className} min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4`}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span className="text-[10px] font-semibold text-slate-500 tracking-wide">Memuat konsol…</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${jakarta.className} min-h-screen bg-slate-50/90 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900`}>
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto px-3.5">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="hamburger-menu-btn"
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

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (!isNotificationOpen) {
                    handleMarkNotificationsRead();
                  }
                }}
                className="relative p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="bell-notification-btn"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-indigo-600 rounded-full ring-2 ring-white" />
                )}
              </button>

              <div className="hidden sm:flex items-center gap-1.5 pl-2 pr-2.5 py-1 bg-white/70 border border-slate-200/80 rounded-full shadow-sm shadow-slate-200/40">
                <div className="w-4.5 h-4.5 rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center">
                  <User className="w-2.5 h-2.5 text-white" />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-[9.5px] font-bold text-slate-800">{user.fullname}</span>
                  <span className="text-[8px] font-medium text-slate-500 mt-0.5">{user.email}</span>
                </div>
              </div>

              <button 
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[9.5px] font-bold text-slate-600 hover:text-red-600 hover:bg-red-50/80 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {isNotificationOpen && (
        <div className="max-w-2xl mx-auto w-full px-3.5 relative">
          <div className="absolute right-3.5 top-2 z-50 w-72 bg-white/90 backdrop-blur-sm border border-slate-200/70 rounded-2xl shadow-2xl shadow-slate-300/30 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
              <span className="text-[10px] font-bold text-slate-900 flex items-center gap-1.5">
                <Bell className="w-3 h-3 text-indigo-600" />
                Aktivitas & Notifikasi
              </span>
              <button 
                onClick={() => setIsNotificationOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-7 text-[9.5px] font-semibold text-slate-500">
                  Belum ada aktivitas terekam.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className="p-2.5 rounded-xl border border-slate-200/50 bg-slate-50/70 text-[9.5px] leading-relaxed"
                  >
                    <div className="flex justify-between items-start mb-1 gap-2">
                      <span className={`font-bold text-[8.5px] ${
                        notif.type === 'success' ? 'text-emerald-600' : notif.type === 'error' ? 'text-red-600' : 'text-indigo-600'
                      }`}>
                        {notif.title}
                      </span>
                      <span className="text-[8px] text-slate-500 shrink-0">
                        {new Date(notif.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="font-medium text-slate-600">{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-2xl mx-auto px-3.5 py-5 flex-grow w-full flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all cursor-pointer shadow-sm">
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight uppercase">Klaim Garansi Server</h1>
            <span className="text-[8.5px] text-slate-500 font-semibold mt-0.5">
              Gunakan fitur ini jika server Anda bermasalah. Server lama akan dihapus dan diganti baru.
            </span>
          </div>
        </div>

        <div className="bg-amber-50/90 border border-amber-200/60 rounded-2xl p-3 flex gap-2.5 items-start text-amber-700 text-[10px] leading-relaxed shadow-sm">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-amber-800 font-bold block uppercase tracking-wider text-[8px]">Peringatan Kehilangan Data:</strong>
            <p className="font-medium text-amber-700/80 text-[9px]">
              Klaim garansi akan <strong className="text-amber-900 font-bold">MENGHAPUS PERMANEN</strong> server lama Anda di panel Pterodactyl beserta seluruh datanya. Sistem akan otomatis mendeploy server baru sesuai paket awal Anda dengan kredensial baru. Maksimal klaim adalah 5x dalam masa aktif 30 hari pertama.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest">Daftar Server Anda</h2>
          </div>

          {servers.length === 0 ? (
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2.5 shadow-sm">
              <div className="w-9 h-9 bg-slate-100/80 rounded-full flex items-center justify-center border border-slate-200/50 text-slate-400">
                <Server className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <strong className="text-[11px] font-bold text-slate-800 block">Belum Ada Server</strong>
                <p className="text-[9.5px] text-slate-500 font-medium">Anda belum memiliki riwayat pembelian server Pterodactyl.</p>
              </div>
              <Link href="/product" className="mt-1 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-[9.5px] font-bold transition-all shadow-md shadow-indigo-500/15 cursor-pointer">
                Beli Server Sekarang
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {servers.map((srv) => {
                const isActive = srv.status === 'active';
                const createdDate = new Date(srv.created_at);
                const expiryDate = new Date(srv.warranty_active_until || createdDate.getTime() + (30 * 24 * 60 * 60 * 1000));
                const now = new Date();
                const isWarrantyExpired = now > expiryDate;
                const remainingClaims = 5 - (srv.warranty_claims || 0);
                const canClaim = !isWarrantyExpired && remainingClaims > 0 && isActive;

                return (
                  <div key={srv.id} className="bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl p-4 flex flex-col gap-3.5 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300">
                    
                    <div className="flex justify-between items-start border-b border-slate-100 pb-2.5">
                      <div className="flex gap-2.5 items-center">
                        <div className="w-8 h-8 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                          <Server className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <strong className="text-[11.5px] font-bold text-slate-900 tracking-tight">{srv.server_name}</strong>
                          <span className="text-[9px] font-extrabold text-indigo-600 uppercase tracking-wide mt-0.5">{srv.package_name}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 border text-[8px] font-black tracking-wider uppercase rounded-md shadow-sm ${
                        isActive ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-700'
                      }`}>
                        {isActive ? 'Aktif' : 'Suspended'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-b border-slate-100 pb-3">
                      <div className="flex flex-col gap-1 items-center justify-center text-center p-2 bg-slate-50/50 border border-slate-100/50 rounded-xl">
                        <Cpu className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[9px] font-bold text-slate-700">{srv.cpu}</span>
                      </div>
                      <div className="flex flex-col gap-1 items-center justify-center text-center p-2 bg-slate-50/50 border border-slate-100/50 rounded-xl">
                        <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[9px] font-bold text-slate-700">{srv.ram}</span>
                      </div>
                      <div className="flex flex-col gap-1 items-center justify-center text-center p-2 bg-slate-50/50 border border-slate-100/50 rounded-xl">
                        <Server className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[9px] font-bold text-slate-700">{srv.disk}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[9px] bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 font-semibold text-slate-600">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">PLATFORM:</span>
                        <strong className="text-slate-800 font-bold">
                          {srv.node_version === 'samp' ? 'Linux' : srv.node_version === 'samp-windows' ? 'Windows (Wine)' : `Node v${srv.node_version}`}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-medium">SISA KLAIM:</span>
                        <strong className="text-slate-800 font-bold">{remainingClaims}x / 5x</strong>
                      </div>
                      <div className="flex justify-between col-span-2">
                        <span className="text-slate-400 font-medium">GARANSI BERLAKU HINGGA:</span>
                        <strong className={isWarrantyExpired ? "text-red-600 font-bold" : "text-slate-800 font-bold"}>
                          {expiryDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </strong>
                      </div>
                    </div>

                    {canClaim ? (
                      <button
                        onClick={() => handleClaim(srv.id, srv.server_name)}
                        disabled={claiming === srv.id}
                        className="w-full py-2 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-indigo-600 hover:to-blue-600 text-white rounded-xl text-[9.5px] font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-slate-900/10"
                      >
                        {claiming === srv.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Shield className="w-3.5 h-3.5" />}
                        <span>{claiming === srv.id ? 'MEMPROSES KLAIM...' : 'KLAIM GARANSI SEKARANG'}</span>
                      </button>
                    ) : (
                      <div className="w-full py-2 bg-slate-100 text-slate-400 rounded-xl text-[9.5px] font-bold tracking-wider text-center cursor-not-allowed border border-slate-200 uppercase">
                        {!isActive ? 'SERVER TIDAK AKTIF' : isWarrantyExpired ? 'GARANSI HABIS' : 'BATAS KLAIM HABIS'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200/60 py-4 text-center mt-auto bg-white/50 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-3.5">
          <p className="text-[8.5px] font-semibold text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex" id="sidebar-drawer-container">
          <div 
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
            id="sidebar-backdrop"
          />

          <div className="relative flex flex-col w-72 max-w-[85vw] h-full bg-slate-950 text-slate-100 shadow-2xl transition-transform duration-300 transform translate-x-0 z-10" id="sidebar-drawer-content">
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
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

              <button
                onClick={() => {
                  showToast('Mengakses Virtual Private Server...');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-vps"
              >
                <Server className="w-4 h-4 text-blue-400" />
                <span>Virtual Private Server</span>
              </button>

              <button
                onClick={() => {
                  showToast('Mengakses Bot Hosting Runtime...');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-bot"
              >
                <MessageSquare className="w-4 h-4 text-teal-400" />
                <span>Bot Hosting Runtime</span>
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
                <ShieldCheck className="w-4 h-4 text-slate-400 animate-pulse" />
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
                className="w-full py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 text-[10px] font-extrabold rounded-xl border border-red-500/20 hover:border-red-500/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                id="sidebar-logout-btn"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>LOGOUT AKUN</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 bg-slate-900/90 backdrop-blur-sm text-white text-[10px] font-bold rounded-xl shadow-2xl shadow-slate-900/30 flex items-center gap-2" id="toast-message-container">
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
