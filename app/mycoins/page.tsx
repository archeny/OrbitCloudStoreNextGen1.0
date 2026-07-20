/* by Stenly */
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function MyCoinsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/mycoins');
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
        <span className="text-[10px] font-semibold text-slate-500 tracking-wide">Mengalihkan ke My Coins…</span>
      </div>
    </div>
  );
}
