'use client';
import { useManagedIdentity } from '@/components/managed-site-identity';
import { ContentText } from '@/components/content/fields';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { CtaLink } from '@/components/cta';
import { CopyrightYear } from '@/components/copyright-year';
import { organization } from '@/lib/organization';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';

export const navigation = [
  ['Get Help', '/get-help'],
  ['About Us', '/about-us'],
  ['Souper Supper', '/soupersupper'],
  ['Volunteer', '/volunteer'],
  ['Contact Us', '/contact'],
  ['Donate', '/donate'],
] as const;

function NavigationLinks({
  pathname,
  close,
}: {
  pathname?: string;
  close?: () => void;
}) {
  return (
    <>
      {navigation.map(([name, href]) => {
        const current = pathname === href ? 'page' : undefined;
        return name === 'Get Help' || name === 'Donate' ? (
          <CtaLink
            key={href}
            href={href}
            variant={name === 'Get Help' ? 'primary' : 'secondary'}
            icon="none"
            aria-current={current}
            onClick={close}
          >
            {name}
          </CtaLink>
        ) : (
          <Link key={href} href={href} aria-current={current} onClick={close}>
            {name}
          </Link>
        );
      })}
    </>
  );
}
export function Header({
  pathnameOverride,
}: { pathnameOverride?: string } = {}) {
  const managed = useManagedIdentity();
  const actualPathname = usePathname();
  const pathname = pathnameOverride ?? actualPathname;
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header site-header--light site-header--uniform">
      <Link href="/" aria-label="Project Starburst home">
        <span className={managed.logo ? "logo managed-header-logo" : "logo anniversary-header-logo"}>
          <img
            src={managed.logo || "/assets/anniversary-header-original.jpg"}
            onError={managed.rejectLogo}
            alt={managed.logo ? managed.name : "Project Starburst — food pantry plus, celebrating 55 years"}
            width="940"
            height="788"
          />
        </span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <NavigationLinks pathname={pathname} />
      </nav>
      <div className="header-controls">
        <CtaLink className="header-quick-help" href="/get-help" icon="none">
          Get Help
        </CtaLink>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="mobile-menu" aria-label="Open navigation">
            <Menu size={28} aria-hidden="true" />
          </SheetTrigger>
          <SheetContent className="mobile-panel">
            <SheetTitle>Project Starburst</SheetTitle>
            <SheetDescription>
              Neighbors helping neighbors since {organization.founded}.
            </SheetDescription>
            <nav aria-label="Mobile navigation">
              <NavigationLinks
                pathname={pathname}
                close={() => setOpen(false)}
              />
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
export function FacebookBand() {
  return (
    <section
      className="facebook-band sb-facebook-band"
      aria-labelledby="facebook-heading"
    >
      <div className="facebook-card">
        <img
          src="/assets/facebook.svg"
          alt=""
          width="48"
          height="48"
          loading="lazy"
        />
        <div>
          <h2 id="facebook-heading">
            <ContentText fieldId="shared.facebook.heading" />
          </h2>
          <p>
            <ContentText fieldId="shared.facebook.description" />
          </p>
        </div>
        <CtaLink
          href={organization.facebook}
          variant="secondary"
          icon="external"
          target="_blank"
          rel="noopener noreferrer"
        >
          <ContentText fieldId="shared.facebook.action" />
          <span className="sr-only"> (opens in a new tab)</span>
        </CtaLink>
      </div>
    </section>
  );
}
export function Footer() {
  const managed = useManagedIdentity();
  return (
    <footer className="site-footer modern-footer">
      <div className="footer-shell">
        <div className="footer-top">
          <Link href="/" aria-label="Project Starburst home">
            <img
              className="logo"
              src={managed.logo || "/assets/logo.svg"}
              onError={managed.rejectLogo}
              alt="Project Starburst"
              width="155"
              height="56"
            />
          </Link>
          <nav aria-label="Footer navigation">
            {navigation.map(([name, href]) => (
              <Link key={href} href={href}>
                {name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-grid">
          <div className="footer-mission">
            <p>
              Project Starburst&apos;s mission is to provide food and basic
              needs in a dignified manner for our neighbors in Mecosta and
              Osceola Counties. We are primarily a food and hygiene need pantry
              but offer other services as well.
            </p>
          </div>
          <address className="footer-address">
            <p>
              <span className="footer-label">Hours:</span>{' '}
              <ContentText fieldId="shared.hours.days" />,{' '}
              <ContentText fieldId="shared.hours.time" />.
            </p>
            <p>
              <span className="footer-label">Phone:</span>{' '}
              <a href={organization.phone.href}>
                <ContentText fieldId="shared.phone.display" />
              </a>
            </p>
            <p>
              <a
                href={organization.directions}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="footer-label">Address:</span>{' '}
                {organization.address.street}, {organization.address.mailingBox}
                , {organization.address.city}, {organization.address.state}{' '}
                {organization.address.zip}
                <span className="sr-only"> (map opens in a new tab)</span>
              </a>
            </p>
            <p>
              <span className="footer-label">Email:</span>{' '}
              <a href={organization.emailHref}>
                <ContentText fieldId="shared.email" />
              </a>
            </p>
          </address>
          <div className="footer-legal">
            <p>
              © <CopyrightYear /> Project Starburst. All rights reserved.
            </p>
            <p>A 501(c)(3) nonprofit organization.</p>
          </div>
          <div className="partners">
            <img
              src="/assets/united-way.jpg"
              alt="United Way"
              width="124"
              height="55"
            />
            <img
              src="/assets/fremont-area.jpg"
              alt="Fremont Area Community Foundation"
              width="124"
              height="55"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
