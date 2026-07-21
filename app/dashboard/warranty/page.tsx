/* by Stenly */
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
  Cpu,
  Check,
  Copy,
  ExternalLink,
  Activity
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

      if (data.server) {
        setClaimedServer(data.server);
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
    <div className={`${jakarta.className} min-h-screen bg-[#fafafa] text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900`}>
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/50 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-11">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="hamburger-menu-btn"
              >
                <Menu className="w-3.5 h-3.5" />
              </button>

              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-5.5 h-5.5 rounded object-cover border border-slate-200 shrink-0 shadow-sm" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-[10px] font-extrabold tracking-tight text-slate-950 uppercase">
                    Orbit Cloud
                  </span>
                  <span className="text-[7.5px] font-bold text-slate-400 mt-0.5 tracking-wider uppercase">
                    Client Portal
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (!isNotificationOpen) {
                    handleMarkNotificationsRead();
                  }
                }}
                className="relative p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="bell-notification-btn"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-indigo-600 rounded-full" />
                )}
              </button>

              <div className="hidden sm:flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 bg-slate-50 border border-slate-200/60 rounded-full">
                <div className="w-3.5 h-3.5 rounded-full bg-slate-900 flex items-center justify-center">
                  <User className="w-2 h-2 text-white" />
                </div>
                <span className="text-[8.5px] font-bold text-slate-700 tracking-tight">{user.fullname}</span>
              </div>

              <button 
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-1.5 py-1 text-[8.5px] font-extrabold text-slate-500 hover:text-red-600 rounded transition-colors cursor-pointer uppercase tracking-wider"
              >
                <LogOut className="w-2.5 h-2.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {isNotificationOpen && (
        <div className="max-w-2xl mx-auto w-full px-4 relative">
          <div className="absolute right-4 top-1.5 z-50 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="text-[9px] font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1">
                <Bell className="w-2.5 h-2.5 text-indigo-600" />
                Aktivitas & Notifikasi
              </span>
              <button 
                onClick={() => setIsNotificationOpen(false)}
                className="p-0.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-5 text-[8.5px] font-bold text-slate-400 uppercase tracking-wider">
                  Belum ada aktivitas.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className="p-2 rounded border border-slate-100 bg-slate-50 text-[8.5px] leading-relaxed"
                  >
                    <div className="flex justify-between items-start mb-0.5 gap-2">
                      <span className={`font-extrabold text-[8px] uppercase tracking-wider ${
                        notif.type === 'success' ? 'text-emerald-600' : notif.type === 'error' ? 'text-red-600' : 'text-slate-700'
                      }`}>
                        {notif.title}
                      </span>
                      <span className="text-[7.5px] text-slate-400">
                        {new Date(notif.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-600">{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-2xl mx-auto px-4 py-4 flex-grow w-full flex flex-col gap-3.5">
        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="w-6.5 h-6.5 bg-white border border-slate-200 rounded flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-all cursor-pointer">
            <ArrowLeft className="w-3 h-3" />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-xs font-black text-slate-900 tracking-tight uppercase leading-none">Garansi & Kompensasi</h1>
            <span className="text-[8px] text-slate-500 font-bold mt-1 uppercase tracking-wider">
              Pusat klaim garansi otomatis penggantian server yang mengalami kendala teknis.
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 flex gap-2.5 items-start text-slate-700 text-[9px] leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
          <AlertTriangle className="w-3.5 h-3.5 text-slate-800 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <strong className="text-slate-900 font-extrabold block uppercase tracking-wider text-[8px]">PROSEDUR KLAIM GARANSI:</strong>
            <p className="font-medium text-slate-600 text-[8.5px]">
              Klaim garansi otomatis akan <strong className="text-slate-950 font-extrabold">MENGHAPUS SERVER LAMA</strong> di panel Pterodactyl. Sistem akan langsung menginstal ulang server baru dari awal dengan paket spesifikasi dan sisa masa aktif yang sama. Sisa limit klaim akan berkurang setelah tindakan diselesaikan.
            </p>
          </div>
        </div>

        {claimedServer && (
          <div className="bg-slate-950 text-white rounded-xl border border-slate-800 p-4 flex flex-col gap-3.5 shadow-xl shadow-slate-950/20 animate-in fade-in slide-in-from-bottom-3 duration-300">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div className="flex gap-2 items-center">
                <div className="w-7 h-7 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 leading-none">Klaim Garansi Berhasil</h3>
                  <span className="text-[8px] text-slate-400 font-bold mt-1 block uppercase">{claimedServer.server_name}</span>
                </div>
              </div>
              <button 
                onClick={() => setClaimedServer(null)}
                className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800/80 rounded-lg p-3 space-y-2.5">
              <div className="flex justify-between items-center text-[8.5px]">
                <span className="text-slate-400 font-bold uppercase tracking-wider">URL PTERODACTYL</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-slate-200 select-all">{claimedServer.panel_url}</span>
                  <button 
                    onClick={() => copyToClipboard(claimedServer.panel_url, 'panelUrl')}
                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                  >
                    {isCopiedPanelUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center text-[8.5px]">
                <span className="text-slate-400 font-bold uppercase tracking-wider">PANEL USERNAME</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-slate-200 select-all">{claimedServer.panel_username}</span>
                  <button 
                    onClick={() => copyToClipboard(claimedServer.panel_username, 'username')}
                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                  >
                    {isCopiedUsername ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center text-[8.5px] border-t border-slate-800/60 pt-2.5">
                <span className="text-slate-400 font-bold uppercase tracking-wider">KATA SANDI</span>
                <span className="font-bold text-slate-300">Gunakan Kata Sandi Akun Sebelumnya Anda</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a 
                href={claimedServer.panel_url}
                target="_blank"
                rel="noreferrer"
                className="py-1.5 bg-white text-slate-950 hover:bg-slate-100 rounded-lg text-[8.5px] font-black uppercase tracking-wider text-center flex items-center justify-center gap-1 transition-all"
              >
                <span>Buka Panel</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <button 
                onClick={() => setClaimedServer(null)}
                className="py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-lg text-[8.5px] font-bold uppercase tracking-wider text-slate-200 transition-all text-center"
              >
                Selesai & Tutup
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest">Daftar Server Terdaftar</h2>
          </div>

          {servers.length === 0 ? (
            <div className="bg-white border border-slate-200/60 rounded-xl p-5 flex flex-col items-center justify-center text-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
              <div className="w-7 h-7 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 text-slate-400">
                <Server className="w-3.5 h-3.5" />
              </div>
              <div className="space-y-0.5">
                <strong className="text-[10px] font-black text-slate-800 block uppercase tracking-wider">Belum Ada Server</strong>
                <p className="text-[8.5px] text-slate-500 font-semibold uppercase tracking-wider">Silakan lakukan pembelian server terlebih dahulu.</p>
              </div>
              <Link href="/product" className="mt-1 px-2.5 py-1 bg-slate-950 hover:bg-slate-900 text-white rounded text-[8px] font-extrabold transition-all uppercase tracking-widest cursor-pointer">
                Katalog Produk
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {servers.map((srv) => {
                const isActive = srv.status === 'active';
                const createdDate = new Date(srv.created_at);
                const isFree = srv.is_free_tier === 1;
                const defaultDays = isFree ? 15 : 30;
                const expiryDate = srv.warranty_active_until ? new Date(srv.warranty_active_until) : new Date(createdDate.getTime() + (defaultDays * 24 * 60 * 60 * 1000));
                const now = new Date();
                const isWarrantyExpired = now > expiryDate;
                const remainingClaims = (isFree ? 3 : 5) - (srv.warranty_claims || 0);
                const canClaim = !isWarrantyExpired && remainingClaims > 0 && isActive;

                return (
                  <div key={srv.id} className="bg-white border border-slate-200/60 rounded-xl p-3 flex flex-col gap-2.5 hover:border-slate-300 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
                    
                    <div className="flex justify-between items-start border-b border-slate-100 pb-2">
                      <div className="flex gap-2.5 items-center">
                        <div className="w-6.5 h-6.5 bg-slate-50 border border-slate-200/60 rounded flex items-center justify-center text-slate-600">
                          <Server className="w-3 h-3" />
                        </div>
                        <div className="flex flex-col">
                          <strong className="text-[10.5px] font-bold text-slate-950 tracking-tight leading-none flex items-center gap-1">
                            <span>{srv.server_name}</span>
                            {srv.is_free_tier === 1 && (
                              <span className="px-1 py-0.2 bg-blue-50 text-blue-700 border border-blue-100 text-[6.5px] font-black uppercase rounded scale-90">
                                Free Tier
                              </span>
                            )}
                          </strong>
                          <span className="text-[7.5px] font-bold text-slate-400 uppercase tracking-widest mt-1">{srv.package_name}</span>
                        </div>
                      </div>
                      <span className={`px-1.5 py-0.5 text-[7px] font-black tracking-wider uppercase rounded ${
                        isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                      }`}>
                        {isActive ? 'Aktif' : 'Suspended'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="flex flex-col gap-0.5 items-center justify-center py-1.5 bg-slate-50 border border-slate-100 rounded">
                        <span className="text-[7px] font-extrabold text-slate-400 uppercase">CPU LIMIT</span>
                        <span className="text-[8.5px] font-bold text-slate-800">{srv.cpu}</span>
                      </div>
                      <div className="flex flex-col gap-0.5 items-center justify-center py-1.5 bg-slate-50 border border-slate-100 rounded">
                        <span className="text-[7px] font-extrabold text-slate-400 uppercase">MEMORY</span>
                        <span className="text-[8.5px] font-bold text-slate-800">{srv.ram}</span>
                      </div>
                      <div className="flex flex-col gap-0.5 items-center justify-center py-1.5 bg-slate-50 border border-slate-100 rounded">
                        <span className="text-[7px] font-extrabold text-slate-400 uppercase">STORAGE</span>
                        <span className="text-[8.5px] font-bold text-slate-800">{srv.disk}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-y-1 text-[8px] bg-slate-50 p-2 rounded border border-slate-100 font-bold text-slate-500 uppercase tracking-wider">
                      <div className="flex justify-between pr-2">
                        <span>Platform:</span>
                        <span className="text-slate-800">
                          {srv.node_version === 'samp' ? 'Linux' : srv.node_version === 'samp-windows' ? 'Windows' : `Node ${srv.node_version}`}
                        </span>
                      </div>
                      <div className="flex justify-between pl-2 border-l border-slate-200/60">
                        <span>Sisa Klaim:</span>
                        <span className="text-slate-800">{remainingClaims}x / {isFree ? '3x' : '5x'}</span>
                      </div>
                      <div className="flex justify-between col-span-2 border-t border-slate-200/60 pt-1 mt-0.5">
                        <span>Aktif Garansi Hingga:</span>
                        <span className={isWarrantyExpired ? "text-red-600" : "text-slate-800"}>
                          {expiryDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    {canClaim ? (
                      <button
                        onClick={() => handleClaim(srv.id, srv.server_name)}
                        disabled={claiming === srv.id}
                        className="w-full py-1.5 bg-slate-950 hover:bg-indigo-600 text-white rounded text-[8px] font-extrabold tracking-widest uppercase transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {claiming === srv.id ? <Loader2 className="w-3 animate-spin" /> : <Shield className="w-3 h-3" />}
                        <span>{claiming === srv.id ? 'Memproses Klaim...' : 'Klaim Garansi'}</span>
                      </button>
                    ) : (
                      <div className="w-full py-1.5 bg-slate-100 text-slate-400 rounded text-[8px] font-black tracking-widest text-center cursor-not-allowed border border-slate-200/60 uppercase">
                        {!isActive ? 'SERVER SUSPENDED' : isWarrantyExpired ? 'GARANSI KEDALUWARSA' : 'LIMIT KLAIM HABIS'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200/50 py-3 text-center mt-auto bg-white/60">
        <div className="max-w-2xl mx-auto px-4">
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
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
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 bg-slate-950 text-white text-[8.5px] font-bold rounded shadow-lg flex items-center gap-1.5 uppercase tracking-wider border border-slate-800" id="toast-message-container">
          <div className="w-1 h-1 bg-emerald-400 rounded-full" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
