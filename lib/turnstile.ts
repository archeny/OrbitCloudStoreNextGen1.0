/* by Stenly */
import fs from 'fs';
import path from 'path';

interface TurnstileConfig {
  site_key: string;
  secret_key: string;
}

export function getTurnstileConfig(): TurnstileConfig {
  try {
    const filePath = path.join(process.cwd(), 'config-cloudflare.json');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (error) {
    
  }
  return {
    site_key: '1x00000000000000000000AA',
    secret_key: '1x00000000000000000000000000000000'
  };
}

export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  if (!token) return false;
  const config = getTurnstileConfig();
  try {
    const formData = new URLSearchParams();
    formData.append('secret', config.secret_key);
    formData.append('response', token);
    if (ip) {
      formData.append('remoteip', ip);
    }
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });
    if (res.ok) {
      const data = await res.json();
      return !!data.success;
    }
  } catch (error) {
    
  }
  return false;
}
