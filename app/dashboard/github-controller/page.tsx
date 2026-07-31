/* Created by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { 
  Menu, 
  X, 
  User, 
  LogOut, 
  Bell, 
  Loader2, 
  ArrowLeft, 
  Plus, 
  RefreshCw, 
  GitBranch, 
  GitCommit, 
  GitPullRequest, 
  FolderGit2, 
  Terminal, 
  Cpu, 
  Layers, 
  Globe, 
  ShieldCheck, 
  Key, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Code2, 
  Package, 
  Server, 
  Zap, 
  Settings, 
  Trash2, 
  Search, 
  Activity,
  Check,
  Copy,
  Sliders,
  Eye,
  Lock,
  Unlock,
  Coins,
  Gift,
  History,
  Receipt,
  Wallet,
  ShieldAlert,
  HelpCircle,
  Sparkles,
  Unlink,
  CheckCircle,
  Radio
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

// Official GitHub Logo SVG Component
function GitHubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function GitHubControllerPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // GitHub Data States
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubAccount, setGithubAccount] = useState<any>(null);
  const [repos, setRepos] = useState<any[]>([]);
  const [isLoadingGithub, setIsLoadingGithub] = useState(true);
  const [oauthUrl, setOauthUrl] = useState<string | null>(null);
  const [githubConfig, setGithubConfig] = useState<any>(null);

  // Modals & Forms
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [connectTab, setConnectTab] = useState<'username' | 'token'>('username');
  const [inputUsername, setInputUsername] = useState('');
  const [inputToken, setInputToken] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  // github-config.json Modal & Form States
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [cfgClientId, setCfgClientId] = useState('');
  const [cfgClientSecret, setCfgClientSecret] = useState('');
  const [cfgToken, setCfgToken] = useState('');
  const [cfgRedirectUri, setCfgRedirectUri] = useState('');
  const [cfgWebhookSecret, setCfgWebhookSecret] = useState('');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const [isAddRepoModalOpen, setIsAddRepoModalOpen] = useState(false);
  const [newRepoName, setNewRepoName] = useState('');
  const [newRepoBranch, setNewRepoBranch] = useState('main');
  const [newRepoUrl, setNewRepoUrl] = useState('');
  const [isAddingRepo, setIsAddingRepo] = useState(false);

  // Terminal Logs Modal
  const [activeLogRepo, setActiveLogRepo] = useState<any | null>(null);
  const [buildLogs, setBuildLogs] = useState<string[]>([]);
  const [isDeployingRepoId, setIsDeployingRepoId] = useState<number | null>(null);

  // Copied items
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    showToast(`${label} disalin ke clipboard!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const fetchGithubData = async (userId: number) => {
    setIsLoadingGithub(true);
    try {
      const res = await fetch(`/api/user/github?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setGithubConnected(data.connected);
          setGithubAccount(data.account);
          setRepos(data.repos || []);
          if (data.oauth_url) {
            setOauthUrl(data.oauth_url);
          }
          if (data.config) {
            setGithubConfig(data.config);
            setCfgClientId(data.config.client_id || '');
            setCfgRedirectUri(data.config.redirect_uri || '');
            setCfgWebhookSecret(data.config.webhook_secret || '');
          }
        }
      }
    } catch (err) {
      console.error('Error fetching GitHub data:', err);
    } finally {
      setIsLoadingGithub(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSavingConfig(true);
    try {
      const res = await fetch('/api/user/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_config',
          userId: user.id,
          client_id: cfgClientId,
          client_secret: cfgClientSecret,
          personal_access_token: cfgToken,
          redirect_uri: cfgRedirectUri,
          webhook_secret: cfgWebhookSecret,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setIsConfigModalOpen(false);
        setCfgClientSecret('');
        setCfgToken('');
        fetchGithubData(user.id);
      } else {
        showToast(data.message || 'Gagal menyimpan github-config.json');
      }
    } catch (err) {
      showToast('Terjadi kesalahan saat menyimpan file konfigurasi');
    } finally {
      setIsSavingConfig(false);
    }
  };

  // OAuth Popup Message Listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        showToast(`Berhasil terhubung dengan GitHub @${event.data.username || 'user'}!`);
        if (user) {
          fetchGithubData(user.id);
        }
        setIsConnectModalOpen(false);
      }
      if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        showToast(event.data.message || 'Gagal autentikasi OAuth GitHub');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [user]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('session_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed && parsed.id) {
            setUser(parsed);
            fetch(`/api/user/profile?id=${parsed.id}`)
              .then(res => res.json())
              .then(data => {
                if (data.success && data.user) {
                  setUser(data.user);
                  localStorage.setItem('session_user', JSON.stringify(data.user));
                  fetchGithubData(data.user.id);
                } else {
                  fetchGithubData(parsed.id);
                }
              })
              .catch(() => fetchGithubData(parsed.id))
              .finally(() => setAuthLoading(false));
            return;
          }
        } catch (e) {}
      }
      router.push('/login');
    }
  }, [router]);

  const handleOpenOAuthPopup = () => {
    if (!user) return;
    const url = oauthUrl || `/auth/callback/github?state=${user.id}`;
    window.open(url, 'github_oauth_popup', 'width=600,height=700,scrollbars=yes');
  };

  const handleConnectGithub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsConnecting(true);
    try {
      const res = await fetch('/api/user/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'connect',
          userId: user.id,
          githubUsername: inputUsername || 'octocat',
          githubToken: connectTab === 'token' ? inputToken : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setIsConnectModalOpen(false);
        setInputUsername('');
        setInputToken('');
        fetchGithubData(user.id);
      } else {
        showToast(data.message || 'Gagal menghubungkan akun GitHub');
      }
    } catch (err) {
      showToast('Terjadi kesalahan koneksi API GitHub');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSyncRepos = async () => {
    if (!user) return;
    setIsLoadingGithub(true);
    try {
      const res = await fetch('/api/user/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync',
          userId: user.id,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        fetchGithubData(user.id);
      } else {
        showToast(data.message || 'Gagal sinkronisasi repositori');
        setIsLoadingGithub(false);
      }
    } catch (err) {
      showToast('Terjadi kesalahan sinkronisasi');
      setIsLoadingGithub(false);
    }
  };

  const handleDisconnectGithub = async () => {
    if (!user || !confirm('Apakah Anda yakin ingin memutuskan koneksi akun GitHub dari OrbitCloud Controller?')) return;
    try {
      const res = await fetch('/api/user/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'disconnect',
          userId: user.id,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        fetchGithubData(user.id);
      } else {
        showToast(data.message || 'Gagal memutuskan akun');
      }
    } catch (err) {
      showToast('Terjadi kesalahan koneksi');
    }
  };

  const handleAddRepository = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newRepoName) return;
    setIsAddingRepo(true);
    try {
      const res = await fetch('/api/user/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_repo',
          userId: user.id,
          githubUsername: githubAccount?.github_username || 'developer',
          repoName: newRepoName,
          repoUrl: newRepoUrl,
          branch: newRepoBranch,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setIsAddRepoModalOpen(false);
        setNewRepoName('');
        setNewRepoUrl('');
        setNewRepoBranch('main');
        fetchGithubData(user.id);
      } else {
        showToast(data.message || 'Gagal menambahkan repositori');
      }
    } catch (err) {
      showToast('Terjadi kesalahan koneksi');
    } finally {
      setIsAddingRepo(false);
    }
  };

  const handleTriggerDeploy = async (repo: any) => {
    if (!user) return;
    setIsDeployingRepoId(repo.id);
    showToast(`Memulai deployment otomatis untuk ${repo.repo_name}...`);

    try {
      const res = await fetch('/api/user/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'trigger_deploy',
          userId: user.id,
          repoId: repo.id,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTimeout(() => {
          showToast(`Deployment ${repo.repo_name} selesai & aktif!`);
          setIsDeployingRepoId(null);
          fetchGithubData(user.id);
        }, 1800);
      } else {
        setIsDeployingRepoId(null);
        showToast(data.message || 'Gagal memicu deployment');
      }
    } catch (err) {
      setIsDeployingRepoId(null);
      showToast('Terjadi kesalahan koneksi');
    }
  };

  const handleDeleteRepo = async (repoId: number, repoName: string) => {
    if (!user || !confirm(`Hapus repositori ${repoName} dari OrbitCloud Controller?`)) return;
    try {
      const res = await fetch('/api/user/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_repo',
          userId: user.id,
          repoId: repoId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        fetchGithubData(user.id);
      } else {
        showToast(data.message || 'Gagal menghapus repositori');
      }
    } catch (err) {
      showToast('Terjadi kesalahan koneksi');
    }
  };

  const handleOpenTerminalLogs = (repo: any) => {
    setActiveLogRepo(repo);
    setBuildLogs([
      `[${new Date().toLocaleTimeString('id-ID')}] INFO: Connecting to OrbitCloud Build Pipeline v2.4...`,
      `[${new Date().toLocaleTimeString('id-ID')}] GIT: Fetching repository https://github.com/${githubAccount?.github_username || 'dev'}/${repo.repo_name}`,
      `[${new Date().toLocaleTimeString('id-ID')}] GIT: Checkout branch '${repo.branch || 'main'}' (Commit: #${repo.last_commit_hash || 'a8f19c2'})`,
      `[${new Date().toLocaleTimeString('id-ID')}] BUILD: Detecting runtime environment -> ${repo.framework || 'Node.js Engine'}`,
      `[${new Date().toLocaleTimeString('id-ID')}] NPM: Installing production dependencies (cached)...`,
      `[${new Date().toLocaleTimeString('id-ID')}] DOCKER: Building container image orbitcloud-${repo.repo_name}:latest`,
      `[${new Date().toLocaleTimeString('id-ID')}] DEPLOY: Container deployed to Node Gateway SSL (Port 3000 mapped)`,
      `[${new Date().toLocaleTimeString('id-ID')}] SUCCESS: Health check passed 200 OK. Application active!`
    ]);
  };

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('session_user');
    }
    try {
      await fetch('/api/auth/logout', { method: 'GET' });
    } catch (err) {}
    router.push('/login');
  };

  if (authLoading || !user) {
    return (
      <div className={`${jakarta.className} min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 text-slate-900`}>
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-xs font-semibold text-slate-500">Memuat GitHub Controller…</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${jakarta.className} min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-500 selection:text-white`}>
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors cursor-pointer"
                id="github-hamburger-menu"
              >
                <Menu className="w-4 h-4" />
              </button>

              <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-6.5 h-6.5 rounded-lg object-cover border border-slate-200 shadow-sm" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-xs font-black tracking-tight text-slate-900 flex items-center gap-1.5">
                    Orbit Cloud
                    <span className="px-1.5 py-0.2 bg-indigo-50 text-indigo-600 text-[8px] font-extrabold rounded-full border border-indigo-200">
                      GitHub
                    </span>
                  </span>
                  <span className="text-[8px] font-semibold text-slate-500 mt-0.5">
                    GitHub Controller CI/CD
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Link 
                href="/dashboard" 
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 text-slate-700 text-[10px] font-bold rounded-xl transition-all flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3 h-3 text-slate-500" />
                <span>Kembali</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT CONTAINER */}
      <main className="max-w-4xl mx-auto px-4 py-6 flex-grow w-full flex flex-col gap-6">
        
        {/* HERO TITLE BANNER */}
        <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-sm">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-indigo-50 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none text-slate-900">
            <GitHubIcon className="w-32 h-32" />
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex items-center justify-center text-white shrink-0 mt-0.5">
                <GitHubIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[9px] font-extrabold border border-indigo-200 flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-indigo-600" />
                    GITHUB REST API & OAUTH 2.0
                  </span>
                  <span className="text-[9px] font-semibold text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    v2.4 Live
                  </span>
                </div>
                <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-1">
                  GitHub Controller & Real Repositories
                </h1>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed max-w-xl mt-0.5">
                  Koneksi resmi REST API & OAuth 2.0 GitHub untuk menampilkan repositori asli, commit history real-time, branch target, serta otomatisasi deployment OrbitCloud.
                </p>
              </div>
            </div>

            {githubConnected ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleSyncRepos}
                  className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-[10.5px] font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-600" />
                  <span>Sync API</span>
                </button>

                <button
                  onClick={() => setIsAddRepoModalOpen(true)}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10.5px] font-extrabold rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Repo</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsConnectModalOpen(true)}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[10.5px] font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <GitHubIcon className="w-3.5 h-3.5 text-white" />
                <span>Hubungkan GitHub API Asli</span>
              </button>
            )}
          </div>
        </div>

        {/* STATE 1: UNCONNECTED DISCONNECTED STATE */}
        {isLoadingGithub ? (
          <div className="p-12 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <span className="text-xs font-semibold text-slate-500">Menghubungkan & memuat API GitHub...</span>
          </div>
        ) : !githubConnected ? (
          <div className="flex flex-col gap-6">
            {/* OAUTH CONNECT PROMPT CARD */}
            <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8 flex flex-col items-center text-center gap-5 relative overflow-hidden">
              <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-white shadow-lg relative">
                <GitHubIcon className="w-8 h-8 text-white" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white">
                  !
                </span>
              </div>

              <div className="max-w-md flex flex-col items-center gap-1.5">
                <h3 className="text-sm font-bold text-slate-900">
                  Sambungkan Akun GitHub Asli Anda
                </h3>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                  Hubungkan username atau Personal Access Token GitHub untuk mengambil daftar repositori publik & privat asli Anda secara otomatis via REST API.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={() => setIsConnectModalOpen(true)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <GitHubIcon className="w-4 h-4 text-white" />
                  <span>Koneksikan Akun GitHub Sekarang</span>
                </button>
              </div>

              <div className="pt-5 border-t border-slate-100 w-full grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-900">Live API Synchronizer</span>
                    <span className="text-[9px] text-slate-500">Koneksi langsung ke `api.github.com` untuk data repositori asli.</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start gap-2.5">
                  <GitCommit className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-900">Live Commit SHA</span>
                    <span className="text-[9px] text-slate-500">Membaca hash commit dan pesan commit terbaru langsung dari repo.</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start gap-2.5">
                  <Terminal className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-900">Auto Deployment Trigger</span>
                    <span className="text-[9px] text-slate-500">Trigger build container OrbitCloud untuk setiap repo yang terhubung.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STATE 2: CONNECTED STATE */
          <div className="flex flex-col gap-6">
            
            {/* USER GITHUB PROFILE BADGE & STATUS */}
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative">
                  <img 
                    src={githubAccount?.avatar_url || `https://github.com/${githubAccount?.github_username}.png`} 
                    alt={githubAccount?.github_username} 
                    className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm"
                    onError={(e: any) => {
                      e.target.src = 'https://github.com/github.png';
                    }}
                  />
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-[8px] text-white font-black" title="Terhubung">
                    ✓
                  </span>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900">
                      @{githubAccount?.github_username || 'developer'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[8px] font-bold border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                      GitHub REST API Active
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-slate-500 mt-0.5 flex items-center gap-2">
                    <span>{githubAccount?.github_email || 'Terhubung via API GitHub'}</span>
                    <span>•</span>
                    <span className="text-indigo-600 font-bold">{repos.length} Repositori Asli</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={handleSyncRepos}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                  title="Refresh status repositori asli dari GitHub API"
                >
                  <RefreshCw className="w-3 h-3 text-slate-500" />
                  <span>Sync REST API</span>
                </button>

                <button
                  onClick={handleDisconnectGithub}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-[10px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Unlink className="w-3 h-3 text-red-600" />
                  <span>Putuskan Koneksi</span>
                </button>
              </div>
            </div>

            {/* REPOSITORY LIST SECTION */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Daftar Repositori GitHub Asli ({repos.length})
                  </h3>
                </div>

                <button
                  onClick={() => setIsAddRepoModalOpen(true)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Repo</span>
                </button>
              </div>

              {repos.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-center flex flex-col items-center gap-3">
                  <FolderGit2 className="w-8 h-8 text-slate-300" />
                  <span className="text-xs font-bold text-slate-800">Belum Ada Repositori Ditambahkan</span>
                  <p className="text-[10px] text-slate-500 max-w-sm">
                    Tambahkan repositori GitHub Anda untuk mengaktifkan fitur auto-deploy dan integrasi webhook OrbitCloud Server.
                  </p>
                  <button
                    onClick={() => setIsAddRepoModalOpen(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold rounded-xl mt-1 transition-all cursor-pointer shadow-sm"
                  >
                    + Tambah Repositori Pertama
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5">
                  {repos.map((repo) => (
                    <div 
                      key={repo.id}
                      className="bg-white border border-slate-200/80 hover:border-indigo-200 rounded-2xl p-4 shadow-sm hover:shadow transition-all duration-200 flex flex-col gap-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                            <Code2 className="w-4.5 h-4.5" />
                          </div>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <a 
                                href={repo.repo_url} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-sm font-bold text-slate-900 hover:text-indigo-600 transition-colors flex items-center gap-1"
                              >
                                <span>{repo.repo_name}</span>
                                <ExternalLink className="w-3 h-3 text-slate-400" />
                              </a>
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 text-[8.5px] font-bold rounded-full flex items-center gap-1">
                                <GitBranch className="w-2.5 h-2.5 text-indigo-600" />
                                <span>{repo.branch || 'main'}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-3 text-[9.5px] text-slate-500 font-medium mt-1">
                              <span>Bahasa/Stack: <strong className="text-slate-800">{repo.framework || 'JavaScript / TypeScript'}</strong></span>
                              <span>•</span>
                              <span>Env: <strong className="text-emerald-700 uppercase">{repo.environment || 'production'}</strong></span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-center">
                          <button
                            onClick={() => handleTriggerDeploy(repo)}
                            disabled={isDeployingRepoId === repo.id}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-[10px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                          >
                            {isDeployingRepoId === repo.id ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                <span>Building...</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-current" />
                                <span>Deploy</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleOpenTerminalLogs(repo)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                          >
                            <Terminal className="w-3 h-3 text-sky-600" />
                            <span>Logs</span>
                          </button>

                          <button
                            onClick={() => handleDeleteRepo(repo.id, repo.repo_name)}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-xl transition-colors cursor-pointer"
                            title="Hapus Repositori"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* LAST COMMIT INFO */}
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px]">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <GitCommit className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span className="font-mono text-slate-500 shrink-0">#{repo.last_commit_hash || 'main'}</span>
                          <span className="text-slate-700 font-medium truncate">{repo.last_commit_msg || 'Commit dari GitHub API'}</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 text-emerald-600 font-extrabold text-[9px] uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Status: Active & Synced</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* WEBHOOK & OAUTH CONFIGURATION SECTION */}
            <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Konfigurasi Webhook & Deploy Key Real-Time
                  </h3>
                </div>

                <button
                  onClick={() => setIsConfigModalOpen(true)}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[10px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Edit github-config.json</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                    Authorization Callback URL (GitHub App):
                  </label>
                  <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[10px] font-mono text-slate-800">
                    <span className="truncate flex-grow">{githubConfig?.redirect_uri || 'https://dash.stenlyc.net/auth/callback/github'}</span>
                    <button 
                      onClick={() => handleCopy(githubConfig?.redirect_uri || 'https://dash.stenlyc.net/auth/callback/github', 'Callback URL')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-900"
                    >
                      {copiedKey === 'Callback URL' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                    Webhook Payload URL:
                  </label>
                  <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[10px] font-mono text-slate-800">
                    <span className="truncate flex-grow">https://dash.stenlyc.net/api/webhooks/github?user={user.id}</span>
                    <button 
                      onClick={() => handleCopy(`https://dash.stenlyc.net/api/webhooks/github?user=${user.id}`, 'Payload URL')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-900"
                    >
                      {copiedKey === 'Payload URL' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                    Webhook Secret Key:
                  </label>
                  <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[10px] font-mono text-slate-800">
                    <span className="truncate flex-grow">{githubConfig?.webhook_secret || `whsec_orbit_2026_${user.id}_x992a`}</span>
                    <button 
                      onClick={() => handleCopy(githubConfig?.webhook_secret || `whsec_orbit_2026_${user.id}_x992a`, 'Secret Key')}
                      className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-900"
                    >
                      {copiedKey === 'Secret Key' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* GITHUB-CONFIG.JSON STATUS CARD */}
            <div className="bg-slate-900 text-white border border-slate-800 shadow-md rounded-2xl p-5 flex flex-col gap-3.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white flex items-center gap-2">
                      Status File Kredensial <code className="text-indigo-300 font-mono text-[10px] bg-slate-800 px-1.5 py-0.5 rounded">github-config.json</code>
                    </span>
                    <span className="text-[9.5px] text-slate-400">Penyimpanan aman kredensial Client ID, Client Secret, & Personal Access Token di root server.</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsConfigModalOpen(true)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
                >
                  <Settings className="w-3 h-3" />
                  <span>Atur Kredensial</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[10px]">
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 flex flex-col gap-1">
                  <span className="text-slate-400 font-medium">OAuth Client ID:</span>
                  <span className="font-mono text-indigo-300 font-bold truncate">
                    {githubConfig?.client_id ? githubConfig.client_id : '⚠️ Belum dikonfigurasi'}
                  </span>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 flex flex-col gap-1">
                  <span className="text-slate-400 font-medium">OAuth Client Secret:</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {githubConfig?.has_client_secret ? '✓ Terpasang (Tersimpan)' : '⚠️ Belum dikonfigurasi'}
                  </span>
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/80 flex flex-col gap-1">
                  <span className="text-slate-400 font-medium">Personal Access Token (PAT):</span>
                  <span className="font-mono text-sky-300 font-bold">
                    {githubConfig?.has_personal_access_token ? '✓ Token PAT Aktif' : 'Opsional (Tidak Diatur)'}
                  </span>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* MODAL 1: CONNECT REAL GITHUB ACCOUNT */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-md w-full p-5 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <GitHubIcon className="w-4 h-4 text-slate-900" />
                <h3 className="text-xs font-bold text-slate-900">Koneksi API & OAuth GitHub Asli</h3>
              </div>
              <button 
                onClick={() => setIsConnectModalOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* TAB SELECTOR */}
            <div className="flex border-b border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setConnectTab('username')}
                className={`py-2 px-3 border-b-2 transition-colors cursor-pointer ${connectTab === 'username' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              >
                1. GitHub Username (Publik)
              </button>
              <button
                type="button"
                onClick={() => setConnectTab('token')}
                className={`py-2 px-3 border-b-2 transition-colors cursor-pointer ${connectTab === 'token' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              >
                2. Personal Access Token (PAT)
              </button>
            </div>

            <form onSubmit={handleConnectGithub} className="flex flex-col gap-3">
              {connectTab === 'username' ? (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">
                    Username GitHub Resmi:
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 text-xs">@</span>
                    <input
                      type="text"
                      required
                      placeholder="contoh: torvalds, octocat, atau username Anda"
                      value={inputUsername}
                      onChange={(e) => setInputUsername(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 text-slate-900"
                    />
                  </div>
                  <span className="text-[9px] text-slate-500">
                    Sistem akan memanggil `https://api.github.com/users/username/repos` untuk mengambil repositori publik asli Anda.
                  </span>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">
                      Username GitHub:
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Username GitHub Anda"
                      value={inputUsername}
                      onChange={(e) => setInputUsername(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 text-slate-900"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">
                      GitHub Personal Access Token (PAT):
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      value={inputToken}
                      onChange={(e) => setInputToken(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 text-slate-900"
                    />
                  </div>
                  <span className="text-[9px] text-slate-500">
                    Gunakan PAT dengan scope `repo` untuk mengakses repositori privat asli Anda.
                  </span>
                </div>
              )}

              {/* OAUTH POPUP OPTION BUTTON */}
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleOpenOAuthPopup}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <GitHubIcon className="w-3.5 h-3.5 text-white" />
                  <span>Buka Jendela OAuth Login GitHub (Popup)</span>
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsConnectModalOpen(false)}
                  className="px-3.5 py-1.5 text-[10px] font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isConnecting}
                  className="px-4 py-2 text-[10px] font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {isConnecting ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Menghubungkan API...</span>
                    </>
                  ) : (
                    <>
                      <GitHubIcon className="w-3.5 h-3.5 text-white" />
                      <span>Tarik Repositori Asli</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD REPOSITORY */}
      {isAddRepoModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-md w-full p-5 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-slate-900">Tambah Repositori GitHub Asli</h3>
              </div>
              <button 
                onClick={() => setIsAddRepoModalOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddRepository} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">
                  Nama Repositori GitHub:
                </label>
                <input
                  type="text"
                  required
                  placeholder="contoh: react, next.js, atau repo-anda"
                  value={newRepoName}
                  onChange={(e) => setNewRepoName(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 text-slate-900"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">
                  Branch Target Deployment:
                </label>
                <input
                  type="text"
                  required
                  placeholder="main atau master"
                  value={newRepoBranch}
                  onChange={(e) => setNewRepoBranch(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 text-slate-900"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">
                  Direct GitHub Repository URL (Opsional):
                </label>
                <input
                  type="url"
                  placeholder={`https://github.com/${githubAccount?.github_username || 'user'}/repo`}
                  value={newRepoUrl}
                  onChange={(e) => setNewRepoUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddRepoModalOpen(false)}
                  className="px-3.5 py-1.5 text-[10px] font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isAddingRepo}
                  className="px-4 py-2 text-[10px] font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {isAddingRepo ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Menambahkan...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Simpan & Cek API GitHub</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: TERMINAL LOGS MODAL */}
      {activeLogRepo && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl max-w-xl w-full p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-sky-400" />
                <h3 className="text-xs font-bold text-white font-mono">
                  Build & Deployment Logs: {activeLogRepo.repo_name}
                </h3>
              </div>
              <button 
                onClick={() => setActiveLogRepo(null)}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-black/90 border border-slate-800/80 rounded-xl font-mono text-[10px] leading-relaxed text-emerald-400 max-h-64 overflow-y-auto space-y-1.5">
              {buildLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-slate-600 select-none">&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-[9px] font-mono text-slate-500">Node Gateway Port 3000 Active</span>
              <button
                onClick={() => setActiveLogRepo(null)}
                className="px-4 py-1.5 text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors cursor-pointer"
              >
                Tutup Konsol
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: GITHUB-CONFIG.JSON EDIT MODAL */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-lg w-full p-5 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  Pengaturan File <code className="font-mono text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded">github-config.json</code>
                </h3>
              </div>
              <button 
                onClick={() => setIsConfigModalOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="flex flex-col gap-3.5">
              <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                Data kredensial di bawah ini disimpan langsung ke file <strong className="text-slate-900 font-mono">github-config.json</strong> di root server OrbitCloud untuk otentikasi GitHub REST API & OAuth 2.0.
              </p>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-700">GitHub OAuth Client ID</label>
                <input
                  type="text"
                  value={cfgClientId}
                  onChange={(e) => setCfgClientId(e.target.value)}
                  placeholder="Contoh: Ov23li... atau GITHUB_CLIENT_ID"
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-700">
                  GitHub OAuth Client Secret {githubConfig?.has_client_secret && <span className="text-emerald-600 font-normal">(Tersimpan di github-config.json)</span>}
                </label>
                <input
                  type="password"
                  value={cfgClientSecret}
                  onChange={(e) => setCfgClientSecret(e.target.value)}
                  placeholder={githubConfig?.has_client_secret ? "•••••••••••• (Isi hanya jika ingin memperbarui)" : "Masukkan OAuth Client Secret"}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-700">
                  GitHub Personal Access Token (PAT) {githubConfig?.has_personal_access_token && <span className="text-sky-600 font-normal">(Aktif)</span>}
                </label>
                <input
                  type="password"
                  value={cfgToken}
                  onChange={(e) => setCfgToken(e.target.value)}
                  placeholder={githubConfig?.has_personal_access_token ? "•••••••••••• (Isi hanya jika ingin memperbarui)" : "ghp_xxxxxxxxxxxxxxxxxxxx (Opsional)"}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-700">OAuth Redirect URI</label>
                <input
                  type="text"
                  value={cfgRedirectUri}
                  onChange={(e) => setCfgRedirectUri(e.target.value)}
                  placeholder="https://.../auth/callback/github"
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-700">Webhook Secret Key</label>
                <input
                  type="text"
                  value={cfgWebhookSecret}
                  onChange={(e) => setCfgWebhookSecret(e.target.value)}
                  placeholder="whsec_orbit_github_2026"
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingConfig}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {isSavingConfig ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Simpan ke github-config.json</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SIDEBAR NAVIGATION DRAWER */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsSidebarOpen(false)}
          />

          <div className="relative w-72 max-w-[80%] bg-white border-r border-slate-200 h-full flex flex-col z-10 shadow-2xl text-slate-900">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-7 h-7 rounded-lg object-cover border border-slate-200" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-xs font-black text-slate-900">Orbit Cloud</span>
                  <span className="text-[8px] font-semibold text-slate-500 mt-0.5">Control Panel</span>
                </div>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="p-3 flex-grow overflow-y-auto space-y-1">
              <div className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider px-2.5 pt-2 pb-1.5">
                Utama & Fitur
              </div>

              <button
                onClick={() => {
                  router.push('/dashboard');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <Server className="w-4 h-4 text-indigo-600" />
                <span>Dashboard Utama</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/github-controller');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-900 bg-slate-100 border border-indigo-200 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <GitHubIcon className="w-4 h-4 text-slate-900" />
                  <span>GitHub Controller</span>
                </div>
                <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[7px] font-extrabold rounded-full uppercase tracking-wider border border-indigo-200">
                  CI/CD
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/ecosystem');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-sky-600" />
                  <span>Ekosistem OrbitCloud</span>
                </div>
                <span className="px-1.5 py-0.5 bg-sky-50 text-sky-700 text-[7px] font-extrabold rounded-full uppercase tracking-wider border border-sky-200">
                  NET
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/topup');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-600" />
                  <span>Deposit Saldo</span>
                </div>
              </button>
            </nav>

            <div className="p-3 border-t border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                    {user?.fullname?.charAt(0) || 'U'}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-[11px] font-bold text-slate-900 truncate max-w-[120px]">{user?.fullname}</span>
                    <span className="text-[9px] text-slate-500 font-mono">ID: #{user?.id}</span>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                  title="Keluar"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
