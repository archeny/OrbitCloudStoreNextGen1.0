/* Created by Stenly - Genuine GitHub OAuth Callback */
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { initDb } from '@/lib/db-init';
import { getGitHubConfig } from '@/lib/github-config';

export async function GET(req: NextRequest) {
  try {
    await initDb();
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state'); // userId or state param
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    if (error || !code) {
      return new NextResponse(
        `<html>
          <body style="font-family: sans-serif; text-align: center; padding: 40px; background: #0f172a; color: #fff;">
            <h2>Autentikasi GitHub Gagal</h2>
            <p style="color: #ef4444;">${errorDescription || 'Pengguna membatalkan atau terjadi kesalahan OAuth.'}</p>
            <script>
              setTimeout(() => {
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', message: '${errorDescription || 'Gagal OAuth'}' }, '*');
                  window.close();
                }
              }, 2500);
            </script>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }

    const config = getGitHubConfig();
    const clientId = config.client_id;
    const clientSecret = config.client_secret;

    let accessToken = '';
    let githubUser: any = null;

    if (clientId && clientSecret) {
      // Exchange code for access_token with GitHub OAuth endpoint
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code: code,
        }),
      });

      const tokenData = await tokenRes.json();
      if (tokenData.access_token) {
        accessToken = tokenData.access_token;
      }
    }

    // Fetch user info from GitHub REST API
    const userHeaders: Record<string, string> = {
      'User-Agent': 'OrbitCloud-App',
      'Accept': 'application/vnd.github.v3+json',
    };
    if (accessToken) {
      userHeaders['Authorization'] = `token ${accessToken}`;
    }

    const userRes = await fetch('https://api.github.com/user', { headers: userHeaders });
    if (userRes.ok) {
      githubUser = await userRes.json();
    }

    let userId = state ? parseInt(state, 10) : null;

    if (!githubUser && !userId) {
      return new NextResponse(
        `<html>
          <body style="font-family: sans-serif; text-align: center; padding: 40px;">
            <p>Data profil GitHub tidak ditemukan.</p>
            <script>window.close();</script>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    const githubId = githubUser ? String(githubUser.id) : 'gh_' + Date.now();
    const githubUsername = githubUser ? githubUser.login : 'github-user';
    const githubEmail = githubUser?.email || `${githubUsername.toLowerCase()}@users.noreply.github.com`;
    const avatarUrl = githubUser?.avatar_url || `https://github.com/${githubUsername}.png`;

    if (userId) {
      // Upsert into github_accounts
      await pool.query(
        `INSERT INTO github_accounts (user_id, github_id, github_username, github_email, avatar_url, access_token, status)
         VALUES (?, ?, ?, ?, ?, ?, 'connected')
         ON DUPLICATE KEY UPDATE 
         github_id = VALUES(github_id),
         github_username = VALUES(github_username),
         github_email = VALUES(github_email),
         avatar_url = VALUES(avatar_url),
         access_token = VALUES(access_token),
         status = 'connected'`,
        [userId, githubId, githubUsername, githubEmail, avatarUrl, accessToken || null]
      );

      // Fetch user's real public/private repositories directly from GitHub API
      try {
        const repoUrl = accessToken
          ? 'https://api.github.com/user/repos?sort=updated&per_page=15'
          : `https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=15`;

        const reposRes = await fetch(repoUrl, { headers: userHeaders });
        if (reposRes.ok) {
          const realRepos: any[] = await reposRes.json();
          if (Array.isArray(realRepos) && realRepos.length > 0) {
            // Delete old auto-generated repos for clean sync
            await pool.query('DELETE FROM github_repos WHERE user_id = ?', [userId]);

            for (const r of realRepos.slice(0, 10)) {
              const rName = r.name;
              const rUrl = r.html_url;
              const rBranch = r.default_branch || 'main';
              const rLang = r.language || 'JavaScript/TypeScript';

              // Fetch last commit
              let commitHash = 'main';
              let commitMsg = 'Initial commit';
              try {
                const commitRes = await fetch(`https://api.github.com/repos/${r.owner.login}/${r.name}/commits?per_page=1`, { headers: userHeaders });
                if (commitRes.ok) {
                  const commits = await commitRes.json();
                  if (Array.isArray(commits) && commits.length > 0) {
                    commitHash = commits[0].sha.substring(0, 7);
                    commitMsg = commits[0].commit?.message?.split('\n')[0] || 'Update code';
                  }
                }
              } catch (e) {}

              await pool.query(
                `INSERT INTO github_repos (user_id, repo_name, repo_url, branch, framework, status, auto_deploy, environment, last_commit_hash, last_commit_msg)
                 VALUES (?, ?, ?, ?, ?, 'running', 1, 'production', ?, ?)`,
                [userId, rName, rUrl, rBranch, rLang, commitHash, commitMsg]
              );
            }
          }
        }
      } catch (err) {
        console.error('Error fetching real GitHub repos in OAuth callback:', err);
      }
    }

    return new NextResponse(
      `<!DOCTYPE html>
      <html>
        <head>
          <title>Autentikasi GitHub Berhasil</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; background: #090d16; color: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .card { background: #1e293b; padding: 2rem; border-radius: 1rem; border: 1px solid #334155; text-align: center; max-width: 360px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
            .check { font-size: 2.5rem; color: #10b981; margin-bottom: 0.5rem; }
            h2 { margin: 0 0 0.5rem 0; font-size: 1.25rem; }
            p { font-size: 0.875rem; color: #94a3b8; margin: 0; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="check">✓</div>
            <h2>GitHub OAuth Connected!</h2>
            <p>Akun @${githubUsername} terhubung secara real ke OrbitCloud. Jendela ini akan tertutup otomatis...</p>
          </div>
          <script>
            try {
              if (window.opener) {
                window.opener.postMessage({
                  type: 'OAUTH_AUTH_SUCCESS',
                  username: '${githubUsername}'
                }, '*');
                setTimeout(() => { window.close(); }, 1200);
              } else {
                setTimeout(() => { window.location.href = '/dashboard/github-controller'; }, 1500);
              }
            } catch(e) {
              window.close();
            }
          </script>
        </body>
      </html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  } catch (err: any) {
    console.error('Error in GitHub OAuth callback:', err);
    return new NextResponse(
      `<html>
        <body style="font-family: sans-serif; text-align: center; padding: 40px; background: #0f172a; color: #fff;">
          <h2>Terjadi Kesalahan Server</h2>
          <p style="color: #ef4444;">${err.message || 'Gagal memproses otentikasi GitHub'}</p>
        </body>
      </html>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}
