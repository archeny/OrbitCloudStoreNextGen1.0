/* Created by Stenly */
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Loader2 } from 'lucide-react';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export default function RootIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      if (typeof window === 'undefined') return;

      const storedUser = localStorage.getItem('session_user');
      if (!storedUser) {
        router.replace('/login');
        return;
      }

      try {
        const parsed = JSON.parse(storedUser);
        let sessionToken = parsed.session_token || '';

        const headers: Record<string, string> = {};
        if (sessionToken) {
          headers['Authorization'] = `Bearer ${sessionToken}`;
          headers['x-session-token'] = sessionToken;
        }

        const url = parsed.id ? `/api/user/profile?id=${parsed.id}` : '/api/user/profile';
        const res = await fetch(url, { headers });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            localStorage.setItem(
              'session_user',
              JSON.stringify({ ...data.user, ...(sessionToken ? { session_token: sessionToken } : {}) })
            );
            router.replace('/dashboard');
            return;
          }
        }

        // If session token/user profile check fails, clean up and redirect to login
        localStorage.removeItem('session_user');
        router.replace('/login');
      } catch (e) {
        router.replace('/login');
      }
    };

    checkAuthAndRedirect();
  }, [router]);

  return (
    <div className={`${jakarta.className} min-h-screen bg-slate-950 text-white flex flex-col justify-center items-center p-4 selection:bg-indigo-500 selection:text-white`}>
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <img 
            src="https://files.catbox.moe/n1c0wv.jpg" 
            className="w-12 h-12 rounded-xl object-cover border border-slate-800 shadow-2xl shadow-indigo-500/20" 
            alt="Orbit Cloud Logo"
            referrerPolicy="no-referrer"
          />
          <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          <span className="text-xs font-semibold text-slate-400 tracking-wide">
            Mengalihkan halaman…
          </span>
        </div>
      </div>
    </div>
  );
}
