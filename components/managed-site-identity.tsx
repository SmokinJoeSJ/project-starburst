'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
const siteId = '518918e1-9cca-4144-bd1a-ff190bd221f1';
const endpoint = 'https://platinumluxemedia.com/api/site-identity?site_id=' + siteId;
type Identity = { logo: string | null; name: string; rejectLogo: () => void };
const IdentityContext = createContext<Identity>({ logo: null, name: 'Project Starburst', rejectLogo: () => {} });
function assetUrl(value: unknown, kind: string): string | null {
  if (typeof value !== 'string') return null;
  try {
    const u = new URL(value);
    return !u.username && !u.password && u.origin === 'https://platinumluxemedia.com' && u.pathname === '/api/site-identity' && u.searchParams.get('site_id') === siteId && u.searchParams.get('asset') === kind && /^[a-f0-9-]{36}$/i.test(u.searchParams.get('revision') || '') ? u.href : null;
  } catch { return null; }
}
export function ManagedIdentityProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<Omit<Identity, 'rejectLogo'>>({ logo: null, name: 'Project Starburst' });
  const [favicon, setFavicon] = useState<string | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    let stopped = false;
    let request: AbortController | undefined;
    const load = () => {
      request?.abort();
      request = new AbortController();
      const activeRequest = request;
      void fetch(endpoint, { cache: 'no-store', credentials: 'omit', signal: request.signal })
        .then(response => response.ok ? response.json() : Promise.reject(new Error('Identity unavailable')))
        .then((value: unknown) => {
          if (!value || typeof value !== 'object') return;
          const data = value as { name?: unknown; logo?: { url?: unknown }; favicon?: { url?: unknown } };
          if (stopped || request !== activeRequest || activeRequest.signal.aborted) return;
          setIdentity({ logo: assetUrl(data.logo?.url, 'logo'), name: typeof data.name === 'string' ? data.name : 'Project Starburst' });
          const nextFavicon = assetUrl(data.favicon?.url, 'favicon');
          if (!nextFavicon) setFavicon(null);
          else {
            const image = new Image();
            image.crossOrigin = 'anonymous';
            image.onload = () => { if (!stopped && request === activeRequest && !activeRequest.signal.aborted) setFavicon(nextFavicon); };
            image.onerror = () => { if (!stopped && request === activeRequest && !activeRequest.signal.aborted) setFavicon(null); };
            image.src = nextFavicon;
          }
        }).catch(() => { /* Keep the built-in identity when the service is unavailable. */ });
    };
    const visible = () => { if (document.visibilityState === 'visible') load(); };
    load();
    window.addEventListener('focus', load);
    document.addEventListener('visibilitychange', visible);
    return () => { stopped = true; request?.abort(); window.removeEventListener('focus', load); document.removeEventListener('visibilitychange', visible); };
  }, []);
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]'));
    if (!links.length) { const link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); links.push(link); }
    for (const link of links) { link.href = favicon || '/assets/favicon.svg'; link.type = favicon ? 'image/png' : 'image/svg+xml'; link.onerror = favicon ? () => setFavicon(null) : null; }
    return () => { for (const link of links) link.onerror = null; };
  }, [favicon, pathname]);
  return <IdentityContext.Provider value={{ ...identity, rejectLogo: () => setIdentity(previous => ({ ...previous, logo: null })) }}>{children}</IdentityContext.Provider>;
}
export function useManagedIdentity() { return useContext(IdentityContext); }
