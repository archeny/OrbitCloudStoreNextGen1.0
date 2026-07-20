/* by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  ShieldCheck, 
  ShieldAlert, 
  Laptop, 
  Globe, 
  Trash2, 
  Loader2, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  LogOut,
  Sparkles,
  RefreshCw,
  Eye,
  Shield,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';

export default function SecurityPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [securityLogs, setSecurityLogs] = useState<any[]>([]);
  const [currentToken, setCurrentToken] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const loadData = async (userId: number) => {
    try {
      const profileRes = await fetch(`/api/user/profile?id=${userId}`);
      if (!profileRes.ok || profileRes.status === 401) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }
      
      const profileData = await profileRes.json();
      if (!profileData.success || !profileData.user || profileData.revoked) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }

      setUser(profileData.user);

      const sessionsRes = await fetch(`/api/user/sessions?userId=${userId}`);
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        if (sessionsData.success) {
          setSessions(sessionsData.sessions || []);
          setSecurityLogs(sessionsData.securityLogs || []);
          setCurrentToken(sessionsData.currentToken || '');
        }
      }
    } catch (err: any) {
      console.error(err);
      localStorage.removeItem('session_user');
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('session_user');
      if (!storedUser) {
        router.push('/login');
      } else {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed && parsed.id) {
            setTimeout(() => {
              loadData(parsed.id);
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

  const handleRevokeSession = async (sessionId: number) => {
    if (isActionLoading) return;
    setIsActionLoading(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const res = await fetch('/api/user/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'revoke',
          sessionId
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memutuskan sesi.');
      }

      const targetSession = sessions.find(s => s.id === sessionId);
      if (targetSession && targetSession.session_token === currentToken) {
        localStorage.removeItem('session_user');
        router.push('/login');
        return;
      }

      setSuccessMessage('Sesi berhasil dipaksa keluar.');
      if (user) {
        await loadData(user.id);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan saat mematikan sesi.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRevokeAllOtherSessions = async () => {
    if (isActionLoading || !user) return;
    setIsActionLoading(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const res = await fetch('/api/user/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'revoke_all',
          userId: user.id,
          sessionToken: currentToken
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memutuskan sesi lainnya.');
      }

      setSuccessMessage('Seluruh sesi lain telah berhasil dipaksa keluar.');
      await loadData(user.id);
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan saat mematikan seluruh sesi.');
    } finally {
      setIsActionLoading(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-slate-900" />
        <span className="text-[10px] font-extrabold text-slate-500 tracking-widest mt-2 uppercase">MEMBUKA MONITOR KEAMANAN...</span>
      </div>
    );
  }

  const getRiskColor = (status: string) => {
    if (status === 'bahaya') return 'text-red-600 bg-red-50 border-red-100';
    if (status === 'waspada') return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-emerald-600 bg-emerald-50 border-emerald-100';
  };

  const currentSessionObj = sessions.find(s => s.session_token === currentToken);
  const otherSessions = sessions.filter(s => s.session_token !== currentToken);

  let overallRiskStatus = 'Aman';
  let overallRiskColor = 'text-emerald-600 bg-emerald-50 border-emerald-100';
  const hasSuspicious = sessions.some(s => s.risk_status === 'bahaya' || s.risk_status === 'waspada');

  if (hasSuspicious) {
    overallRiskStatus = 'Tinjauan Diperlukan';
    overallRiskColor = 'text-amber-600 bg-amber-50 border-amber-100';
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-slate-950 selection:text-white">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-xl mx-auto px-4 h-12 flex items-center justify-between">
          <button 
            onClick={() => router.push('/dashboard')}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer text-[10px] font-bold"
            id="back-to-dashboard-security"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>DASHBOARD</span>
          </button>
          
          <span className="text-[10px] font-extrabold tracking-widest text-slate-950 uppercase">Keamanan Akun</span>
          
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 flex-grow w-full flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-base font-black tracking-tight text-slate-950">Pusat Keamanan Akun</h2>
          <p className="text-[10px] text-slate-500 leading-normal font-semibold">
            Kelola dan pantau seluruh sesi masuk aktif Anda secara real-time. Deteksi dini aktivitas mencurigakan dan amankan integritas server Anda.
          </p>
        </div>

        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-[10px] text-white font-bold flex items-center gap-2"
          >
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </motion.div>
        )}

        {errorMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-red-50 border border-red-100 rounded-xl text-[10px] text-red-700 font-bold flex items-center gap-2"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-2">
            <div>
              <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">Status Risiko Akun</span>
              <span className="text-xs font-black text-slate-950 block mt-1">AI Risk Assessment</span>
            </div>
            <span className={`self-start px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider border ${overallRiskColor}`}>
              {overallRiskStatus}
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between gap-2">
            <div>
              <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">Sesi Masuk Aktif</span>
              <span className="text-xs font-black text-slate-950 block mt-1">Total Koneksi Sah</span>
            </div>
            <span className="text-lg font-black text-slate-950 leading-none">
              {sessions.length} <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">Perangkat</span>
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles className="w-4 h-4 text-slate-900 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[9px] font-extrabold text-slate-950 uppercase tracking-wider leading-none">AI Security Metrics Check</span>
              <span className="text-[7.5px] text-slate-400 font-bold mt-1 uppercase tracking-widest">Kriteria yang dinilai oleh model bahasa besar</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-150 text-[8.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Integritas Alamat IP
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-150 text-[8.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Skor Risiko Koneksi (0-100)
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-150 text-[8.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Konsistensi Sistem Operasi
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-150 text-[8.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Deteksi VPN / Proxy Enkripsi
            </span>
            <span className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-150 text-[8.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Audit Geografis Lokasi Sesi
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Perangkat Utama (Sesi Ini)</span>
          </div>

          {currentSessionObj ? (
            <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm flex flex-col gap-3 relative overflow-hidden">
              <div className="absolute top-0 right-0 h-1 bg-slate-950 w-24 rounded-bl" />
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-950 text-white flex items-center justify-center shrink-0">
                    <Laptop className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-950 flex items-center gap-1.5">
                      {currentSessionObj.device_name}
                      <span className="px-1.5 py-0.5 bg-slate-900 text-white text-[7px] font-extrabold rounded uppercase tracking-wider">Sesi Ini</span>
                    </h3>
                    <p className="text-[8.5px] text-slate-500 font-semibold mt-0.5">{currentSessionObj.isp}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className={`px-2 py-0.5 rounded text-[7.5px] font-black uppercase tracking-wider border ${getRiskColor(currentSessionObj.risk_status)}`}>
                    Risiko: {currentSessionObj.risk_score}% ({currentSessionObj.risk_status.toUpperCase()})
                  </span>
                  <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">AKSES SEKARANG</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 text-[8.5px] font-semibold text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>IP: <strong className="text-slate-800 font-mono">{currentSessionObj.ip_address}</strong></span>
                </div>
                <div className="flex items-center gap-1.5 justify-end">
                  <span className="text-slate-400">Lokasi:</span>
                  <strong className="text-slate-800 truncate max-w-[120px]">{currentSessionObj.location}</strong>
                </div>
              </div>

              {currentSessionObj.ai_criteria && (
                <div className="mt-1 pt-2.5 border-t border-dashed border-slate-200">
                  <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1.5">Kriteria Analisis Sesi AI (Privat)</span>
                  <div className="flex flex-wrap gap-1">
                    {(() => {
                      try {
                        const parsed = JSON.parse(currentSessionObj.ai_criteria);
                        return parsed.map((crit: string, i: number) => (
                          <span key={i} className="px-1.5 py-0.5 bg-slate-100 border border-slate-150 text-[7px] font-bold text-slate-600 rounded">
                            {crit}
                          </span>
                        ));
                      } catch (e) {
                        return null;
                      }
                    })()}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 bg-white border border-slate-200 rounded-xl text-center text-[10px] text-slate-400 font-bold">
              Tidak ada data sesi utama yang terdeteksi secara real-time.
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Perangkat Terhubung Lainnya ({otherSessions.length})</span>
            {otherSessions.length > 0 && (
              <button
                disabled={isActionLoading}
                onClick={handleRevokeAllOtherSessions}
                className="text-[8px] font-extrabold text-red-600 hover:text-red-700 uppercase tracking-wider cursor-pointer border border-transparent hover:border-red-100 px-2 py-0.5 rounded-md transition-all"
              >
                Keluarkan Semua Sesi Lain
              </button>
            )}
          </div>

          {otherSessions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-center flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <ShieldCheck className="w-4 h-4 text-slate-500" />
              </div>
              <div>
                <h4 className="text-[10px] font-extrabold text-slate-950">Integritas Keamanan Maksimal</h4>
                <p className="text-[8.5px] text-slate-500 leading-normal max-w-xs font-semibold mt-0.5">
                  Tidak ada perangkat atau sesi aktif lain yang mengakses akun Anda saat ini. Seluruh otorisasi aman dalam kendali Anda sepenuhnya.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {otherSessions.map((session) => (
                <div key={session.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col gap-3 relative">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-150">
                        <Laptop className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h3 className="text-xs font-extrabold text-slate-950">{session.device_name}</h3>
                        <p className="text-[8.5px] text-slate-500 font-semibold mt-0.5">{session.isp}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`px-2 py-0.5 rounded text-[7.5px] font-black uppercase tracking-wider border ${getRiskColor(session.risk_status)}`}>
                        Risiko: {session.risk_score}% ({session.risk_status.toUpperCase()})
                      </span>
                      <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 text-slate-400" />
                        <span>Aktif: {new Date(session.last_active).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 text-[8.5px] font-semibold text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>IP: <strong className="text-slate-800 font-mono">{session.ip_address}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 justify-end">
                      <span className="text-slate-400">Lokasi:</span>
                      <strong className="text-slate-800 truncate max-w-[120px]">{session.location}</strong>
                    </div>
                  </div>

                  {session.ai_criteria && (
                    <div className="pt-2.5 border-t border-dashed border-slate-200">
                      <span className="text-[7.5px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1.5">Kriteria Analisis Sesi AI (Privat)</span>
                      <div className="flex flex-wrap gap-1">
                        {(() => {
                          try {
                            const parsed = JSON.parse(session.ai_criteria);
                            return parsed.map((crit: string, i: number) => (
                              <span key={i} className="px-1.5 py-0.5 bg-slate-100 border border-slate-150 text-[7px] font-bold text-slate-600 rounded">
                                {crit}
                              </span>
                            ));
                          } catch (e) {
                            return null;
                          }
                        })()}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-3 flex justify-end">
                    <button
                      disabled={isActionLoading}
                      onClick={() => handleRevokeSession(session.id)}
                      className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 border border-red-150 text-red-700 text-[8.5px] font-extrabold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                    >
                      {isActionLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin text-red-600" />
                      ) : (
                        <Trash2 className="w-3 h-3" />
                      )}
                      <span>Keluarkan Perangkat Ini</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5 mt-6 mb-8">
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Log Audit Keamanan Real-Time</span>
          </div>

          {securityLogs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center text-[10px] text-slate-400 font-bold">
              Belum ada log aktivitas keamanan terekam.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden shadow-xs">
              {securityLogs.map((log) => (
                <div key={log.id} className="p-3 flex items-start gap-3 text-[10.5px]">
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    log.severity === 'danger' ? 'bg-red-50 text-red-600' :
                    log.severity === 'warning' ? 'bg-amber-50 text-amber-600' :
                    'bg-slate-50 text-slate-600'
                  }`}>
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-950 uppercase tracking-wider text-[8.5px]">
                        {log.event_type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[7.5px] font-bold text-slate-400 uppercase tracking-widest font-mono shrink-0">
                        {new Date(log.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[9.5px] text-slate-600 font-semibold mt-0.5 leading-snug">{log.details}</p>
                    <div className="flex items-center gap-1.5 mt-1 text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                      <span>IP: {log.ip_address}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-slate-400 mt-auto">
        <div className="max-w-xl mx-auto px-4">
          <p className="text-[8px] font-medium text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}
