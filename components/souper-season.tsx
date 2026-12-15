import Link from 'next/link';
import { PageHero, TextSection } from '@/components/page-parts';
import { CtaLink } from '@/components/cta';
import { organization } from '@/lib/organization';

// Owner-supplied 2027 flyer. Prior season components and sponsors remain in Git.
export function SouperSeason() {
  return (
    <main id="main" tabIndex={-1} className="souper-page">
      <PageHero
        title={
          <>
            Souper
            <br />
            Supper
          </>
        }
        image="/assets/ffdbc4_f004ba0a544b4eb281308e182dfb9c7f~mv2.jpg"
        alt="A warm bowl of soup"
      >
        <p className="annual">9th Annual</p>
        <p className="warm-hearts">Warm Bowls. Warm Hearts.</p>
        <p>Save the date · March 24, 2027</p>
      </PageHero>
      <section className="season-feature" aria-labelledby="save-date-title">
        <a
          className="season-flyer"
          href="/assets/events/souper-supper-2027-save-the-date.png"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src="/assets/events/souper-supper-2027-save-the-date.webp"
            width="1024"
            height="1536"
            alt="9th Annual Souper Supper save-the-date flyer. Event details are provided alongside the flyer."
            loading="lazy"
          />
          <span>View full-size save-the-date flyer (opens in a new tab)</span>
        </a>
        <div>
          <p className="action-eyebrow">Save the date</p>
          <h2 id="save-date-title">
            Soup, bread, and a little good for our neighbors.
          </h2>
          <p>
            Join us for a soup and bread meal benefiting Project Starburst and
            our neighbors in Mecosta and Osceola counties.
          </p>
          <dl className="season-details">
            <div>
              <dt>When</dt>
              <dd>
                Wednesday, March 24, 2027
                <br />
                11 AM – 3 PM
              </dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>
                Three Girls Bakery
                <br />
                106 N. Michigan Avenue
                <br />
                Downtown Big Rapids
              </dd>
            </div>
          </dl>
          <h3>Tickets and menu coming soon.</h3>
          <p>
            Ticket-sale dates, purchase options, menu details, and this year’s
            sponsors will be announced here. Tickets are not on sale yet.
          </p>
          <CtaLink href="#bowl-kits">Explore Bowl Kits</CtaLink>
        </div>
      </section>
      <section
        className="season-feature season-feature--bowls"
        id="bowl-kits"
        aria-labelledby="bowl-kit-title"
        tabIndex={-1}
      >
        <div>
          <img
            className="warm-bowls-brand"
            src="/assets/events/warm-bowls-warm-hearts-transparent.png"
            width="2172"
            height="724"
            alt="Warm Bowls, Warm Hearts"
            loading="lazy"
          />
          <h2 id="bowl-kit-title">
            A thoughtful gift.
            <br />A meaningful difference.
          </h2>
          <p>
            Our $20 Bowl Kits support the annual Souper Supper fundraiser. Pick
            one up for yourself or give a little warmth to someone you love.
          </p>
          <h3>Each $20 kit includes</h3>
          <ul>
            <li>A 20-ounce Souper Supper logo bowl</li>
            <li>An attached spoon</li>
            <li>A handmade quilted bowl buddy</li>
            <li>Tissue wrapping and a gift box with ribbon</li>
          </ul>
          <h3>Purchase in person at Project Starburst.</h3>
          <p>{organization.address.full}</p>
          <p>
            Call us to check availability and arrange a visit. Bowl Kits are
            sold in person; online ordering is not available.
          </p>
          <CtaLink href={organization.phone.href}>
            Call {organization.phone.display}
          </CtaLink>
          <p>
            <Link href="/donate">Explore more ways to give</Link>
          </p>
        </div>
        <a
          className="season-flyer"
          href="/assets/events/bowl-kit-flyer.png"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src="/assets/events/bowl-kit-flyer.webp"
            width="1024"
            height="1536"
            alt="Warm Bowls, Warm Hearts bowl kit flyer. The $20 kit contents and in-person purchase details are provided alongside the flyer."
            loading="lazy"
          />
          <span>View full-size bowl kit flyer (opens in a new tab)</span>
        </a>
      </section>
      <TextSection title="Celebrating 55 years of neighbors helping neighbors.">
        <p>
          Thank you for supporting Project Starburst’s work to provide food and
          basic needs with dignity since 1971.
        </p>
      </TextSection>
    </main>
  );
}
