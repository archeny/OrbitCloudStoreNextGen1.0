'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, RefreshCw, Globe, Server, AlertTriangle, Lock } from 'lucide-react';

export default function VpnBlockedPage() {
  const router = useRouter();
  const [isRetesting, setIsRetesting] = useState(false);
  const [ipData, setIpData] = useState<{
    ip?: string;
    country?: string;
    isp?: string;
    asn?: string;
    type?: string;
  } | null>(null);

  useEffect(() => {
    // Attempt to load detected info from sessionStorage
    if (typeof window !== 'undefined') {
      const cachedIp = sessionStorage.getItem('vpn_checked_ip');
      const cachedCountry = sessionStorage.getItem('vpn_checked_country');
      const cachedIsp = sessionStorage.getItem('vpn_checked_isp');
      const cachedAsn = sessionStorage.getItem('vpn_checked_asn');
      const cachedType = sessionStorage.getItem('vpn_checked_type') || 'VPN / Proxy / Hosting Network';

      if (cachedIp) {
        Promise.resolve().then(() => {
          setIpData({
            ip: cachedIp,
            country: cachedCountry || 'Unknown',
            isp: cachedIsp || 'Unknown ISP',
            asn: cachedAsn || 'Unknown',
            type: cachedType,
          });
        });
      } else {
        // If not cached, let's do a quick lookup to show the details
        fetch('https://ipwho.is/')
          .then((res) => res.json())
          .then((data) => {
            if (data.success) {
              setIpData({
                ip: data.ip,
                country: data.country || 'Unknown',
                isp: data.connection?.isp || data.connection?.org || 'Unknown',
                asn: data.connection?.asn ? `ASN ${data.connection.asn}` : 'Unknown',
                type: data.security?.vpn ? 'VPN Tunnel' : data.security?.proxy ? 'Proxy Server' : data.security?.tor ? 'Tor Relay' : data.security?.hosting ? 'Hosting / Datacenter IP' : 'Proxy / Anon Network',
              });
            }
          })
          .catch(() => {
            setIpData({
              ip: 'Undetected',
              country: 'Undetected',
              isp: 'Generic Virtual Network',
              asn: 'N/A',
              type: 'Secure VPN Connection',
            });
          });
      }
    }
  }, []);

  const handleRetest = async () => {
    setIsRetesting(true);
    
    // Clear the blocked flags in storage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vpn_blocked');
      sessionStorage.removeItem('vpn_blocked');
      sessionStorage.removeItem('vpn_checked_ip');
      sessionStorage.removeItem('vpn_checked_country');
      sessionStorage.removeItem('vpn_checked_isp');
      sessionStorage.removeItem('vpn_checked_asn');
      sessionStorage.removeItem('vpn_checked_type');
    }

    try {
      // Step 1: Query ipwho.is (Primary Check)
      const res1 = await fetch('https://ipwho.is/');
      const data1 = await res1.json();
      
      let isVpn = false;
      let reason = 'VPN / Proxy';

      if (data1.success) {
        const sec = data1.security;
        isVpn = !!(sec?.vpn || sec?.proxy || sec?.tor || sec?.anonymous || sec?.hosting);
        if (sec?.vpn) reason = 'Active VPN Tunnel';
        else if (sec?.proxy) reason = 'Proxy Server Connection';
        else if (sec?.tor) reason = 'Tor Exit Node / Relay';
        else if (sec?.hosting) reason = 'Hosting Provider / Datacenter Network';
        else if (sec?.anonymous) reason = 'Anonymous Routing Profile';

        if (isVpn) {
          // Re-cache details and stay blocked
          sessionStorage.setItem('vpn_blocked', 'true');
          localStorage.setItem('vpn_blocked', 'true');
          sessionStorage.setItem('vpn_checked_ip', data1.ip || '');
          sessionStorage.setItem('vpn_checked_country', data1.country || '');
          sessionStorage.setItem('vpn_checked_isp', data1.connection?.isp || data1.connection?.org || '');
          sessionStorage.setItem('vpn_checked_asn', data1.connection?.asn ? `ASN ${data1.connection.asn}` : '');
          sessionStorage.setItem('vpn_checked_type', reason);
          
          setIpData({
            ip: data1.ip,
            country: data1.country,
            isp: data1.connection?.isp || data1.connection?.org,
            asn: data1.connection?.asn ? `ASN ${data1.connection.asn}` : '',
            type: reason,
          });
          
          setTimeout(() => {
            setIsRetesting(false);
          }, 1200);
          return;
        }
      }

      // Step 2: Query freeipapi.com (Secondary Check for redundancy)
      const res2 = await fetch('https://freeipapi.com/api/json');
      const data2 = await res2.json();
      if (data2 && data2.isProxy === true) {
        sessionStorage.setItem('vpn_blocked', 'true');
        localStorage.setItem('vpn_blocked', 'true');
        sessionStorage.setItem('vpn_checked_ip', data2.ipAddress || '');
        sessionStorage.setItem('vpn_checked_country', data2.countryName || '');
        sessionStorage.setItem('vpn_checked_isp', 'Virtual Server Network');
        sessionStorage.setItem('vpn_checked_type', 'Secure Proxy Node');

        setIpData({
          ip: data2.ipAddress,
          country: data2.countryName,
          isp: 'Virtual Server Network',
          type: 'Secure Proxy Node',
        });
        
        setTimeout(() => {
          setIsRetesting(false);
        }, 1200);
        return;
      }

      // If both checks pass, it's clean! Redirect to homepage
      if (typeof window !== 'undefined') {
        localStorage.setItem('vpn_blocked', 'false');
        sessionStorage.setItem('vpn_blocked', 'false');
      }
      
      setTimeout(() => {
        setIsRetesting(false);
        router.push('/');
      }, 1000);

    } catch (err) {
      // In case of error, keep blocked as safety
      sessionStorage.setItem('vpn_blocked', 'true');
      localStorage.setItem('vpn_blocked', 'true');
      setTimeout(() => {
        setIsRetesting(false);
      }, 1000);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 selection:bg-red-500 selection:text-white" id="vpn-blocked-container">
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-950/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg bg-slate-900/40 border border-red-500/20 backdrop-blur-md rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden z-10 flex flex-col gap-6">
        
        {/* Border Pulse Glow */}
        <div className="absolute inset-0 border border-red-500/10 rounded-2xl pointer-events-none animate-pulse" />

        {/* Warning Badge & Header */}
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-red-950/60 border border-red-500/30 flex items-center justify-center text-red-500 mx-auto shadow-[0_0_20px_rgba(239,68,68,0.1)]">
            <ShieldAlert className="w-8 h-8 animate-bounce" />
          </div>
          
          <div className="space-y-1.5">
            <span className="text-[9px] font-black tracking-widest text-red-500 uppercase bg-red-950/50 px-2.5 py-1 rounded-full border border-red-900/40">
              ORBIT SHIELD: SECURITY BLOCKED
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white uppercase mt-2">
              Koneksi VPN / Proxy Terdeteksi
            </h1>
            <p className="text-[10px] sm:text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed">
              Orbit Cloud melarang pendaftaran dan penggunaan layanan melalui jalur VPN, Proxy, Tor, ataupun Hosting Virtual demi mencegah penyalahgunaan server.
            </p>
          </div>
        </div>

        {/* Audit Details */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3 font-mono text-[9px] sm:text-[10px]">
          <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Server className="w-3.5 h-3.5 text-red-400" />
            <span className="font-extrabold text-slate-300 uppercase tracking-wider">Identifikasi Jaringan Anda</span>
          </div>

          <div className="space-y-2 text-slate-400">
            <div className="flex justify-between items-center py-0.5 border-b border-slate-900">
              <span>ALAMAT IP</span>
              <span className="font-bold text-slate-200">{ipData?.ip || 'Memuat...'}</span>
            </div>
            <div className="flex justify-between items-center py-0.5 border-b border-slate-900">
              <span>NEGARA ASAL</span>
              <span className="font-bold text-slate-200">{ipData?.country || 'Memuat...'}</span>
            </div>
            <div className="flex justify-between items-center py-0.5 border-b border-slate-900">
              <span>PENYEDIA ISP</span>
              <span className="font-bold text-slate-200 truncate max-w-[200px]">{ipData?.isp || 'Memuat...'}</span>
            </div>
            <div className="flex justify-between items-center py-0.5 border-b border-slate-900">
              <span>KLASIFIKASI</span>
              <span className="font-bold text-red-400 bg-red-950/40 px-1.5 py-0.5 rounded border border-red-900/30 text-[9px]">
                {ipData?.type || 'TERDETEKSI VPN'}
              </span>
            </div>
          </div>
        </div>

        {/* Callouts */}
        <div className="space-y-2.5">
          <div className="flex gap-2.5 items-start p-3 bg-blue-950/20 border border-blue-900/30 rounded-xl">
            <Globe className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-extrabold text-blue-300 uppercase tracking-wide">Menggunakan VPN?</span>
              <span className="text-[9px] text-slate-400 leading-normal">Matikan aplikasi VPN, Proxy, atau add-on enkripsi browser Anda sekarang, lalu klik tombol uji ulang di bawah.</span>
            </div>
          </div>

          <div className="flex gap-2.5 items-start p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wide">Pencegahan Fraud & Spam</span>
              <span className="text-[9px] text-slate-400 leading-normal">Setiap alamat IP dipindai secara berkala. Melakukan manipulasi IP dapat berujung pada penutupan akun permanen.</span>
            </div>
          </div>
        </div>

        {/* Buttons / Actions */}
        <div className="space-y-2">
          <button
            onClick={handleRetest}
            disabled={isRetesting}
            className="w-full py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-950/40 disabled:text-red-800 disabled:border-red-900/20 text-white text-[10px] font-extrabold rounded-lg transition-all cursor-pointer shadow-md shadow-red-950/20 flex items-center justify-center gap-2 border border-red-500/20"
            id="retest-connection-btn"
          >
            {isRetesting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span className="uppercase tracking-widest">MEMINDAI JALUR KONEKSI...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="uppercase tracking-widest">UJI ULANG KONEKSI (RE-SCAN)</span>
              </>
            )}
          </button>
          
          <div className="flex items-center justify-center gap-1.5 text-slate-500 font-mono text-[8px] uppercase tracking-wider">
            <Lock className="w-3 h-3" />
            <span>Orbit Cloud Security Firewall v3.6</span>
          </div>
        </div>

      </div>
    </main>
  );
}
