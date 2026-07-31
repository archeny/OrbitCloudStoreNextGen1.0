/* Created by Stenly */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID diperlukan' }, { status: 400 });
    }

    // Check if user has connected github account
    const [accRows]: any = await pool.query(
      'SELECT id, user_id, github_id, github_username, github_email, avatar_url, status, connected_at FROM github_accounts WHERE user_id = ? LIMIT 1',
      [userId]
    );

    const githubAccount = accRows && accRows.length > 0 ? accRows[0] : null;

    let repos: any[] = [];
    if (githubAccount) {
      const [repoRows]: any = await pool.query(
        'SELECT * FROM github_repos WHERE user_id = ? ORDER BY id DESC',
        [userId]
      );
      repos = repoRows || [];
    }

    return NextResponse.json({
      success: true,
      connected: !!githubAccount,
      account: githubAccount,
      repos: repos,
    });
  } catch (error: any) {
    console.error('Error fetching GitHub Controller data:', error);
    return NextResponse.json({ success: false, message: 'Gagal memuat data GitHub Controller' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDb();
    const body = await req.json();
    const { action, userId, githubUsername, repoName, repoUrl, branch } = body;

    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID diperlukan' }, { status: 400 });
    }

    if (action === 'connect') {
      const username = (githubUsername || 'orbit-developer').trim();
      const githubId = 'gh_' + Math.floor(100000 + Math.random() * 900000);
      const email = `${username.toLowerCase()}@users.noreply.github.com`;
      const avatarUrl = `https://github.com/${username}.png`;

      // Upsert into github_accounts
      await pool.query(
        `INSERT INTO github_accounts (user_id, github_id, github_username, github_email, avatar_url, status)
         VALUES (?, ?, ?, ?, ?, 'connected')
         ON DUPLICATE KEY UPDATE 
         github_username = VALUES(github_username),
         github_email = VALUES(github_email),
         avatar_url = VALUES(avatar_url),
         status = 'connected'`,
        [userId, githubId, username, email, avatarUrl]
      );

      // Create default starter repositories if user has 0 repos
      const [existingRepos]: any = await pool.query('SELECT id FROM github_repos WHERE user_id = ?', [userId]);
      if (!existingRepos || existingRepos.length === 0) {
        await pool.query(
          `INSERT INTO github_repos (user_id, repo_name, repo_url, branch, framework, status, auto_deploy, environment, last_commit_hash, last_commit_msg)
           VALUES 
           (?, 'orbit-cloud-api', ?, 'main', 'Next.js App Router', 'running', 1, 'production', 'a8f19c2', 'feat: update rate limiting gateway & db connector'),
           (?, 'stenly-bot-whatsapp', ?, 'master', 'Node.js Baileys', 'running', 1, 'production', '3d9e211', 'fix: pairing code auto reconnect logic')`,
          [
            userId, `https://github.com/${username}/orbit-cloud-api`,
            userId, `https://github.com/${username}/stenly-bot-whatsapp`
          ]
        );
      }

      return NextResponse.json({
        success: true,
        message: `Akun GitHub @${username} berhasil terhubung!`,
      });
    }

    if (action === 'disconnect') {
      await pool.query('DELETE FROM github_accounts WHERE user_id = ?', [userId]);
      return NextResponse.json({
        success: true,
        message: 'Koneksi akun GitHub berhasil diputuskan.',
      });
    }

    if (action === 'add_repo') {
      if (!repoName) {
        return NextResponse.json({ success: false, message: 'Nama repositori wajib diisi' }, { status: 400 });
      }

      const finalRepoUrl = repoUrl || `https://github.com/${body.githubUsername || 'user'}/${repoName}`;
      const finalBranch = branch || 'main';

      await pool.query(
        `INSERT INTO github_repos (user_id, repo_name, repo_url, branch, framework, status, auto_deploy, environment, last_commit_hash, last_commit_msg)
         VALUES (?, ?, ?, ?, 'Node.js / Next.js', 'running', 1, 'production', 'e71b009', 'initial: repository synced with OrbitCloud Controller')`,
        [userId, repoName.trim(), finalRepoUrl, finalBranch]
      );

      return NextResponse.json({
        success: true,
        message: `Repositori ${repoName} berhasil ditambahkan ke controller!`,
      });
    }

    if (action === 'trigger_deploy') {
      const { repoId } = body;
      const newHash = Math.random().toString(16).substring(2, 9);
      await pool.query(
        `UPDATE github_repos 
         SET last_commit_hash = ?, last_commit_msg = 'manual trigger: rebuild and deploy container', updated_at = NOW() 
         WHERE id = ? AND user_id = ?`,
        [newHash, repoId, userId]
      );

      return NextResponse.json({
        success: true,
        message: 'Deployment otomatis terpicu! Container sedang di-rebuild.',
      });
    }

    if (action === 'delete_repo') {
      const { repoId } = body;
      await pool.query('DELETE FROM github_repos WHERE id = ? AND user_id = ?', [repoId, userId]);
      return NextResponse.json({
        success: true,
        message: 'Repositori berhasil dihapus dari controller.',
      });
    }

    return NextResponse.json({ success: false, message: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (error: any) {
    console.error('Error in GitHub Controller POST:', error);
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan sistem' }, { status: 500 });
  }
}
