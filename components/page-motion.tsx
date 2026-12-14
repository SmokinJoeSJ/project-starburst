'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Progressive enhancement: no hidden SSR content, route waits or scroll interception.
export function PageMotion() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === '/plm-preview') return;
    const main = document.querySelector('main');
    if (!main || typeof Element.prototype.animate !== 'function') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;
    const animations = new Set<Animation>();
    const reveal = (element: Element, distance = 8) => {
      const animation = element.animate(
        [
          { opacity: 0.82, transform: `translateY(${distance}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' },
      );
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    };
    const intro = main.querySelector(
      '.home-hero-content, .page-hero-content, .action-hero-copy',
    );
    if (intro) reveal(intro, 6);
    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                observer?.unobserve(entry.target);
                if (!preference.matches) reveal(entry.target);
              }
            },
            { rootMargin: '0px 0px 48px 0px', threshold: 0 },
          )
        : null;
    for (const section of main.querySelectorAll(
      ':scope > section:not(.hero):not(.action-hero), :scope > article',
    )) {
      if (section.getBoundingClientRect().top > window.innerHeight * 0.85)
        observer?.observe(section);
    }
    const cancel = () => {
      if (!preference.matches) return;
      observer?.disconnect();
      for (const animation of animations) animation.cancel();
      animations.clear();
    };
    preference.addEventListener('change', cancel);
    return () => {
      observer?.disconnect();
      preference.removeEventListener('change', cancel);
      for (const animation of animations) animation.cancel();
    };
  }, [pathname]);
  return null;
}
