/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Coins, 
  Copy, 
  Check, 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Info, 
  Sparkles, 
  Share2, 
  Loader2,
  RefreshCw,
  Clock,
  ShieldCheck,
  ShieldAlert,
  HelpCircle,
  TrendingUp,
  ChevronRight,
  Menu,
  Bell,
  LogOut,
  X,
  Home,
  Server,
  Wallet,
  MessageSquare,
  History,
  Receipt
} from 'lucide-react';

export default function MyCoinsPage() {
  const router = useRouter();

  // User Authentication States
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Referral states
  const [invites, setInvites] = useState<any[]>([]);
  const [validCount, setValidCount] = useState(0);
  const [isLoadingInvites, setIsLoadingInvites] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load User and Invites data
  const loadData = async (userId: number, silent = false) => {
    if (!silent) setIsLoadingInvites(true);
    try {
      // Refresh Profile
      const profileRes = await fetch(`/api/user/profile?id=${userId}`);
      const profileData = await profileRes.json();
      if (profileData.success && profileData.user) {
        setUser(profileData.user);
        localStorage.setItem('session_user', JSON.stringify(profileData.user));
      }

      // Load Invites
      const invitesRes = await fetch(`/api/user/invites?userId=${userId}`);
      const invitesData = await invitesRes.json();
      if (invitesData.success) {
        setInvites(invitesData.invites || []);
        setValidCount(invitesData.validCount || 0);
      }
    } catch (err) {
      console.error('Failed to load referral data:', err);
    } finally {
      setIsLoadingInvites(false);
      setIsRefreshing(false);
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
          setTimeout(() => {
            setUser(parsed);
            loadData(parsed.id);
            setAuthLoading(false);
          }, 0);
        } catch (e) {
          localStorage.removeItem('session_user');
          router.push('/login');
        }
      }
    }
  }, [router]);

  const handleRefresh = () => {
    if (!user) return;
    setIsRefreshing(true);
    loadData(user.id, true);
    showToast('Data rujukan & koin diperbarui!');
  };

  const getInviteLink = () => {
    if (!user || !user.invite_code) return '';
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/register?ref=${user.invite_code}`;
    }
    return `https://orbitcloud.com/register?ref=${user.invite_code}`;
  };

  const copyToClipboard = () => {
    const link = getInviteLink();
    if (!link) return;
    navigator.clipboard.writeText(link);
    setIsCopied(true);
    showToast('Tautan rujukan berhasil disalin!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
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

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span className="text-[10px] font-semibold text-slate-500 tracking-wide">Memuat sistem koin…</span>
        </div>
      </div>
    );
  }

  // Calculate milestone stats
  const milestoneCount = 5;
  const progressToNext = validCount % milestoneCount;
  const neededForNext = milestoneCount - progressToNext;
  const totalEarnedCoins = Math.floor(validCount / milestoneCount) * 100;

  return (
    <div className="min-h-screen bg-slate-50/90 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-2xl mx-auto px-3.5">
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
                  <span className="text-[11px] font-bold tracking-tight text-slate-900">Orbit Cloud</span>
                  <span className="text-[8px] font-semibold text-slate-500 mt-0.5">Coins Portal</span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                title="Refresh"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
              </button>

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

      {/* MAIN CONTAINER */}
      <main className="max-w-2xl mx-auto px-3.5 py-5 flex-grow w-full flex flex-col gap-4">
        
        {/* BACK TO DASHBOARD ACTION LINK */}
        <div className="flex items-center justify-start">
          <button 
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>KONSOL DASHBOARD</span>
          </button>
        </div>

        {/* HERO COIN STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* LEFT: COIN BALANCE CARD */}
          <div className="bg-slate-950 text-white rounded-2xl p-4 flex flex-col justify-between border border-slate-800 shadow-xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:12px_12px] opacity-40"></div>
            <div className="relative z-10 flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-[8px] font-extrabold text-blue-400 uppercase tracking-widest">Koin Akun Anda</span>
                <span className="text-3xl font-extrabold tracking-tight text-white mt-1.5 flex items-center gap-2">
                  <Coins className="w-7 h-7 text-yellow-400 shrink-0" />
                  <span>{user.coins ?? 0}</span>
                </span>
                <span className="text-[9px] text-slate-400 mt-1 font-semibold">Koin Khusus Layanan Free Tier</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-850 flex items-center justify-center shrink-0 text-yellow-400 shadow-lg">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            <div className="relative z-10 border-t border-slate-850 pt-3 mt-4 flex items-center justify-between text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              <span>Rujukan Sah Terverifikasi</span>
              <span className="text-blue-400 font-extrabold text-xs">{validCount} Teman</span>
            </div>
          </div>

          {/* RIGHT: REFERRAL MILESTONE CARD */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between shadow-xl shadow-slate-200/20 relative">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide">Target Reward Koin</span>
                <span className="px-2 py-0.5 bg-indigo-50 text-[8px] font-bold text-indigo-700 rounded-full border border-indigo-100">
                  +100 Koin per 5 Rujukan
                </span>
              </div>
              
              <h3 className="text-xs font-bold text-slate-900 leading-tight mt-1">Undang 5 Pengguna Sah Bergabung</h3>
              <p className="text-[10px] text-slate-500 leading-normal font-medium">
                Setiap 5 teman mendaftar melalui link Anda dengan IP & perangkat unik, Anda mendapatkan **100 Koin**.
              </p>
            </div>

            {/* PROGRESS BAR */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[9px] text-slate-600 font-extrabold mb-1.5">
                <span>PROGRESS MILESTONE</span>
                <span>{progressToNext} / 5</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/30">
                <div 
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${(progressToNext / 5) * 100}%` }}
                />
              </div>
              <p className="text-[9px] font-semibold text-indigo-600 mt-1.5 flex items-center gap-1">
                <Info className="w-3 h-3 text-indigo-500 shrink-0" />
                <span>Undang {neededForNext} teman sah lagi untuk memperoleh 100 koin gratis berikutnya!</span>
              </p>
            </div>
          </div>
        </div>

        {/* INVITE LINK BOX */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xl shadow-slate-200/20">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-indigo-600">
              <Share2 className="w-4 h-4" />
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <h3 className="text-xs font-bold text-slate-900">Tautan Undangan Pribadi Anda</h3>
              <p className="text-[9.5px] text-slate-500 leading-normal font-semibold">
                Bagikan tautan di bawah ini ke teman-teman, forum, atau grup sosial media Anda.
              </p>

              {/* COPY LINK BAR */}
              <div className="flex items-center gap-1.5 mt-2.5">
                <div className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 font-mono text-[9px] text-slate-800 tracking-tight truncate select-all">
                  {getInviteLink()}
                </div>
                <button
                  onClick={copyToClipboard}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-xl text-[10px] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-md shadow-indigo-600/10"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'TERKOPi' : 'SALIN'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">KODE UNDANGAN:</span>
                <span className="font-mono text-[9.5px] font-extrabold text-indigo-600 bg-indigo-50/50 border border-indigo-100 px-2 py-0.5 rounded-md">
                  {user.invite_code || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ANTI-FRAUD EDUCATION BANNER */}
        <div className="bg-amber-50 border border-amber-200/60 rounded-2xl p-4">
          <div className="flex gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
            <div className="flex flex-col gap-1">
              <h4 className="text-xs font-bold text-amber-800">Sistem Keamanan Anti-Fraud & Anti-VPN Ketat</h4>
              <p className="text-[9.5px] text-amber-700 leading-relaxed font-medium">
                Untuk mencegah kecurangan, sistem keamanan Orbit Cloud melakukan verifikasi telemetri ganda secara ketat pada setiap pengguna baru:
              </p>
              <ul className="text-[9px] text-amber-700 leading-relaxed font-medium list-disc pl-4 space-y-0.5 mt-1">
                <li>**Deteksi Alamat IP**: Pengguna baru tidak boleh mendaftar dari IP yang sama dengan akun pengundang (self-referral) atau IP yang sudah pernah digunakan mendaftar.</li>
                <li>**Sidik Jari Perangkat (Device Fingerprint)**: Browser, resolusi, OS, dan telemetri perangkat diperiksa. Akun sekunder dari HP/Laptop yang sama akan terdeteksi.</li>
                <li>**Tindakan Sistem**: Rujukan yang terdeteksi melanggar **tidak akan dilarang mendaftar**, melainkan akan otomatis ditandai sebagai <span className="font-extrabold text-red-700">DITOLAK / SUSPICIOUS</span> dan tidak dihitung ke target pencapaian koin Anda.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* LIST OF INVITATIONS (RIWAYAT RUJUKAN) */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl shadow-slate-200/20">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-indigo-600 shrink-0" />
              <h3 className="text-xs font-bold text-slate-900">Daftar Rujukan Teman Bergabung</h3>
            </div>
            <span className="px-2.5 py-0.5 bg-slate-900 text-white text-[8.5px] font-bold rounded-full">
              {invites.length} Pendaftar
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {isLoadingInvites ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                <span className="text-[9.5px] font-bold text-slate-500">Memuat riwayat rujukan…</span>
              </div>
            ) : invites.length === 0 ? (
              <div className="text-center py-10 px-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">BELUM ADA RUJUKAN TERDAFTAR</p>
                <p className="text-[9px] text-slate-500 mt-1 max-w-[280px] mx-auto font-medium">
                  Tautan Anda belum menerima pendaftaran. Bagikan link rujukan Anda sekarang untuk mulai menumpuk Koin!
                </p>
              </div>
            ) : (
              invites.map((inv: any) => {
                const isSuspicious = inv.status !== 'valid';
                return (
                  <div key={inv.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-start gap-2.5">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isSuspicious ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {isSuspicious ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-900">{inv.fullname || 'Pengguna Terenkripsi'}</span>
                        <span className="text-[9.5px] text-slate-500 font-semibold mt-0.5">{inv.email}</span>
                        <div className="flex items-center gap-1.5 text-[8.5px] text-slate-400 font-bold mt-1 uppercase">
                          <Clock className="w-2.5 h-2.5" />
                          <span>Joined: {new Date(inv.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1 shrink-0">
                      {isSuspicious ? (
                        <>
                          <span className="px-2 py-0.5 rounded-full bg-red-50 text-[7.5px] font-extrabold text-red-700 border border-red-200/40 uppercase tracking-wider flex items-center gap-1">
                            <ShieldAlert className="w-2.5 h-2.5" />
                            <span>Ditolak / Suspicious</span>
                          </span>
                          <span className="text-[8px] text-red-500 font-bold max-w-[180px] text-left sm:text-right leading-tight mt-0.5">
                            {inv.suspicion_reason || 'Terdeteksi Aktivitas Fraud ganda.'}
                          </span>
                        </>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[7.5px] font-extrabold text-emerald-700 border border-emerald-200/40 uppercase tracking-wider flex items-center gap-1">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          <span>Sah / Terverifikasi</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/60 py-4 text-center mt-auto bg-white/50 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-3.5">
          <p className="text-[8.5px] font-semibold text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {/* SIDEBAR DRAWER PANEL */}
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
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-900/60 border-b border-slate-800/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                <Users className="w-4.5 h-4.5" />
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
                  router.push('/dashboard/topup');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <span>Isi Saldo / Top Up</span>
                </div>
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
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-white bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Coins className="w-4 h-4 text-yellow-400" />
                <span>My Coins & Invites</span>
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
            </nav>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION BANNER */}
      {toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 bg-slate-950 text-white text-[8.5px] font-bold rounded shadow-lg flex items-center gap-1.5 uppercase tracking-wider border border-slate-800 animate-fade-in">
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
