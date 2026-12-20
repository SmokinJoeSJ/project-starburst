import { ContentImage, ContentText } from '@/components/content/fields';
import type { FieldId } from '@/lib/content/approved';
import { CtaLink } from '@/components/cta';
import { organization } from '@/lib/organization';
import type { ReactNode } from 'react';
export function PageHero({
  title,
  eyebrow,
  image,
  alt,
  imageField,
  altField,
  children,
  className = '',
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  image: string;
  alt: string;
  imageField?: FieldId;
  altField?: FieldId;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={'hero page-hero ' + className}>
      <ContentImage
        imageField={imageField}
        altField={altField}
        className="hero-image"
        src={image}
        alt={alt}
        fetchPriority="high"
      />
      <div className="hero-shade" />
      <div className="page-hero-content">
        {eyebrow && <p className="page-hero-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {children && <div className="hero-description">{children}</div>}
      </div>
    </section>
  );
}
export function TextSection({
  title,
  children,
  className = '',
  id,
}: {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={'text-section ' + className}>
      {title && <h2>{title}</h2>}
      <div className="text-content">{children}</div>
    </section>
  );
}
export function ContactLines() {
  return (
    <div className="contact-lines">
      <CtaLink href={organization.phone.href} variant="text" icon="phone">
        <ContentText fieldId="shared.phone.display" />
      </CtaLink>
      <CtaLink href={organization.emailHref} variant="text" icon="email">
        <ContentText fieldId="shared.email" />
      </CtaLink>
    </div>
  );
}
