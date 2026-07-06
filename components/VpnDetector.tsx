/* by Stenly */
'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface VpnDetectorProps {
  children: React.ReactNode;
}

export default function VpnDetector({ children }: VpnDetectorProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isBlocked, setIsBlocked] = useState<boolean>(false);

  useEffect(() => {
    if (pathname === '/vpn-blocked') {
      Promise.resolve().then(() => {
        setIsChecking(false);
        setIsBlocked(false);
      });
      return;
    }

    let active = true;

    const checkVpn = async () => {
      try {
        const response = await fetch('/api/security/check-vpn', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Gagal memeriksa koneksi');
        }

        const data = await response.json();
        if (!active) return;

        if (data.isVpn) {
          sessionStorage.setItem('vpn_checked_ip', data.ip || 'Undetected');
          sessionStorage.setItem('vpn_checked_country', data.country || 'Undetected');
          sessionStorage.setItem('vpn_checked_isp', data.isp || 'Generic ISP');
          sessionStorage.setItem('vpn_checked_asn', data.asn || 'N/A');
          sessionStorage.setItem('vpn_checked_type', data.type || 'VPN Detected');
          sessionStorage.setItem('vpn_detected_realtime', 'true');

          Promise.resolve().then(() => {
            setIsBlocked(true);
            setIsChecking(false);
          });
          router.replace('/vpn-blocked');
        } else {
          sessionStorage.removeItem('vpn_checked_ip');
          sessionStorage.removeItem('vpn_checked_country');
          sessionStorage.removeItem('vpn_checked_isp');
          sessionStorage.removeItem('vpn_checked_asn');
          sessionStorage.removeItem('vpn_checked_type');
          sessionStorage.removeItem('vpn_detected_realtime');

          Promise.resolve().then(() => {
            setIsBlocked(false);
            setIsChecking(false);
          });
        }
      } catch (error) {
        if (!active) return;
        Promise.resolve().then(() => {
          setIsBlocked(false);
          setIsChecking(false);
        });
      }
    };

    checkVpn();

    return () => {
      active = false;
    };
  }, [pathname, router]);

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

  if (isBlocked && pathname !== '/vpn-blocked') {
    return (
      <div className="fixed inset-0 z-[99999] bg-[#ffffff] flex items-center justify-center" id="vpn-blocked-redirection">
        <Loader2 className="w-5 h-5 animate-spin text-[#171717]" />
      </div>
    );
  }

  return <>{children}</>;
}
