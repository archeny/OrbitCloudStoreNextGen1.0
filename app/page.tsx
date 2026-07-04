/* Created by Stenly */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Server, 
  MessageSquare, 
  Globe, 
  Bot, 
  Cpu, 
  Check, 
  ArrowRight, 
  Menu, 
  X, 
  Shield, 
  Coins, 
  Clock,
  Activity
} from 'lucide-react';

export default function LandingPage() {
  const [activeCategory, setActiveCategory] = useState<'vps' | 'bot' | 'domain'>('vps');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const plans = {
    vps: [
      {
        name: 'Lite Orbit',
        price: 'Rp 35.000',
        period: '/bln',
        desc: 'Server development hemat dan uji coba bot skala kecil.',
        specs: ['1 Core CPU Intel Xeon', '1 GB RAM DDR4', '20 GB NVMe Storage', 'Unmetered Bandwidth', '1 IP Dedicated', 'Full Root Access'],
        popular: false,
        checkBg: 'bg-sky-100 text-sky-700 border border-sky-300'
      },
      {
        name: 'Supernova VPS',
        price: 'Rp 75.000',
        period: '/bln',
        desc: 'Pilihan terbaik untuk server produksi, bot besar, & web app.',
        specs: ['2 Core CPU AMD EPYC', '4 GB RAM ECC', '50 GB NVMe Storage', 'Unmetered Bandwidth', '1 IP Dedicated', 'DDoS Protection'],
        popular: true,
        checkBg: 'bg-blue-100 text-blue-700 border border-blue-300'
      },
      {
        name: 'Galaxy High',
        price: 'Rp 145.000',
        period: '/bln',
        desc: 'Performa tinggi untuk database intensif dan game server.',
        specs: ['4 Core High-Freq CPU', '8 GB RAM ECC', '100 GB NVMe Storage', 'Unmetered Bandwidth', '1 IP Dedicated', 'DDoS Mitigation'],
        popular: false,
        checkBg: 'bg-indigo-100 text-indigo-700 border border-indigo-300'
      }
    ],
    bot: [
      {
        name: 'WA Starter Node',
        price: 'Rp 25.000',
        period: '/bln',
        desc: 'Runtime terisolasi 24 jam untuk bot WhatsApp aktif.',
        specs: ['Pre-installed Node.js 22', '512 MB RAM Dedicated', '5 GB NVMe Storage', '1 Multi-device Session', 'Auto-restart', 'Console Log Access'],
        popular: false,
        checkBg: 'bg-emerald-100 text-emerald-700 border border-emerald-300'
      },
      {
        name: 'Bot Runner Pro',
        price: 'Rp 45.000',
        period: '/bln',
        desc: 'Hosting bot Discord & Telegram berskala besar.',
        specs: ['Node.js & Python Runtime', '1.5 GB RAM ECC', '15 GB NVMe Storage', 'Unlimited Webhooks', 'Auto-restart', 'Git Push to Deploy'],
        popular: true,
        checkBg: 'bg-violet-100 text-violet-700 border border-violet-300'
      }
    ],
    domain: [
      {
        name: 'Global Reach (.com)',
        price: 'Rp 140.000',
        period: '/thn',
        desc: 'Ekstensi populer untuk membangun kredibilitas bisnis.',
        specs: ['Aktivasi Instan', 'Free DNS Management', 'Free Whois Privacy Guard', 'Email Forwarding', 'Anycast DNS Security'],
        popular: true,
        checkBg: 'bg-cyan-100 text-cyan-700 border border-cyan-300'
      },
      {
        name: 'Local Pride (.id)',
        price: 'Rp 225.000',
        period: '/thn',
        desc: 'Identitas digital resmi terpercaya di Indonesia.',
        specs: ['Aktivasi Otomatis', 'Low Latency Resolution', 'Free DNS Management', 'Free Whois Privacy Guard', 'SEO Friendly'],
        popular: false,
        checkBg: 'bg-rose-100 text-rose-700 border border-rose-300'
      }
    ]
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      <header className="sticky top-0 z-50 bg-white border-b border-blue-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5 text-white">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                </svg>
              </div>
              <span className="text-xs font-extrabold tracking-tight text-slate-950 uppercase">
                Orbit Cloud
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-4">
              <a href="#layanan" className="text-[10px] font-bold text-slate-600 hover:text-blue-600 transition-colors">Layanan</a>
              <a href="#fitur" className="text-[10px] font-bold text-slate-600 hover:text-blue-600 transition-colors">Keunggulan</a>
              <a href="#harga" className="text-[10px] font-bold text-slate-600 hover:text-blue-600 transition-colors">Paket</a>
              <a href="#faq" className="text-[10px] font-bold text-slate-600 hover:text-blue-600 transition-colors">FAQ</a>
            </nav>

            <div className="hidden md:flex items-center gap-2">
              <Link 
                href="/login" 
                className="px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:text-blue-600 transition-colors"
              >
                Masuk
              </Link>
              <Link 
                href="/register" 
                className="px-3.5 py-1 text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-colors"
              >
                Daftar
              </Link>
            </div>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="md:hidden p-1 rounded-xl text-slate-800 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-blue-100 px-4 py-2 space-y-0.5 shadow-md">
            <a 
              href="#layanan" 
              onClick={() => setMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600"
            >
              Layanan
            </a>
            <a 
              href="#fitur" 
              onClick={() => setMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600"
            >
              Keunggulan
            </a>
            <a 
              href="#harga" 
              onClick={() => setMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600"
            >
              Paket
            </a>
            <a 
              href="#faq" 
              onClick={() => setMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600"
            >
              FAQ
            </a>
            <div className="pt-1.5 border-t border-slate-100 flex flex-col gap-1">
              <Link 
                href="/login" 
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-1.5 text-[10px] font-bold text-slate-700 hover:bg-slate-50 rounded-lg"
              >
                Masuk
              </Link>
              <Link 
                href="/register" 
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-1.5 text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Daftar
              </Link>
            </div>
          </div>
        )}
      </header>

      <section className="bg-gradient-to-b from-blue-50/60 to-white py-8 border-b border-blue-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col gap-3 text-center lg:text-left">
              <span className="inline-flex items-center justify-center lg:justify-start gap-1">
                <span className="px-2 py-0.5 rounded-full bg-blue-100 border border-blue-200 text-[8px] font-extrabold text-blue-800 uppercase tracking-wider">
                  Automated Cloud Platform
                </span>
              </span>
              <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-950 tracking-tight leading-tight">
                Hosting VPS & Bot WhatsApp, Discord, Telegram Tercepat
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-600 max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
                Orbit Cloud menyediakan infrastruktur server premium otomatis untuk VPS, runtime bot obrolan mandiri, dan domain berkualitas dengan aktivasi real-time.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-2 justify-center lg:justify-start pt-1">
                <a 
                  href="#harga" 
                  className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-xl text-center shadow-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Mulai Sekarang</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
                <a 
                  href="#layanan" 
                  className="w-full sm:w-auto px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-800 text-[10px] font-bold border border-slate-250 rounded-xl text-center transition-colors"
                >
                  Lihat Layanan
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-[270px] bg-white border border-blue-100 rounded-2xl p-3 shadow-sm flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Orbit Server Cluster</span>
                  <div className="flex items-center gap-1 px-1.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-[8px] font-bold rounded-full">
                    <Activity className="w-2 h-2 text-emerald-600 shrink-0" />
                    <span>ONLINE</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="p-2 bg-blue-50/50 border border-blue-100 rounded-xl flex items-center gap-1.5">
                    <div className="w-5.5 h-5.5 rounded-lg bg-teal-600 flex items-center justify-center text-white shrink-0">
                      <Bot className="w-3 h-3" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-extrabold text-slate-950">WhatsApp</span>
                      <span className="text-[7px] font-bold text-teal-600">Active</span>
                    </div>
                  </div>

                  <div className="p-2 bg-blue-50/50 border border-blue-100 rounded-xl flex items-center gap-1.5">
                    <div className="w-5.5 h-5.5 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                      <Server className="w-3 h-3" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-extrabold text-slate-950">VPS KVM</span>
                      <span className="text-[7px] font-bold text-blue-600">AMD EPYC</span>
                    </div>
                  </div>

                  <div className="p-2 bg-blue-50/50 border border-blue-100 rounded-xl flex items-center gap-1.5">
                    <div className="w-5.5 h-5.5 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
                      <MessageSquare className="w-3 h-3" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-extrabold text-slate-950">Discord</span>
                      <span className="text-[7px] font-bold text-indigo-600">Active</span>
                    </div>
                  </div>

                  <div className="p-2 bg-blue-50/50 border border-blue-100 rounded-xl flex items-center gap-1.5">
                    <div className="w-5.5 h-5.5 rounded-lg bg-purple-600 flex items-center justify-center text-white shrink-0">
                      <Globe className="w-3 h-3" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-extrabold text-slate-950">Domain</span>
                      <span className="text-[7px] font-bold text-purple-600">Ready</span>
                    </div>
                  </div>
                </div>

                <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg flex justify-between items-center text-[8px] text-slate-600 font-mono">
                  <span>REGION:</span>
                  <span className="font-extrabold text-blue-600">SINGAPORE (SIN1)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="layanan" className="py-8 bg-white border-b border-blue-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-md mx-auto flex flex-col gap-1">
            <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-widest">Orbit Ecosystem</span>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-950 tracking-tight">Solusi Infrastruktur All-in-One</h2>
            <p className="text-[10px] text-slate-600 font-medium">Kami menyederhanakan penyediaan server dengan otomatisasi API yang handal.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-6">
            <div className="p-3 bg-blue-50/30 border border-blue-100/80 rounded-2xl flex flex-col gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Server className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-extrabold text-slate-950">KVM VPS Hosting</h3>
              <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                Server virtual private terisolasi penuh menggunakan virtualisasi KVM. Ideal untuk hosting web aplikasi, database, dan server game.
              </p>
              <div className="pt-2 border-t border-blue-100 mt-auto flex flex-col gap-1.5 text-[10px] font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>KVM Kernel Terisolasi</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>Alamat IP Dedicated</span>
                </span>
              </div>
            </div>

            <div className="p-3 bg-teal-50/20 border border-teal-100/80 rounded-2xl flex flex-col gap-2">
              <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white">
                <Bot className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-extrabold text-slate-950">Dedicated Bot Runner</h3>
              <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                Infrastruktur khusus yang dioptimalkan untuk menjalankan bot WhatsApp, Discord, dan Telegram terus-menerus tanpa gangguan.
              </p>
              <div className="pt-2 border-t border-teal-100 mt-auto flex flex-col gap-1.5 text-[10px] font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-teal-100 text-teal-700 border border-teal-200 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>Node.js & Python Ready</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-teal-100 text-teal-700 border border-teal-200 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>Deteksi Crash Otomatis</span>
                </span>
              </div>
            </div>

            <div className="p-3 bg-purple-50/20 border border-purple-100/80 rounded-2xl flex flex-col gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-600 flex items-center justify-center text-white">
                <Globe className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-extrabold text-slate-950">Registrasi Domain</h3>
              <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                Pencarian dan pendaftaran nama domain populer (.com, .id, dll) dengan DNS panel manager gratis tanpa biaya tersembunyi.
              </p>
              <div className="pt-2 border-t border-purple-100 mt-auto flex flex-col gap-1.5 text-[10px] font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>Aktivasi Real-time</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>Proteksi Privasi Whois</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="fitur" className="py-8 bg-slate-50 border-b border-blue-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col gap-2.5">
              <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-widest">Infrastruktur Stabil</span>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-950 tracking-tight leading-snug">
                Stabilitas Maksimal untuk Bisnis & Developer
              </h2>
              <p className="text-[10px] text-slate-600 leading-relaxed font-medium">
                Didesain secara khusus untuk memenuhi standar keandalan tinggi. Panel kami sangat padat, responsif, dan mudah digunakan langsung melalui perangkat seluler Anda.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1.5">
                <div className="flex items-start gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-extrabold text-slate-950">Basic DDoS Shield</h4>
                    <p className="text-[9px] text-slate-500 font-medium">Meringankan beban dari serangan jaringan.</p>
                  </div>
                </div>

                <div className="flex items-start gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                    <Cpu className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-extrabold text-slate-950">Hardware Modern</h4>
                    <p className="text-[9px] text-slate-500 font-medium">SSD NVMe kencang dengan memori ECC.</p>
                  </div>
                </div>

                <div className="flex items-start gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                    <Coins className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-extrabold text-slate-950">Tanpa Biaya Siluman</h4>
                    <p className="text-[9px] text-slate-500 font-medium">Harga tetap jujur tanpa perpanjangan jebakan.</p>
                  </div>
                </div>

                <div className="flex items-start gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-extrabold text-slate-950">Setup 60 Detik</h4>
                    <p className="text-[9px] text-slate-500 font-medium">Server langsung dideploy otomatis.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center w-full">
              <div className="w-full max-w-sm relative aspect-video bg-sky-50/40 rounded-xl overflow-hidden border border-blue-100">
                <Image
                  src="https://img-coe.wuaze.com/storage/images/2026/07/img_6a4513bdd7cc0.jpeg"
                  alt="Infrastruktur Cloud Stabil"
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-6 bg-white border-b border-blue-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-md mx-auto flex flex-col gap-0.5 mb-5">
            <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-widest">Integrasi Modern</span>
            <h3 className="text-xs font-extrabold text-slate-950 tracking-tight">Teknologi & Partner Ekosistem</h3>
          </div>
          
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 max-w-3xl mx-auto">
            <div className="p-2 bg-blue-50/40 border border-blue-100/60 rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all">
              <div className="w-7 h-7 rounded-lg bg-white border border-blue-100 flex items-center justify-center text-slate-900 shrink-0">
                <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 4c-4.41 0-8 3.59-8 8s3.59 8 8 8 8-3.59 8-8-3.59-8-8-8zm-1 3h2v2h-2V7zm0 4h2v6h-2v-6z" />
                </svg>
              </div>
              <span className="text-[9px] font-extrabold text-slate-900">Node.js LTS</span>
              <span className="text-[7px] font-bold text-slate-500">v20+ Runtime</span>
            </div>

            <div className="p-2 bg-blue-50/40 border border-blue-100/60 rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all">
              <div className="w-7 h-7 rounded-lg bg-white border border-blue-100 flex items-center justify-center text-slate-900 shrink-0">
                <svg className="w-4 h-4 text-teal-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm1 12H11v-2h2v2zm0-4H11V7h2v5z" />
                </svg>
              </div>
              <span className="text-[9px] font-extrabold text-slate-900">Python 3.11</span>
              <span className="text-[7px] font-bold text-slate-500">AI & Scripting</span>
            </div>

            <div className="p-2 bg-blue-50/40 border border-blue-100/60 rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all">
              <div className="w-7 h-7 rounded-lg bg-white border border-blue-100 flex items-center justify-center text-slate-900 shrink-0">
                <svg className="w-4 h-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                  <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                  <line x1="6" y1="6" x2="6.01" y2="6" />
                  <line x1="6" y1="18" x2="6.01" y2="18" />
                </svg>
              </div>
              <span className="text-[9px] font-extrabold text-slate-900">KVM Host</span>
              <span className="text-[7px] font-bold text-slate-500">Kernel Virtual</span>
            </div>

            <div className="p-2 bg-blue-50/40 border border-blue-100/60 rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all">
              <div className="w-7 h-7 rounded-lg bg-white border border-blue-100 flex items-center justify-center text-slate-900 shrink-0">
                <svg className="w-4 h-4 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <span className="text-[9px] font-extrabold text-slate-900">AMD EPYC</span>
              <span className="text-[7px] font-bold text-slate-500">EPYC Core</span>
            </div>

            <div className="p-2 bg-blue-50/40 border border-blue-100/60 rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all">
              <div className="w-7 h-7 rounded-lg bg-white border border-blue-100 flex items-center justify-center text-slate-900 shrink-0">
                <svg className="w-4 h-4 text-cyan-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <ellipse cx="12" cy="5" rx="9" ry="3" />
                  <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
                </svg>
              </div>
              <span className="text-[9px] font-extrabold text-slate-900">MySQL 8.0</span>
              <span className="text-[7px] font-bold text-slate-500">Database Pool</span>
            </div>

            <div className="p-2 bg-blue-50/40 border border-blue-100/60 rounded-xl flex flex-col items-center justify-center gap-1 text-center transition-all">
              <div className="w-7 h-7 rounded-lg bg-white border border-blue-100 flex items-center justify-center text-slate-900 shrink-0">
                <svg className="w-4 h-4 text-rose-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <span className="text-[9px] font-extrabold text-slate-900">Real-time API</span>
              <span className="text-[7px] font-bold text-slate-500">Auto Provision</span>
            </div>
          </div>
        </div>
      </section>

      <section id="harga" className="py-8 bg-white border-b border-blue-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-md mx-auto flex flex-col gap-1">
            <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-widest">Layanan Terbaik</span>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-950 tracking-tight">Paket Layanan Fleksibel</h2>
            <p className="text-[10px] text-slate-600 font-medium">Sistem berlangganan bulanan tanpa komitmen jangka panjang.</p>
          </div>

          <div className="flex justify-center mt-4">
            <div className="inline-flex p-0.5 bg-blue-50 rounded-full border border-blue-100 shadow-inner">
              <button 
                onClick={() => setActiveCategory('vps')}
                className={`px-3 py-1 text-[9px] font-extrabold rounded-full transition-colors ${activeCategory === 'vps' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-700 hover:text-blue-600'}`}
              >
                VPS KVM
              </button>
              <button 
                onClick={() => setActiveCategory('bot')}
                className={`px-3 py-1 text-[9px] font-extrabold rounded-full transition-colors ${activeCategory === 'bot' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-700 hover:text-blue-600'}`}
              >
                Bot Hosting
              </button>
              <button 
                onClick={() => setActiveCategory('domain')}
                className={`px-3 py-1 text-[9px] font-extrabold rounded-full transition-colors ${activeCategory === 'domain' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-700 hover:text-blue-600'}`}
              >
                Domain
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6 justify-center">
            {plans[activeCategory].map((plan, index) => (
              <div 
                key={index}
                className={`relative p-4 rounded-2xl border flex flex-col gap-3 transition-all ${plan.popular ? 'bg-white border-2 border-blue-600 shadow-sm' : 'bg-slate-50 border-slate-200'}`}
              >
                {plan.popular && (
                  <span className="absolute top-0 right-4 -translate-y-1/2 px-2 py-0.5 bg-blue-600 text-[7px] font-extrabold text-white uppercase rounded-full tracking-wider">
                    Rekomendasi
                  </span>
                )}
                <div>
                  <h4 className="text-xs font-extrabold text-slate-950">{plan.name}</h4>
                  <p className="text-[10px] text-slate-600 mt-0.5 min-h-[28px] font-medium leading-relaxed">{plan.desc}</p>
                </div>

                <div className="flex items-baseline gap-0.5 py-1.5 border-y border-blue-50">
                  <span className="text-sm font-extrabold text-slate-950">{plan.price}</span>
                  <span className="text-[9px] text-slate-500 font-bold">{plan.period}</span>
                </div>

                <ul className="space-y-1.5 py-1.5 flex-grow text-[10px] text-slate-700 font-medium">
                  {plan.specs.map((spec, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 shadow-sm ${plan.checkBg}`}>
                        <Check className="w-2 h-2 stroke-[3]" />
                      </span>
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>

                <Link 
                  href="/register"
                  className={`w-full py-2 text-[10px] font-extrabold rounded-xl text-center transition-colors ${plan.popular ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm' : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'}`}
                >
                  Pesan Sekarang
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-8 bg-slate-50 border-b border-blue-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center flex flex-col gap-1 mb-6">
            <span className="text-[8px] font-extrabold text-blue-600 uppercase tracking-widest">Pusat Informasi</span>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-950">Pertanyaan yang Sering Diajukan</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-white border border-slate-200 rounded-2xl space-y-1">
              <h4 className="text-[10px] font-extrabold text-slate-950">Apakah server VPS instan langsung online?</h4>
              <p className="text-[9px] text-slate-600 leading-relaxed font-medium">
                Ya. Sistem kami segera memproses provisioning virtual machine otomatis setelah pembayaran sukses terverifikasi.
              </p>
            </div>

            <div className="p-3 bg-white border border-slate-200 rounded-2xl space-y-1">
              <h4 className="text-[10px] font-extrabold text-slate-950">Apa keunggulan hosting bot WhatsApp di sini?</h4>
              <p className="text-[9px] text-slate-600 leading-relaxed font-medium">
                Orbit Cloud menawarkan runtime Node.js terisolasi sehingga bot Anda dapat aktif terus dengan latensi minimal.
              </p>
            </div>

            <div className="p-3 bg-white border border-slate-200 rounded-2xl space-y-1">
              <h4 className="text-[10px] font-extrabold text-slate-950">Metode pembayaran apa saja yang tersedia?</h4>
              <p className="text-[9px] text-slate-600 leading-relaxed font-medium">
                Kami mendukung QRIS otomatis serta Virtual Account bank-bank nasional secara instan.
              </p>
            </div>

            <div className="p-3 bg-white border border-slate-200 rounded-2xl space-y-1">
              <h4 className="text-[10px] font-extrabold text-slate-950">Apakah ada tim bantuan teknis 24 jam?</h4>
              <p className="text-[9px] text-slate-600 leading-relaxed font-medium">
                Ya, tim dukungan kami bersedia melayani kebutuhan mendesak Anda kapan saja melalui tiket di dalam dasbor.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-8 border-b border-blue-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="bg-slate-950 rounded-2xl p-5 text-white relative overflow-hidden flex flex-col items-center text-center gap-2.5 shadow-md">
            <h2 className="text-sm sm:text-base font-extrabold tracking-tight max-w-sm">
              Beralih ke Server Otomatis Berkinerja Tinggi
            </h2>
            <p className="text-slate-300 max-w-sm text-[9px] leading-relaxed font-medium">
              Dapatkan kenyamanan mengelola VPS premium dan bot hosting dalam satu dasbor modern. Buat akun gratis sekarang juga.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full justify-center pt-1.5">
              <Link 
                href="/register" 
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-center text-[10px] shadow-sm transition-colors"
              >
                Daftar & Mulai
              </Link>
              <Link 
                href="/login" 
                className="w-full sm:w-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-xl text-center text-[10px] border border-slate-800 transition-colors"
              >
                Masuk Akun
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-300 py-6 mt-auto text-[10px] border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <div className="col-span-2 flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-white">
                <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3 text-white">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="3" fill="currentColor" />
                  </svg>
                </div>
                <span className="text-xs font-extrabold tracking-tight uppercase">Orbit Cloud</span>
              </div>
              <p className="text-[9px] text-slate-400 leading-relaxed max-w-xs font-medium">
                Orbit Cloud menyediakan VPS KVM performa tinggi, dedicated runtime bot, dan pendaftaran domain otomatis premium.
              </p>
              <p className="text-[9px] text-slate-400 font-medium">
                Hubungi: <a href="mailto:support@orbitcloud.id" className="hover:text-white transition-colors">support@orbitcloud.id</a>
              </p>
            </div>

            <div className="flex flex-col gap-1.5 font-medium">
              <span className="text-[8px] font-extrabold text-white uppercase tracking-wider">Layanan</span>
              <a href="#harga" className="hover:text-white transition-colors">VPS Hosting</a>
              <a href="#harga" className="hover:text-white transition-colors">Bot WhatsApp</a>
              <a href="#harga" className="hover:text-white transition-colors">Bot Discord</a>
              <a href="#harga" className="hover:text-white transition-colors">Sewa Domain</a>
            </div>

            <div className="flex flex-col gap-1.5 font-medium">
              <span className="text-[8px] font-extrabold text-white uppercase tracking-wider">Fitur</span>
              <span className="text-slate-400">Penyediaan Instan</span>
              <span className="text-slate-400">Infrastruktur Handal</span>
              <span className="text-slate-400">Node Terisolasi KVM</span>
              <span className="text-slate-400">DNS Manager</span>
            </div>

            <div className="flex flex-col gap-1.5 font-medium">
              <span className="text-[8px] font-extrabold text-white uppercase tracking-wider">Legal</span>
              <span className="text-slate-400">Ketentuan Layanan</span>
              <span className="text-slate-400">Kebijakan Privasi</span>
              <span className="text-slate-400">Kebijakan Pengembalian</span>
              <span className="text-slate-400">Panduan Server</span>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-4 pt-3 flex flex-col sm:flex-row justify-between items-center gap-2">
            <p className="text-[9px] text-slate-500 font-medium">
              &copy; {new Date().getFullYear()} Orbit Cloud. Seluruh hak cipta dilindungi. Dibuat oleh Stanley.
            </p>
            
            <div className="flex items-center gap-2 text-[8px] text-slate-500">
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-lg">
                <span>SOC2 Compliant</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-lg">
                <span>ISO 27001 Certified</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
