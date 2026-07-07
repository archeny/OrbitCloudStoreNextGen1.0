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
    'cdn77', 'datapacket', 'quadranet', 'cogent', 'zayo', 'he.net', 'hurricane electric',
    'fastly', 'cloudflare', 'akamai', 'limelight', 'stackpath', 'edgecast', 'sucuri',
    'incapsula', 'imperva', 'penta80', 'gcore', 'g-core', 'hostkey', 'iweb', 'ovhcloud',
    'leaseweb', 'softlayer', 'ibm', 'oracle', 'oci', 'salesforce', 'terremark', 'rackspace',
    'milestone', 'cherryservers', 'webnx', 'constant', 'kamatera', 'leland', 'netactuate',
    'psychz', 'fdc servers', 'fdcservers', 'sharktech', 'velocity', 'webazilla', 'host1plus',
    'servers.com', 'servermania', 'pebble', 'vps', 'rdp', 'hosting', 'datacenter', 'data center',
    'telepoint', 'evoluso', 'bgp', 'as-', 'transit', 'backbone', 'wholesale', 'colocation'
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
    'telkomsel pt',
    'telkom indones',
    'im3',
    'mentari',
    'simpatik',
    'kartu halo',
    'smart telecom'
  ];
  return trustedKeywords.some(kw => name.includes(kw));
}

function isAppDeliveryInfrastructure(ispName: string): boolean {
  if (!ispName) return false;
  const name = ispName.toLowerCase();
  
  // CDN / Hosting infrastructure of the application itself.
  // We must never block requests whose ISP is identified as our own hosting/delivery platform
  // because that indicates a proxy/headers misconfiguration (resolved the server/CDN IP instead of the client IP).
  const infrastructureKeywords = [
    'cloudflare', 
    'google llc',
    'google cloud',
    'gcp',
    'google inc.',
    'fastly',
    'akamai',
    'varnish',
    'nginx'
  ];
  
  // Keep "cloudflare warp" or similar consumer VPNs blockable
  if (name.includes('cloudflare warp') || name.includes('warp client')) {
    return false;
  }
  
  return infrastructureKeywords.some(kw => name.includes(kw));
}

export async function GET(req: NextRequest) {
  try {
    let ip = 
      req.headers.get('cf-connecting-ip')?.trim() || 
      req.headers.get('true-client-ip')?.trim() || 
      req.headers.get('x-client-ip')?.trim() || 
      req.headers.get('x-real-ip')?.trim() || 
      (req as any).ip?.trim() ||
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
      '127.0.0.1';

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
      console.error('IPWHO error:', e);
    }

    if (!isVpn) {
      try {
        const apiKey = process.env.PROXYCHECK_API_KEY || '';
        const url = `https://proxycheck.io/v2/${ip}?vpn=1&asn=1&key=${apiKey}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.status === 'ok' && data[ip]) {
            const ipInfo = data[ip];
            
            if (country === 'Unknown' && ipInfo.country) country = ipInfo.country;
            if (isp === 'Unknown' && ipInfo.provider) isp = ipInfo.provider;
            if (asn === 'N/A' && ipInfo.asn) asn = ipInfo.asn;

            if (ipInfo.proxy === 'yes') {
              isVpn = true;
              detectedType = ipInfo.type ? `ProxyCheck: ${ipInfo.type}` : 'ProxyCheck VPN/Proxy';
            }
          }
        }
      } catch (e) {
        console.error('ProxyCheck error:', e);
      }
    }

    if (!isVpn) {
      try {
        const res = await fetch(`https://api.ipapi.is/?ip=${ip}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data) {
            if (country === 'Unknown' && data.location?.country) country = data.location.country;
            if (isp === 'Unknown' && data.company?.name) isp = data.company.name;
            if (asn === 'N/A' && data.asn?.asn) asn = `ASN ${data.asn.asn}`;

            if (data.is_vpn || data.is_proxy || data.is_tor) {
              isVpn = true;
              if (data.is_vpn) detectedType = 'IPApi.is VPN';
              else if (data.is_proxy) detectedType = 'IPApi.is Proxy';
              else if (data.is_tor) detectedType = 'IPApi.is Tor';
            } else if (data.company?.type === 'hosting' || data.company?.type === 'datacenter') {
              if (isCloudProvider(isp || '')) {
                isVpn = true;
                detectedType = 'IPApi.is Datacenter IP';
              }
            }
          }
        }
      } catch (e) {
        console.error('IPApi.is error:', e);
      }
    }

    if (!isVpn) {
      try {
        const contactEmail = process.env.GETIPINTEL_CONTACT || '183968788+glarceny@users.noreply.github.com';
        const res = await fetch(`http://getipintel.net/better.php?ip=${ip}&contact=${encodeURIComponent(contactEmail)}&flags=f`, { cache: 'no-store' });
        if (res.ok) {
          const scoreText = await res.text();
          const score = parseFloat(scoreText);
          if (!isNaN(score) && score >= 0.98) {
            isVpn = true;
            detectedType = `GetIPIntel Probability Score: ${(score * 100).toFixed(0)}%`;
          }
        }
      } catch (e) {
        console.error('GetIPIntel error:', e);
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
        'datapacket', 'quadranet', 'cloudflare warp', 'warp client', 'outline vpn',
        'shadowsocks', 'v2ray', 'trojan vpn', 'wireguard', 'openvpn', 'softether',
        'tor project', 'tor network', 'tor exit', 'hide.me', 'hidemyass', 'hma',
        'fastvpn', 'surfeasy', 'torguard', 'buffered vpn', 'vpnhub', 'betternet',
        'ivacy', 'privatevpn', 'astrill', 'trust.zone', 'vpn.asia', 'zenvpn',
        'slickvpn', 'perfect privacy', 'cactusvpn', 'ibvpn', 'smartvpn', 'bvpn',
        'zoogvpn', 'le vpn', 'vpnsure', 'hide ip', 'anonym', 'ghost Path', 'frootvpn',
        'vpnbook', 'ipredator', 'disconnect', 'securitykiss', 'itop vpn', 'turbo vpn',
        'melon vpn', 'thunder vpn', 'supervpn', 'psiphon', 'hola proxy', 'urban vpn'
      ];
      const isKeywordBlocked = blacklistedKeywords.some(kw => ispLower.includes(kw));
      if (isKeywordBlocked) {
        isVpn = true;
        detectedType = 'Heuristic Cloud/VPN ISP Signature';
      }
    }

    if (isVpn && (isWhitelistedIsp(isp) || isAppDeliveryInfrastructure(isp))) {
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
