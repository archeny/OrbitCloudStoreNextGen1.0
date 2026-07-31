/* Created by Stenly - Utility for github-config.json credentials */
import fs from 'fs';
import path from 'path';

export interface GitHubConfig {
  client_id?: string;
  client_secret?: string;
  personal_access_token?: string;
  redirect_uri?: string;
  webhook_secret?: string;
  app_name?: string;
  scope?: string;
  default_username?: string;
}

const CONFIG_PATH = path.join(process.cwd(), 'github-config.json');

export function getGitHubConfig(): GitHubConfig {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const fileContent = fs.readFileSync(CONFIG_PATH, 'utf-8');
      const parsed = JSON.parse(fileContent);

      return {
        client_id: parsed.client_id || process.env.GITHUB_CLIENT_ID || process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || '',
        client_secret: parsed.client_secret || process.env.GITHUB_CLIENT_SECRET || '',
        personal_access_token: parsed.personal_access_token || process.env.GITHUB_TOKEN || process.env.PERSONAL_ACCESS_TOKEN || '',
        redirect_uri: parsed.redirect_uri || process.env.GITHUB_REDIRECT_URI || 'https://dash.stenlyc.net/auth/callback/github',
        webhook_secret: parsed.webhook_secret || 'whsec_orbit_github_2026',
        app_name: parsed.app_name || 'OrbitCloud GitHub Controller',
        scope: parsed.scope || 'repo,user,admin:repo_hook',
        default_username: parsed.default_username || '',
      };
    }
  } catch (error) {
    console.error('Error reading github-config.json:', error);
  }

  return {
    client_id: process.env.GITHUB_CLIENT_ID || process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || '',
    client_secret: process.env.GITHUB_CLIENT_SECRET || '',
    personal_access_token: process.env.GITHUB_TOKEN || process.env.PERSONAL_ACCESS_TOKEN || '',
    redirect_uri: 'https://dash.stenlyc.net/auth/callback/github',
    webhook_secret: 'whsec_orbit_github_2026',
    app_name: 'OrbitCloud GitHub Controller',
    scope: 'repo,user,admin:repo_hook',
    default_username: '',
  };
}

export function saveGitHubConfig(newConfig: Partial<GitHubConfig>): boolean {
  try {
    const currentConfig = getGitHubConfig();
    const updated = {
      ...currentConfig,
      ...newConfig,
    };

    fs.writeFileSync(CONFIG_PATH, JSON.stringify(updated, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing github-config.json:', error);
    return false;
  }
}
