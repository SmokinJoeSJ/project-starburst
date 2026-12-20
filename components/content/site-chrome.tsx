'use client';
import { ManagedIdentityProvider } from '@/components/managed-site-identity';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Header, Footer, FacebookBand } from '@/components/site-shell';
import { publicRoutes } from '@/lib/routes.mjs';
import { PageMotion } from '@/components/page-motion';
export function SiteChrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path === '/plm-preview') return children;
  return (
    <ManagedIdentityProvider>
      <Header />
      <PageMotion />
      {children}
      {publicRoutes.includes(path) && <FacebookBand />}
      <Footer />
    </ManagedIdentityProvider>
  );
}
