/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function isCloudProvider(isp: string): boolean {
  const name = isp.toLowerCase();
  const cloudKeywords = [
    'amazon', 'aws', 'google cloud', 'gcp', 'microsoft', 'azure', 'digitalocean',
    'digital ocean', 'linode', 'ovh', 'hetzner', 'vultr', 'contabo', 'choopa',
    'leaseweb', 'zenlayer', 'packet', 'equinix', 'scaleway', 'm247', 'colocrossing',
    'nexusbytes', 'buyvm', 'hostinger', 'namesilo', 'namecheap', 'godaddy', 'bluehost',
    'interserver', 'shinjiru', 'liquidweb', 'i3d', 'singlehop', 'alibaba', 'datacamp',
    'cdn77', 'datapacket', 'quadranet', 'cogent', 'zayo', 'he.net', 'hurricane electric'
  ];
  return cloudKeywords.some(kw => name.includes(kw));
}

function isWhitelistedIsp(ispName: string): boolean {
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
    'telkomsel pt'
  ];
  return trustedKeywords.some(kw => name.includes(kw));
}

export async function GET(req: NextRequest) {
  try {
    let ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || '127.0.0.1';

    const via = req.headers.get('via');
    const proxyConnection = req.headers.get('proxy-connection');
    const xForwardedHost = req.headers.get('x-forwarded-host');

    if (
      ip === '127.0.0.1' ||
      ip === '::1' ||
      ip === '127.5.0.1' ||
      ip.startsWith('10.') ||
      ip.startsWith('192.168.') ||
      (ip.startsWith('172.') && parseInt(ip.split('.')[1]) >= 16 && parseInt(ip.split('.')[1]) <= 31)
    ) {
      return NextResponse.json({
        isVpn: false,
        ip,
        country: 'Localhost',
        isp: 'Internal network',
        type: 'None',
        asn: 'N/A'
      });
    }

    let isVpn = false;
    let detectedType = 'None';
    let country = 'Unknown';
    let isp = 'Unknown';
    let asn = 'N/A';

    if (via || proxyConnection || (xForwardedHost && xForwardedHost !== req.headers.get('host'))) {
      isVpn = true;
      detectedType = 'HTTP Proxy Header Detected';
    }

    try {
      const res = await fetch(`https://ipwho.is/${ip}?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success) {
          country = data.country || country;
          isp = data.connection?.isp || data.connection?.org || isp;
          asn = data.connection?.asn ? `ASN ${data.connection.asn}` : asn;

          const sec = data.security;
          if (sec && (sec.vpn || sec.proxy || sec.tor || sec.anonymous)) {
            isVpn = true;
            if (sec.vpn) detectedType = 'VPN Tunnel';
            else if (sec.proxy) detectedType = 'Proxy Server';
            else if (sec.tor) detectedType = 'Tor Exit Node';
            else if (sec.anonymous) detectedType = 'Anonymous Routing Profile';
          } else if (sec && sec.hosting) {
            if (isCloudProvider(isp)) {
              isVpn = true;
              detectedType = 'Commercial Hosting (VPN suspected)';
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }

    if (!isVpn) {
      try {
        const res = await fetch(`https://freeipapi.com/api/json/${ip}?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && (data.isProxy === true || data.isVpn === true)) {
            isVpn = true;
            detectedType = 'Secure Proxy/VPN Node';
          }
        }
      } catch (e) {
        console.error(e);
      }
    }

    if (!isVpn && isp) {
      const ispLower = isp.toLowerCase();
      const blacklistedKeywords = [
        'mullvad', 'nordvpn', 'expressvpn', 'surfshark', 'proton', 'windscribe', 
        'cyberghost', 'private internet access', 'vyprvpn', 'tunnelbear', 
        'hotspot shield', 'ipvanish', 'strongvpn', 'purevpn', 'zenmate', 'safervpn', 
        'ultrasurf', 'hola', 'hax', 'p3pt', 'm247', 'zenlayer', 'ovh', 'linode', 
        'digitalocean', 'vultr', 'hetzner', 'contabo', 'colocrossing', 'nexusbytes', 
        'buyvm', 'shinjiru', 'liquidweb', 'i3d', 'singlehop', 'datacamp', 'cdn77', 
        'datapacket', 'quadranet'
      ];
      const isKeywordBlocked = blacklistedKeywords.some(kw => ispLower.includes(kw));
      if (isKeywordBlocked) {
        isVpn = true;
        detectedType = 'Commercial Hosting (VPN suspected)';
      }
    }

    if (isVpn && isWhitelistedIsp(isp)) {
      isVpn = false;
      detectedType = 'None';
    }

    const apiFailed = isp === 'Unknown' && country === 'Unknown';

    return NextResponse.json({
      isVpn,
      ip,
      country,
      isp,
      type: detectedType,
      asn,
      apiFailed
    });
  } catch (err: any) {
    return NextResponse.json({
      isVpn: false,
      error: err.message
    });
  }
}
