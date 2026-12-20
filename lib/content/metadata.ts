import type { Metadata } from 'next';
import { approvedText, type FieldId } from './approved';
import { routeMetadata } from '@/lib/seo';
import { PRODUCTION_ORIGIN } from '@/lib/deployment-policy.mjs';
export function contentMetadata(page: string, path: string): Metadata {
  const title = approvedText((page + '.seo.title') as FieldId);
  const description = approvedText((page + '.seo.description') as FieldId);
  return {
    ...routeMetadata(path),
    title: page === 'home' ? { absolute: title } : title,
    description,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: 'Project Starburst',
      title,
      description,
      url: new URL(path, PRODUCTION_ORIGIN).href,
      images: [{ url: '/assets/family.jpg', alt: 'Family enjoying time together' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/assets/family.jpg'],
    },
  };
}
