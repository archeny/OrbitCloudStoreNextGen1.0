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
  ShieldAlert,
  Bell,
  Clock,
  Globe,
  MapPin,
  Home,
  CheckCircle2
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

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const loadProfileAndNotifications = async (userId: number) => {
    try {
      const profileRes = await fetch(`/api/user/profile?id=${userId}`);
      const profileData = await profileRes.json();
      if (profileData.success && profileData.user) {
        setUser(profileData.user);
        localStorage.setItem('session_user', JSON.stringify(profileData.user));

        // --- Automatic AI Session Audit Trigger ---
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
      <div className="min-h-screen bg-[#F6F8FA] flex flex-col justify-center items-center p-4">
        <style dangerouslySetInnerHTML={{__html:`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        `}}/>
        <div className="flex flex-col items-center gap-2.5" style={{fontFamily: "'Plus Jakarta Sans', sans-serif"}}>
          <Loader2 className="w-5 h-5 animate-spin text-zinc-900" />
          <span className="text-[12px] font-semibold text-zinc-600 tracking-tight">Memuat sesi autentikasi...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-zinc-900 font-sans relative selection:bg-blue-100 selection:text-blue-900" style={{fontFamily: "'Plus Jakarta Sans', sans-serif"}}>
      <style dangerouslySetInnerHTML={{__html:`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
      `}}/>
      
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-[760px] mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between h-[52px]">
            {/* Logo / Title Area */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1 hover:bg-zinc-100 rounded text-zinc-500 hover:text-zinc-900 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Toggle Navigation"
              >
                <Menu className="w-4 h-4" />
              </button>
              
              <Link href="/dashboard" className="flex items-center gap-2 group cursor-pointer transition-opacity hover:opacity-85">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-[22px] h-[22px] rounded object-cover shadow-sm ring-1 ring-black/5" 
                  alt="Orbit Cloud"
                />
                <div className="flex items-center gap-1.5">
                  <span className="text-[12.5px] font-bold text-zinc-900 tracking-tight leading-none group-hover:text-black">
                    Orbit Cloud
                  </span>
                  <span className="w-0.5 h-3 bg-zinc-200"></span>
                  <span className="text-[11px] font-semibold text-zinc-500 tracking-tight leading-none mt-0.5">
                    Platform
                  </span>
                </div>
              </Link>
            </div>

            {/* End Header Navigation */}
            <div className="flex items-center gap-1.5">
              <div className="relative flex items-center h-full mr-2">
                <button
                  onClick={() => {
                    setIsNotificationOpen(!isNotificationOpen);
                    if (!isNotificationOpen) handleMarkNotificationsRead();
                  }}
                  className={`p-1.5 rounded transition-colors relative flex items-center justify-center shrink-0 cursor-pointer ${
                    isNotificationOpen ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute top-[3px] right-[4px] w-1.5 h-1.5 bg-red-500 rounded-full ring-2 ring-white" />
                  )}
                </button>
              </div>

              {/* Minimal Auth Display Pill */}
              <div className="hidden sm:flex items-center gap-2 py-1 pl-1.5 pr-2.5 rounded-full border border-zinc-200/80 bg-white shadow-sm cursor-default transition-all hover:border-zinc-300">
                <div className="w-[18px] h-[18px] rounded-full bg-zinc-100 flex items-center justify-center ring-1 ring-zinc-200 inset-0 shrink-0">
                  <User className="w-[9px] h-[9px] text-zinc-600" />
                </div>
                <span className="text-[10.5px] font-semibold text-zinc-700 tracking-tight leading-none truncate max-w-[80px]">
                  {user.fullname.split(' ')[0]}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Popover Notifications Menu */}
      {isNotificationOpen && (
        <div className="max-w-[760px] mx-auto w-full px-4 relative">
          <div className="absolute right-4 top-1.5 z-50 w-72 bg-white ring-1 ring-zinc-900/10 rounded-xl shadow-[0_12px_24px_-8px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-100 bg-zinc-50/50">
              <span className="text-[11.5px] font-semibold text-zinc-900 tracking-tight">Notifikasi Platform</span>
              <button onClick={() => setIsNotificationOpen(false)} className="p-0.5 text-zinc-400 hover:text-zinc-700 transition-colors">
                <X className="w-[13px] h-[13px]" />
              </button>
            </div>
            <div className="max-h-[250px] overflow-y-auto px-1 py-1 space-y-0.5">
              {notifications.length === 0 ? (
                <div className="text-center py-6 text-[11px] font-medium text-zinc-400">
                  Tidak ada notifikasi aktif.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="p-2.5 rounded-md hover:bg-zinc-50 transition-colors border-l-2 border-transparent">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex flex-col">
                        <span className={`text-[10.5px] font-bold leading-tight mb-0.5 ${
                          notif.type === 'success' ? 'text-green-600' : notif.type === 'error' ? 'text-red-600' : 'text-zinc-800'
                        }`}>
                          {notif.title}
                        </span>
                        <p className="text-[10.5px] text-zinc-500 font-medium leading-[1.35]">{notif.message}</p>
                      </div>
                      <span className="text-[9px] font-semibold text-zinc-400 shrink-0 tabular-nums">
                        {new Date(notif.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Container Work Area */}
      <main className="w-full max-w-[760px] mx-auto px-4 lg:px-6 py-6 lg:py-8 flex-grow flex flex-col gap-4">

        {/* Global Page Heading Layout */}
        <div className="flex flex-col pb-1 gap-1">
          <h1 className="text-[20px] font-bold text-zinc-900 tracking-tight leading-none">Console Area</h1>
          <p className="text-[12px] font-semibold text-zinc-500 mt-1">Mengelola penyebaran resource komputasi dan preferensi cloud profil Anda.</p>
        </div>

        {/* --- Block 1: User Profile Info / Standard Layout Data --- */}
        <div className="bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col md:flex-row items-stretch overflow-hidden">
          {/* Identity Container */}
          <div className="flex-1 p-4 lg:p-5 flex items-start gap-4 border-b md:border-b-0 md:border-r border-zinc-200/70 relative">
            <div className="w-[42px] h-[42px] rounded bg-zinc-50 border border-zinc-200 flex flex-col items-center justify-center shrink-0">
               <User className="w-[18px] h-[18px] text-zinc-800" strokeWidth={2.3} />
            </div>
            <div className="flex flex-col w-full">
               <div className="flex items-center gap-2">
                 <h2 className="text-[14px] font-bold text-zinc-900">{user.fullname}</h2>
                 {user.verified ? (
                   <span className="flex items-center justify-center w-4 h-4 bg-blue-500 text-white rounded-full">
                     <CheckCircle2 className="w-2.5 h-2.5" />
                   </span>
                 ) : user.verification_status === 'pending' ? (
                   <span className="text-[10px] font-bold px-1.5 py-[1px] bg-amber-100 text-amber-700 rounded-sm">AUDIT</span>
                 ) : (
                   <span className="text-[10px] font-bold px-1.5 py-[1px] bg-red-100 text-red-700 rounded-sm">BELUM TERVERIFIKASI</span>
                 )}
               </div>
               
               <div className="mt-1 flex items-center gap-3 text-[11px] font-medium text-zinc-500">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-[12px] h-[12px]" />
                    {user.email}
                  </span>
                  <span className="flex items-center gap-1">
                     <span className="text-zinc-300">|</span>
                     <span>Acc #{user.id || 'N/A'}</span>
                  </span>
               </div>
            </div>
          </div>
          
          {/* Action Balance Metric */}
          <div className="md:w-64 p-4 lg:p-5 flex flex-col justify-center bg-zinc-50/50">
             <div className="flex flex-col gap-0.5">
               <span className="text-[10.5px] font-bold text-zinc-500 tracking-wide uppercase">Total Saldo Wallet</span>
               <div className="flex items-baseline gap-1 mt-1">
                 <span className="text-[13px] font-bold text-zinc-600 align-baseline leading-none">Rp</span>
                 <span className="text-[19px] font-extrabold text-zinc-900 tracking-tight leading-none">
                   {(user.balance ?? 0).toLocaleString('id-ID')}
                 </span>
               </div>
             </div>
             
             <div className="flex mt-3 gap-2 w-full">
               <button onClick={() => router.push('/dashboard/topup')} className="flex-1 py-1.5 px-3 bg-zinc-900 hover:bg-black text-white text-[10.5px] font-bold rounded shadow-sm transition-colors text-center cursor-pointer">
                 Tambah Dana
               </button>
               <button onClick={() => router.push('/dashboard/history')} className="px-2 py-1.5 border border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-700 rounded text-[11px] flex items-center justify-center transition-colors cursor-pointer" title="Riwayat Wallet">
                 <History className="w-[13px] h-[13px]" />
               </button>
             </div>
          </div>
        </div>

        {/* --- Block 2: Connectivity Runtime Info --- */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 relative shadow-sm">
           <div className="flex items-start gap-3 flex-1 min-w-0">
             <div className={`w-[34px] h-[34px] shrink-0 rounded flex items-center justify-center ${isVpnDetected ? 'bg-red-50 text-red-600 border border-red-200/50' : 'bg-green-50 text-green-600 border border-green-200/50'}`}>
                {isVpnDetected ? <ShieldAlert className="w-[16px] h-[16px]" strokeWidth={2.3} /> : <ShieldCheck className="w-[16px] h-[16px]" strokeWidth={2.3} />}
             </div>
             <div className="flex flex-col justify-center w-full min-w-0 h-full mt-[-1px]">
               <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-extrabold text-zinc-600 uppercase tracking-tight">Koneksi Sistem Aktif</span>
               </div>
               
               {ipInfo.loading ? (
                 <div className="flex items-center gap-2 mt-1">
                   <Loader2 className="w-3 h-3 animate-spin text-zinc-400" />
                   <span className="text-[11.5px] font-semibold text-zinc-500">Analyzing Network Node...</span>
                 </div>
               ) : (
                 <div className="mt-0.5 flex flex-col min-w-0 w-full gap-[1px]">
                    <div className="flex items-center gap-2 overflow-hidden w-full whitespace-nowrap text-ellipsis">
                      <span className={`text-[12.5px] font-bold tracking-tight ${isVpnDetected ? 'text-red-700' : 'text-zinc-900'}`}>{ipInfo.ip}</span>
                      <span className="text-zinc-300 mx-0 text-[9px] leading-none">•</span>
                      {ipInfo.flag && <img src={ipInfo.flag} className="w-3.5 h-[9px] border border-black/10 rounded-xs" alt="Locale" />}
                      <span className="text-[11.5px] font-medium text-zinc-600 truncate">{ipInfo.isp} — {ipInfo.country}</span>
                    </div>
                 </div>
               )}
             </div>
           </div>
           
           <div className="flex md:flex-col justify-between items-center md:items-end w-full md:w-auto shrink-0 md:min-w-[100px] border-t border-zinc-100 pt-2.5 mt-0.5 md:mt-0 md:border-none md:pt-0">
             <span className={`text-[10px] font-bold px-2 py-[2.5px] rounded border uppercase tracking-wider ${isVpnDetected ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
               {isVpnDetected ? 'Insecure Network' : 'Firewall Clean'}
             </span>
           </div>
        </div>

        {/* Status Component Requirement Notice Drop-In */}
        {!user.verified && (
          <div className={`mt-1 border p-3 flex items-start gap-3 rounded-xl shadow-sm ${
            user.verification_status === 'pending' 
            ? 'bg-amber-50/40 border-amber-200'
            : user.verification_status === 'rejected'
            ? 'bg-red-50/40 border-red-200'
            : 'bg-zinc-50 border-zinc-200'
          }`}>
             <div className="flex-1 flex flex-col justify-center min-w-0 mt-[-1px]">
                <h4 className={`text-[12.5px] font-bold tracking-tight mb-[1px] ${
                  user.verification_status === 'pending' ? 'text-amber-800'
                  : user.verification_status === 'rejected' ? 'text-red-800'
                  : 'text-zinc-800'
                }`}>
                  {user.verification_status === 'pending' ? 'Review Akun oleh Tim (Atau Sistem Audit AI)' 
                  : user.verification_status === 'rejected' ? 'Gagal Terverifikasi oleh Protokol Identitas'
                  : 'Penting: Autentikasi Pengguna Identitas Penuh Belum Dilakukan'}
                </h4>
                <p className="text-[11.5px] text-zinc-600 font-medium leading-[1.3]">
                  {user.verification_status === 'pending' 
                   ? 'AI / staf manusia meneliti input identitas pengenalan foto. Estimasi resolusi singkat antara 2-5 Menit.'
                   : user.verification_status === 'rejected' 
                   ? 'Status ini mem-blokir seluruh komputasi instance baru.'
                   : 'Periksa formulir dokumen yang wajib diselesaikan agar fungsional komputasi & layanan pembayaran sepenuhnya aktif ke mode Production.'}
                </p>
             </div>
             <button onClick={() => router.push('/dashboard/status')} className={`text-[10px] whitespace-nowrap h-[28px] self-center uppercase px-3 py-0 flex items-center justify-center font-bold tracking-tight shrink-0 transition-colors cursor-pointer rounded-lg bg-white border ${
               user.verification_status === 'pending' ? 'border-amber-300 text-amber-700 hover:bg-amber-50' 
               : user.verification_status === 'rejected' ? 'border-red-300 text-red-700 hover:bg-red-50' 
               : 'border-zinc-300 text-zinc-700 hover:bg-zinc-50 hover:border-zinc-400 hover:text-black'
             }`}>
               PERIKSA STATUS
             </button>
          </div>
        )}

        <div className="flex flex-col mt-2 pt-2 border-t border-zinc-100 gap-1.5">
           <h3 className="text-[13px] font-extrabold text-zinc-900 uppercase tracking-tight">Katalog Deployment Cloud</h3>
        </div>

        {/* --- Compute Engine / App Marketplace Block Layout (Micro SaaS Style) --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full mx-auto relative mb-1.5">
          <div className="bg-white border border-zinc-200/90 rounded-xl hover:shadow-md transition-shadow duration-300 flex flex-col shadow-[0_2px_12px_-4px_rgba(0,0,0,0.03)] cursor-default overflow-hidden relative group p-4 gap-4 h-[126px]">
            <div className="flex justify-between items-start gap-2 h-auto relative z-10 w-full flex-shrink-0">
               <div className="flex gap-2 items-center flex-1 min-w-0">
                 <div className="w-[32px] h-[32px] rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center flex-shrink-0">
                    <Server className="w-4 h-4 text-zinc-700" strokeWidth={2} />
                 </div>
                 <div className="flex flex-col min-w-0 h-auto self-start mt-[-1px]">
                   <h4 className="text-[12.5px] font-extrabold text-zinc-900 tracking-tight block">KVM Private Instance</h4>
                   <p className="text-[11px] text-zinc-500 font-semibold uppercase tracking-wider block">Mulai ~Rp35K</p>
                 </div>
               </div>
            </div>
            
            <button 
              onClick={() => {
                if (!user.verified) { showToast('Tidak Berwenang: Permintaan VPS butuh validasi identitas terkonfirmasi.'); router.push('/dashboard/status'); return; }
                showToast('Menyiapkan instansial...');
              }}
              className="mt-auto z-10 py-1.5 text-[11px] font-bold text-center justify-center flex bg-white text-zinc-900 ring-1 ring-inset ring-zinc-300/80 rounded w-full group-hover:bg-zinc-900 group-hover:text-white transition-all cursor-pointer shadow-sm gap-1 items-center"
            >
              <Plus className="w-[11px] h-[11px]" strokeWidth={2.5} /> INSTANCE BARU
            </button>
          </div>

          <div className="bg-white border border-zinc-200/90 rounded-xl hover:shadow-md transition-shadow duration-300 flex flex-col shadow-[0_2px_12px_-4px_rgba(0,0,0,0.03)] cursor-default overflow-hidden relative group p-4 gap-4 h-[126px]">
            <div className="flex justify-between items-start gap-2 h-auto relative z-10 w-full flex-shrink-0">
               <div className="flex gap-2 items-center flex-1 min-w-0">
                 <div className="w-[32px] h-[32px] rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-4 h-4 text-zinc-700" strokeWidth={2} />
                 </div>
                 <div className="flex flex-col min-w-0 h-auto self-start mt-[-1px]">
                   <h4 className="text-[12.5px] font-extrabold text-zinc-900 tracking-tight block">App / Bot Runtime</h4>
                   <p className="text-[11px] text-zinc-500 font-semibold uppercase tracking-wider block">Mulai ~Rp25K</p>
                 </div>
               </div>
            </div>
            
            <button 
              onClick={() => {
                if (!user.verified) { showToast('Tidak Berwenang: Akses panel membutuhkan persetujuan otentikasi awal.'); router.push('/dashboard/status'); return; }
                showToast('Protokol instalasi framework...');
              }}
              className="mt-auto z-10 py-1.5 text-[11px] font-bold text-center justify-center flex bg-white text-zinc-900 ring-1 ring-inset ring-zinc-300/80 rounded w-full group-hover:bg-zinc-900 group-hover:text-white transition-all cursor-pointer shadow-sm gap-1 items-center"
            >
              <Plus className="w-[11px] h-[11px]" strokeWidth={2.5} /> RENDER TERISOLASI
            </button>
          </div>
        </div>

        {/* Default View Active Instance Panel */}
        <div className="flex flex-col mt-0.5" id="active-services-section">
           <div className="bg-[#FCFCFC] border border-dashed border-zinc-300 rounded-xl px-5 py-7 flex flex-col items-center justify-center text-center shadow-[inset_0_2px_15px_-4px_rgba(0,0,0,0.015)]">
             <div className="w-[42px] h-[42px] mb-2 border border-zinc-200 rounded flex bg-white justify-center items-center opacity-60">
                <HardDrive className="w-5 h-5 text-zinc-400" />
             </div>
             <span className="text-[13.5px] font-extrabold text-zinc-900 tracking-tight leading-none mb-1">Infrastruktur Anda Kosong.</span>
             <p className="text-[11.5px] text-zinc-500 font-medium px-4 mt-1.5 leading-[1.3] mb-4">Anda belum memesan kluster manapun ke dashboard profil, silahkan memulai pembuatan runtime.</p>
             
             <button onClick={() => {
                  if (!user.verified) { showToast('Mohon tunggu autentikasi sistem berjalan selesai..'); router.push('/dashboard/status'); return;}
                  showToast('Fetching resources network.');
               }} 
               className="text-[11px] bg-white text-zinc-800 shadow-sm font-bold border border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50 h-[30px] rounded flex gap-1.5 items-center justify-center px-4 cursor-pointer">
               Lihat Detail Harga Opsi Cloud
               <ArrowRight className="w-3.5 h-3.5 opacity-70" />
             </button>
           </div>
        </div>

      </main>

      <footer className="mt-auto border-t border-zinc-200 py-6 bg-white w-full px-4 text-center shrink-0">
        <p className="text-[11.5px] font-semibold text-zinc-400">
          Orbit Cloud Computing Network &copy; {new Date().getFullYear()}. API Systems Online.
        </p>
      </footer>

      {/* THE SIDEBAR CONDITION INTACT WITH NO REMOVAL (Per your restriction context!) */}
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
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-white bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-main-dashboard"
              >
                <Home className="w-4 h-4 text-blue-400" />
                <span>Dashboard Utama</span>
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
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 bg-black/95 backdrop-blur-md text-white text-[11.5px] font-semibold tracking-tight rounded-md shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex items-center gap-2.5 pointer-events-none transition-all">
          <CheckCircle2 className="w-[14px] h-[14px] text-zinc-300" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
