import {
  ShoppingBasket,
  Soup,
  HeartHandshake,
  HandHeart,
  Users,
  UserPlus,
  MessagesSquare,
  Droplets,
  Baby,
  House,
  MapPin,
  Phone,
  Mail,
  type LucideIcon,
} from 'lucide-react';

const tones = new Map<LucideIcon, string>([
  [ShoppingBasket, 'green'],
  [Soup, 'green'],
  [HeartHandshake, 'coral'],
  [HandHeart, 'coral'],
  [Users, 'blue'],
  [UserPlus, 'blue'],
  [MessagesSquare, 'blue'],
  [Droplets, 'blue'],
  [Baby, 'coral'],
  [House, 'green'],
  [MapPin, 'green'],
  [Phone, 'blue'],
  [Mail, 'coral'],
]);

// Decorative icons always accompany text; one shape, stroke and color system.
export function FeatureIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      className={`feature-icon feature-icon--${tones.get(Icon) ?? 'gold'}`}
      aria-hidden="true"
    >
      <Icon size={48} strokeWidth={2} focusable="false" />
    </span>
  );
}
