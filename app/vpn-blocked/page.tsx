/* by Stenly */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, RefreshCw, Globe, ArrowRight } from 'lucide-react';

export default function VpnBlockedPage() {
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isRetesting, setIsRetesting] = useState<boolean>(false);
  const [ipData, setIpData] = useState<{
    ip?: string;
    country?: string;
    isp?: string;
    asn?: string;
    type?: string;
  } | null>(null);

  const runRealtimeCheck = useCallback(async (isManual = false) => {
    if (isManual) {
      setIsRetesting(true);
    }

    try {
      const timestamp = new Date().getTime();
      const response = await fetch(`/api/security/check-vpn?t=${timestamp}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Gagal memeriksa koneksi');
      }

      let data = await response.json();

      if (data.apiFailed) {
        try {
          const clientRes = await fetch(`https://ipwho.is/?t=${Date.now()}`, { cache: 'no-store' });
          if (clientRes.ok) {
            const clientData = await clientRes.json();
            if (clientData.success) {
              const isp = clientData.connection?.isp || clientData.connection?.org || '';
              const ispLower = isp.toLowerCase();
              const blacklistedKeywords = [
                'amazon', 'aws', 'google cloud', 'gcp', 'microsoft', 'azure', 'digitalocean',
                'digital ocean', 'linode', 'ovh', 'hetzner', 'vultr', 'contabo', 'choopa',
                'leaseweb', 'zenlayer', 'packet', 'equinix', 'scaleway', 'm247', 'colocrossing',
                'nexusbytes', 'buyvm', 'hostinger', 'namesilo', 'namecheap', 'godaddy', 'bluehost',
                'interserver', 'shinjiru', 'liquidweb', 'i3d', 'singlehop', 'alibaba', 'datacamp',
                'cdn77', 'datapacket', 'quadranet', 'cogent', 'zayo', 'he.net', 'hurricane electric',
                'mullvad', 'nordvpn', 'expressvpn', 'surfshark', 'proton', 'windscribe', 
                'cyberghost', 'private internet access', 'vyprvpn', 'tunnelbear', 
                'hotspot shield', 'ipvanish', 'strongvpn', 'purevpn', 'zenmate', 'safervpn', 
                'ultrasurf', 'hola', 'hax', 'p3pt', 'cloudflare warp', 'warp client', 'outline vpn',
                'shadowsocks', 'v2ray', 'trojan vpn', 'wireguard', 'openvpn', 'softether',
                'tor project', 'tor network', 'tor exit', 'hide.me', 'hidemyass', 'hma',
                'fastvpn', 'surfeasy', 'torguard', 'buffered vpn', 'vpnhub', 'betternet',
                'ivacy', 'privatevpn', 'astrill', 'trust.zone', 'vpn.asia', 'zenvpn',
                'slickvpn', 'perfect privacy', 'cactusvpn', 'ibvpn', 'smartvpn', 'bvpn',
                'zoogvpn', 'le vpn', 'vpnsure', 'hide ip', 'anonym', 'ghost Path', 'frootvpn',
                'vpnbook', 'ipredator', 'disconnect', 'securitykiss', 'itop vpn', 'turbo vpn',
                'melon vpn', 'thunder vpn', 'supervpn', 'psiphon', 'hola proxy', 'urban vpn'
              ];
              
              const isVpn = clientData.security?.vpn || clientData.security?.proxy || clientData.security?.tor || clientData.security?.anonymous || blacklistedKeywords.some(kw => ispLower.includes(kw));
              
              data = {
                isVpn: isVpn,
                ip: clientData.ip,
                country: clientData.country,
                isp: isp,
                asn: clientData.connection?.asn ? `ASN ${clientData.connection.asn}` : 'N/A',
                type: isVpn ? 'VPN/Proxy Detected (Client)' : 'None'
              };
            }
          }
        } catch (e) {
        }
      }

      if (data.isVpn) {
        sessionStorage.setItem('vpn_checked_ip', data.ip || 'Undetected');
        sessionStorage.setItem('vpn_checked_country', data.country || 'Undetected');
        sessionStorage.setItem('vpn_checked_isp', data.isp || 'Generic ISP');
        sessionStorage.setItem('vpn_checked_asn', data.asn || 'N/A');
        sessionStorage.setItem('vpn_checked_type', data.type || 'VPN Detected');
        sessionStorage.setItem('vpn_detected_realtime', 'true');

        setIpData({
          ip: data.ip,
          country: data.country,
          isp: data.isp,
          asn: data.asn,
          type: data.type
        });
        setIsChecking(false);
        setIsRetesting(false);
      } else {
        sessionStorage.removeItem('vpn_checked_ip');
        sessionStorage.removeItem('vpn_checked_country');
        sessionStorage.removeItem('vpn_checked_isp');
        sessionStorage.removeItem('vpn_checked_asn');
        sessionStorage.removeItem('vpn_checked_type');
        sessionStorage.removeItem('vpn_detected_realtime');
        
        window.location.replace('/');
      }
    } catch (err) {
      setIsChecking(false);
      setIsRetesting(false);
    }
  }, []);

  useEffect(() => {
    const cachedIp = sessionStorage.getItem('vpn_checked_ip');
    if (cachedIp) {
      setTimeout(() => {
        setIpData({
          ip: cachedIp,
          country: sessionStorage.getItem('vpn_checked_country') || 'Undetected',
          isp: sessionStorage.getItem('vpn_checked_isp') || 'Generic ISP',
          asn: sessionStorage.getItem('vpn_checked_asn') || 'N/A',
          type: sessionStorage.getItem('vpn_checked_type') || 'VPN Detected',
        });
        setIsChecking(false);
      }, 0);
    } else {
      setTimeout(() => {
        runRealtimeCheck(false);
      }, 0);
    }
  }, [runRealtimeCheck]);

  if (isChecking) {
    return (
      <div className="min-h-screen bg-[#fafafa] text-[#171717] flex flex-col items-center justify-center p-4 font-sans">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-4 h-4 text-[#171717] animate-spin" />
          <p className="text-[11px] font-medium text-slate-500 tracking-tight">
            Memverifikasi status koneksi...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#171717] flex flex-col items-center justify-center p-4 selection:bg-[#ff5b4f] selection:text-white font-sans" id="vpn-blocked-container">
      <div className="w-full max-w-sm bg-white rounded-xl p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_12px_rgba(0,0,0,0.03)] flex flex-col gap-5">
        
        <div className="flex flex-col gap-2">
          <div className="w-8 h-8 rounded-full bg-[#ff5b4f]/10 flex items-center justify-center text-[#ff5b4f] mb-1">
            <AlertCircle className="w-4 h-4" />
          </div>
          <h1 className="text-base font-bold text-[#171717] -tracking-[0.03em] leading-tight">
            Akses Terbatas
          </h1>
          <p className="text-[11px] text-slate-500 leading-normal">
            Layanan kami melarang pendaftaran atau penggunaan melalui jalur VPN, Proxy, atau Hosting guna menjaga stabilitas sistem dan integritas platform.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-4 font-mono text-[10px]">
          <div className="flex justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400 font-bold uppercase tracking-wider">IP Address</span>
            <span className="font-medium text-[#171717]">{ipData?.ip || 'Undetected'}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400 font-bold uppercase tracking-wider">Negara</span>
            <span className="font-medium text-[#171717]">{ipData?.country || 'Undetected'}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400 font-bold uppercase tracking-wider">Provider ISP</span>
            <span className="font-medium text-[#171717] truncate max-w-[150px]">{ipData?.isp || 'Undetected'}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400 font-bold uppercase tracking-wider">Deteksi</span>
            <span className="font-bold text-[#ff5b4f] uppercase tracking-wide">
              {ipData?.type || 'VPN Detected'}
            </span>
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg p-3 flex gap-2.5 items-start">
          <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-500 leading-normal">
            Silakan matikan VPN, Proxy, atau ekstensi routing anonim pada perangkat Anda, lalu klik tombol uji ulang di bawah ini.
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => runRealtimeCheck(true)}
            disabled={isRetesting}
            className="w-full py-2.5 bg-[#171717] hover:bg-[#2c2c2c] disabled:bg-slate-100 disabled:text-slate-400 text-white text-[11px] font-bold rounded-full transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            id="retest-connection-btn"
          >
            {isRetesting ? (
              <>
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Memeriksa Jalur...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3 h-3" />
                <span>Uji Ulang Koneksi</span>
              </>
            )}
          </button>
        </div>

      </div>
    </main>
  );
}
