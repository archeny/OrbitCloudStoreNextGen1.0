/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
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
  Receipt,
  Activity,
  ExternalLink
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export default function MyCoinsPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [invites, setInvites] = useState<any[]>([]);
  const [validCount, setValidCount] = useState(0);
  const [isLoadingInvites, setIsLoadingInvites] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // States for Buying Free Tier Servers with Coins
  const [selectedFreePackage, setSelectedFreePackage] = useState<any | null>(null);
  const [serverName, setServerName] = useState('');
  const [serverPassword, setServerPassword] = useState('');
  const [nodeVersion, setNodeVersion] = useState('24');
  const [isBuying, setIsBuying] = useState(false);
  const [purchaseSuccessData, setPurchaseSuccessData] = useState<any | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const loadData = async (userId: number, silent = false) => {
    if (!silent) setIsLoadingInvites(true);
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

      const invitesRes = await fetch(`/api/user/invites?userId=${userId}`);
      const invitesData = await invitesRes.json();
      if (invitesData.success) {
        setInvites(invitesData.invites || []);
        setValidCount(invitesData.validCount || 0);
      }
    } catch (err) {
      console.error(err);
      localStorage.removeItem('session_user');
      router.push('/login');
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
      <div className={`${jakarta.className} min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4`}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span className="text-[10px] font-semibold text-slate-500 tracking-wide">Memuat sistem koin…</span>
        </div>
      </div>
    );
  }

  const milestoneCount = 5;
  const progressToNext = validCount % milestoneCount;
  const neededForNext = milestoneCount - progressToNext;

  return (
    <div className={`${jakarta.className} min-h-screen bg-slate-50/90 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900`}>
      
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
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

      <main className="max-w-2xl mx-auto px-4 py-6 flex-grow w-full flex flex-col gap-5">
        
        <div className="flex items-center justify-start">
          <button 
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>KONSOL DASHBOARD</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="bg-slate-950 text-white rounded-3xl p-6 flex flex-col justify-between shadow-[0_20px_50px_rgba(15,23,42,0.3)] hover:shadow-[0_25px_60px_rgba(15,23,42,0.4)] transition-all duration-300 relative overflow-hidden group">
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:12px_12px] opacity-40"></div>
            <div className="relative z-10 flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-[8px] font-bold text-blue-400 uppercase tracking-widest">Koin Akun Anda</span>
                <span className="text-3xl font-extrabold tracking-tight text-white mt-1.5 flex items-center gap-2">
                  <Coins className="w-7 h-7 text-yellow-400 shrink-0" />
                  <span>{user.coins ?? 0}</span>
                </span>
                <span className="text-[9px] text-slate-400 mt-1 font-semibold">Koin Khusus Layanan Free Tier</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 shadow-lg overflow-hidden">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-10 h-10 object-cover" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="relative z-10 border-t border-slate-800 pt-3 mt-4 flex items-center justify-between text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              <span>Rujukan Sah Terverifikasi</span>
              <span className="text-blue-400 font-extrabold text-xs">{validCount} Teman</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300 relative">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide">Target Reward Koin</span>
                <span className="px-2 py-0.5 bg-indigo-50 text-[8px] font-bold text-indigo-700 rounded-full border border-indigo-100">
                  +100 Koin per 5 Rujukan
                </span>
              </div>
              
              <h3 className="text-xs font-bold text-slate-900 leading-tight mt-1">Undang 5 Pengguna Sah Bergabung</h3>
              <p className="text-[10px] text-slate-500 leading-normal font-medium mt-1">
                Setiap 5 teman mendaftar melalui link Anda dengan IP & perangkat unik, Anda mendapatkan <strong className="font-bold text-indigo-600">100 Koin</strong>.
              </p>
            </div>

            <div className="mt-3">
              <div className="flex items-center justify-between text-[9px] text-slate-600 font-bold mb-1.5">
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

        <div className="bg-white rounded-3xl p-7 shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 shadow-sm">
              <img 
                src="https://img-coe.wuaze.com/storage/images/2026/07/img_6a5edea39d208.jpeg" 
                className="w-10 h-10 object-cover" 
                alt="Invite Link Logo"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <h3 className="text-xs font-bold text-slate-900">Tautan Undangan Pribadi Anda</h3>
              <p className="text-[9.5px] text-slate-500 leading-normal font-medium">
                Bagikan tautan di bawah ini ke teman-teman, forum, atau grup sosial media Anda.
              </p>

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
                <span className="font-mono text-[9.5px] font-bold text-indigo-600 bg-indigo-50/50 border border-indigo-100 px-2 py-0.5 rounded-md">
                  {user.invite_code || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Toko Server Free Tier */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4.5 h-4.5 text-yellow-500 shrink-0" />
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Toko Server Free Tier</h3>
          </div>
          <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-4">
            Belanjakan koin hasil rujukan Anda di sini untuk membuka server Pterodactyl berkualitas premium secara gratis! Instance Free Tier aktif selama <strong className="text-indigo-600 font-extrabold">28 hari</strong> dan memiliki garansi klaim hingga <strong className="text-indigo-600 font-extrabold">3 kali (aktif 15 hari)</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              { id: 'bot-starter', name: 'Bot Node.js Starter', coins: 100, ram: '500 MB', cpu: '40%', disk: '5 GB', type: 'Bot Hosting' },
              { id: 'bot-pro', name: 'Bot Node.js Premium', coins: 180, ram: '1 GB', cpu: '80%', disk: '10 GB', type: 'Bot Hosting' },
              { id: 'samp-lite', name: 'SAMP Linux Lite', coins: 120, ram: '512 MB', cpu: '50%', disk: '8 GB', type: 'SAMP Server' },
              { id: 'samp-ultimate', name: 'SAMP Linux Ultimate', coins: 220, ram: '1.5 GB', cpu: '100%', disk: '15 GB', type: 'SAMP Server' },
              { id: 'samp-windows', name: 'SAMP Windows Edition', coins: 250, ram: '2 GB', cpu: '120%', disk: '20 GB', type: 'SAMP Server' },
            ].map((pkg) => {
              const userCoins = user.coins ?? 0;
              const canAfford = userCoins >= pkg.coins;
              return (
                <div 
                  key={pkg.id} 
                  className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 font-extrabold text-[7.5px] rounded uppercase tracking-wider">
                        {pkg.type}
                      </span>
                      <div className="flex items-center gap-1 text-yellow-600 font-black text-[11px]">
                        <Coins className="w-3.5 h-3.5 text-yellow-500" />
                        <span>{pkg.coins} Coins</span>
                      </div>
                    </div>

                    <h4 className="text-xs font-bold text-slate-800 mt-2">{pkg.name}</h4>

                    <div className="grid grid-cols-3 gap-1 text-[8.5px] text-slate-500 font-bold mt-2 pt-2 border-t border-slate-100/60">
                      <div className="flex flex-col">
                        <span>RAM</span>
                        <span className="text-slate-800 text-[9px]">{pkg.ram}</span>
                      </div>
                      <div className="flex flex-col">
                        <span>CPU</span>
                        <span className="text-slate-800 text-[9px]">{pkg.cpu}</span>
                      </div>
                      <div className="flex flex-col">
                        <span>DISK</span>
                        <span className="text-slate-800 text-[9px]">{pkg.disk}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (user.verification_status !== 'approved' && user.verified !== 1) {
                        showToast('Akses ditolak: Silakan selesaikan verifikasi akun di halaman Status Account.');
                        router.push('/dashboard/status');
                        return;
                      }
                      if (!canAfford) {
                        showToast('Koin Anda tidak mencukupi untuk membeli paket ini.');
                        return;
                      }
                      setSelectedFreePackage(pkg);
                    }}
                    disabled={!canAfford}
                    className={`w-full py-1.5 rounded-xl text-[9px] font-black uppercase transition-all duration-200 ${
                      canAfford 
                        ? 'bg-slate-950 text-white hover:bg-slate-900 cursor-pointer shadow-md shadow-slate-950/15' 
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Tukar dengan Coins' : 'Koin Tidak Cukup'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.1)] transition-all duration-300">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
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
                  <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50/50 transition-colors">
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
                          <span className="px-2 py-0.5 rounded-full bg-red-50 text-[7.5px] font-bold text-red-700 border border-red-200/40 uppercase tracking-wider flex items-center gap-1">
                            <ShieldAlert className="w-2.5 h-2.5" />
                            <span>Ditolak / Suspicious</span>
                          </span>
                          <span className="text-[8px] text-red-500 font-bold max-w-[180px] text-left sm:text-right leading-tight mt-0.5">
                            {inv.suspicion_reason || 'Terdeteksi Aktivitas Fraud ganda.'}
                          </span>
                        </>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[7.5px] font-bold text-emerald-700 border border-emerald-200/40 uppercase tracking-wider flex items-center gap-1">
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
              <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider px-2.5 pb-2">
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
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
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

              <div className="text-[8px] font-bold text-slate-500 uppercase tracking-wider px-2.5 pt-4 pb-2">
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

      {/* Modal Form Pembelian Server Free Tier */}
      {selectedFreePackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="purchase-coin-modal">
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setSelectedFreePackage(null)}
          />
          <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl z-10 border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-1.5">
                <Coins className="w-4.5 h-4.5 text-yellow-500" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Konfirmasi Penukaran</h3>
              </div>
              <button 
                onClick={() => setSelectedFreePackage(null)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-indigo-50/50 rounded-2xl p-3 border border-indigo-100/50 mb-4 text-[9.5px] leading-relaxed">
              <div className="flex justify-between font-bold text-slate-700 mb-1">
                <span>Paket:</span>
                <span className="text-indigo-700">{selectedFreePackage.name}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-700 mb-1">
                <span>Harga:</span>
                <span className="text-yellow-600">{selectedFreePackage.coins} Coins</span>
              </div>
              <div className="flex justify-between font-bold text-slate-700">
                <span>Koin Anda:</span>
                <span className="text-slate-900">{user.coins ?? 0} Coins</span>
              </div>
            </div>

            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                if (!serverName.trim()) {
                  showToast('Nama server wajib diisi.');
                  return;
                }
                setIsBuying(true);
                try {
                  const res = await fetch('/api/user/purchase-server', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      packageId: selectedFreePackage.id,
                      serverName: serverName,
                      serverPassword: serverPassword || undefined,
                      nodeVersion: nodeVersion,
                    }),
                  });
                  const data = await res.json();
                  if (res.ok && data.success) {
                    setPurchaseSuccessData(data.credentials);
                    setSelectedFreePackage(null);
                    setServerName('');
                    setServerPassword('');
                    showToast('Server Free Tier berhasil dibuat!');
                    // Refresh profile data
                    loadData(user.id, true);
                  } else {
                    showToast(data.error || 'Gagal memproses penukaran.');
                  }
                } catch (err) {
                  showToast('Terjadi kesalahan jaringan.');
                } finally {
                  setIsBuying(false);
                }
              }}
              className="space-y-3.5 text-[10px]"
            >
              <div>
                <label className="block text-[8.5px] font-black text-slate-500 uppercase tracking-wider mb-1">Nama Server / Instansi</label>
                <input 
                  type="text" 
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  placeholder="Contoh: server-bot-free"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[8.5px] font-black text-slate-500 uppercase tracking-wider mb-1">Password Panel (Opsional)</label>
                <input 
                  type="password" 
                  value={serverPassword}
                  onChange={(e) => setServerPassword(e.target.value)}
                  placeholder="Kosongkan untuk generator otomatis"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 font-medium text-slate-800"
                />
              </div>

              {selectedFreePackage.id.startsWith('bot-') && (
                <div>
                  <label className="block text-[8.5px] font-black text-slate-500 uppercase tracking-wider mb-1">Versi Node.js</label>
                  <select
                    value={nodeVersion}
                    onChange={(e) => setNodeVersion(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 font-semibold text-slate-800 cursor-pointer"
                  >
                    <option value="18">Node.js v18 (Stable LTS)</option>
                    <option value="20">Node.js v20 (LTS)</option>
                    <option value="22">Node.js v22 (Active LTS)</option>
                    <option value="24">Node.js v24 (Latest)</option>
                    <option value="25">Node.js v25 (Experimental)</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isBuying}
                className="w-full py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-[10px] rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/15"
              >
                {isBuying ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>PROSES DEPLOYMENT...</span>
                  </>
                ) : (
                  <span>KONFIRMASI DAN BELI</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Sukses Pembelian Server Free Tier */}
      {purchaseSuccessData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="purchase-success-coin-modal">
          <div 
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
            onClick={() => setPurchaseSuccessData(null)}
          />
          <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl z-10 border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="flex flex-col items-center text-center pb-3 mb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 animate-bounce">
                <Check className="w-5 h-5 font-black" />
              </div>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Server Free Tier Aktif!</h3>
              <p className="text-[9px] text-slate-500 font-semibold mt-0.5">Kredensial lengkap dikirimkan ke email {user.email}</p>
            </div>

            <div className="space-y-2 text-[9.5px]">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400 font-semibold">Nama Server:</span>
                <strong className="text-slate-900 font-bold">{purchaseSuccessData.serverName}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400 font-semibold">Paket:</span>
                <strong className="text-indigo-600 font-extrabold">{purchaseSuccessData.packageName}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400 font-semibold">Resource:</span>
                <strong className="text-slate-900 font-bold">{purchaseSuccessData.ram} / {purchaseSuccessData.cpu} / {purchaseSuccessData.disk}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400 font-semibold">Masa Aktif:</span>
                <strong className="text-slate-900 font-bold">28 Hari (Aktif)</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400 font-semibold">Garansi:</span>
                <strong className="text-slate-900 font-bold">15 Hari (Maks 3x Klaim)</strong>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5 mt-2.5">
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">Kredensial Pterodactyl</span>
                
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Panel URL:</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono font-bold text-indigo-600 truncate max-w-[130px]">{purchaseSuccessData.panelUrl}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(purchaseSuccessData.panelUrl);
                        setCopiedField('url');
                        setTimeout(() => setCopiedField(null), 2000);
                      }}
                      className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600"
                    >
                      {copiedField === 'url' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Username:</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono font-bold text-slate-800">{purchaseSuccessData.panelUsername}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(purchaseSuccessData.panelUsername);
                        setCopiedField('user');
                        setTimeout(() => setCopiedField(null), 2000);
                      }}
                      className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600"
                    >
                      {copiedField === 'user' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Password:</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono font-bold text-slate-800">{purchaseSuccessData.panelPassword}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(purchaseSuccessData.panelPassword);
                        setCopiedField('pass');
                        setTimeout(() => setCopiedField(null), 2000);
                      }}
                      className="p-0.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600"
                    >
                      {copiedField === 'pass' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <a 
                href={purchaseSuccessData.panelUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-1.5 bg-slate-950 text-white font-black text-[9px] uppercase tracking-wider rounded-xl text-center shadow hover:bg-slate-900 flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Buka Panel</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <button 
                onClick={() => setPurchaseSuccessData(null)}
                className="flex-1 py-1.5 bg-slate-100 text-slate-700 font-black text-[9px] uppercase tracking-wider rounded-xl text-center hover:bg-slate-200 cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 bg-slate-950 text-white text-[8.5px] font-bold rounded shadow-lg flex items-center gap-1.5 uppercase tracking-wider border border-slate-800 animate-fade-in">
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
