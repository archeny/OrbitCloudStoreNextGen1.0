/* by Stenly */
import React, { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
}

export default function TurnstileWidget({ onVerify }: TurnstileWidgetProps) {
  const [siteKey, setSiteKey] = useState<string>('');
  const [mounted, setMounted] = useState(false);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(handle);
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchConfig() {
      try {
        const res = await fetch('/api/auth/turnstile-config');
        if (res.ok) {
          const data = await res.json();
          if (active && data.siteKey) {
            setSiteKey(data.siteKey);
          }
        }
      } catch (err) {
        if (active) {
          setSiteKey('1x00000000000000000000AA');
        }
      }
    }
    fetchConfig();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!siteKey || !turnstileContainerRef.current) return;

    let active = true;
    let localWidgetId: string | null = null;

    const renderWidget = () => {
      if (typeof window !== 'undefined' && (window as any).turnstile) {
        try {
          if (localWidgetId) {
            (window as any).turnstile.remove(localWidgetId);
          }
          if (turnstileContainerRef.current) {
            turnstileContainerRef.current.innerHTML = '';
          }
          const id = (window as any).turnstile.render(turnstileContainerRef.current, {
            sitekey: siteKey,
            callback: (token: string) => {
              if (active) onVerify(token);
            },
            'expired-callback': () => {
              if (active) onVerify('');
            },
            'error-callback': () => {
              if (active) onVerify('');
            }
          });
          localWidgetId = id;
        } catch (err) {
          
        }
      }
    };

    const interval = setInterval(() => {
      if (typeof window !== 'undefined' && (window as any).turnstile) {
        renderWidget();
        clearInterval(interval);
      }
    }, 100);

    return () => {
      active = false;
      clearInterval(interval);
      if (localWidgetId && typeof window !== 'undefined' && (window as any).turnstile) {
        try {
          (window as any).turnstile.remove(localWidgetId);
        } catch (e) {
          
        }
      }
    };
  }, [siteKey, onVerify]);

  if (!mounted) {
    return (
      <div className="w-full flex justify-center py-1 select-none">
        <div className="cf-turnstile"></div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center py-1 select-none">
      <Script 
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" 
        strategy="afterInteractive" 
      />
      <div ref={turnstileContainerRef} className="cf-turnstile"></div>
    </div>
  );
}
