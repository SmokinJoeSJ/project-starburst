import { FeatureIcon } from '@/components/feature-icon';
import {
  ShoppingBasket,
  Users,
  UserPlus,
  Soup,
  HeartHandshake,
  House,
  HandCoins,
  MapPin,
  Clock,
  Phone,
  Mail,
} from 'lucide-react';
import { ContentText } from '@/components/content/fields';
import { CtaLink } from '@/components/cta';
import { organization, reportedImpact } from '@/lib/organization';
import { PageHero, TextSection } from '@/components/page-parts';
export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="about-page">
      <PageHero
        className="about-hero"
        title={
          <>
            <ContentText fieldId="about.about-hero.neighbors-helping" />
            <br />
            <ContentText fieldId="about.about-hero.neighbors-since-1971" />
          </>
        }
        image="/assets/11062b_f1a4368086de462db72b31ae85053474~mv2_d_5760_3840_s_4_2.jpg"
        alt="Neighbors and families gathered together"
        imageField="about.about-hero.image"
        altField="about.about-hero.image.alt"
      >
        <p>
          <ContentText fieldId="about.about-hero.project-starburst-is-dedicated-to-providin" />
        </p>
      </PageHero>
      <div className="quick-contact">
        <div className="about-contact-item">
          <FeatureIcon icon={MapPin} />
          <div>
            <strong>Visit the pantry</strong>
            <p>
              <ContentText fieldId="shared.address.full" />
            </p>
          </div>
        </div>
        <div className="about-contact-item">
          <FeatureIcon icon={Clock} />
          <div>
            <strong>Pantry hours</strong>
            <p>
              <ContentText fieldId="shared.hours.days" /> |{' '}
              <ContentText fieldId="shared.hours.time" />
            </p>
          </div>
        </div>
        <div className="about-contact-item">
          <FeatureIcon icon={Phone} />
          <div>
            <strong>Call us</strong>
            <a href={organization.phone.href}>
              <ContentText fieldId="shared.phone.display" />
            </a>
          </div>
        </div>
        <div className="about-contact-item">
          <FeatureIcon icon={Mail} />
          <div>
            <strong>Email us</strong>
            <a href={organization.emailHref}>
              <ContentText fieldId="shared.email" />
            </a>
          </div>
        </div>
      </div>
      <TextSection
        title={<ContentText fieldId="about.what-we-do.what-we-do" />}
        className="about-program"
      >
        <h3 className="large-subheading">
          <FeatureIcon icon={ShoppingBasket} />
          <ContentText fieldId="about.what-we-do.monthly-grocery-program" />
        </h3>
        <p>
          <ContentText fieldId="about.what-we-do.we-provide-monthly-groceries-based-on" />
        </p>
        <div className="left-copy">
          <p>
            <ContentText fieldId="about.what-we-do.how-it-works" />
          </p>
          <p>
            <ContentText fieldId="about.what-we-do.1-fill-out-a-brief-intake" />
          </p>
          <p>
            <ContentText fieldId="about.what-we-do.2-volunteers-prepare-customized-grocery-pa" />
          </p>
          <p>
            <ContentText fieldId="about.what-we-do.3-pick-up-your-groceries-and" />
          </p>
        </div>
      </TextSection>
      <TextSection
        title={
          <ContentText fieldId="about.individual-case-management.individual-case-management" />
        }
        className="about-support"
      >
        <div className="left-copy">
          <p>
            <ContentText fieldId="about.individual-case-management.we-go-beyond-food-assistance-by" />
          </p>
          <p>
            <ContentText fieldId="about.individual-case-management.diaper-bank-for-qualified" />
          </p>
          <p>
            <ContentText fieldId="about.individual-case-management.call-ahead" />{' '}
            <a href={organization.phone.href}>
              <ContentText fieldId="shared.phone.display" />
            </a>
          </p>
          <br />
          <p>
            <ContentText fieldId="about.individual-case-management.referrals-to-local-agencies" />
          </p>
          <ul className="bullets">
            <li>
              <ContentText fieldId="about.individual-case-management.mid-michigan-community-action-center" />
            </li>
            <li>
              <ContentText fieldId="about.individual-case-management.michigan-works" />
            </li>
            <li>
              <ContentText fieldId="about.individual-case-management.michigan-department-of-health-human" />
            </li>
          </ul>
          <br />
          <p>
            <ContentText fieldId="about.individual-case-management.hygiene-items-assistance-donated" />
          </p>
        </div>
      </TextSection>
      <TextSection
        title={
          <ContentText fieldId="about.making-a-difference-in-our-community.making-a-difference-in-our-community" />
        }
        className="wide-heading about-impact"
      >
        <div className="left-copy">
          <p>
            <ContentText fieldId="about.making-a-difference-in-our-community.for-over-50-years-project-starburst" />
          </p>
          <div className="about-stat-grid">
            <p>
              <FeatureIcon icon={UserPlus} />
              <strong>{reportedImpact.clients}</strong>
              <ContentText fieldId="about.making-a-difference-in-our-community.clients" />
            </p>
            <p>
              <FeatureIcon icon={Users} />
              <strong>{reportedImpact.individuals}</strong>
              <ContentText fieldId="about.making-a-difference-in-our-community.individuals-served" />
            </p>
            <p>
              <FeatureIcon icon={House} />
              <strong>{reportedImpact.families}</strong>
              <ContentText fieldId="about.making-a-difference-in-our-community.families-fed" />
            </p>
            <p>
              <FeatureIcon icon={Soup} />
              <strong>{reportedImpact.meals}</strong>
              <ContentText fieldId="about.making-a-difference-in-our-community.total-meals-provided" />
            </p>
          </div>
        </div>
      </TextSection>
      <TextSection
        title={<ContentText fieldId="about.our-values.our-values" />}
        className="about-values"
      >
        <div className="left-copy">
          <p>
            <FeatureIcon icon={House} />
            <ContentText fieldId="about.our-values.a-neighborly-resource-providing" />
          </p>
          <p>
            <FeatureIcon icon={HandCoins} />
            <ContentText fieldId="about.our-values.locally-funded-every-donation" />
          </p>
          <p>
            <FeatureIcon icon={HeartHandshake} />
            <ContentText fieldId="about.our-values.community-based-we-believe-in" />
          </p>
        </div>
      </TextSection>
      <TextSection
        title={<ContentText fieldId="about.meet-our-team.meet-our-team" />}
        className="team-section"
      >
        <div className="about-team-card">
          <h3>
            <ContentText fieldId="about.meet-our-team.our-staff" />
          </h3>
          <p>
            <ContentText fieldId="about.meet-our-team.connie-koepke-pantry-manager" />
            <br />
            <a href={organization.emailHref}>
              <ContentText fieldId="shared.email" />
            </a>
          </p>
          <p className="spaced">
            <ContentText fieldId="about.meet-our-team.allan-bauman-assistant-pantry-manager" />
          </p>
        </div>
        <div className="about-team-card">
          <h3>
            <ContentText fieldId="about.meet-our-team.board-of-directors" />
          </h3>
          <p>
            <ContentText
              fieldId="about.meet-our-team.alice-bandstra-president-russ-nehmer"
              breakClass=""
            />
          </p>
        </div>
      </TextSection>
      <TextSection
        title={
          <ContentText fieldId="about.how-you-can-help.how-you-can-help" />
        }
        className="about-help"
      >
        <p>
          <ContentText
            fieldId="about.how-you-can-help.donate-every-dollar-goes"
            breakClass=""
          />
        </p>
        <div className="button-row">
          <CtaLink href="/donate">
            <ContentText fieldId="about.how-you-can-help.donate" />
          </CtaLink>
          <CtaLink href="/volunteer" variant="secondary">
            <ContentText fieldId="about.how-you-can-help.volunteer" />
          </CtaLink>
        </div>
      </TextSection>
      <TextSection
        title={
          <ContentText fieldId="about.non-discrimination-statement.non-discrimination-statement" />
        }
        className="wide-copy about-policy"
      >
        <p>
          <ContentText
            fieldId="about.non-discrimination-statement.we-re-committed-to-providing-equal-access"
            breakClass=""
          />
        </p>
        <CtaLink
          variant="secondary"
          icon="external"
          href="/documents/non-discrimination-statement.pdf"
          target="_blank"
          rel="noreferrer"
        >
          <ContentText fieldId="about.non-discrimination-statement.read-non-discrimination-statement-pdf" />
          <span className="sr-only">
            <ContentText fieldId="about.non-discrimination-statement.opens-in-a-new-tab" />
          </span>
        </CtaLink>
      </TextSection>
    </main>
  );
}
