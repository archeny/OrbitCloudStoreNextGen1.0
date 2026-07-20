/* by Stenly */
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, LayoutDashboard, History, Settings, ShieldCheck, LifeBuoy,
  LogOut, Server, Cpu, HardDrive, ShieldAlert,
  Loader2, Globe, Clock, Shield, AlertTriangle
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

  const loadData = async (userId: number) => {
    try {
      // Fetch live profile (optional)
      const pRes = await fetch('/api/user/profile');
      if (pRes.ok) {
        const pData = await pRes.json();
        setProfile(pData.user);
      }

      // Fetch servers using correct API endpoint
      const sRes = await fetch(`/api/user/servers?user_id=${userId}`);
      if (sRes.ok) {
        const sData = await sRes.json();
        setServers(sData.servers || []);
      }
    } catch (e) {
      console.error('Failed to load data', e);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, authLoading]);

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

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('session_user');
    }
    router.push('/login');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">MEMUAT DATA...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col md:flex-row font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <aside className="w-full md:w-60 bg-white border-r border-slate-200 flex flex-col shrink-0 sticky top-0 md:h-screen z-20 print:hidden">
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <Link href="/dashboard" className="flex items-center gap-2 group cursor-pointer">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-sm tracking-tight text-slate-800 uppercase">Orbit<span className="text-indigo-600">Cloud</span></span>
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-5 px-4 space-y-6">
          <div className="space-y-1.5">
            <span className="px-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">UMUM</span>
            <Link href="/dashboard" className="flex items-center gap-2.5 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all text-xs font-bold cursor-pointer group">
              <LayoutDashboard className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
              <span>Ringkasan</span>
            </Link>
            <Link href="/dashboard/history" className="flex items-center gap-2.5 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all text-xs font-bold cursor-pointer group">
              <History className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
              <span>Riwayat Topup</span>
            </Link>
            <Link href="/dashboard/history-servers" className="flex items-center gap-2.5 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all text-xs font-bold cursor-pointer group">
              <Server className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
              <span>Riwayat Server</span>
            </Link>
          </div>

          <div className="space-y-1.5">
            <span className="px-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">LAYANAN</span>
            <div className="flex items-center gap-2.5 px-3 py-2 bg-indigo-50 text-indigo-700 rounded-xl transition-all text-xs font-bold cursor-pointer border border-indigo-100/50 shadow-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 translate-x-[-100%] animate-[shimmer_2s_infinite]" />
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Klaim Garansi</span>
            </div>
            <Link href="/dashboard/status" className="flex items-center gap-2.5 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all text-xs font-bold cursor-pointer group">
              <ShieldAlert className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
              <span>Status Sistem</span>
            </Link>
          </div>

          <div className="space-y-1.5">
            <span className="px-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">AKUN</span>
            <Link href="/dashboard/settings" className="flex items-center gap-2.5 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all text-xs font-bold cursor-pointer group">
              <Settings className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
              <span>Pengaturan</span>
            </Link>
            <Link href="/dashboard/security" className="flex items-center gap-2.5 px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-all text-xs font-bold cursor-pointer group">
              <ShieldCheck className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
              <span>Keamanan</span>
            </Link>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100">
          <div onClick={logout} className="flex items-center justify-between px-3 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all cursor-pointer border border-red-100">
            <span className="text-xs font-bold">Keluar</span>
            <LogOut className="w-3.5 h-3.5" />
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10 max-w-5xl mx-auto w-full flex flex-col gap-8 animate-fade-in">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 print:hidden">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Link href="/dashboard" className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all cursor-pointer shadow-sm">
                <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
              <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight uppercase">Klaim Garansi Server</h1>
            </div>
            <p className="text-xs text-slate-500 font-medium pl-9">
              Gunakan fitur ini jika server Anda bermasalah. Server lama akan dihapus dan diganti baru.
            </p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 items-start text-amber-700 text-[10px] leading-relaxed shadow-sm print:hidden">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-amber-800 font-bold block uppercase tracking-wider text-[9px]">Peringatan Kehilangan Data:</strong>
            <p className="font-medium text-amber-700/80">
              Klaim garansi akan <strong className="text-amber-900">MENGHAPUS PERMANEN</strong> server lama Anda di panel Pterodactyl beserta seluruh datanya. Sistem akan otomatis mendepoly server baru sesuai paket awal Anda dengan kredensial baru. Maksimal klaim adalah 5x dalam masa aktif 30 hari pertama.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">Daftar Server Anda</h2>
          </div>

          {servers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-3 shadow-sm">
              <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                <Server className="w-5 h-5 text-slate-300" />
              </div>
              <div>
                <strong className="text-sm font-bold text-slate-800 block">Belum Ada Server</strong>
                <span className="text-[10px] text-slate-500 font-medium">Anda belum memiliki riwayat pembelian server Pterodactyl.</span>
              </div>
              <Link href="/product" className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold transition-all shadow-sm cursor-pointer">
                Beli Server Sekarang
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {servers.map((srv) => {
                const isActive = srv.status === 'active';
                const createdDate = new Date(srv.created_at);
                const expiryDate = new Date(srv.warranty_active_until || createdDate.getTime() + (30 * 24 * 60 * 60 * 1000));
                const now = new Date();
                const isWarrantyExpired = now > expiryDate;
                const remainingClaims = 5 - (srv.warranty_claims || 0);
                const canClaim = !isWarrantyExpired && remainingClaims > 0 && isActive;

                return (
                  <div key={srv.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-4 shadow-sm hover:border-slate-300 transition-all">
                    
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100">
                          <Server className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <strong className="text-xs font-black text-slate-800 tracking-tight">{srv.server_name}</strong>
                          </div>
                          <span className="text-[9px] font-extrabold text-indigo-600 uppercase tracking-wide">{srv.package_name}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-y border-slate-100 py-3">
                      <div className="flex flex-col gap-1 items-center justify-center text-center p-2 bg-slate-50 rounded-lg">
                        <Cpu className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[9px] font-bold text-slate-700">{srv.cpu}</span>
                      </div>
                      <div className="flex flex-col gap-1 items-center justify-center text-center p-2 bg-slate-50 rounded-lg">
                        <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[9px] font-bold text-slate-700">{srv.ram}</span>
                      </div>
                      <div className="flex flex-col gap-1 items-center justify-center text-center p-2 bg-slate-50 rounded-lg">
                        <Server className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[9px] font-bold text-slate-700">{srv.disk}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex justify-between text-[9px]">
                        <span className="text-slate-500 font-bold uppercase">Status Server</span>
                        <span className={isActive ? "text-emerald-600 font-extrabold uppercase" : "text-red-600 font-extrabold uppercase"}>
                          {isActive ? 'Aktif' : 'Suspended'}
                        </span>
                      </div>
                      <div className="flex justify-between text-[9px]">
                        <span className="text-slate-500 font-bold uppercase">Platform</span>
                        <span className="text-slate-700 font-bold">
                          {srv.node_version === 'samp' ? 'Linux' : srv.node_version === 'samp-windows' ? 'Windows (Wine)' : `Node v${srv.node_version}`}
                        </span>
                      </div>
                      <div className="flex justify-between text-[9px]">
                        <span className="text-slate-500 font-bold uppercase">Batas Klaim</span>
                        <span className="text-slate-700 font-bold">Sisa {remainingClaims}x / 5x</span>
                      </div>
                      <div className="flex justify-between text-[9px]">
                        <span className="text-slate-500 font-bold uppercase">Garansi Exp</span>
                        <span className={isWarrantyExpired ? "text-red-600 font-bold" : "text-slate-700 font-bold"}>
                          {expiryDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    {canClaim ? (
                      <button
                        onClick={() => handleClaim(srv.id, srv.server_name)}
                        disabled={claiming === srv.id}
                        className="w-full py-2 bg-[#171717] hover:bg-slate-800 text-white rounded-xl text-[10px] font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {claiming === srv.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Shield className="w-3.5 h-3.5" />}
                        <span>{claiming === srv.id ? 'MEMPROSES...' : 'KLAIM GARANSI'}</span>
                      </button>
                    ) : (
                      <div className="w-full py-2 bg-slate-100 text-slate-400 rounded-xl text-[10px] font-bold tracking-wider text-center cursor-not-allowed border border-slate-200 uppercase">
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
    </div>
  );
}
