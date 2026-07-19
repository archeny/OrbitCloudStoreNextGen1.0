/* by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getAuthenticatedUser } from '@/lib/auth';
import { sendServerCredentialsEmail } from '@/lib/gmail';

const PTERODACTYL_DOMAIN = 'https://public.stenly.org';
const PTERODACTYL_API_KEY = 'ptla_T0bbpXjb2Fn15L9yseqqLLL6sFhhVL346OInVfWzBis';

const PACKAGES_MAP: Record<string, {
  name: string;
  price: number;
  ram: number; // MB
  cpu: number; // %
  disk: number; // MB
  databases: number;
  ramStr: string;
  cpuStr: string;
  diskStr: string;
  isSamp?: boolean;
  maxPlayers?: number;
}> = {
  'lite-1': { name: 'Paket Hemat Lite', price: 3000, ram: 1024, cpu: 60, disk: 3072, databases: 1, ramStr: '1 GB', cpuStr: '60%', diskStr: '3 GB NVMe SSD' },
  'lite-2': { name: 'Paket Hemat Pro', price: 5000, ram: 2048, cpu: 100, disk: 5120, databases: 1, ramStr: '2 GB', cpuStr: '100%', diskStr: '5 GB NVMe SSD' },
  'starter-1': { name: 'Paket Starter Base', price: 8000, ram: 3072, cpu: 120, disk: 8192, databases: 2, ramStr: '3 GB', cpuStr: '120%', diskStr: '8 GB NVMe SSD' },
  'starter-2': { name: 'Paket Starter Max', price: 12000, ram: 4096, cpu: 150, disk: 10240, databases: 2, ramStr: '4 GB', cpuStr: '150%', diskStr: '10 GB NVMe SSD' },
  'premium-1': { name: 'Paket Bisnis Lite', price: 18000, ram: 6144, cpu: 200, disk: 15360, databases: 3, ramStr: '6 GB', cpuStr: '200%', diskStr: '15 GB NVMe SSD' },
  'premium-2': { name: 'Paket Bisnis Pro', price: 25000, ram: 8192, cpu: 250, disk: 20480, databases: 4, ramStr: '8 GB', cpuStr: '250%', diskStr: '20 GB NVMe SSD' },
  'premium-3': { name: 'Paket Ultimate Lite', price: 35000, ram: 12288, cpu: 300, disk: 30720, databases: 5, ramStr: '12 GB', cpuStr: '300%', diskStr: '30 GB NVMe SSD' },
  'premium-4': { name: 'Paket Ultimate Pro', price: 45000, ram: 16384, cpu: 400, disk: 40960, databases: 5, ramStr: '16 GB', cpuStr: '400%', diskStr: '40 GB NVMe SSD' },
  'ent-1': { name: 'Paket Extreme Core', price: 60000, ram: 24576, cpu: 500, disk: 51200, databases: 99, ramStr: '24 GB', cpuStr: '500%', diskStr: '50 GB NVMe SSD' },
  'ent-2': { name: 'Paket Enterprise VIP', price: 80000, ram: 32768, cpu: 600, disk: 81920, databases: 99, ramStr: '32 GB', cpuStr: '600%', diskStr: '80 GB NVMe SSD' },
  'ent-3': { name: 'Paket Infinite Power', price: 120000, ram: 65536, cpu: 800, disk: 122880, databases: 99, ramStr: '64 GB', cpuStr: '800%', diskStr: '120 GB NVMe SSD' },
  
  // SA-MP Linux Packages
  'samp-bronze': { name: 'SAMP Bronze Core', price: 25000, ram: 2048, cpu: 150, disk: 5120, databases: 2, ramStr: '2 GB', cpuStr: '150%', diskStr: '5 GB NVMe SSD', isSamp: true, maxPlayers: 100 },
  'samp-silver': { name: 'SAMP Silver Core', price: 45000, ram: 4096, cpu: 250, disk: 10240, databases: 3, ramStr: '4 GB', cpuStr: '250%', diskStr: '10 GB NVMe SSD', isSamp: true, maxPlayers: 200 },
  'samp-gold': { name: 'SAMP Gold High', price: 80000, ram: 8192, cpu: 350, disk: 20480, databases: 5, ramStr: '8 GB', cpuStr: '350%', diskStr: '20 GB NVMe SSD', isSamp: true, maxPlayers: 500 },
  'samp-platinum': { name: 'SAMP Platinum Ultimate', price: 150000, ram: 16384, cpu: 500, disk: 40960, databases: 5, ramStr: '16 GB', cpuStr: '500%', diskStr: '40 GB NVMe SSD', isSamp: true, maxPlayers: 1000 },
  'samp-extreme': { name: 'SAMP Extreme Host', price: 280000, ram: 32768, cpu: 800, disk: 81920, databases: 10, ramStr: '32 GB', cpuStr: '800%', diskStr: '80 GB NVMe SSD', isSamp: true, maxPlayers: 1000 },
};

const DOCKER_IMAGES: Record<string, string> = {
  '18': 'ghcr.io/parkervcp/yolks:nodejs_18',
  '20': 'ghcr.io/parkervcp/yolks:nodejs_20',
  '22': 'ghcr.io/parkervcp/yolks:nodejs_22',
  '24': 'ghcr.io/parkervcp/yolks:nodejs_24',
  '25': 'ghcr.io/parkervcp/yolks:nodejs_25',
};

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const sessionUser = await getAuthenticatedUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Sesi masuk kedaluwarsa atau tidak valid.' }, { status: 401 });
    }

    const body = await req.json();
    const { packageId, serverName, serverPassword, nodeVersion } = body;

    if (!packageId || !serverName) {
      return NextResponse.json({ error: 'Data formulir tidak lengkap.' }, { status: 400 });
    }

    const selectedPkg = PACKAGES_MAP[packageId];
    if (!selectedPkg) {
      return NextResponse.json({ error: 'Paket hosting tidak valid.' }, { status: 400 });
    }

    // Default Node version is 24 if not specified or not in list
    const chosenNode = DOCKER_IMAGES[nodeVersion] ? nodeVersion : '24';
    const dockerImage = DOCKER_IMAGES[chosenNode];

    // Fetch fresh user balance
    const [userRows]: any = await pool.execute(
      'SELECT id, balance, email, fullname, username, verified FROM users WHERE id = ?',
      [sessionUser.id]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const userData = userRows[0];
    if (userData.verified !== 1) {
      return NextResponse.json({ error: 'Akun Anda belum diverifikasi. Silakan lengkapi verifikasi KYC terlebih dahulu.' }, { status: 403 });
    }

    if (userData.balance < selectedPkg.price) {
      return NextResponse.json({ error: 'Saldo Anda tidak mencukupi untuk membeli paket ini. Silakan lakukan top-up terlebih dahulu.' }, { status: 400 });
    }

    const finalPassword = serverPassword || `OrbitPtero_${Math.random().toString(36).substring(2, 10)}!`;

    // 1. Search if email already has Pterodactyl user ID
    let pterodactylUserId: number | null = null;
    let finalPanelUsername = userData.username;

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
          finalPanelUsername = searchData.data[0].attributes.username;
        }
      }
    } catch (e) {
      console.error('Error searching pterodactyl user:', e);
    }

    // 2. If Pterodactyl user not found, create new user
    if (!pterodactylUserId) {
      const pteroUsername = `u_${userData.username.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Math.random().toString(36).substring(2, 6)}`;
      const fullnameParts = userData.fullname.split(' ');
      const firstName = fullnameParts[0] || 'Client';
      const lastName = fullnameParts.slice(1).join(' ') || 'OrbitCloud';

      try {
        const createUserRes = await fetch(`${PTERODACTYL_DOMAIN}/api/application/users`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: pteroUsername,
            email: userData.email,
            first_name: firstName,
            last_name: lastName,
            password: finalPassword
          })
        });

        if (!createUserRes.ok) {
          const errText = await createUserRes.text();
          console.error('Pterodactyl user creation failed:', errText);
          return NextResponse.json({ error: 'Gagal mendaftarkan akun di panel Pterodactyl.' }, { status: 500 });
        }

        const createUserData = await createUserRes.json();
        pterodactylUserId = createUserData.attributes.id;
        finalPanelUsername = createUserData.attributes.username;
      } catch (err: any) {
        console.error('Network error during Pterodactyl user creation:', err);
        return NextResponse.json({ error: 'Gagal terhubung ke Pterodactyl Panel API.' }, { status: 500 });
      }
    }

    // 3. Create Server on Pterodactyl
    let pteroServerId: number | null = null;
    let pteroServerUuid: string | null = null;

    try {
      const serverPayload = selectedPkg.isSamp ? {
        name: serverName,
        user: pterodactylUserId,
        egg: 16, // SA-MP Linux egg
        nest: 6, // SA-MP Nest ID
        docker_image: "ghcr.io/parkervcp/games:samp",
        startup: "./samp03svr",
        limits: {
          memory: selectedPkg.ram,
          swap: 0,
          disk: selectedPkg.disk,
          io: 500,
          cpu: selectedPkg.cpu
        },
        feature_limits: {
          databases: selectedPkg.databases,
          allocations: 1,
          backups: 1
        },
        environment: {
          MAX_PLAYERS: String(selectedPkg.maxPlayers || "100")
        },
        deploy: {
          locations: [1],
          dedicated_ip: false,
          port_range: []
        }
      } : {
        name: serverName,
        user: pterodactylUserId,
        egg: 15, // Bot Whatsapp egg
        nest: 5, // Nest ID
        docker_image: dockerImage,
        startup: "if [[ -d .git ]] && [[ {{AUTO_UPDATE}} == \"1\" ]]; then git pull; fi; if [[ ! -z ${NODE_PACKAGES} ]]; then /usr/local/bin/npm install ${NODE_PACKAGES}; fi; if [[ ! -z ${UNNODE_PACKAGES} ]]; then /usr/local/bin/npm uninstall ${UNNODE_PACKAGES}; fi; if [ -f /home/container/package.json ]; then /usr/local/bin/npm install; fi;  if [[ ! -z ${CUSTOM_ENVIRONMENT_VARIABLES} ]]; then      vars=$(echo ${CUSTOM_ENVIRONMENT_VARIABLES} | tr \";\" \"\\n\");      for line in $vars;     do export $line;     done fi;  /usr/local/bin/${CMD_RUN};",
        limits: {
          memory: selectedPkg.ram,
          swap: 0,
          disk: selectedPkg.disk,
          io: 500,
          cpu: selectedPkg.cpu
        },
        feature_limits: {
          databases: selectedPkg.databases,
          allocations: 1,
          backups: 1
        },
        environment: {
          GIT_ADDRESS: "",
          BRANCH: "",
          USERNAME: "",
          ACCESS_TOKEN: "",
          CMD_RUN: "node index.js"
        },
        deploy: {
          locations: [1],
          dedicated_ip: false,
          port_range: []
        }
      };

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
        console.error('Pterodactyl server creation failed:', errText);
        return NextResponse.json({ error: `Gagal membuat server: ${errText || 'Pihak panel menolak request'}` }, { status: 500 });
      }

      const createServerData = await createServerRes.json();
      pteroServerId = createServerData.attributes.id;
      pteroServerUuid = createServerData.attributes.uuid;
    } catch (err: any) {
      console.error('Network error during Pterodactyl server creation:', err);
      return NextResponse.json({ error: 'Gagal terhubung ke Pterodactyl Panel untuk membuat instans server.' }, { status: 500 });
    }

    // 4. Server creation was completely successful on panel. Deduct balance in local database
    await pool.execute(
      'UPDATE users SET balance = balance - ? WHERE id = ?',
      [selectedPkg.price, sessionUser.id]
    );

    // 5. Store server records in `user_servers`
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30-day active period

    await pool.execute(
      `INSERT INTO user_servers (
        user_id, server_name, pterodactyl_server_id, pterodactyl_server_uuid, 
        package_id, package_name, price, ram, cpu, disk, node_version, 
        panel_url, panel_username, panel_password, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sessionUser.id,
        serverName,
        pteroServerId,
        pteroServerUuid,
        packageId,
        selectedPkg.name,
        selectedPkg.price,
        selectedPkg.ramStr,
        selectedPkg.cpuStr,
        selectedPkg.diskStr,
        selectedPkg.isSamp ? 'samp' : chosenNode,
        PTERODACTYL_DOMAIN,
        finalPanelUsername,
        finalPassword,
        expiresAt
      ]
    );

    // 6. Push a user notification
    const notificationTitle = selectedPkg.isSamp ? 'Server Game SA-MP Berhasil Diaktifkan' : 'Server Bot Berhasil Diaktifkan';
    const notificationMsg = selectedPkg.isSamp 
      ? `Layanan game server SA-MP Linux Anda (${selectedPkg.name}) dengan server "${serverName}" telah berhasil diaktifkan. Kredensial panel dikirim ke email Anda.`
      : `Layanan hosting bot Node.js Anda (${selectedPkg.name}) dengan server "${serverName}" telah berhasil diaktifkan. Kredensial panel dikirim ke email Anda.`;
    await pool.execute(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [sessionUser.id, notificationTitle, notificationMsg, 'success']
    );

    // 7. Send confirmation email
    try {
      await sendServerCredentialsEmail(
        userData.email,
        userData.fullname,
        serverName,
        selectedPkg.name,
        selectedPkg.ramStr,
        selectedPkg.cpuStr,
        selectedPkg.diskStr,
        selectedPkg.isSamp ? 'samp' : chosenNode,
        PTERODACTYL_DOMAIN,
        finalPanelUsername,
        finalPassword
      );
    } catch (emailErr) {
      console.error('Email sending failed but server was fully created:', emailErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Server Pterodactyl berhasil dibuat secara otomatis!',
      credentials: {
        serverName,
        packageName: selectedPkg.name,
        ram: selectedPkg.ramStr,
        cpu: selectedPkg.cpuStr,
        disk: selectedPkg.diskStr,
        nodeVersion: chosenNode,
        panelUrl: PTERODACTYL_DOMAIN,
        panelUsername: finalPanelUsername,
        panelPassword: finalPassword,
        expiresAt: expiresAt.toISOString(),
      }
    });

  } catch (err: any) {
    console.error('Critical purchase-server error:', err);
    return NextResponse.json({ error: err.message || 'Terjadi kesalahan sistem internal.' }, { status: 500 });
  }
}
