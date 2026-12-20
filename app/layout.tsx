import { approvedContent } from '@/lib/content/approved';
import { siteMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import { SiteChrome } from '@/components/content/site-chrome';
import { organization } from '@/lib/organization';
import { PRODUCTION_ORIGIN } from '@/lib/deployment-policy.mjs';
import './globals.css';
import './actions.css';
import './about.css';
import './contact.css';
import './footer.css';
import './facebook.css';
import './home.css';
import './icons.css';
import './navigation.css';
import './editor-preview.css';
export const metadata: Metadata = {
  title: {
    default: 'Project Starburst | Food Pantry in Big Rapids, MI',
    template: '%s | Project Starburst',
  },
  description:
    'Project Starburst provides food, personal hygiene, and essential items to neighbors in Mecosta and Osceola counties with dignity, respect, and compassion.',
  icons: { icon: { url: '/assets/favicon.svg', type: 'image/svg+xml' } },
  ...siteMetadata,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/assets/souvenir-bold.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/assets/souvenir-medium.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body data-content-revision={approvedContent.baseContentHash}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'NGO',
              '@id': PRODUCTION_ORIGIN + '/#organization',
              name: organization.name,
              url: PRODUCTION_ORIGIN + '/',
              logo: PRODUCTION_ORIGIN + '/assets/logo.svg',
              telephone: organization.phone.number,
              email: organization.email,
              sameAs: [organization.facebook],
              address: {
                '@type': 'PostalAddress',
                streetAddress: organization.address.street,
                addressLocality: organization.address.city,
                addressRegion: organization.address.state,
                postalCode: organization.address.zip,
                addressCountry: 'US',
              },
            }).replace(/</g, '\\u003c'),
          }}
        />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
