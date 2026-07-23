/* by Stenly */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { 
  Globe, 
  ExternalLink, 
  Server, 
  Cpu, 
  BookOpen, 
  User, 
  HardDrive, 
  Menu, 
  X, 
  LogOut, 
  Bell, 
  ShieldCheck, 
  Search, 
  Filter, 
  Image as ImageIcon, 
  Edit3, 
  Check, 
  Sparkles, 
  Activity, 
  Zap, 
  Layers, 
  ArrowUpRight,
  Wallet,
  Coins,
  Gift,
  MessageSquare,
  History,
  Receipt,
  HelpCircle,
  Settings
} from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

interface EcosystemProject {
  id: string;
  title: string;
  subtitle: string;
  domain: string;
  url: string;
  category: 'api' | 'ai' | 'academic' | 'portfolio' | 'hosting';
  categoryLabel: string;
  badge: string;
  status: 'Online' | 'Operational' | 'Active' | 'Maintained';
  description: string;
  imageUrl: string;
  stats: string;
  features: string[];
}

const INITIAL_PROJECTS: EcosystemProject[] = [
  {
    id: 'api-gateway',
    title: 'Web API Gateway OrbitCloud',
    subtitle: 'By Stenly • Aggregator API Central',
    domain: 'stenly.org',
    url: 'https://stenly.org',
    category: 'api',
    categoryLabel: 'API & Microservices',
    badge: 'Core Gateway',
    status: 'Operational',
    description: 'Aggregator API terlengkap dengan ratusan endpoint publik & privat: Downloader (TikTok, IG, YouTube, Spotify), AI Processing Engine, Image Manipulation, Data Scraping, serta Utilities Engine berkecepatan tinggi.',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    stats: '500+ Endpoints • 99.9% Uptime',
    features: ['Downloader Media All-in-One', 'AI Engine Proxy', 'JSON REST API & WebSockets', 'High-Rate Limit Handling']
  },
  {
    id: 'ai-chat',
    title: 'Web AI Chat OrbitCloud',
    subtitle: 'Platform Percakapan Kecerdasan Buatan',
    domain: 'ai.stenly.org',
    url: 'https://ai.stenly.org',
    category: 'ai',
    categoryLabel: 'Artificial Intelligence',
    badge: 'AI Platform',
    status: 'Operational',
    description: 'Web Chat AI canggih interaktif dengan antarmuka modern, mendukung multimodal AI (teks, analisis dokumen, generasi gambar, pemrosesan suara), custom prompt library, dan sesi cepat tanpa hambatan.',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    stats: 'Multi-LLM Engine • Zero Latency',
    features: ['Sistem AI Chat Multimodal', 'Document & Image Analysis', 'Generasi Gambar Otomatis', 'History Chat Terenkripsi']
  },
  {
    id: 'veritas-academia',
    title: 'Veritas Academia',
    subtitle: 'Independent Journal & Academic Repository',
    domain: 'veritas.stenlyc.net',
    url: 'https://veritas.stenlyc.net',
    category: 'academic',
    categoryLabel: 'Jurnal & Repositori',
    badge: 'Independent Academic',
    status: 'Active',
    description: 'Veritas is a platform for scholars, independent researchers, and the academic community to publish and exchange literature openly. We uphold strict curation principles and intellectual freedom without excessive commercial affirmation.',
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80',
    stats: 'Peer-Reviewed Curation • Open Access',
    features: ['Open Access Literature', 'Independent Peer Review', 'Digital Object Identifiers', 'Free Academic Publishing']
  },
  {
    id: 'personal-portfolio',
    title: 'Portofolio Personal Stenly',
    subtitle: 'Admin Utama & Chief Architect OrbitCloud',
    domain: 'stenly.co',
    url: 'https://stenly.co',
    category: 'portfolio',
    categoryLabel: 'Personal & Executive',
    badge: 'Admin Utama',
    status: 'Online',
    description: 'Portofolio personal dari Admin Utama OrbitCloud. Menampilkan lanskap proyek teknologi, publikasi karya, riset sistem terdistribusi, serta rekam jejak arsitektur server canggih.',
    imageUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    stats: 'Founder Hub • Executive Profile',
    features: ['Arsitektur Cloud & Network', 'Showcase Proyek Unggulan', 'Kontak Langsung Management', 'Tech Research Notes']
  },
  {
    id: 'hosting-space',
    title: 'OrbitCloud Hosting Space',
    subtitle: 'Project Kedua OrbitCloud • Provider Hosting',
    domain: 'stenly.space',
    url: 'https://stenly.space',
    category: 'hosting',
    categoryLabel: 'Cloud & Web Hosting',
    badge: 'Project #2 Hosting',
    status: 'Active',
    description: 'Project kedua dari OrbitCloud khusus penyedia layanan web hosting berkinerja tinggi, cloud storage, SSD NVMe VPS provisioning, cPanel/Pterodactyl control panel, dan manajemen domain global.',
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80',
    stats: 'SSD NVMe Infrastructure • 24/7 Node Monitor',
    features: ['High-Performance NVMe Hosting', 'Domain Registration Global', 'Automatic SSL & Backup', 'Game & Bot Server Hosting']
  }
];

export default function EcosystemPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const [projects, setProjects] = useState<EcosystemProject[]>(INITIAL_PROJECTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [editingProject, setEditingProject] = useState<EcosystemProject | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const customImages = localStorage.getItem('orbit_ecosystem_custom_images');
      if (customImages) {
        try {
          const parsed = JSON.parse(customImages);
          setProjects(prev => prev.map(p => parsed[p.id] ? { ...p, imageUrl: parsed[p.id] } : p));
        } catch (e) {}
      }

      const storedUser = localStorage.getItem('session_user');
      let userIdToFetch: number | undefined = undefined;
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed && parsed.id) {
            userIdToFetch = Number(parsed.id);
            setUser(parsed);
          }
        } catch (e) {}
      }

      const fetchProfile = async () => {
        try {
          let sessionToken = '';
          if (storedUser) {
            try {
              const p = JSON.parse(storedUser);
              if (p.session_token) sessionToken = p.session_token;
            } catch (e) {}
          }
          const headers: Record<string, string> = {};
          if (sessionToken) {
            headers['Authorization'] = `Bearer ${sessionToken}`;
            headers['x-session-token'] = sessionToken;
          }
          const url = userIdToFetch ? `/api/user/profile?id=${userIdToFetch}` : '/api/user/profile';
          const res = await fetch(url, { headers });
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.user) {
              setUser(data.user);
              localStorage.setItem('session_user', JSON.stringify({ ...data.user, ...(sessionToken ? { session_token: sessionToken } : {}) }));
            }
          }
        } catch (err) {}
      };

      fetchProfile();
    }
  }, []);

  const handleSaveImageUrl = () => {
    if (!editingProject) return;
    if (!newImageUrl.trim()) {
      showToast('URL Gambar tidak boleh kosong!');
      return;
    }

    const updated = projects.map(p => p.id === editingProject.id ? { ...p, imageUrl: newImageUrl.trim() } : p);
    setProjects(updated);

    if (typeof window !== 'undefined') {
      const imageMap: Record<string, string> = {};
      updated.forEach(p => { imageMap[p.id] = p.imageUrl; });
      localStorage.setItem('orbit_ecosystem_custom_images', JSON.stringify(imageMap));
    }

    showToast(`Banner ${editingProject.domain} berhasil diperbarui!`);
    setEditingProject(null);
    setNewImageUrl('');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {}
    if (typeof window !== 'undefined') localStorage.removeItem('session_user');
    window.location.href = '/login';
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`${jakarta.className} min-h-screen bg-slate-50/90 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900`}>
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-4xl mx-auto px-3.5">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                id="hamburger-menu-btn"
              >
                <Menu className="w-3.5 h-3.5" />
              </button>

              <Link href="/dashboard" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-6 h-6 rounded-md object-cover border border-slate-200 shrink-0" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-[11px] font-bold tracking-tight text-slate-900">
                    Orbit Cloud
                  </span>
                  <span className="text-[8px] font-semibold text-slate-500 mt-0.5">
                    Ekosistem Network
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-[9.5px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors"
              >
                <span>Kembali ke Dashboard</span>
              </Link>

              <button 
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[9.5px] font-bold text-slate-600 hover:text-red-600 hover:bg-red-50/80 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-3.5 py-6 flex-grow w-full flex flex-col gap-5">
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/10 border border-slate-800 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[8.5px] font-extrabold uppercase tracking-wider border border-indigo-500/30 flex items-center gap-1.5">
                <Globe className="w-3 h-3 text-indigo-400" />
                Jaringan Terintegrasi OrbitCloud
              </span>
              <span className="text-[9px] font-semibold text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                5 Node Ekosistem Aktif
              </span>
            </div>

            <div>
              <h1 className="text-18px sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
                Ekosistem Layanan & Proyek OrbitCloud
              </h1>
              <p className="text-[11px] sm:text-[12px] text-slate-300 font-medium mt-1 max-w-2xl leading-relaxed">
                Portofolio platform, API Gateway, repositori akademik, layanan AI, serta infrastruktur cloud yang berada di bawah naungan dan tata kelola Stenly / OrbitCloud.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80 mt-1">
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-2.5 flex flex-col">
                <span className="text-[8px] font-bold text-slate-400 uppercase">Total Ekosistem</span>
                <span className="text-[14px] font-extrabold text-white mt-0.5">5 Proyek Utama</span>
              </div>
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-2.5 flex flex-col">
                <span className="text-[8px] font-bold text-slate-400 uppercase">Uptime Network</span>
                <span className="text-[14px] font-extrabold text-emerald-400 mt-0.5">99.98%</span>
              </div>
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-2.5 flex flex-col">
                <span className="text-[8px] font-bold text-slate-400 uppercase">Status Sistem</span>
                <span className="text-[14px] font-extrabold text-indigo-300 mt-0.5">All Operational</span>
              </div>
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-2.5 flex flex-col">
                <span className="text-[8px] font-bold text-slate-400 uppercase">Arsitektur</span>
                <span className="text-[14px] font-extrabold text-sky-300 mt-0.5">Multi-Region</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-3.5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari domain, nama proyek, atau fitur..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-[10px] font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'api', label: 'API Gateway' },
              { id: 'ai', label: 'AI Platform' },
              { id: 'academic', label: 'Akademik' },
              { id: 'portfolio', label: 'Portofolio' },
              { id: 'hosting', label: 'Cloud Hosting' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-[9.5px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                    : 'bg-slate-100 hover:bg-slate-200/70 text-slate-600'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProjects.map((project) => (
            <div 
              key={project.id}
              className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                  <img 
                    src={project.imageUrl} 
                    alt={project.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                    referrerPolicy="no-referrer"
                    onError={(e: any) => {
                      e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-white border border-white/20 text-[8px] font-extrabold uppercase tracking-wider">
                      {project.categoryLabel}
                    </span>
                    <button
                      onClick={() => {
                        setEditingProject(project);
                        setNewImageUrl(project.imageUrl);
                      }}
                      className="p-1.5 bg-slate-900/80 backdrop-blur-md hover:bg-indigo-600 text-white rounded-lg text-[9px] font-bold transition-colors flex items-center gap-1 border border-white/20 cursor-pointer shadow-sm"
                      title="Ubah Gambar Banner URL"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span className="text-[8px] hidden sm:inline">Ubah Banner</span>
                    </button>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-600/90 text-white text-[9px] font-bold tracking-tight mb-1">
                        <Globe className="w-3 h-3 text-indigo-200" />
                        <span>{project.domain}</span>
                      </div>
                      <h3 className="text-[14px] font-extrabold text-white leading-tight drop-shadow-sm">
                        {project.title}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-[8px] font-extrabold flex items-center gap-1 shrink-0">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      {project.status}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3">
                  <p className="text-[10px] text-slate-600 font-medium leading-relaxed">
                    {project.description}
                  </p>

                  <div className="space-y-1.5 pt-1 border-t border-slate-100">
                    <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Fitur & Kapabilitas:</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {project.features.map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-[9px] font-semibold text-slate-700 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                          <Check className="w-2.5 h-2.5 text-indigo-600 shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 mt-auto flex items-center justify-between border-t border-slate-100/80 pt-3">
                <span className="text-[8.5px] font-bold text-slate-500">
                  {project.stats}
                </span>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold rounded-xl shadow-md shadow-indigo-600/20 transition-all hover:scale-102 cursor-pointer"
                >
                  <span>Kunjungi Situs</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white/80 border border-slate-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-[12px] font-bold text-slate-900">Ingin Mengintegrasikan API atau Layanan Ekosistem?</h4>
              <p className="text-[10px] text-slate-500 font-medium">Semua layanan di atas terhubung langsung dengan API Gateway OrbitCloud.</p>
            </div>
          </div>
          <Link
            href="/dashboard/mycoins"
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-extrabold rounded-xl transition-colors shrink-0"
          >
            Lihat API Key & Koin
          </Link>
        </div>
      </main>

      {editingProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3.5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-indigo-600" />
                <h3 className="text-[12px] font-bold text-slate-900">Kustomisasi Banner {editingProject.domain}</h3>
              </div>
              <button 
                onClick={() => setEditingProject(null)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[10px] text-slate-600 font-medium leading-relaxed">
              Masukkan URL gambar gambar banner baru untuk proyek <strong>{editingProject.title}</strong> ({editingProject.domain}). URL gambar akan disimpan di browser Anda.
            </p>

            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] font-bold text-slate-700 uppercase">URL Gambar / Direct Image Link:</label>
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="w-full px-3 py-2 text-[10px] font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {newImageUrl && (
              <div className="relative h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img 
                  src={newImageUrl} 
                  alt="Preview" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e: any) => {
                    e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80';
                  }}
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-slate-900/80 text-white text-[8px] font-bold rounded">Live Preview</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setEditingProject(null)}
                className="px-3.5 py-1.5 text-[10px] font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleSaveImageUrl}
                className="px-4 py-1.5 text-[10px] font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
              >
                Simpan Banner
              </button>
            </div>
          </div>
        </div>
      )}

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsSidebarOpen(false)}
          />

          <div className="relative w-72 max-w-[85vw] bg-slate-950 text-slate-200 h-full shadow-2xl flex flex-col z-10 border-r border-slate-800">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img 
                  src="https://files.catbox.moe/n1c0wv.jpg" 
                  className="w-6 h-6 rounded-md object-cover border border-slate-700" 
                  alt="Orbit Cloud Logo"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[12px] font-extrabold text-white">Orbit Cloud</span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-grow p-3 space-y-1 overflow-y-auto">
              <div className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider px-2.5 pt-2 pb-1">
                Navigasi Utama
              </div>

              <button
                onClick={() => {
                  router.push('/dashboard');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Server className="w-4 h-4 text-indigo-400" />
                <span>Dashboard Server</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/ecosystem');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-white bg-indigo-600/20 border border-indigo-500/30 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-sky-400" />
                  <span>Ekosistem OrbitCloud</span>
                </div>
                <span className="px-1.5 py-0.5 bg-sky-400/10 text-sky-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  NET
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/topup');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <span>Isi Saldo / Top Up</span>
                </div>
                <span className="px-1.5 py-0.5 bg-emerald-50/10 text-emerald-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  PROMO
                </span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/status');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Status Account</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/mycoins');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Coins className="w-4 h-4 text-yellow-400" />
                  <span>My Coins & Invites</span>
                </div>
                {user && (
                  <span className="px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                    {user.coins ?? 0}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  router.push('/free-tier');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors group cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Gift className="w-4 h-4 text-indigo-400" />
                  <span>Free Tier Catalog</span>
                </div>
                <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[7px] font-extrabold rounded-full uppercase tracking-wider">
                  GRATIS
                </span>
              </button>

              <div className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider px-2.5 pt-4 pb-2">
                Billing & Bantuan
              </div>

              <button
                onClick={() => {
                  router.push('/dashboard/history');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <History className="w-4 h-4 text-slate-400" />
                <span>Riwayat Top Up</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/history-servers');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Receipt className="w-4 h-4 text-slate-400" />
                <span>Riwayat Sewa Server</span>
              </button>

              <button
                onClick={() => {
                  router.push('/dashboard/settings');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Pengaturan Akun</span>
              </button>
            </nav>

            <div className="p-4 border-t border-slate-800 bg-slate-950/80">
              <button
                onClick={handleLogout}
                className="w-full py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 text-[10px] font-extrabold rounded-xl border border-red-500/20 hover:border-red-500/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>LOGOUT AKUN</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 bg-slate-900/90 backdrop-blur-sm text-white text-[10px] font-bold rounded-xl shadow-2xl shadow-slate-900/30 flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
