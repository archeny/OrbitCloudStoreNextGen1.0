/* by Stenly */
import fs from 'fs';
import path from 'path';

export interface GoogleAuthConfig {
  client_id: string;
  client_secret: string;
  redirect_uri: string;
}

export function getGoogleAuthConfig(): GoogleAuthConfig {
  try {
    const filePath = path.join(process.cwd(), 'config-auth2.json');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(content);
      return {
        client_id: parsed.client_id || process.env.GOOGLE_CLIENT_ID || '',
        client_secret: parsed.client_secret || process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: parsed.redirect_uri || '/api/auth/google/callback'
      };
    }
  } catch (error) {}

  return {
    client_id: process.env.GOOGLE_CLIENT_ID || '',
    client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirect_uri: '/api/auth/google/callback'
  };
}

export function buildGoogleAuthUrl(origin: string, state: string): string {
  const config = getGoogleAuthConfig();
  let redirectUri = config.redirect_uri;
  
  if (!redirectUri.startsWith('http://') && !redirectUri.startsWith('https://')) {
    redirectUri = `${origin}${redirectUri.startsWith('/') ? '' : '/'}${redirectUri}`;
  }

  const params = new URLSearchParams({
    client_id: config.client_id,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    state: state
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(code: string, origin: string) {
  const config = getGoogleAuthConfig();
  let redirectUri = config.redirect_uri;

  if (!redirectUri.startsWith('http://') && !redirectUri.startsWith('https://')) {
    redirectUri = `${origin}${redirectUri.startsWith('/') ? '' : '/'}${redirectUri}`;
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.client_id,
      client_secret: config.client_secret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code'
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error_description || errData.error || 'Gagal menukarkan kode otentikasi Google.');
  }

  return await response.json();
}

export async function getGoogleUserInfo(accessToken: string) {
  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    throw new Error('Gagal mengambil data profil dari Google.');
  }

  return await response.json();
}
