'use client';
import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { ContentText } from '@/components/content/fields';
import { Input } from '@/components/ui/input';
import { Heart, LockKeyhole } from 'lucide-react';
import { organization } from '@/lib/organization';
import { CtaButton, CtaLink } from '@/components/cta';
import { donationCents, checkoutAddress } from '@/lib/donation-client.mjs';

export function DonationForm({
  link = '',
  preview = true,
}: { link?: string; preview?: boolean } = {}) {
  const [available, setAvailable] = useState(false);
  const [checking, setChecking] = useState(true);
  const [amount, setAmount] = useState('25');
  const [frequency, setFrequency] = useState<'once' | 'monthly'>('once');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const amountValue =
    /^\d+(?:\.\d{1,2})?$/.test(amount) &&
    Number(amount) >= 1 &&
    Number(amount) <= 10000
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: Number(amount) % 1 ? 2 : 0,
        }).format(Number(amount))
      : 'Your gift';
  const pending = useRef(false);
  const attempt = useRef<{ gift: string; id: string } | null>(null);
  useEffect(() => {
    const control = new AbortController();
    const timeout = setTimeout(() => {
      setChecking(false);
      control.abort();
    }, 10000);
    fetch('/api/stripe/checkout', { signal: control.signal, cache: 'no-store' })
      .then(async (response) => {
        const data = (await response.json()) as {
          enabled?: boolean;
          test?: boolean;
        };
        // A preview must never open a live payment integration.
        if (!control.signal.aborted)
          setAvailable(
            response.ok && data.enabled === true && data.test === preview,
          );
      })
      .catch(() => {})
      .finally(() => {
        clearTimeout(timeout);
        if (!control.signal.aborted) {
          setChecking(false);
          const returned = new URLSearchParams(window.location.search).get(
            'checkout',
          );
          if (returned === 'returned')
            setStatus(
              'You have returned from Stripe. Please check your Stripe receipt for payment confirmation.',
            );
          if (returned === 'cancelled')
            setStatus(
              'Checkout was cancelled. You can choose a gift and try again.',
            );
        }
      });
    return () => {
      clearTimeout(timeout);
      control.abort();
    };
  }, [preview]);
  async function submit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || !available || !event.currentTarget.reportValidity())
      return;
    pending.current = true;
    setBusy(true);
    setStatus('Opening secure Stripe checkout…');
    try {
      const amountCents = donationCents(amount);
      const gift = `${frequency}:${amountCents}`;
      if (attempt.current?.gift !== gift)
        attempt.current = { gift, id: crypto.randomUUID() };
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountCents,
          frequency,
          requestId: attempt.current.id,
        }),
      });
      const data = (await response.json()) as { error?: unknown; url?: string };
      if (!response.ok)
        throw Error(
          typeof data.error === 'string'
            ? data.error
            : 'Checkout is temporarily unavailable. Please try again.',
        );
      if (typeof data.url !== 'string')
        throw Error('Secure checkout is unavailable. Please try again.');
      window.location.assign(checkoutAddress(data.url));
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : 'Checkout is temporarily unavailable. Please try again.',
      );
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <section
      id="donation"
      tabIndex={-1}
      aria-labelledby="donation-title"
      className="donation-form-wrap"
    >
      <div className="site-form action-donation-form">
        <header className="donation-card-heading">
          <span className="donation-heart" aria-hidden="true">
            <Heart size={24} strokeWidth={1.6} />
          </span>
          <div>
            <p className="donation-kicker">
              A little kindness. A local difference.
            </p>
            <h2 id="donation-title">Make a gift.</h2>
          </div>
        </header>
        <p className="donation-card-intro">
          Help keep food and everyday essentials within reach for our neighbors.
        </p>
        {preview && (
          <p className="donation-preview-note">
            Preview · Test donations only. No real money will be charged.
          </p>
        )}
        {available ? (
          <form
            onSubmit={submit}
            aria-describedby="donation-status"
            aria-busy={busy}
          >
            <fieldset disabled={busy} className="donation-frequency-field">
              <legend>Choose how often</legend>
              <div className="donation-frequency-options">
                {(
                  [
                    ['once', 'One time'],
                    ['monthly', 'Monthly'],
                  ] as const
                ).map(([value, label]) => (
                  <label className="donation-frequency-choice" key={value}>
                    <input
                      type="radio"
                      name="frequency"
                      value={value}
                      checked={frequency === value}
                      onChange={() => setFrequency(value)}
                    />
                    <span>
                      {label}
                      {value === 'monthly' && (
                        <Heart size={15} aria-hidden="true" />
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset disabled={busy} className="donation-gift-field">
              <legend>Choose an amount</legend>
              <div className="donation-preset-grid">
                {[25, 50, 100, 250].map((value) => (
                  <button
                    type="button"
                    key={value}
                    aria-pressed={Number(amount) === value}
                    onClick={() => setAmount(String(value))}
                  >
                    ${value}
                    <span>{frequency === 'monthly' ? '/ month' : 'USD'}</span>
                  </button>
                ))}
              </div>
              <label htmlFor="donation-amount">Donation amount (USD)</label>
              <div className="donation-custom-amount">
                <span aria-hidden="true">$</span>
                <Input
                  id="donation-amount"
                  name="amount"
                  type="number"
                  inputMode="decimal"
                  min="1"
                  max="10000"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  aria-describedby="donation-amount-help"
                />
                <span aria-hidden="true">USD</span>
              </div>
              <p className="donation-amount-help" id="donation-amount-help">
                Choose a suggested gift or enter your own amount. Minimum $1.
              </p>
            </fieldset>
            <div className="donation-review">
              <div>
                <span>
                  {frequency === 'monthly'
                    ? 'Your monthly gift'
                    : 'Your one-time gift'}
                </span>
                <strong>
                  {amountValue}
                  {frequency === 'monthly' && amountValue !== 'Your gift' && (
                    <small> / month</small>
                  )}
                </strong>
              </div>
              <p>
                {frequency === 'monthly'
                  ? 'Repeats monthly until cancelled. Review your recurring gift on Stripe before confirming.'
                  : 'A single gift, with a lasting place in your community.'}
              </p>
            </div>
            <div className="form-actions">
              <CtaButton type="submit" loading={busy} icon="external">
                {busy
                  ? 'Opening checkout…'
                  : frequency === 'monthly'
                    ? 'Continue with a monthly gift'
                    : 'Continue to secure checkout'}
              </CtaButton>
            </div>
            <p className="donation-secure-note">
              <LockKeyhole size={15} aria-hidden="true" /> You’ll enter your
              payment details securely on Stripe.
            </p>
          </form>
        ) : link ? (
          <CtaLink
            href={link}
            icon="external"
            target="_blank"
            rel="noopener noreferrer"
          >
            Donate with Stripe
            <span className="sr-only"> (opens in a new tab)</span>
          </CtaLink>
        ) : (
          <p className="form-note">
            {checking ? (
              'Checking online giving…'
            ) : (
              <>
                Online donations will be available soon. To give today, please
                call <ContentText fieldId="shared.phone.display" /> or visit our
                pantry.
              </>
            )}
          </p>
        )}
        <output
          className="form-note donation-status"
          id="donation-status"
          aria-live="polite"
        >
          {status}
        </output>
        <CtaLink href={organization.phone.href} variant="text" icon="phone">
          Call to discuss your donation
        </CtaLink>
      </div>
    </section>
  );
}
