import Stripe from 'stripe';
import { createHash, createHmac } from 'node:crypto';
import { isIP } from 'node:net';

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Runtime-only settings. Never import this module into page/client code.
export function paymentSettings(
  env = process.env,
  { allowDisabled = false } = {},
) {
  if (!allowDisabled && env.STARBURST_PAYMENTS_ENABLED !== 'true')
    throw new RequestError(503, 'Online giving is not connected yet.');
  const live =
    env.VERCEL_ENV === 'production' &&
    env.VERCEL_GIT_COMMIT_REF === 'main' &&
    env.PLM_PRODUCTION_LAUNCH_APPROVED === 'true';
  // Live needs its own scoped token, credentials and explicit website activation.
  if (live && env.STARBURST_DONATIONS_LIVE_ENABLED !== 'true')
    throw new RequestError(503, 'Live giving is not activated.');
  const key = env.STRIPE_RESTRICTED_KEY || env.STRIPE_SECRET_KEY || '';
  if (!new RegExp('^(rk|sk)_' + (live ? 'live' : 'test') + '_').test(key))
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
  const runtimeURL = env.STARBURST_DONATION_RUNTIME_URL;
  const runtimeToken = env.STARBURST_DONATION_RUNTIME_TOKEN || '';
  if (
    runtimeURL !==
      'https://platinumluxemedia.com/api/starburst-donation-runtime' ||
    !/^[a-f0-9]{64}$/.test(runtimeToken)
  )
    throw new RequestError(503, 'Donation records unavailable.');

  return {
    key,
    live,
    origin,
    account: env.STARBURST_STRIPE_ACCOUNT_ID,
    webhook: env.STRIPE_WEBHOOK_SECRET,
    runtimeURL,
    runtimeToken,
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

// Fixed diagnostic fields only: never log provider messages, keys or donor data.
export async function providerStep(stage, action, logger = console.warn) {
  try {
    return await action();
  } catch (error) {
    const codes = new Set([
      'permission_missing',
      'api_key_expired',
      'parameter_unknown',
      'parameter_invalid_empty',
      'resource_missing',
      'rate_limit',
    ]);
    logger(
      '[Starburst checkout]',
      JSON.stringify({
        stage,
        status: Number.isInteger(error?.statusCode) ? error.statusCode : null,
        code: codes.has(error?.code) ? error.code : 'provider_error',
        request: /^req_[A-Za-z0-9]+$/.test(error?.requestId || '')
          ? error.requestId
          : null,
      }),
    );
    throw error;
  }
}

export async function createDonation(
  body,
  settings,
  stripe = stripeClient(settings),
) {
  const input = donationInput(body);
  const account = await providerStep('account', () =>
    stripe.accounts.retrieve(),
  );
  if (
    account.id !== settings.account ||
    (settings.live && account.charges_enabled !== true)
  )
    throw new RequestError(503, 'Payment account unavailable.');
  // Reusing a request ID with different parameters is rejected by Stripe.
  const idempotencyKey = `starburst-${createHash('sha256').update(`${settings.origin}:${input.requestId}`).digest('hex')}`;
  const session = await providerStep('session', () =>
    stripe.checkout.sessions.create(checkoutParameters(input, settings), {
      idempotencyKey,
    }),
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
export async function recordDonationEvent(
  event,
  settings,
  fetcher = fetch,
  raw = null,
  signature = null,
) {
  if (
    event.livemode !== settings.live ||
    (event.account && event.account !== settings.account)
  )
    throw new RequestError(400, 'Unexpected payment environment.');
  if (!donationEvents.has(event.type)) return;
  if (!Buffer.isBuffer(raw) || typeof signature !== 'string')
    throw new RequestError(400, 'Missing signed event.');
  const receipt = await donationRuntime(
    settings,
    'event',
    { payload: raw.toString('base64'), signature },
    fetcher,
  );
  if (
    receipt.received !== true ||
    receipt.environment !== (settings.live ? 'live' : 'sandbox')
  )
    throw new RequestError(
      503,
      'Donation confirmation temporarily unavailable.',
    );
}

// Scoped server-to-server calls, matching the veterans pattern without a shared DB key.
export async function donationRuntime(
  settings,
  action,
  data = {},
  fetcher = fetch,
) {
  const response = await fetcher(settings.runtimeURL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${settings.runtimeToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action, ...data }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok)
    throw new RequestError(
      503,
      'Donation service temporarily unavailable. Please try again.',
    );
  return response.json();
}

export async function applyDonationLimit(req, settings, fetcher = fetch) {
  const forwarded =
    req.headers['x-vercel-forwarded-for'] ||
    req.headers['x-forwarded-for'] ||
    req.socket?.remoteAddress ||
    '';
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)
    .split(',')[0]
    .trim();
  const fingerprint = createHmac('sha256', settings.runtimeToken)
    .update(isIP(first) ? first : 'unknown')
    .digest('hex');
  const result = await donationRuntime(
    settings,
    'rate_limit',
    { client_hash: fingerprint },
    fetcher,
  );
  if (result.environment !== (settings.live ? 'live' : 'sandbox'))
    throw new RequestError(503, 'Payment environment verification failed.');
  if (result.allowed !== true)
    throw new RequestError(
      429,
      'Too many checkout requests. Please wait a minute and try again.',
    );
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
