/* Created by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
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
  Coins,
  Gift,
  Activity
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

function GitHubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

const isWhitelistedIsp = (ispName: string): boolean => {
  if (!ispName) return false;
  const name = ispName.toLowerCase();
  const trustedKeywords = [
    'telekomunikasi selular',
    'telkomsel',
    'telekomunikasi indonesia',
    'indihome',
    'indosat',
    'ooredoo',
    'xl axiata',
    'link net',
    'first media',
    'biznet',
    'smartfren',
    'hutchison 3',
    'hutchison tri',
    'tri indonesia',
    'axis',
    'myrepublic',
    'cyberindo aditama',
    'cbn',
    'republic',
    'xl axiata pt',
    'indosat pt',
    'smartfren telecom',
    'telkomsel pt',
  ];
  return trustedKeywords.some(kw => name.includes(kw));
};

export default function DashboardPage() {
  const router = useRouter();
  
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const [ipInfo, setIpInfo] = useState<{
    ip: string;
    city: string;
    region: string;
    country: string;
    country_code: string;
    isp: string;
    asn: string;
    flag: string;
    loading: boolean;
  }>({
    ip: '',
    city: '',
    region: '',
    country: '',
    country_code: '',
    isp: '',
    asn: '',
    flag: '',
    loading: true,
  });

  const [isVpnDetected, setIsVpnDetected] = useState<boolean>(false);
  const [detectionReason, setDetectionReason] = useState<string>('');

  const [servers, setServers] = useState<any[]>([]);
  const [isLoadingServers, setIsLoadingServers] = useState(false);
  const [copiedServerId, setCopiedServerId] = useState<number | null>(null);

  const fetchServers = async (userId: number) => {
    setIsLoadingServers(true);
    try {
      const res = await fetch(`/api/user/servers?user_id=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.servers) {
          setServers(data.servers);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingServers(false);
    }
  };

  const copyServerText = (text: string, sId: number) => {
    navigator.clipboard.writeText(text);
    setCopiedServerId(sId);
    setTimeout(() => setCopiedServerId(null), 2000);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const loadProfileAndNotifications = async (userId?: number) => {
    try {
      let sessionToken = '';
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem('session_user');
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            if (parsed && parsed.session_token) {
              sessionToken = parsed.session_token;
            }
          } catch (e) {}
        }
      }

      const reqHeaders: Record<string, string> = {};
      if (sessionToken) {
        reqHeaders['Authorization'] = `Bearer ${sessionToken}`;
        reqHeaders['x-session-token'] = sessionToken;
      }

      const profileUrl = userId ? `/api/user/profile?id=${userId}` : '/api/user/profile';
      const profileRes = await fetch(profileUrl, { headers: reqHeaders });

      if (!profileRes.ok || profileRes.status === 401) {
        if (typeof window !== 'undefined') localStorage.removeItem('session_user');
        window.location.href = '/login';
        return;
      }
      const profileData = await profileRes.json();
      if (!profileData.success || !profileData.user) {
        if (typeof window !== 'undefined') localStorage.removeItem('session_user');
        window.location.href = '/login';
        return;
      }
      
      const realUserId = profileData.user.id;
      if (realUserId) {
        fetchServers(realUserId);
      }

      const combinedUser = {
        ...profileData.user,
        ...(sessionToken ? { session_token: sessionToken } : {})
      };

      setUser(profileData.user);
      if (typeof window !== 'undefined') {
        localStorage.setItem('session_user', JSON.stringify(combinedUser));
      }

      if (profileData.user.verified === 1 && realUserId) {
        fetch('/api/user/audit-ai', {
          method: 'POST',
          headers: { ...reqHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: realUserId })
        })
          .then(res => res.json())
          .then(auditData => {
            if (auditData.success && auditData.status === 'REJECTED') {
              setUser(auditData.user);
              if (typeof window !== 'undefined') {
                localStorage.setItem('session_user', JSON.stringify(auditData.user));
              }
              showToast('PERINGATAN AUDIT AI: Akun ditangguhkan karena profil tidak lengkap!');
              setTimeout(() => {
                router.replace('/dashboard/status');
              }, 1500);
            }
          })
          .catch(auditErr => {
            console.error(auditErr);
          });
      }

      if (realUserId) {
        const notifRes = await fetch(`/api/user/notifications?userId=${realUserId}`, { headers: reqHeaders });
        if (notifRes.ok) {
          const notifData = await notifRes.json();
          if (notifData.success && notifData.notifications) {
            setNotifications(notifData.notifications);
            const unread = notifData.notifications.filter((n: any) => n.is_read === 0).length;
            setUnreadNotifCount(unread);
          }
        }
      }
    } catch (err) {
      console.error(err);
      if (typeof window !== 'undefined') localStorage.removeItem('session_user');
      window.location.href = '/login';
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('session_user');
      let userIdToFetch: number | undefined = undefined;

      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed && parsed.id) {
            userIdToFetch = Number(parsed.id);
          }
        } catch (e) {}
      }

      loadProfileAndNotifications(userIdToFetch).then(() => {
        setIsLoading(false);
      }).catch(() => {
        if (typeof window !== 'undefined') localStorage.removeItem('session_user');
        window.location.href = '/login';
      });
    }
  }, []);

  useEffect(() => {
    const fetchIp = async () => {
      try {
        const res = await fetch('https://ipwho.is/');
        if (res.ok) {
          const data = await res.json();
          if (data && data.success) {
            const ip = data.ip || 'Unknown';
            const country = data.country || 'Unknown';
            const isp = data.connection?.isp || data.connection?.org || 'Unknown ISP';
            const asn = data.connection?.asn ? `ASN ${data.connection.asn}` : 'N/A';

            setIpInfo({
              ip,
              city: data.city || 'Unknown',
              region: data.region || 'Unknown',
              country,
              country_code: data.country_code || '',
              isp,
              asn,
              flag: data.flag?.img || '',
              loading: false,
            });

            let vpnDetected = false;
            let detectedType = 'VPN / Proxy Connection';

            const sec = data.security;
            if (sec && (sec.vpn || sec.proxy || sec.tor || sec.anonymous)) {
              vpnDetected = true;
              if (sec.vpn) detectedType = 'VPN Tunnel';
              else if (sec.proxy) detectedType = 'Proxy Server';
              else if (sec.tor) detectedType = 'Tor Exit Node';
              else if (sec.anonymous) detectedType = 'Anonymous Routing Profile';
            } else if (sec && sec.hosting) {
              const ispLower = isp.toLowerCase();
              const cloudKeywords = [
                'amazon', 'aws', 'google cloud', 'gcp', 'microsoft', 'azure', 'digitalocean', 
                'digital ocean', 'linode', 'ovh', 'hetzner', 'vultr', 'contabo', 'choopa', 
                'leaseweb', 'zenlayer', 'packet', 'equinix', 'scaleway', 'm247', 'colocrossing', 
                'nexusbytes', 'buyvm', 'hostinger', 'namesilo', 'namecheap', 'godaddy', 'bluehost', 
                'interserver', 'shinjiru', 'liquidweb', 'i3d', 'singlehop', 'alibaba'
              ];
              const isCloud = cloudKeywords.some(kw => ispLower.includes(kw));
              if (isCloud) {
                vpnDetected = true;
                detectedType = 'Commercial Hosting / Cloud VM (VPN suspected)';
              }
            }

            if (!vpnDetected) {
              try {
                const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
                const ipTimezone = data.timezone?.id;
                if (browserTimezone && ipTimezone && browserTimezone !== ipTimezone) {
                  const localOffsetSec = new Date().getTimezoneOffset() * -60;
                  const ipOffsetSec = data.timezone?.offset;
                  if (typeof ipOffsetSec === 'number') {
                    const diffMin = Math.abs(localOffsetSec - ipOffsetSec) / 60;
                    if (diffMin > 300) {
                      vpnDetected = true;
                      detectedType = 'Timezone Mismatch (Lokasi Enkripsi VPN)';
                    }
                  }
                }
              } catch (tzErr) {
                console.warn(tzErr);
              }
            }

            if (!vpnDetected && isp) {
              const ispLower = isp.toLowerCase();
              const blacklistedKeywords = [
                'mullvad', 'nordvpn', 'expressvpn', 'surfshark', 'proton', 'windscribe', 
                'cyberghost', 'private internet access', 'vyprvpn', 'tunnelbear', 
                'hotspot shield', 'ipvanish', 'strongvpn', 'purevpn', 'zenmate', 'safervpn', 
                'ultrasurf', 'hola', 'hax', 'p3pt', 'm247', 'zenlayer', 'ovh', 'linode', 
                'digitalocean', 'vultr', 'hetzner', 'contabo', 'colocrossing', 'nexusbytes', 
                'buyvm', 'shinjiru', 'liquidweb', 'i3d', 'singlehop'
              ];
              const isKeywordBlocked = blacklistedKeywords.some(kw => ispLower.includes(kw));
              if (isKeywordBlocked) {
                vpnDetected = true;
                detectedType = 'Commercial Hosting / Cloud VM (VPN suspected)';
              }
            }

            if (vpnDetected && isWhitelistedIsp(isp)) {
              vpnDetected = false;
            }

            if (vpnDetected) {
              setIsVpnDetected(true);
              setDetectionReason(detectedType);

              localStorage.setItem('vpn_blocked', 'true');
              sessionStorage.setItem('vpn_blocked', 'true');
              sessionStorage.setItem('vpn_checked_ip', ip);
              sessionStorage.setItem('vpn_checked_country', country);
              sessionStorage.setItem('vpn_checked_isp', isp);
              sessionStorage.setItem('vpn_checked_asn', asn);
              sessionStorage.setItem('vpn_checked_type', detectedType);

              router.replace('/vpn-blocked');
            } else {
              setIsVpnDetected(false);
              setDetectionReason('');
            }
          }
        }
      } catch (e) {
        console.error(e);
        setIpInfo({
          ip: '127.0.0.1 (Local Dev)',
          city: 'Jakarta',
          region: 'DKI Jakarta',
          country: 'Indonesia',
          country_code: 'ID',
          isp: 'Local ISP Link',
          asn: 'N/A',
          flag: '',
          loading: false,
        });
      }
    };
    fetchIp();
  }, [router]);

  useEffect(() => {
    if (!user || !user.id) return;
    const interval = setInterval(() => {
      if (user && user.id) {
        fetch(`/api/user/profile?id=${user.id}`)
          .then(res => res.json())
          .then(data => {
            if (data.success && data.user) {
              setUser(data.user);
              localStorage.setItem('session_user', JSON.stringify(data.user));
            }
          })
          .catch(err => console.error(err));
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!isLoading && user && !user.verified && user.verification_status === 'rejected') {
      router.replace('/dashboard/status');
    }
  }, [user, isLoading, router]);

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

  if (isLoading || !user) {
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
        <div className="bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-500/20">
              <User className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide">Data Pengguna</span>
              <h2 className="text-[13px] font-bold text-slate-900 leading-tight mt-0.5">{user.fullname}</h2>
              <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500 font-semibold mt-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-2.5 h-2.5" />
                  <span>{user.email}</span>
                </span>
                <span className="w-0.5 h-0.5 bg-slate-300 rounded-full"></span>
                <span>ID #{user.id || 'N/A'}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:items-end gap-1.5 self-start sm:self-center">
            {user.verified ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50/80 text-[8.5px] font-bold text-emerald-700 flex items-center gap-1 border border-emerald-200/60">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>Akun Terverifikasi</span>
              </span>
            ) : user.verification_status === 'pending' ? (
              <span className="px-2 py-0.5 rounded-full bg-indigo-50/80 text-[8.5px] font-bold text-indigo-700 flex items-center gap-1 border border-indigo-200/60 animate-pulse">
                <Clock className="w-2.5 h-2.5" />
                <span>Audit AI Berlangsung</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-red-50/80 text-[8.5px] font-bold text-red-700 flex items-center gap-1 border border-red-200/60 animate-pulse">
                <ShieldAlert className="w-2.5 h-2.5" />
                <span>Belum Terverifikasi</span>
              </span>
            )}
             <div className="flex items-center gap-1.5 flex-wrap justify-end">
              <div 
                onClick={() => router.push('/dashboard/mycoins')}
                className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-900 text-white border border-slate-800 rounded-xl px-2.5 py-1.5 shadow-sm shadow-slate-950/20 cursor-pointer transition-colors"
                id="dashboard-coins-badge"
              >
                <Coins className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <div className="flex flex-col leading-none">
                  <span className="text-[8px] font-bold text-yellow-400 uppercase tracking-wide">Coins</span>
                  <span className="text-[11px] font-bold text-white mt-0.5">
                    {user.coins ?? 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 bg-white/70 border border-slate-200/70 rounded-xl px-2.5 py-1.5 shadow-sm shadow-slate-200/40">
                <Wallet className="w-3.5 h-3.5 text-indigo-600" />
                <div className="flex flex-col leading-none">
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wide">Saldo</span>
                  <span className="text-[11px] font-bold text-slate-900 mt-0.5">
                    Rp {(user.balance ?? 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => router.push('/dashboard/history')}
                className="px-2 py-2 bg-white/80 hover:bg-slate-50 border border-slate-200/70 rounded-xl text-[9.5px] font-bold text-slate-700 hover:text-slate-900 transition-all duration-200 cursor-pointer flex items-center gap-1.5 shadow-sm shadow-slate-200/30"
                id="quick-history-btn"
              >
                <History className="w-3 h-3" />
                <span>Riwayat</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3.5 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5" id="ip-diagnostics-card">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 relative shadow-md ${isVpnDetected ? 'bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-red-500/20' : 'bg-gradient-to-br from-slate-800 to-slate-900 text-white shadow-slate-800/20'}`}>
              <Globe className="w-4 h-4" />
              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${isVpnDetected ? 'bg-red-500 animate-ping' : 'bg-emerald-500'}`} />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide">Metrik Koneksi</span>
                {isVpnDetected ? (
                  <span className="px-1.5 py-0.5 bg-red-50/80 text-[7.5px] font-bold text-red-700 rounded-full border border-red-200/60 animate-pulse">
                    VPN Aktif
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 bg-emerald-50/80 text-[7.5px] font-bold text-emerald-700 rounded-full border border-emerald-200/60">
                    Online
                  </span>
                )}
              </div>
              
              {ipInfo.loading ? (
                <div className="flex items-center gap-2 mt-1.5">
                  <Loader2 className="w-3 h-3 animate-spin text-slate-400" />
                  <span className="text-[10px] font-semibold text-slate-500">Menganalisis alamat IP…</span>
                </div>
              ) : (
                <div className="mt-1 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[13px] font-bold font-mono tracking-tight ${isVpnDetected ? 'text-red-600' : 'text-slate-900'}`}>
                      {ipInfo.ip}
                    </span>
                    {ipInfo.flag && (
                      <img 
                        src={ipInfo.flag} 
                        alt={ipInfo.country_code} 
                        className="w-3.5 h-2.5 rounded-sm object-cover border border-slate-200" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[9.5px] text-slate-500 font-semibold">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" />
                      <span>{ipInfo.city ? `${ipInfo.city}, ` : ''}{ipInfo.region ? `${ipInfo.region}, ` : ''}{ipInfo.country}</span>
                    </span>
                    <span className="w-0.5 h-0.5 bg-slate-300 rounded-full hidden sm:inline" />
                    <span>
                      ISP: {ipInfo.isp} {ipInfo.asn ? `(${ipInfo.asn})` : ''}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 flex sm:flex-col items-center sm:items-end gap-1.5 justify-between sm:justify-center border-t sm:border-t-0 border-slate-200/60 pt-2.5 sm:pt-0">
            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wide hidden sm:block">Status Firewall</span>
            {isVpnDetected ? (
              <span className="px-2.5 py-1.5 bg-red-50/80 text-red-700 rounded-xl text-[9px] font-bold flex items-center gap-1.5 border border-red-200/60 animate-pulse">
                <ShieldAlert className="w-3 h-3" />
                <span>Sistem Tidak Aman</span>
              </span>
            ) : (
              <span className="px-2.5 py-1.5 bg-slate-900 text-white rounded-xl text-[9px] font-bold flex items-center gap-1.5 shadow-md shadow-slate-900/20">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Sistem Aman</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1 pt-1">
          <h3 className="text-[10.5px] font-bold text-slate-900">Layanan Komputasi & Hosting</h3>
          <p className="text-[9.5px] text-slate-500 font-medium leading-relaxed">
            Pilih dan aktifkan infrastruktur Anda dalam hitungan detik. Semua server kami berjalan di atas platform SSD NVMe murni dengan jaminan kestabilan penuh.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto w-full">
          <div className="p-3.5 bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-2.5" id="vps-hosting-card">
            <div>
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                  <Server className="w-4 h-4" />
                </div>
                <span className="px-1.5 py-0.5 bg-slate-100/80 text-[8.5px] font-bold text-slate-600 rounded-full border border-slate-200/50">
                  Mulai Rp 35k
                </span>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[11px] font-bold text-slate-900">Virtual Private Server</h4>
                <p className="text-[9.5px] text-slate-500 mt-1 leading-relaxed font-medium">
                  Akses root penuh, virtualisasi KVM murni, dan dedicated IP publik untuk web app Anda.
                </p>
              </div>
            </div>
            <button 
              onClick={() => {
                if (user.verification_status !== 'approved' && user.verified !== 1) {
                  showToast('Akses ditolak: Silakan selesaikan verifikasi akun di halaman Status Account.');
                  router.push('/dashboard/status');
                  return;
                }
                showToast('Inisialisasi pemesanan VPS...');
              }}
              className="w-full py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-[9.5px] font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-500/20 hover:shadow-lg"
            >
              <Plus className="w-3 h-3" />
              <span>Beli VPS Baru</span>
            </button>
          </div>

          <div className="p-3.5 bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-2.5" id="bot-hosting-card">
            <div>
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <span className="px-1.5 py-0.5 bg-slate-100/80 text-[8.5px] font-bold text-slate-600 rounded-full border border-slate-200/50">
                  Mulai Rp 3k
                </span>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[11px] font-bold text-slate-900">Bot Hosting Runtime</h4>
                <p className="text-[9.5px] text-slate-500 mt-1 leading-relaxed font-medium">
                  Runtime khusus Node.js & Python terisolasi untuk bot WhatsApp, Discord, & Telegram Anda.
                </p>
              </div>
            </div>
            <button 
              onClick={() => {
                if (user.verification_status !== 'approved' && user.verified !== 1) {
                  showToast('Akses ditolak: Silakan selesaikan verifikasi akun di halaman Status Account.');
                  router.push('/dashboard/status');
                  return;
                }
                router.push('/product/bot-nodejs');
              }}
              className="w-full py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-[9.5px] font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-teal-500/20 hover:shadow-lg"
            >
              <Plus className="w-3 h-3" />
              <span>Deploy Bot Baru</span>
            </button>
          </div>

          <div className="p-3.5 bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-2.5" id="samp-hosting-card">
            <div>
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <span className="px-1.5 py-0.5 bg-slate-100/80 text-[8.5px] font-bold text-slate-600 rounded-full border border-slate-200/50">
                  Mulai Rp 25k
                </span>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[11px] font-bold text-slate-900">SA-MP Linux Server</h4>
                <p className="text-[9.5px] text-slate-500 mt-1 leading-relaxed font-medium">
                  Sewa server SA-MP Linux instant deploy, panel Pterodactyl premium, ping rendah 24/7.
                </p>
              </div>
            </div>
            <button 
              onClick={() => {
                if (user.verification_status !== 'approved' && user.verified !== 1) {
                  showToast('Akses ditolak: Silakan selesaikan verifikasi akun di halaman Status Account.');
                  router.push('/dashboard/status');
                  return;
                }
                router.push('/product/samp-linux');
              }}
              className="w-full py-2 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white text-[9.5px] font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/20 hover:shadow-lg"
            >
              <Plus className="w-3 h-3" />
              <span>Sewa Server SA-MP</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1" id="active-services-section">
          <h3 className="text-[10.5px] font-bold text-slate-900">Layanan Aktif Anda</h3>
          
          {isLoadingServers ? (
            <div className="bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl p-6 text-center flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-widest">Memuat Layanan Aktif...</span>
            </div>
          ) : servers.length > 0 ? (
            <div className="flex flex-col gap-3">
              {servers.map((srv: any) => (
                <div key={srv.id} className="bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl p-4 flex flex-col gap-3.5 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-2.5">
                    <div>
                      <h4 className="text-[11.5px] font-bold text-slate-900 flex items-center gap-1.5">
                        <Server className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                        <span>{srv.server_name}</span>
                        {srv.is_free_tier === 1 && (
                          <span className="px-1.5 py-0.2 bg-blue-50 text-blue-700 border border-blue-100 text-[6.5px] font-black uppercase rounded scale-90 animate-pulse">
                            Free Tier
                          </span>
                        )}
                      </h4>
                      <p className="text-[9px] text-indigo-600 font-extrabold mt-0.5 uppercase tracking-wide">{srv.package_name}</p>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-[8px] font-black tracking-wider text-emerald-700 uppercase rounded-md shadow-sm">
                      {srv.status === 'active' ? 'Aktif' : srv.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[9.5px] text-slate-600 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Alokasi RAM:</span>
                      <strong className="text-slate-800 font-bold">{srv.ram || 'N/A'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Alokasi CPU:</span>
                      <strong className="text-slate-800 font-bold">{srv.cpu || 'N/A'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Alokasi Disk:</span>
                      <strong className="text-slate-800 font-bold">{srv.disk || 'N/A'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">
                        {srv.node_version === 'samp' || srv.node_version === 'samp-windows' ? 'Platform:' : 'Versi Node:'}
                      </span>
                      <strong className="text-slate-800 font-extrabold">
                        {srv.node_version === 'samp' ? 'Linux' : srv.node_version === 'samp-windows' ? 'Windows (Wine)' : `v${srv.node_version}`}
                      </strong>
                    </div>
                  </div>

                  <div className="bg-indigo-50/40 border border-indigo-100/50 rounded-lg p-2.5 flex flex-col gap-1.5">
                    <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider mb-0.5 block">Kredensial Pterodactyl</span>
                    
                    <div className="flex items-center justify-between text-[9px]">
                      <span className="text-slate-500 font-medium font-semibold">Username:</span>
                      <div className="flex items-center gap-1">
                        <span className="font-mono font-bold text-[#171717]">{srv.panel_username}</span>
                        <button 
                          onClick={() => copyServerText(srv.panel_username, srv.id)}
                          className="p-0.5 hover:bg-indigo-100 rounded text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[9px]">
                      <span className="text-slate-500 font-medium font-semibold">Password:</span>
                      <div className="flex items-center gap-1">
                        <span className="font-mono font-bold text-[#171717]">{srv.panel_password}</span>
                        <button 
                          onClick={() => copyServerText(srv.panel_password, srv.id)}
                          className="p-0.5 hover:bg-indigo-100 rounded text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                        </button>
                      </div>
                    </div>

                    {copiedServerId === srv.id && (
                      <span className="text-[7.5px] font-bold text-emerald-600 mt-1 self-end">✓ Berhasil disalin ke papan klip</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-50 pt-2.5">
                    <span className="text-[8.5px] text-slate-400 font-semibold">
                      Masa Berlaku: <strong className="text-slate-600">{new Date(srv.expires_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                    </span>
                    <a 
                      href={srv.panel_url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-[8.5px] font-bold rounded-xl shadow-md transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span>BUKA PANEL</span>
                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur-sm border border-dashed border-slate-300/60 shadow-xl shadow-slate-300/20 rounded-2xl p-5 flex flex-col items-center text-center gap-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5">
              <div className="w-9 h-9 rounded-full bg-slate-100/80 flex items-center justify-center text-slate-400">
                <HardDrive className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-[11px] font-bold text-slate-900">Belum Ada Layanan Aktif</h4>
                <p className="text-[9.5px] text-slate-500 leading-relaxed max-w-sm font-medium">
                  Anda belum berlangganan layanan komputasi apa pun saat ini. Mulailah dengan membuat VPS baru atau mendeploy bot runtime baru Anda.
                </p>
              </div>
              <button 
                onClick={() => {
                  router.push('/product');
                }}
                className="mt-1 px-3 py-1.5 text-[9.5px] font-bold text-indigo-600 hover:text-white border border-indigo-300/60 hover:bg-gradient-to-r hover:from-indigo-600 hover:to-blue-600 hover:border-transparent rounded-xl transition-all duration-200 inline-flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-500/10 hover:shadow-md"
              >
                <span>Jelajahi Katalog Paket</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-white/90 backdrop-blur-sm border border-white/60 shadow-xl shadow-slate-300/20 rounded-2xl p-3.5 flex flex-col gap-3.5 transition-all duration-300 hover:shadow-2xl hover:-translate-y-0.5">
          <div className="flex items-start gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-md ${
              user.verified 
                ? 'bg-gradient-to-br from-emerald-600 to-green-600 shadow-emerald-500/20' 
                : user.verification_status === 'pending'
                ? 'bg-gradient-to-br from-indigo-600 to-blue-600 shadow-indigo-500/20'
                : 'bg-gradient-to-br from-red-600 to-rose-600 shadow-red-500/20'
            }`}>
              {user.verified ? (
                <ShieldCheck className="w-4 h-4" />
              ) : user.verification_status === 'pending' ? (
                <Clock className="w-4 h-4" />
              ) : (
                <ShieldAlert className="w-4 h-4" />
              )}
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <h4 className="text-[10.5px] font-bold text-slate-900">
                {user.verified 
                  ? 'Akun Anda Aktif & Terverifikasi' 
                  : user.verification_status === 'pending'
                  ? 'Proses Audit Berkas Sedang Berjalan (3-5 Menit)'
                  : user.verification_status === 'rejected'
                  ? 'Verifikasi Akun Anda Ditolak'
                  : 'Verifikasi Akun Diperlukan'}
              </h4>
              <p className="text-[9.5px] text-slate-500 leading-relaxed font-medium">
                {user.verified 
                  ? 'Terima kasih! Identitas Anda telah divalidasi penuh oleh sistem AI. Anda memiliki akses tanpa batas untuk menggunakan layanan kami.'
                  : user.verification_status === 'pending'
                  ? 'Dokumen dan nomor identitas Anda sedang diproses secara otomatis oleh Sistem Audit AI Haiku secara real-time. Mohon tunggu proses ini hingga selesai.'
                  : user.verification_status === 'rejected'
                  ? 'Pengajuan verifikasi Anda ditolak oleh sistem AI kami karena ketidaksesuaian data. Silakan periksa alasan penolakan dan kirim ulang.'
                  : 'Untuk menggunakan layanan top-up saldo dan penyewaan server, silakan lengkapi formulir verifikasi profil Anda terlebih dahulu.'}
              </p>
            </div>
          </div>
          <div className="border-t border-slate-200/60 pt-3 flex justify-end">
            <button
              onClick={() => router.push('/dashboard/status')}
              className="px-3 py-1.5 text-[9.5px] font-bold rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 hover:from-indigo-600 hover:to-blue-600 text-white transition-all duration-200 cursor-pointer flex items-center gap-1.5 shadow-md shadow-slate-900/20 hover:shadow-lg"
            >
              <span>Buka Halaman Status Account</span>
              <ArrowRight className="w-3 h-3" />
            </button>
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
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-white bg-slate-900 transition-colors cursor-pointer text-left"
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
                  router.push('/dashboard/github-controller');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
                id="menu-item-github-controller"
              >
                <div className="flex items-center gap-2.5">
                  <GitHubIcon className="w-4 h-4 text-white" />
                  <span>GitHub Controller</span>
                </div>
                <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  CI/CD
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/ecosystem');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
                id="menu-item-ecosystem"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-sky-400" />
                  <span>Ekosistem OrbitCloud</span>
                </div>
                <span className="px-1.5 py-0.5 bg-sky-400/10 text-sky-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  NET
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/topup');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-350 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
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
                  router.push('/dashboard/mycoins');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
                id="menu-item-mycoins"
              >
                <div className="flex items-center gap-2.5">
                  <Coins className="w-4 h-4 text-yellow-400" />
                  <span>My Coins & Invites</span>
                </div>
                {user && (
                  <span className="px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                    {user.coins ?? 0}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  router.push('/free-tier');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
                id="menu-item-freetier"
              >
                <div className="flex items-center gap-2.5">
                  <Gift className="w-4 h-4 text-indigo-400" />
                  <span>Free Tier Catalog</span>
                </div>
                <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  GRATIS
                </span>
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
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-warranty"
              >
                <ShieldCheck className="w-4 h-4 text-slate-400" />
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
