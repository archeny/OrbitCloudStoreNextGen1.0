/* by Stenly */
'use client';

import { useEffect } from 'react';

export default function CsrfInterceptor() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const getCookie = (name: string): string | null => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
      return null;
    };

    try {
      const originalFetch = window.fetch;
      if (!originalFetch) return;

      Object.defineProperty(window, 'fetch', {
        value: async function (input: RequestInfo | URL, init?: RequestInit) {
          const method = (init?.method || 'GET').toUpperCase();
          let urlStr = '';
          if (typeof input === 'string') {
            urlStr = input;
          } else if (input instanceof URL) {
            urlStr = input.toString();
          } else if (input && typeof input === 'object' && 'url' in input) {
            urlStr = (input as any).url;
          }

          if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
            const isSameOrigin = !urlStr.startsWith('http://') && !urlStr.startsWith('https://') || urlStr.startsWith(window.location.origin);
            if (isSameOrigin) {
              const csrfToken = getCookie('csrf_token');
              if (csrfToken) {
                init = init || {};
                const headers = new Headers(init.headers || {});
                if (!headers.has('x-csrf-token')) {
                  headers.set('x-csrf-token', csrfToken);
                }
                init.headers = headers;
              }
            }
          }

          const response = await originalFetch.call(window, input, init);
          if (response.status === 401 && !urlStr.includes('/api/auth/login')) {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('session_user');
              window.location.href = '/login?unauthorized=1';
            }
          }
          return response;
        },
        configurable: true,
        writable: true,
        enumerable: true
      });
    } catch (err) {
      console.error('CSRF Interceptor failed to patch window.fetch:', err);
    }
  }, []);

  return null;
}
