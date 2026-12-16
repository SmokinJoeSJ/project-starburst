import { ContentText, ContentImage } from '@/components/content/fields';
import { CtaLink } from '@/components/cta';
import { reportedImpact } from '@/lib/organization';
import { Testimonials } from '@/components/testimonials';
import Link from 'next/link';
import {
  HeartHandshake,
  Users,
  Soup,
  ShoppingBasket,
  HandHeart,
  Baby,
  MessagesSquare,
} from 'lucide-react';
import { FeatureIcon } from '@/components/feature-icon';
export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="home-page">
      <section className="hero home-hero">
        <ContentImage
          className="hero-image"
          src="/assets/family.jpg"
          alt="Family enjoying time together"
          fetchPriority="high"
          imageField="home.hero-home-hero.image"
          altField="home.hero-home-hero.image.alt"
        />
        <div className="hero-shade" />
        <div className="home-hero-content">
          <h1>
            <ContentText fieldId="home.heading" />
          </h1>
          <p>
            <ContentText fieldId="home.hero-home-hero.project-starburst-provides-food-personal-h" />
          </p>
          <div className="action-cta-row">
            <CtaLink href="/get-help">
              <ContentText fieldId="home.hero-home-hero.get-help" />
            </CtaLink>
            <CtaLink href="/donate" variant="secondary">
              <ContentText fieldId="home.section-join-section.donate" />
            </CtaLink>
          </div>
        </div>
      </section>
      <section className="home-season" aria-labelledby="home-season-title">
        <div className="home-season-heading">
          <img
            className="warm-bowls-brand"
            src="/assets/events/warm-bowls-warm-hearts-transparent.png"
            width="2172"
            height="724"
            alt="Warm Bowls, Warm Hearts"
            loading="lazy"
          />
          <h2 id="home-season-title">A little warmth goes a long way.</h2>
          <p>
            Support our neighbors through Project Starburst’s annual Souper
            Supper.
          </p>
        </div>
        <div className="home-season-grid">
          <article>
            <Link
              href="/soupersupper"
              className="home-season-art"
              aria-label="View Souper Supper event details"
            >
              <img
                src="/assets/events/souper-supper-2027-save-the-date.webp"
                width="1024"
                height="1536"
                alt="9th Annual Souper Supper save-the-date flyer"
                loading="lazy"
              />
            </Link>
            <div className="home-season-copy">
              <p className="action-eyebrow">Save the date</p>
              <h3>9th Annual Souper Supper</h3>
              <p>
                <time dateTime="2027-03-24">March 24, 2027</time> · 11 AM–3 PM
                <br />
                Three Girls Bakery, Big Rapids
              </p>
              <p>
                Join us for soup, bread, and community. Ticket details are
                coming soon.
              </p>
              <CtaLink href="/soupersupper" variant="text">
                Event details
              </CtaLink>
            </div>
          </article>
          <article>
            <Link
              href="/soupersupper#bowl-kits"
              className="home-season-art"
              aria-label="View bowl kit details"
            >
              <img
                src="/assets/events/bowl-kit-flyer.webp"
                width="1024"
                height="1536"
                alt="Warm Bowls, Warm Hearts $20 bowl kit flyer"
                loading="lazy"
              />
            </Link>
            <div className="home-season-copy">
              <p className="action-eyebrow">Give a little warmth</p>
              <h3>Bowl Kits · $20</h3>
              <p>
                A logo bowl, attached spoon, handmade quilted bowl buddy, and
                gift packaging.
              </p>
              <p>
                Purchase in person at the pantry. We accept cash or check. Sorry, no cards. Call to check availability.
              </p>
              <CtaLink href="/soupersupper#bowl-kits" variant="text">
                Explore Bowl Kits
              </CtaLink>
            </div>
          </article>
        </div>
      </section>
      <section className="impact section">
        <h2>
          <ContentText
            fieldId="home.impact-section.making-a-difference-in-our-community"
            breakClass=""
          />
        </h2>
        <div className="impact-grid">
          <div>
            <FeatureIcon icon={HeartHandshake} />
            <h3>
              <ContentText fieldId="home.impact-section.community-driven-support-since" />
            </h3>
            <p>
              <ContentText fieldId="shared.founded" />
            </p>
          </div>
          <div>
            <FeatureIcon icon={Users} />
            <h3>{reportedImpact.individuals}</h3>
            <p>
              <ContentText
                fieldId="home.impact-section.individuals-served-annually"
                breakClass=""
              />
            </p>
          </div>
          <div>
            <FeatureIcon icon={Soup} />
            <h3>{reportedImpact.mealsWithPlus}</h3>
            <p>
              <ContentText
                fieldId="home.impact-section.total-meals-provided-annually"
                breakClass=""
              />
            </p>
          </div>
        </div>
      </section>
      <section className="section help-section">
        <h2>
          <ContentText fieldId="home.section-help-section.how-we-help" />
        </h2>
        <div className="help-list">
          {(
            [
              [
                ShoppingBasket,
                'Food Assistance',
                'We provide fresh and non-perishable food items to families in need. No one should go hungry.',
              ],
              [
                HandHeart,
                'Personal Hygiene Items',
                'We offer some personal hygiene items (based on availability).',
              ],
              [
                Baby,
                'Diaper Bank',
                'Diaper Bank assistance is based on eligibility.',
              ],
              [
                MessagesSquare,
                'Local Agency Referrals',
                'We can refer you to local support agencies based on your needs.',
              ],
              [
                Users,
                'Community Outreach',
                'Community outreach brings together local partners, volunteers, businesses, and organizations.',
              ],
            ] as const
          ).map(([icon, title, copy]) => (
            <article key={title}>
              <FeatureIcon icon={icon} />
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Testimonials />
      <section className="section join-section">
        <h2>
          <ContentText fieldId="home.section-join-section.join-us-in-making-a-difference" />
        </h2>
        <p>
          <ContentText fieldId="home.section-join-section.every-contribution-helps-us-provide-food" />
        </p>
        <div className="button-row">
          <CtaLink href="/get-help">
            <ContentText fieldId="home.section-join-section.get-help" />
          </CtaLink>
          <CtaLink href="/donate" variant="secondary">
            <ContentText fieldId="home.section-join-section.donate" />
          </CtaLink>
          <CtaLink href="/volunteer" variant="secondary">
            <ContentText fieldId="home.section-join-section.volunteer" />
          </CtaLink>
        </div>
      </section>
    </main>
  );
}
