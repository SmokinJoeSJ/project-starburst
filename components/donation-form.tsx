'use client';
import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { ContentText } from '@/components/content/fields';
import { Input } from '@/components/ui/input';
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
        <h2 id="donation-title">Donate online</h2>
        {preview && (
          <p>Preview: test donations only. No real money will be charged.</p>
        )}
        {available ? (
          <form onSubmit={submit} aria-describedby="donation-status">
            <fieldset disabled={busy}>
              <legend>How often would you like to give?</legend>
              <div className="donation-amounts">
                <label>
                  <input
                    type="radio"
                    name="frequency"
                    checked={frequency === 'once'}
                    onChange={() => setFrequency('once')}
                  />{' '}
                  One time
                </label>
                <label>
                  <input
                    type="radio"
                    name="frequency"
                    checked={frequency === 'monthly'}
                    onChange={() => setFrequency('monthly')}
                  />{' '}
                  Monthly
                </label>
              </div>
              <label htmlFor="donation-amount">Donation amount (USD)</label>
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
              />
              <p>
                {frequency === 'monthly'
                  ? `$${amount || '0'} each month until cancelled. Your recurring gift details will be shown on Stripe before you confirm.`
                  : 'Your gift will be charged once.'}
              </p>
            </fieldset>
            <CtaButton type="submit" loading={busy} icon="external">
              {busy
                ? 'Opening checkout…'
                : frequency === 'monthly'
                  ? 'Continue with a monthly gift'
                  : 'Continue to secure checkout'}
            </CtaButton>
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
        <output className="form-note" id="donation-status" aria-live="polite">
          {status}
        </output>
        <CtaLink href={organization.phone.href} variant="text" icon="phone">
          Call to discuss your donation
        </CtaLink>
      </div>
    </section>
  );
}
