/* by Stenly */
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function isWhitelistedIsp(ispName: string): boolean {
  if (!ispName) return false;
  const name = ispName.toLowerCase();
  const trustedKeywords = [
    'telekomunikasi selular', 'telkomsel', 'telekomunikasi indonesia', 'indihome',
    'indosat', 'ooredoo', 'xl axiata', 'link net', 'first media', 'biznet',
    'smartfren', 'hutchison 3', 'hutchison tri', 'tri indonesia', 'axis',
    'myrepublic', 'cyberindo aditama', 'cbn', 'republic', 'xl axiata pt',
    'indosat pt', 'smartfren telecom', 'telkomsel pt', 'telkom indones',
    'im3', 'mentari', 'simpatik', 'kartu halo', 'smart telecom'
  ];
  return trustedKeywords.some(kw => name.includes(kw));
}

function isAppDeliveryInfrastructure(ispName: string): boolean {
  if (!ispName) return false;
  const name = ispName.toLowerCase();
  const infrastructureKeywords = [
    'cloudflare', 'google llc', 'google cloud', 'gcp', 'google inc.',
    'fastly', 'akamai', 'varnish', 'nginx'
  ];
  if (name.includes('cloudflare warp') || name.includes('warp client')) {
    return false;
  }
  return infrastructureKeywords.some(kw => name.includes(kw));
}

interface VpnDetectorProps {
  children: React.ReactNode;
}

export default function VpnDetector({ children }: VpnDetectorProps) {
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const checkDone = useRef(false);

  useEffect(() => {
    if (pathname === '/vpn-blocked') {
      setTimeout(() => {
        setIsChecking(false);
      }, 0);
      return;
    }

    const checkVpn = async () => {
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
                
                let isVpn = clientData.security?.vpn || clientData.security?.proxy || clientData.security?.tor || clientData.security?.anonymous || blacklistedKeywords.some(kw => ispLower.includes(kw));
                
                if (isVpn && (isWhitelistedIsp(isp) || isAppDeliveryInfrastructure(isp))) {
                  isVpn = false;
                }
                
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
          
          window.location.replace('/vpn-blocked');
        } else {
          sessionStorage.removeItem('vpn_checked_ip');
          sessionStorage.removeItem('vpn_checked_country');
          sessionStorage.removeItem('vpn_checked_isp');
          sessionStorage.removeItem('vpn_checked_asn');
          sessionStorage.removeItem('vpn_checked_type');
          sessionStorage.removeItem('vpn_detected_realtime');
          
          setIsChecking(false);
        }
      } catch (error) {
        setIsChecking(false);
      }
    };

    if (!checkDone.current) {
      checkDone.current = true;
      checkVpn();
    } else {
      setIsChecking(false);
    }
  }, [pathname]);

  if (isChecking && pathname !== '/vpn-blocked') {
    return (
      <div className="fixed inset-0 z-[99999] bg-[#ffffff] flex flex-col items-center justify-center font-sans p-6" id="vpn-scanning-loader">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-5 h-5 text-[#171717] animate-spin" />
          <p className="text-[11px] font-medium text-[#171717] tracking-tight">
            Memverifikasi keamanan koneksi...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
