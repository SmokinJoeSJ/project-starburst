import Stripe from 'stripe';
import { createHash } from 'node:crypto';

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Runtime-only settings. Never import this module into page/client code.
export function paymentSettings(env = process.env) {
  if (env.STARBURST_PAYMENTS_ENABLED !== 'true')
    throw new RequestError(503, 'Online giving is not connected yet.');
  const live =
    env.VERCEL_ENV === 'production' &&
    env.VERCEL_GIT_COMMIT_REF === 'main' &&
    env.PLM_PRODUCTION_LAUNCH_APPROVED === 'true';
  const key = env.STRIPE_RESTRICTED_KEY || '';
  if (!key.startsWith(live ? 'rk_live_' : 'rk_test_'))
    throw new RequestError(503, 'Payment configuration unavailable.');
  const origin = env.STARBURST_PAYMENT_ORIGIN;
  const allowed = live
    ? ['https://www.projectstarburst.org']
    : ['https://projectstarburst.plm.site'];
  if (
    !allowed.includes(origin) ||
    !/^acct_[A-Za-z0-9]+$/.test(env.STARBURST_STRIPE_ACCOUNT_ID || '') ||
    !env.STRIPE_WEBHOOK_SECRET?.startsWith('whsec_')
  )
    throw new RequestError(503, 'Payment configuration unavailable.');
  const ledger = env.STARBURST_DONATION_DATABASE_URL || '';
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(ledger) ||
    !env.STARBURST_DONATION_DATABASE_SERVICE_KEY
  )
    throw new RequestError(503, 'Donation records unavailable.');
  return {
    key,
    live,
    origin,
    account: env.STARBURST_STRIPE_ACCOUNT_ID,
    webhook: env.STRIPE_WEBHOOK_SECRET,
    ledger,
    ledgerKey: env.STARBURST_DONATION_DATABASE_SERVICE_KEY,
  };
}

export function donationInput(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some(
      (k) => !['amountCents', 'frequency', 'requestId'].includes(k),
    )
  )
    throw new RequestError(400, 'Invalid donation request.');
  const { amountCents, frequency, requestId } = body;
  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents < 100 ||
    amountCents > 1000000 ||
    !['once', 'monthly'].includes(frequency) ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      requestId || '',
    )
  )
    throw new RequestError(
      400,
      'Choose a gift from $1 to $10,000 and a valid frequency.',
    );
  return { amountCents, frequency, requestId };
}

export function checkoutParameters(input, settings) {
  const monthly = input.frequency === 'monthly';
  const metadata = {
    integration: 'starburst-donations-v1',
    frequency: input.frequency,
  };
  return {
    mode: monthly ? 'subscription' : 'payment',
    integration_identifier: `starburst_${createHash('sha256').update(input.requestId).digest('hex').replace(/[0-9]/g, 'a').slice(0, 8)}`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: input.amountCents,
          product_data: {
            name: monthly
              ? 'Project Starburst monthly donation'
              : 'Project Starburst donation',
          },
          ...(monthly ? { recurring: { interval: 'month' } } : {}),
        },
      },
    ],
    metadata,
    ...(monthly
      ? { subscription_data: { metadata } }
      : { payment_intent_data: { metadata }, customer_creation: 'always' }),
    success_url: `${settings.origin}/donate?checkout=returned#donation`,
    cancel_url: `${settings.origin}/donate?checkout=cancelled#donation`,
  };
}

export function stripeClient(settings) {
  return new Stripe(settings.key, { maxNetworkRetries: 2, timeout: 15000 });
}

export async function createDonation(
  body,
  settings,
  stripe = stripeClient(settings),
) {
  const input = donationInput(body);
  const account = await stripe.accounts.retrieve();
  if (account.id !== settings.account)
    throw new RequestError(503, 'Payment account unavailable.');
  // Reusing a request ID with different parameters is rejected by Stripe.
  const idempotencyKey = `starburst-${createHash('sha256').update(`${settings.origin}:${input.requestId}`).digest('hex')}`;
  const session = await stripe.checkout.sessions.create(
    checkoutParameters(input, settings),
    { idempotencyKey },
  );
  if (
    session.livemode !== settings.live ||
    !session.url?.startsWith('https://checkout.stripe.com/')
  )
    throw new RequestError(502, 'Checkout unavailable.');
  return session.url;
}

export const donationEvents = new Set([
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
  'invoice.paid',
  'invoice.payment_failed',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'charge.refunded',
  'charge.dispute.created',
  'charge.dispute.closed',
]);

// Append-only event receipts, not a mutable subscription projection: out-of-order
// deliveries cannot roll back state. Stripe remains the authoritative donor ledger.
export async function recordDonationEvent(event, settings, fetcher = fetch) {
  if (
    event.livemode !== settings.live ||
    (event.account && event.account !== settings.account)
  )
    throw new RequestError(400, 'Unexpected payment environment.');
  if (!donationEvents.has(event.type)) return;
  const object = event.data.object;
  const row = {
    event_id: event.id,
    stripe_account: settings.account,
    event_type: event.type,
    object_id: object.id,
    event_created: event.created,
    livemode: event.livemode,
    payment_status: object.payment_status || object.status || null,
  };
  const response = await fetcher(
    `${settings.ledger}/rest/v1/starburst_payment_events?on_conflict=event_id`,
    {
      method: 'POST',
      headers: {
        apikey: settings.ledgerKey,
        Authorization: `Bearer ${settings.ledgerKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!response.ok)
    throw new RequestError(503, 'Donation record temporarily unavailable.');
}

export async function rawBody(req, limit = 262144) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    const bytes = Buffer.from(chunk);
    length += bytes.length;
    if (length > limit) throw new RequestError(413, 'Request too large.');
    chunks.push(bytes);
  }
  return Buffer.concat(chunks);
}

export function respond(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end(JSON.stringify(body));
}
export function failure(res, error) {
  respond(res, error instanceof RequestError ? error.status : 503, {
    error:
      error instanceof RequestError
        ? error.message
        : 'Payment service temporarily unavailable. Please try again later.',
  });
}
