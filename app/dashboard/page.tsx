/* Created by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  Gamepad2
} from 'lucide-react';

const isWhitelistedIsp = (ispName: string): boolean => {
  if (!ispName) return false;
  const name = ispName.toLowerCase();
  
  // List of major Indonesian residential and mobile carriers, and standard legitimate ISPs
  const trustedKeywords = [
    'telekomunikasi selular', // Telkomsel
    'telkomsel',
    'telekomunikasi indonesia', // Telkom / IndiHome / Speedy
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
    'cyberindo aditama', // CBN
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
      console.error('Failed to load user servers:', e);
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

  const loadProfileAndNotifications = async (userId: number) => {
    try {
      fetchServers(userId);
      const profileRes = await fetch(`/api/user/profile?id=${userId}`);
      const profileData = await profileRes.json();
      if (profileData.success && profileData.user) {
        setUser(profileData.user);
        localStorage.setItem('session_user', JSON.stringify(profileData.user));

        // --- Automatic AI Session Audit Trigger ---
        // If the user is currently verified, run the strict background session completeness check
        if (profileData.user.verified === 1) {
          fetch('/api/user/audit-ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: profileData.user.id })
          })
            .then(res => res.json())
            .then(auditData => {
              if (auditData.success && auditData.status === 'REJECTED') {
                setUser(auditData.user);
                localStorage.setItem('session_user', JSON.stringify(auditData.user));
                showToast('PERINGATAN AUDIT AI: Akun ditangguhkan karena profil tidak lengkap!');
                setTimeout(() => {
                  router.replace('/dashboard/status');
                }, 1500);
              }
            })
            .catch(auditErr => {
              console.error('Failed to run periodic AI session audit:', auditErr);
            });
        }
      }

      const notifRes = await fetch(`/api/user/notifications?userId=${userId}`);
      const notifData = await notifRes.json();
      if (notifData.success && notifData.notifications) {
        setNotifications(notifData.notifications);
        const unread = notifData.notifications.filter((n: any) => n.is_read === 0).length;
        setUnreadNotifCount(unread);
      }
    } catch (err) {
      console.error(err);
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
              loadProfileAndNotifications(parsed.id).then(() => {
                setIsLoading(false);
              });
            }, 0);
          }
        } catch (e) {
          setTimeout(() => {
            setIsLoading(false);
          }, 0);
        }
      }
    }
  }, [router]);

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

            // --- 100% Detected VPN Check Layer ---
            let vpnDetected = false;
            let detectedType = 'VPN / Proxy Connection';

            // 1. IPWho.is security check
            const sec = data.security;
            if (sec && (sec.vpn || sec.proxy || sec.tor || sec.anonymous)) {
              vpnDetected = true;
              if (sec.vpn) detectedType = 'VPN Tunnel';
              else if (sec.proxy) detectedType = 'Proxy Server';
              else if (sec.tor) detectedType = 'Tor Exit Node';
              else if (sec.anonymous) detectedType = 'Anonymous Routing Profile';
            } else if (sec && sec.hosting) {
              // Only block hosting if the ISP actually matches known commercial hosting / cloud VM providers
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

            // 2. Timezone discrepancy check
            if (!vpnDetected) {
              try {
                const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
                const ipTimezone = data.timezone?.id;
                if (browserTimezone && ipTimezone && browserTimezone !== ipTimezone) {
                  const localOffsetSec = new Date().getTimezoneOffset() * -60;
                  const ipOffsetSec = data.timezone?.offset;
                  if (typeof ipOffsetSec === 'number') {
                    const diffMin = Math.abs(localOffsetSec - ipOffsetSec) / 60;
                    // If difference is more than 5 hours (300 min), it's 100% a VPN or location spoofer
                    if (diffMin > 300) {
                      vpnDetected = true;
                      detectedType = 'Timezone Mismatch (Lokasi Enkripsi VPN)';
                    }
                  }
                }
              } catch (tzErr) {
                console.warn('Dashboard timezone mismatch detection failed:', tzErr);
              }
            }

            // 3. Blacklisted hosting/cloud ISP keyword search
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

            // --- Residential/Mobile ISP Whitelist Overwrite ---
            if (vpnDetected && isWhitelistedIsp(isp)) {
              console.log(`VPN detection bypassed for trusted consumer ISP: ${isp}`);
              vpnDetected = false;
            }

            if (vpnDetected) {
              setIsVpnDetected(true);
              setDetectionReason(detectedType);

              // Set blocked status persistently to trigger global block instantly
              localStorage.setItem('vpn_blocked', 'true');
              sessionStorage.setItem('vpn_blocked', 'true');
              sessionStorage.setItem('vpn_checked_ip', ip);
              sessionStorage.setItem('vpn_checked_country', country);
              sessionStorage.setItem('vpn_checked_isp', isp);
              sessionStorage.setItem('vpn_checked_asn', asn);
              sessionStorage.setItem('vpn_checked_type', detectedType);

              // Redirect to blocked screen immediately!
              router.replace('/vpn-blocked');
            } else {
              setIsVpnDetected(false);
              setDetectionReason('');
            }
          }
        }
      } catch (e) {
        console.error('Failed to load real-time IP info:', e);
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
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-xs font-bold text-slate-500 tracking-wider">MEMUAT KONSOL...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="hamburger-menu-btn"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>

              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-90 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-7 h-7 rounded-lg object-cover border border-slate-200 shadow-xs shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col">
                  <span className="text-[10px] font-extrabold tracking-tight text-slate-950 uppercase leading-none">
                    Orbit Cloud
                  </span>
                  <span className="text-[7px] font-bold text-blue-600 uppercase tracking-widest mt-0.5">
                    Client Portal
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setIsNotificationOpen(!isNotificationOpen);
                  if (!isNotificationOpen) {
                    handleMarkNotificationsRead();
                  }
                }}
                className="relative p-1.5 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="bell-notification-btn"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                )}
              </button>

              <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 rounded-lg">
                <User className="w-3 h-3 text-slate-500" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-extrabold text-slate-800 leading-none">{user.fullname}</span>
                  <span className="text-[7px] font-bold text-slate-500 mt-0.5">{user.email}</span>
                </div>
              </div>

              <button 
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-extrabold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all border border-transparent hover:border-red-100 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>KELUAR</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {isNotificationOpen && (
        <div className="max-w-2xl mx-auto w-full px-4 relative">
          <div className="absolute right-4 top-1 z-50 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-150 pb-2">
              <span className="text-[9px] font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-blue-600" />
                Aktivitas & Notifikasi
              </span>
              <button 
                onClick={() => setIsNotificationOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-6 text-[9px] font-medium text-slate-400">
                  Belum ada aktivitas terekam.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`p-2.5 rounded-lg border text-[9px] leading-relaxed font-semibold transition-all ${
                      notif.type === 'success' 
                        ? 'bg-emerald-50/50 border-emerald-100 text-slate-700' 
                        : notif.type === 'error' 
                        ? 'bg-red-50/50 border-red-100 text-slate-700' 
                        : 'bg-slate-50 border-slate-150 text-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className={`font-extrabold uppercase text-[8px] tracking-wider ${
                        notif.type === 'success' ? 'text-emerald-700' : notif.type === 'error' ? 'text-red-700' : 'text-blue-700'
                      }`}>
                        {notif.title}
                      </span>
                      <span className="text-[7px] text-slate-400">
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

      <main className="max-w-2xl mx-auto px-4 py-5 flex-grow w-full flex flex-col gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-wider">Data Pengguna</span>
              <h2 className="text-sm font-bold text-slate-950 leading-tight">{user.fullname}</h2>
              <div className="flex items-center gap-2 text-[9px] text-slate-500 font-medium mt-0.5">
                <span className="flex items-center gap-0.5">
                  <Mail className="w-2.5 h-2.5 text-slate-400" />
                  <span>{user.email}</span>
                </span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span>ID Akun: #{user.id || 'N/A'}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:items-end gap-1.5 self-start sm:self-center">
            {user.verified ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-[7px] font-extrabold text-emerald-700 uppercase tracking-wider flex items-center gap-1 shadow-xs">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>AKUN TERVERIFIKASI</span>
              </span>
            ) : user.verification_status === 'pending' ? (
              <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-[7px] font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-1 shadow-xs animate-pulse">
                <Clock className="w-2.5 h-2.5 text-blue-600" />
                <span>AUDIT AI BERLANGSUNG</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-red-50 border border-red-100 text-[7px] font-extrabold text-red-700 uppercase tracking-wider flex items-center gap-1 shadow-xs animate-pulse">
                <ShieldAlert className="w-2.5 h-2.5 text-red-600" />
                <span>BELUM TERVERIFIKASI</span>
              </span>
            )}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-blue-50/50 border border-blue-100/80 rounded-lg px-2 py-1">
                <Wallet className="w-3.5 h-3.5 text-blue-600" />
                <div className="flex flex-col">
                  <span className="text-[7px] font-extrabold text-blue-600 uppercase tracking-widest leading-none">Saldo Akun</span>
                  <span className="text-xs font-black text-slate-950 mt-1 leading-none">
                    Rp {(user.balance ?? 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => router.push('/dashboard/history')}
                className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-250 rounded-lg text-[9px] font-extrabold text-slate-700 transition-colors cursor-pointer flex items-center gap-1"
                id="quick-history-btn"
              >
                <History className="w-3 h-3" />
                <span>Riwayat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Real-time IP Diagnostics Card */}
        <div className={`bg-white border ${isVpnDetected ? 'border-red-200 bg-red-50/5' : 'border-slate-200'} rounded-xl p-3.5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4`} id="ip-diagnostics-card">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className={`w-10 h-10 rounded-lg ${isVpnDetected ? 'bg-red-50 border-red-100 text-red-600' : 'bg-blue-50 border border-blue-100 text-blue-600'} flex items-center justify-center shrink-0 relative animate-fade-in`}>
              <Globe className="w-5 h-5" />
              <span className={`absolute bottom-0.5 right-0.5 w-2 h-2 ${isVpnDetected ? 'bg-red-500 animate-ping' : 'bg-emerald-500'} rounded-full border border-white`} />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={`text-[8px] font-extrabold ${isVpnDetected ? 'text-red-600' : 'text-blue-600'} uppercase tracking-wider`}>Metrik Koneksi Anda</span>
                {isVpnDetected ? (
                  <span className="px-1.5 py-0.5 bg-red-50 border border-red-100 text-[6.5px] font-black text-red-700 rounded-full uppercase tracking-widest flex items-center gap-0.5 animate-pulse">
                    <span className="w-1 h-1 bg-red-500 rounded-full animate-ping" />
                    VPN AKTIF
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 bg-emerald-50 border border-emerald-100 text-[6.5px] font-black text-emerald-700 rounded-full uppercase tracking-widest flex items-center gap-0.5">
                    <span className="w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
                    ONLINE
                  </span>
                )}
              </div>
              
              {ipInfo.loading ? (
                <div className="flex items-center gap-1.5 mt-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                  <span className="text-[10px] font-bold text-slate-400 animate-pulse">Menganalisis alamat IP asli...</span>
                </div>
              ) : (
                <div className="mt-1 space-y-1 animate-fade-in">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-black font-mono tracking-tight ${isVpnDetected ? 'text-red-600' : 'text-slate-950'}`}>
                      {ipInfo.ip}
                    </span>
                    {ipInfo.flag && (
                      <img 
                        src={ipInfo.flag} 
                        alt={ipInfo.country_code} 
                        className="w-3.5 h-2.5 rounded-xs object-cover border border-slate-200" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9px] text-slate-500 font-semibold">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{ipInfo.city ? `${ipInfo.city}, ` : ''}{ipInfo.region ? `${ipInfo.region}, ` : ''}{ipInfo.country}</span>
                    </span>
                    <span className="w-1 h-1 bg-slate-300 rounded-full hidden sm:inline" />
                    <span className="text-[8.5px] text-slate-400">
                      ISP: {ipInfo.isp} {ipInfo.asn ? `(${ipInfo.asn})` : ''}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 flex sm:flex-col items-start sm:items-end gap-1.5 justify-between sm:justify-center border-t sm:border-t-0 border-slate-100 pt-2.5 sm:pt-0">
            <span className="text-[7px] font-extrabold text-slate-400 uppercase tracking-widest hidden sm:block">STATUS FIREWALL</span>
            {isVpnDetected ? (
              <span className="px-2.5 py-1 bg-red-950 text-red-400 rounded-lg text-[8px] font-black tracking-widest uppercase flex items-center gap-1 border border-red-900 shadow-xs animate-pulse">
                <ShieldAlert className="w-3 h-3 text-red-500" />
                <span>Sistem Tidak Aman</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 bg-slate-950 text-white rounded-lg text-[8px] font-black tracking-widest uppercase flex items-center gap-1 border border-slate-800 shadow-xs">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Sistem Aman</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Layanan Komputasi & Hosting</h3>
          <p className="text-[9px] text-slate-600 font-medium leading-relaxed">
            Pilih dan aktifkan infrastruktur Anda dalam hitungan detik. Semua server kami berjalan di atas platform SSD NVMe murni dengan jaminan kestabilan penuh.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto w-full">
          <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs hover:border-blue-300 transition-all hover:shadow-xs flex flex-col justify-between gap-3" id="vps-hosting-card">
            <div>
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <Server className="w-4 h-4" />
                </div>
                <span className="px-1.5 py-0.5 bg-blue-50 border border-blue-100 text-[7px] font-bold text-blue-700 rounded-full">
                  MULAI Rp 35k
                </span>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[11px] font-extrabold text-slate-950">Virtual Private Server</h4>
                <p className="text-[9px] text-slate-500 mt-0.5 leading-relaxed font-medium">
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
              className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-extrabold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Beli VPS Baru</span>
            </button>
          </div>

          <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs hover:border-teal-300 transition-all hover:shadow-xs flex flex-col justify-between gap-3" id="bot-hosting-card">
            <div>
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <span className="px-1.5 py-0.5 bg-teal-50 border border-teal-100 text-[7px] font-bold text-teal-700 rounded-full">
                  MULAI Rp 3k
                </span>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[11px] font-extrabold text-slate-950">Bot Hosting Runtime</h4>
                <p className="text-[9px] text-slate-500 mt-0.5 leading-relaxed font-medium">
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
              className="w-full py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-[9px] font-extrabold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Deploy Bot Baru</span>
            </button>
          </div>

          <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs hover:border-indigo-300 transition-all hover:shadow-xs flex flex-col justify-between gap-3" id="samp-hosting-card">
            <div>
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <span className="px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 text-[7px] font-bold text-indigo-700 rounded-full">
                  MULAI Rp 25k
                </span>
              </div>
              <div className="mt-2.5">
                <h4 className="text-[11px] font-extrabold text-slate-950">SA-MP Linux Server</h4>
                <p className="text-[9px] text-slate-500 mt-0.5 leading-relaxed font-medium">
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
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-extrabold rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Sewa Server SA-MP</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2" id="active-services-section">
          <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Layanan Aktif Anda</h3>
          
          {isLoadingServers ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-center shadow-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Memuat Layanan Aktif...</span>
            </div>
          ) : servers.length > 0 ? (
            <div className="flex flex-col gap-3">
              {servers.map((srv: any) => (
                <div key={srv.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3.5 hover:border-slate-300 transition-colors">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-2.5">
                    <div>
                      <h4 className="text-[11px] font-extrabold text-slate-950 flex items-center gap-1.5">
                        <Server className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{srv.server_name}</span>
                      </h4>
                      <p className="text-[8.5px] text-indigo-600 font-extrabold mt-0.5">{srv.package_name}</p>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-[7px] font-black tracking-wider text-emerald-700 uppercase rounded-md">
                      {srv.status === 'active' ? 'Aktif' : srv.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[9px] text-slate-600 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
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
                      <span className="text-slate-400 font-medium">Versi Node:</span>
                      <strong className="text-slate-800 font-extrabold">v{srv.node_version}</strong>
                    </div>
                  </div>

                  <div className="bg-indigo-50/40 border border-indigo-100/50 rounded-lg p-2.5 flex flex-col gap-1.5">
                    <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider mb-0.5 block">Kredensial Pterodactyl</span>
                    
                    <div className="flex items-center justify-between text-[9px]">
                      <span className="text-slate-500 font-medium">Username:</span>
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
                      <span className="text-slate-500 font-medium">Password:</span>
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
                      <span className="text-[7.5px] font-bold text-emerald-600 mt-1 self-end animate-fade-in">✓ Berhasil disalin ke papan klip</span>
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
                      className="px-2.5 py-1 bg-[#171717] hover:bg-slate-800 text-white text-[8px] font-bold rounded-lg transition-all flex items-center gap-1"
                    >
                      <span>BUKA PANEL</span>
                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col items-center text-center gap-2">
              <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <HardDrive className="w-4.5 h-4.5" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-[11px] font-extrabold text-slate-950">Belum Ada Layanan Aktif</h4>
                <p className="text-[9px] text-slate-500 leading-normal max-w-sm font-medium">
                  Anda belum berlangganan layanan komputasi apa pun saat ini. Mulailah dengan membuat VPS baru atau mendeploy bot runtime baru Anda.
                </p>
              </div>
              <button 
                onClick={() => {
                  router.push('/product');
                }}
                className="mt-1 px-3 py-1 text-[9px] font-extrabold text-blue-600 hover:text-white border border-blue-200 hover:bg-blue-600 hover:border-blue-600 rounded-lg transition-all inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Jelajahi Katalog Paket</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
        </div>

        {/* Verification Alert Notice Card */}
        <div className={`p-4 rounded-xl border flex flex-col gap-3 transition-all shadow-xs`}>
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              user.verified 
                ? 'bg-emerald-50 border border-emerald-100 text-emerald-600' 
                : user.verification_status === 'pending'
                ? 'bg-blue-50 border border-blue-100 text-blue-600'
                : 'bg-red-50 border border-red-100 text-red-600'
            }`}>
              {user.verified ? (
                <ShieldCheck className="w-4 h-4" />
              ) : user.verification_status === 'pending' ? (
                <Clock className="w-4 h-4 animate-pulse" />
              ) : (
                <ShieldAlert className="w-4 h-4" />
              )}
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
              <h4 className={`text-[10px] font-extrabold uppercase tracking-wider ${
                user.verified 
                  ? 'text-emerald-700' 
                  : user.verification_status === 'pending'
                  ? 'text-blue-700'
                  : 'text-red-700'
              }`}>
                {user.verified 
                  ? 'Akun Anda Aktif & Terverifikasi' 
                  : user.verification_status === 'pending'
                  ? 'Proses Audit Berkas Sedang Berjalan (3-5 Menit)'
                  : user.verification_status === 'rejected'
                  ? 'Verifikasi Akun Anda Ditolak'
                  : 'Verifikasi Akun Diperlukan'}
              </h4>
              <p className="text-[9px] text-slate-500 leading-relaxed font-semibold">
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
          <div className="border-t border-slate-100 pt-3 flex justify-end">
            <button
              onClick={() => router.push('/dashboard/status')}
              className={`px-3 py-1.5 text-[9px] font-extrabold rounded-lg transition-all shadow-xs cursor-pointer flex items-center gap-1 ${
                user.verified
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <span>BUKA HALAMAN STATUS ACCOUNT</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-slate-400 mt-auto">
        <div className="max-w-2xl mx-auto px-4">
          <p className="text-[8px] font-medium text-slate-500">
            &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex" id="sidebar-drawer-container">
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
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
              <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 border border-slate-700">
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
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-950 border border-slate-800 text-white text-[10px] font-extrabold rounded-xl shadow-lg flex items-center gap-2 animate-fade-in" id="toast-message-container">
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
