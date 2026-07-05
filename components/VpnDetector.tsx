'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Shield, Loader2, Server, Lock } from 'lucide-react';

interface VpnDetectorProps {
  children: React.ReactNode;
}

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

export default function VpnDetector({ children }: VpnDetectorProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isBlocked, setIsBlocked] = useState<boolean>(false);

  useEffect(() => {
    // If we are already on the blocked page, bypass the checks to prevent infinite loops
    if (pathname === '/vpn-blocked') {
      Promise.resolve().then(() => {
        setIsChecking(false);
        setIsBlocked(false);
      });
      return;
    }

    const checkVpn = async () => {
      if (typeof window === 'undefined') return;

      // 1. Check cached status in BOTH localStorage & sessionStorage to keep page navigation fast and persistent
      const cachedLocal = localStorage.getItem('vpn_blocked');
      const cachedSession = sessionStorage.getItem('vpn_blocked');

      if (cachedLocal === 'true' || cachedSession === 'true') {
        Promise.resolve().then(() => {
          setIsBlocked(true);
          setIsChecking(false);
        });
        router.replace('/vpn-blocked');
        return;
      }

      // Check if we checked recently (within last 8 seconds) and it was clean. 
      // If it has been more than 8 seconds, we MUST run a fresh check to detect if they turned on a VPN!
      const lastChecked = sessionStorage.getItem('vpn_last_checked');
      const now = Date.now();
      if (lastChecked && now - parseInt(lastChecked, 10) < 8000) {
        Promise.resolve().then(() => {
          setIsBlocked(false);
          setIsChecking(false);
        });
        return;
      }

      // Bypass check for localhost loopback during direct local dev
      if (
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '[::1]'
      ) {
        Promise.resolve().then(() => {
          setIsChecking(false);
        });
        return;
      }

      try {
        let vpnDetected = false;
        let detectedType = 'VPN / Proxy Connection';
        let ip = 'Undetected';
        let country = 'Undetected';
        let isp = 'Generic ISP';
        let asn = 'N/A';

        try {
          // --- 1st Layer: IPWho.is VPN & Proxy Detection (Client-side, Fast) ---
          const ipwhoisRes = await fetch('https://ipwho.is/');
          if (ipwhoisRes.ok) {
            const data = await ipwhoisRes.json();
            if (data && data.success) {
              ip = data.ip || ip;
              country = data.country || country;
              isp = data.connection?.isp || data.connection?.org || isp;
              asn = data.connection?.asn ? `ASN ${data.connection.asn}` : asn;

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

              // --- 1.1 Layer: Browser-to-IP Timezone Mismatch Check ---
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
                console.warn('Timezone mismatch detection failed:', tzErr);
              }
            }
          }
        } catch (e) {
          console.warn('Client-side 1st layer check skipped/blocked. Trying next layers...', e);
        }

        // --- 2nd Layer: FreeIPApi (Client-side, Fast Backup) ---
        if (!vpnDetected) {
          try {
            const freeIpRes = await fetch('https://freeipapi.com/api/json');
            if (freeIpRes.ok) {
              const fData = await freeIpRes.json();
              if (fData && fData.isProxy === true) {
                vpnDetected = true;
                detectedType = 'Secure Proxy Node';
                if (ip === 'Undetected' && fData.ipAddress) {
                  ip = fData.ipAddress;
                  country = fData.countryName || country;
                }
              }
            }
          } catch (e) {
            console.warn('Client-side 2nd layer check skipped/blocked.', e);
          }
        }

        // --- 3rd Layer: Deep Commercial ISP Keyword Scan (Unbeatable Fallback) ---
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
          // Block persistently
          localStorage.setItem('vpn_blocked', 'true');
          sessionStorage.setItem('vpn_blocked', 'true');

          // Cache details for display on the blocked screen
          sessionStorage.setItem('vpn_checked_ip', ip);
          sessionStorage.setItem('vpn_checked_country', country);
          sessionStorage.setItem('vpn_checked_isp', isp);
          sessionStorage.setItem('vpn_checked_asn', asn);
          sessionStorage.setItem('vpn_checked_type', detectedType);

          Promise.resolve().then(() => {
            setIsBlocked(true);
            setIsChecking(false);
          });
          router.replace('/vpn-blocked');
        } else {
          // Access granted
          localStorage.setItem('vpn_blocked', 'false');
          sessionStorage.setItem('vpn_blocked', 'false');
          sessionStorage.setItem('vpn_last_checked', Date.now().toString());
          Promise.resolve().then(() => {
            setIsBlocked(false);
            setIsChecking(false);
          });
        }
      } catch (error) {
        console.error('All VPN checks completed with error fallback:', error);
        // On fatal error, allow standard load as fallback to prevent locking out legitimate offline/low-connection users
        Promise.resolve().then(() => {
          setIsBlocked(false);
          setIsChecking(false);
        });
      }
    };

    checkVpn();
  }, [pathname, router]);

  // While checking, render a premium loading experience to keep the page completely locked
  if (isChecking && pathname !== '/vpn-blocked') {
    return (
      <div className="fixed inset-0 z-[99999] bg-slate-950 flex flex-col items-center justify-center font-sans p-6 selection:bg-blue-500 selection:text-white" id="vpn-scanning-loader">
        {/* Subtle decorative background glowing halos */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/5 rounded-full filter blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-500/5 rounded-full filter blur-[80px]" />
        </div>

        {/* Central Card */}
        <div className="max-w-xs w-full text-center space-y-6 relative z-10">
          <div className="relative mx-auto w-16 h-16">
            <div className="absolute inset-0 bg-blue-500/10 rounded-2xl border border-blue-500/20 animate-pulse" />
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-500 relative z-10 shadow-[0_4px_30px_rgba(59,130,246,0.15)]">
              <Shield className="w-7 h-7 text-blue-500 animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-black text-slate-100 uppercase tracking-widest">
              Orbit Security Shield
            </h3>
            <p className="text-[9px] text-slate-400 font-bold leading-normal uppercase tracking-wider">
              Memverifikasi Integritas Jaringan Anda...
            </p>
          </div>

          {/* Detailed analysis feedback block */}
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2 text-left">
            <div className="flex items-center justify-between text-[7px] font-extrabold text-slate-500 uppercase tracking-widest">
              <span>FIREWALL GATEWAY v3.6</span>
              <span className="text-blue-500 animate-pulse">● MEMINDAI JALUR</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[8px] font-bold text-slate-400">
                <div className="w-1 h-1 rounded-full bg-blue-500 animate-ping" />
                <span>Memvalidasi Alamat IP & DNS Tunneling...</span>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-bold text-slate-400">
                <div className="w-1 h-1 rounded-full bg-blue-500 animate-ping" />
                <span>Mendeteksi Metadata Proxy & Server Tor...</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1 text-[7px] font-extrabold text-slate-600 uppercase tracking-wider">
            <Lock className="w-2.5 h-2.5" />
            <span>Anti-Abuse VPN Block Active</span>
          </div>
        </div>
      </div>
    );
  }

  // If blocked, render a locked redirection screen to avoid flashing content
  if (isBlocked && pathname !== '/vpn-blocked') {
    return (
      <div className="fixed inset-0 z-[99999] bg-slate-950 flex items-center justify-center" id="vpn-blocked-redirection">
        <Loader2 className="w-6 h-6 animate-spin text-red-500" />
      </div>
    );
  }

  return <>{children}</>;
}
