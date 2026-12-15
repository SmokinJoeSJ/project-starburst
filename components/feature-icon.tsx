import type { LucideIcon } from 'lucide-react';

// Decorative icons always accompany text; one shape, stroke and color system.
export function FeatureIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="feature-icon" aria-hidden="true">
      <Icon size={28} strokeWidth={1.75} focusable="false" />
    </span>
  );
}
