/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';

const PTERODACTYL_DOMAIN = 'https://public.stenly.org';
const PTERODACTYL_API_KEY = 'ptla_T0bbpXjb2Fn15L9yseqqLLL6sFhhVL346OInVfWzBis';

const DOCKER_IMAGES: Record<string, string> = {
  '18': 'ghcr.io/parkervcp/yolks:nodejs_18',
  '20': 'ghcr.io/parkervcp/yolks:nodejs_20',
  '22': 'ghcr.io/parkervcp/yolks:nodejs_22',
  '24': 'ghcr.io/parkervcp/yolks:nodejs_24',
  '25': 'ghcr.io/parkervcp/yolks:nodejs_25',
};

const PACKAGES_MAP: Record<string, any> = {
  'lite-1': { databases: 1 },
  'lite-2': { databases: 1 },
  'starter-1': { databases: 2 },
  'starter-2': { databases: 2 },
  'premium-1': { databases: 3 },
  'premium-2': { databases: 4 },
  'premium-3': { databases: 5 },
  'premium-4': { databases: 5 },
  'ent-1': { databases: 99 },
  'ent-2': { databases: 99 },
  'ent-3': { databases: 99 },
  'samp-micro': { databases: 1, maxPlayers: 50 },
  'samp-bronze': { databases: 2, maxPlayers: 100 },
  'samp-silver': { databases: 3, maxPlayers: 200 },
  'samp-gold': { databases: 5, maxPlayers: 500 },
  'samp-platinum': { databases: 5, maxPlayers: 1000 },
  'samp-titan': { databases: 7, maxPlayers: 1000 },
  'samp-extreme': { databases: 10, maxPlayers: 1000 },
  'samp-infinity': { databases: 20, maxPlayers: 1000 },
  'samp-win-micro': { databases: 1, maxPlayers: 50 },
  'samp-win-bronze': { databases: 2, maxPlayers: 100 },
  'samp-win-silver': { databases: 3, maxPlayers: 200 },
  'samp-win-gold': { databases: 5, maxPlayers: 500 },
  'samp-win-platinum': { databases: 5, maxPlayers: 1000 },
  'samp-win-titan': { databases: 7, maxPlayers: 1000 },
  'samp-win-extreme': { databases: 10, maxPlayers: 1000 },
  'samp-win-infinity': { databases: 20, maxPlayers: 1000 },
};

function parseMemory(ramStr: string) {
  const num = parseInt(ramStr.replace(/[^0-9]/g, ''));
  if (ramStr.toLowerCase().includes('gb')) return num * 1024;
  return num;
}

function parseDisk(diskStr: string) {
  const num = parseInt(diskStr.replace(/[^0-9]/g, ''));
  if (diskStr.toLowerCase().includes('gb')) return num * 1024;
  return num;
}

function parseCpu(cpuStr: string) {
  return parseInt(cpuStr.replace(/[^0-9]/g, ''));
}

export async function POST(req: NextRequest) {
  try {
    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Sesi masuk kedaluwarsa atau tidak valid.' }, { status: 401 });
    }

    const { serverId } = await req.json();
    if (!serverId) {
      return NextResponse.json({ error: 'ID Server tidak valid.' }, { status: 400 });
    }

    const [serverRows]: any = await pool.execute(
      'SELECT * FROM user_servers WHERE id = ? AND user_id = ?',
      [serverId, sessionUser.id]
    );

    if (!serverRows || serverRows.length === 0) {
      return NextResponse.json({ error: 'Server tidak ditemukan.' }, { status: 404 });
    }

    const srv = serverRows[0];
    const isFree = srv.is_free_tier === 1;
    const maxClaims = isFree ? 3 : 5;

    if (srv.warranty_claims >= maxClaims) {
      return NextResponse.json({ error: `Batas klaim garansi (${maxClaims} kali) sudah habis untuk produk ini.` }, { status: 400 });
    }

    const createdDate = new Date(srv.created_at);
    const defaultDays = isFree ? 15 : 30;
    const expiryDate = srv.warranty_active_until ? new Date(srv.warranty_active_until) : new Date(createdDate.getTime() + (defaultDays * 24 * 60 * 60 * 1000));

    if (expiryDate < new Date()) {
      return NextResponse.json({ error: `Masa garansi (${defaultDays} hari) telah kedaluwarsa.` }, { status: 400 });
    }

    if (srv.pterodactyl_server_id) {
      try {
        await fetch(`${PTERODACTYL_DOMAIN}/api/application/servers/${srv.pterodactyl_server_id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
            'Accept': 'application/json'
          }
        });
      } catch (e) {
        console.error('Failed to delete old server', e);
      }
    }

    const [userRows]: any = await pool.execute('SELECT email, username, fullname FROM users WHERE id = ?', [sessionUser.id]);
    const userData = userRows[0];
    
    let pterodactylUserId: number | null = null;
    try {
      const searchRes = await fetch(`${PTERODACTYL_DOMAIN}/api/application/users?filter[email]=${encodeURIComponent(userData.email)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        if (searchData.data && searchData.data.length > 0) {
          pterodactylUserId = searchData.data[0].attributes.id;
        }
      }
    } catch (e) {
      console.error(e);
    }

    if (!pterodactylUserId) {
      return NextResponse.json({ error: 'Akun Pterodactyl tidak ditemukan, gagal mengklaim garansi.' }, { status: 500 });
    }

    const memLimit = parseMemory(srv.ram);
    const cpuLimit = parseCpu(srv.cpu);
    const diskLimit = parseDisk(srv.disk);
    const isSamp = srv.node_version === 'samp';
    const isSampWindows = srv.node_version === 'samp-windows';
    const pkgExtra = PACKAGES_MAP[srv.package_id] || { databases: 1, maxPlayers: 100 };
    const dockerImage = DOCKER_IMAGES[srv.node_version] || 'ghcr.io/parkervcp/yolks:nodejs_24';

    let serverPayload;
    if (isSamp) {
      serverPayload = {
        name: srv.server_name,
        user: pterodactylUserId,
        egg: 18,
        nest: 6,
        docker_image: "ghcr.io/parkervcp/games:samp",
        startup: "./samp03svr",
        limits: { memory: memLimit, swap: 0, disk: diskLimit, io: 500, cpu: cpuLimit },
        feature_limits: { databases: pkgExtra.databases, allocations: 1, backups: 1 },
        environment: { MAX_PLAYERS: String(pkgExtra.maxPlayers || "100") },
        deploy: { locations: [1], dedicated_ip: false, port_range: [] }
      };
    } else if (isSampWindows) {
      serverPayload = {
        name: srv.server_name,
        user: pterodactylUserId,
        egg: 19,
        nest: 6,
        docker_image: "hcgcloud/pterodactyl-images:ubuntu-wine",
        startup: "wine64 ./samp-server.exe",
        limits: { memory: memLimit, swap: 0, disk: diskLimit, io: 500, cpu: cpuLimit },
        feature_limits: { databases: pkgExtra.databases, allocations: 1, backups: 1 },
        environment: { MAX_PLAYERS: String(pkgExtra.maxPlayers || "100") },
        deploy: { locations: [1], dedicated_ip: false, port_range: [] }
      };
    } else {
      serverPayload = {
        name: srv.server_name,
        user: pterodactylUserId,
        egg: 15,
        nest: 5,
        docker_image: dockerImage,
        startup: "if [[ -d .git ]] && [[ {{AUTO_UPDATE}} == \"1\" ]]; then git pull; fi; if [[ ! -z ${NODE_PACKAGES} ]]; then /usr/local/bin/npm install ${NODE_PACKAGES}; fi; if [[ ! -z ${UNNODE_PACKAGES} ]]; then /usr/local/bin/npm uninstall ${UNNODE_PACKAGES}; fi; if [ -f /home/container/package.json ]; then /usr/local/bin/npm install; fi;  if [[ ! -z ${CUSTOM_ENVIRONMENT_VARIABLES} ]]; then      vars=$(echo ${CUSTOM_ENVIRONMENT_VARIABLES} | tr \";\" \"\\n\");      for line in $vars;     do export $line;     done fi;  /usr/local/bin/${CMD_RUN};",
        limits: { memory: memLimit, swap: 0, disk: diskLimit, io: 500, cpu: cpuLimit },
        feature_limits: { databases: pkgExtra.databases, allocations: 1, backups: 1 },
        environment: { GIT_ADDRESS: "", BRANCH: "", USERNAME: "", ACCESS_TOKEN: "", CMD_RUN: "node index.js" },
        deploy: { locations: [1], dedicated_ip: false, port_range: [] }
      };
    }

    const createServerRes = await fetch(`${PTERODACTYL_DOMAIN}/api/application/servers`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(serverPayload)
    });

    if (!createServerRes.ok) {
      const errText = await createServerRes.text();
      return NextResponse.json({ error: `Gagal membuat ulang server: ${errText}` }, { status: 500 });
    }

    const createServerData = await createServerRes.json();
    const newPteroServerId = createServerData.attributes.id;
    const newPteroServerUuid = createServerData.attributes.uuid;

    await pool.execute(
      'UPDATE user_servers SET pterodactyl_server_id = ?, pterodactyl_server_uuid = ?, warranty_claims = warranty_claims + 1, updated_at = NOW() WHERE id = ?',
      [newPteroServerId, newPteroServerUuid, srv.id]
    );

    const [updatedServerRows]: any = await pool.execute(
      'SELECT * FROM user_servers WHERE id = ?',
      [srv.id]
    );
    const updatedSrv = updatedServerRows[0];

    const remainingClaims = (srv.is_free_tier === 1 ? 3 : 5) - 1 - srv.warranty_claims;

    await pool.execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [sessionUser.id, 'Garansi Server Diklaim', `Anda telah berhasil mengklaim garansi untuk server "${srv.server_name}". Server baru telah dibuat. (Sisa klaim: ${remainingClaims})`, 'success']
    );

    return NextResponse.json({ 
      success: true, 
      message: `Garansi berhasil diklaim, server telah diperbarui. Silakan login ke panel dengan username: ${srv.panel_username} dan password Anda sebelumnya.`,
      server: updatedSrv
    });
  } catch (err: any) {
    console.error('Warranty claim error:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan sistem internal.' }, { status: 500 });
  }
}
