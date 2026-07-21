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
  isSampWindows?: boolean;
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
  'samp-micro': { name: 'SAMP Micro Starter', price: 15000, ram: 1024, cpu: 100, disk: 3072, databases: 1, ramStr: '1 GB', cpuStr: '100%', diskStr: '3 GB NVMe SSD', isSamp: true, maxPlayers: 50 },
  'samp-bronze': { name: 'SAMP Bronze Core', price: 25000, ram: 2048, cpu: 150, disk: 5120, databases: 2, ramStr: '2 GB', cpuStr: '150%', diskStr: '5 GB NVMe SSD', isSamp: true, maxPlayers: 100 },
  'samp-silver': { name: 'SAMP Silver Core', price: 45000, ram: 4096, cpu: 250, disk: 10240, databases: 3, ramStr: '4 GB', cpuStr: '250%', diskStr: '10 GB NVMe SSD', isSamp: true, maxPlayers: 200 },
  'samp-gold': { name: 'SAMP Gold High', price: 80000, ram: 8192, cpu: 350, disk: 20480, databases: 5, ramStr: '8 GB', cpuStr: '350%', diskStr: '20 GB NVMe SSD', isSamp: true, maxPlayers: 500 },
  'samp-platinum': { name: 'SAMP Platinum Ultimate', price: 150000, ram: 16384, cpu: 500, disk: 40960, databases: 5, ramStr: '16 GB', cpuStr: '500%', diskStr: '40 GB NVMe SSD', isSamp: true, maxPlayers: 1000 },
  'samp-titan': { name: 'SAMP Titan Dedicated', price: 210000, ram: 24576, cpu: 650, disk: 61440, databases: 7, ramStr: '24 GB', cpuStr: '650%', diskStr: '60 GB NVMe SSD', isSamp: true, maxPlayers: 1000 },
  'samp-extreme': { name: 'SAMP Extreme Host', price: 280000, ram: 32768, cpu: 800, disk: 81920, databases: 10, ramStr: '32 GB', cpuStr: '800%', diskStr: '80 GB NVMe SSD', isSamp: true, maxPlayers: 1000 },
  'samp-infinity': { name: 'SAMP Infinity Supreme', price: 390000, ram: 65536, cpu: 1000, disk: 153600, databases: 20, ramStr: '64 GB', cpuStr: '1000%', diskStr: '150 GB NVMe SSD', isSamp: true, maxPlayers: 1000 },

  // SA-MP Windows Packages
  'samp-win-micro': { name: 'SAMP Win Micro Starter', price: 15000, ram: 1024, cpu: 100, disk: 3072, databases: 1, ramStr: '1 GB', cpuStr: '100%', diskStr: '3 GB NVMe SSD', isSampWindows: true, maxPlayers: 50 },
  'samp-win-bronze': { name: 'SAMP Win Bronze Core', price: 25000, ram: 2048, cpu: 150, disk: 5120, databases: 2, ramStr: '2 GB', cpuStr: '150%', diskStr: '5 GB NVMe SSD', isSampWindows: true, maxPlayers: 100 },
  'samp-win-silver': { name: 'SAMP Win Silver Core', price: 45000, ram: 4096, cpu: 250, disk: 10240, databases: 3, ramStr: '4 GB', cpuStr: '250%', diskStr: '10 GB NVMe SSD', isSampWindows: true, maxPlayers: 200 },
  'samp-win-gold': { name: 'SAMP Win Gold High', price: 80000, ram: 8192, cpu: 350, disk: 20480, databases: 5, ramStr: '8 GB', cpuStr: '350%', diskStr: '20 GB NVMe SSD', isSampWindows: true, maxPlayers: 500 },
  'samp-win-platinum': { name: 'SAMP Win Platinum Ultimate', price: 150000, ram: 16384, cpu: 500, disk: 40960, databases: 5, ramStr: '16 GB', cpuStr: '500%', diskStr: '40 GB NVMe SSD', isSampWindows: true, maxPlayers: 1000 },
  'samp-win-titan': { name: 'SAMP Win Titan Dedicated', price: 210000, ram: 24576, cpu: 650, disk: 61440, databases: 7, ramStr: '24 GB', cpuStr: '650%', diskStr: '60 GB NVMe SSD', isSampWindows: true, maxPlayers: 1000 },
  'samp-win-extreme': { name: 'SAMP Win Extreme Host', price: 280000, ram: 32768, cpu: 800, disk: 81920, databases: 10, ramStr: '32 GB', cpuStr: '800%', diskStr: '80 GB NVMe SSD', isSampWindows: true, maxPlayers: 1000 },
  'samp-win-infinity': { name: 'SAMP Win Infinity Supreme', price: 390000, ram: 65536, cpu: 1000, disk: 153600, databases: 20, ramStr: '64 GB', cpuStr: '1000%', diskStr: '150 GB NVMe SSD', isSampWindows: true, maxPlayers: 1000 },
};

const FREE_PACKAGES_MAP: Record<string, {
  name: string;
  priceCoins: number;
  ram: number;
  cpu: number;
  disk: number;
  databases: number;
  ramStr: string;
  cpuStr: string;
  diskStr: string;
  isSamp?: boolean;
  isSampWindows?: boolean;
  maxPlayers?: number;
}> = {
  'bot-starter': { name: 'Bot Node.js Starter (Free Tier)', priceCoins: 100, ram: 500, cpu: 40, disk: 5120, databases: 1, ramStr: '500 MB', cpuStr: '40%', diskStr: '5 GB' },
  'bot-pro': { name: 'Bot Node.js Premium (Free Tier)', priceCoins: 180, ram: 1024, cpu: 80, disk: 10240, databases: 1, ramStr: '1 GB', cpuStr: '80%', diskStr: '10 GB' },
  'samp-lite': { name: 'SAMP Linux Lite (Free Tier)', priceCoins: 120, ram: 512, cpu: 50, disk: 8192, databases: 1, ramStr: '512 MB', cpuStr: '50%', diskStr: '8 GB', isSamp: true, maxPlayers: 30 },
  'samp-ultimate': { name: 'SAMP Linux Ultimate (Free Tier)', priceCoins: 220, ram: 1536, cpu: 100, disk: 15360, databases: 1, ramStr: '1.5 GB', cpuStr: '100%', diskStr: '15 GB', isSamp: true, maxPlayers: 50 },
  'samp-windows': { name: 'SAMP Windows Edition (Free Tier)', priceCoins: 250, ram: 2048, cpu: 120, disk: 20480, databases: 1, ramStr: '2 GB', cpuStr: '120%', diskStr: '20 GB', isSampWindows: true, maxPlayers: 50 },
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

    const isFreeTier = !!FREE_PACKAGES_MAP[packageId];
    const selectedPkg = isFreeTier ? FREE_PACKAGES_MAP[packageId] : PACKAGES_MAP[packageId];
    if (!selectedPkg) {
      return NextResponse.json({ error: 'Paket hosting tidak valid.' }, { status: 400 });
    }

    const chosenNode = DOCKER_IMAGES[nodeVersion] ? nodeVersion : '24';
    const dockerImage = DOCKER_IMAGES[chosenNode];

    const [userRows]: any = await pool.execute(
      'SELECT id, balance, email, fullname, username, verified, coins FROM users WHERE id = ?',
      [sessionUser.id]
    );

    if (!userRows || userRows.length === 0) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan.' }, { status: 404 });
    }

    const userData = userRows[0];
    if (userData.verified !== 1) {
      return NextResponse.json({ error: 'Akun Anda belum diverifikasi. Silakan lengkapi verifikasi KYC terlebih dahulu.' }, { status: 403 });
    }

    if (isFreeTier) {
      if (userData.coins < (selectedPkg as any).priceCoins) {
        return NextResponse.json({ error: 'Koin Anda tidak mencukupi untuk membeli paket ini. Silakan kumpulkan koin rujukan terlebih dahulu.' }, { status: 400 });
      }
    } else {
      if (userData.balance < (selectedPkg as any).price) {
        return NextResponse.json({ error: 'Saldo Anda tidak mencukupi untuk membeli paket ini. Silakan lakukan top-up terlebih dahulu.' }, { status: 400 });
      }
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

    if (selectedPkg.isSamp) {
      try {
        const scriptPayload = {
          container: "ubuntu:16.04",
          entrypoint: "bash",
          script: "#!/bin/bash\nif grep -q '16.04' /etc/os-release; then\nsed -i -re 's/([a-z]{2}\\.)?archive.ubuntu.com|security.ubuntu.com/old-releases.ubuntu.com/g' /etc/apt/sources.list\nfi\napt -y update\napt -y --no-install-recommends install curl unzip ca-certificates lib32gcc1 lib32gcc-s1 lib32stdc++6 libc6-i386 g++-multilib || true\ncd /tmp\nDOWNLOAD_SUCCESS=false\nif curl -sSL -f -L -o samp.tar.gz https://files.catbox.moe/pfnnm3.gz; then\nDOWNLOAD_SUCCESS=true\nelif curl -sSL -f -L -o samp.tar.gz http://sa-mp.co.id/files/samp037svr_R2-2-1.tar.gz; then\nDOWNLOAD_SUCCESS=true\nfi\nif [ \"$DOWNLOAD_SUCCESS\" = false ]; then\nexit 1\nfi\nmkdir -p /mnt/server\ntar -xzvf samp.tar.gz -C /mnt/server/\ncp -r /mnt/server/samp03/* /mnt/server/ || true\nrm -rf /mnt/server/samp03/\ncd /mnt/server\nif [ -f \"server.cfg\" ]; then\nsed -i '3d' server.cfg || true\nif ! grep -q \"rcon_password\" server.cfg; then\necho \"rcon_password changemeplease\" >> server.cfg\nfi\nelse\ncat <<EOT > server.cfg\necho Server buatan OrbitCloud\nlanmode 0\nrcon_password changemeplease\nmaxplayers 20\nport 7777\nhostname SA-MP Server\ngamemode0 grandlarc 1\nfilterscripts base gl_actions gl_property gl_realtime\nannounce 0\nchatlogging 0\nweburl www.sa-mp.com\nonfoot_rate 40\nincar_rate 40\nweapon_rate 40\nstream_distance 300.0\nstream_rate 1000\nmaxnpc 0\nlogtimeformat [%H:%M:%S]\nlanguage English\nEOT\nfi\nchown -R root:root /mnt\nchmod +x /mnt/server/samp03svr || true\nexport HOME=/mnt/server"
        };
        await fetch(`${PTERODACTYL_DOMAIN}/api/application/nests/6/eggs/18/script`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(scriptPayload)
        });
      } catch (scriptErr) {
        console.error('Failed to pre-update SA-MP egg script:', scriptErr);
      }
    } else if (selectedPkg.isSampWindows) {
      try {
        const scriptPayload = {
          container: "ubuntu:16.04",
          entrypoint: "bash",
          script: "#!/bin/bash\napt -y update\napt -y --no-install-recommends install curl unzip lib32gcc1 ca-certificates\n\ncd /tmp\ncurl -fL -o samp.zip https://files.catbox.moe/xdjocq.zip\n\nmkdir -p /mnt/server\nunzip -o -d /mnt/server/ samp.zip\n\ncd /mnt/server\nchown -R root:root /mnt\nexport HOME=/mnt/server"
        };
        await fetch(`${PTERODACTYL_DOMAIN}/api/application/nests/6/eggs/19/script`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(scriptPayload)
        });
      } catch (scriptErr) {
        console.error('Failed to pre-update SA-MP Windows egg script:', scriptErr);
      }
    }

    try {
      let serverPayload;
      if (selectedPkg.isSamp) {
        serverPayload = {
          name: serverName,
          user: pterodactylUserId,
          egg: 18, // SA-MP Linux egg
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
        };
      } else if (selectedPkg.isSampWindows) {
        serverPayload = {
          name: serverName,
          user: pterodactylUserId,
          egg: 19, // SA-MP Windows egg
          nest: 6, // SA-MP Nest ID
          docker_image: "hcgcloud/pterodactyl-images:ubuntu-wine",
          startup: "wine64 ./samp-server.exe",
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
        };
      } else {
        serverPayload = {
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
    if (isFreeTier) {
      await pool.execute(
        'UPDATE users SET coins = coins - ? WHERE id = ?',
        [(selectedPkg as any).priceCoins, sessionUser.id]
      );
    } else {
      await pool.execute(
        'UPDATE users SET balance = balance - ? WHERE id = ?',
        [(selectedPkg as any).price, sessionUser.id]
      );
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (isFreeTier ? 28 : 30));

    const warrantyActiveUntil = new Date();
    warrantyActiveUntil.setDate(warrantyActiveUntil.getDate() + (isFreeTier ? 15 : 30));

    await pool.execute(
      `INSERT INTO user_servers (
        user_id, server_name, pterodactyl_server_id, pterodactyl_server_uuid, 
        package_id, package_name, price, ram, cpu, disk, node_version, 
        panel_url, panel_username, panel_password, expires_at, warranty_active_until, is_free_tier
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sessionUser.id,
        serverName,
        pteroServerId,
        pteroServerUuid,
        packageId,
        selectedPkg.name,
        isFreeTier ? 0 : (selectedPkg as any).price,
        selectedPkg.ramStr,
        selectedPkg.cpuStr,
        selectedPkg.diskStr,
        selectedPkg.isSamp ? 'samp' : (selectedPkg.isSampWindows ? 'samp-windows' : chosenNode),
        PTERODACTYL_DOMAIN,
        finalPanelUsername,
        finalPassword,
        expiresAt,
        warrantyActiveUntil,
        isFreeTier ? 1 : 0
      ]
    );

    const notificationTitle = isFreeTier
      ? 'Server Free Tier Berhasil Diaktifkan'
      : (selectedPkg.isSamp ? 'Server Game SA-MP Berhasil Diaktifkan' : (selectedPkg.isSampWindows ? 'Server Game SA-MP Windows Berhasil Diaktifkan' : 'Server Bot Berhasil Diaktifkan'));
    const notificationMsg = isFreeTier
      ? `Layanan server Free Tier Anda (${selectedPkg.name}) dengan nama "${serverName}" berhasil diaktifkan dengan koin. Kredensial panel dikirim ke email Anda.`
      : (selectedPkg.isSamp 
      ? `Layanan game server SA-MP Linux Anda (${selectedPkg.name}) dengan server "${serverName}" telah berhasil diaktifkan. Kredensial panel dikirim ke email Anda.`
      : selectedPkg.isSampWindows
      ? `Layanan game server SA-MP Windows Anda (${selectedPkg.name}) dengan server "${serverName}" telah berhasil diaktifkan. Kredensial panel dikirim ke email Anda.`
      : `Layanan hosting bot Node.js Anda (${selectedPkg.name}) dengan server "${serverName}" telah berhasil diaktifkan. Kredensial panel dikirim ke email Anda.`);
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
        selectedPkg.isSamp ? 'samp' : (selectedPkg.isSampWindows ? 'samp-windows' : chosenNode),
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
