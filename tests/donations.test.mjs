import { test } from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';
import { Readable } from 'node:stream';
import {
  paymentSettings,
  donationInput,
  checkoutParameters,
  createDonation,
  recordDonationEvent,
  rawBody,
  applyDonationLimit,
  providerStep,
} from '../server/donations.mjs';
import checkout from '../api/stripe/checkout.mjs';
import webhook from '../api/stripe/webhook.mjs';
const env = {
  STARBURST_PAYMENTS_ENABLED: 'true',
  STRIPE_RESTRICTED_KEY: 'rk_test_fixture',
  STARBURST_PAYMENT_ORIGIN: 'https://projectstarburst.plm.site',
  STARBURST_STRIPE_ACCOUNT_ID: 'acct_fixture',
  STRIPE_WEBHOOK_SECRET: 'whsec_fixture',
  STARBURST_DONATION_RUNTIME_URL:
    'https://platinumluxemedia.com/api/starburst-donation-runtime',
  STARBURST_DONATION_RUNTIME_TOKEN: 'a'.repeat(64),
};
const input = {
  amountCents: 2500,
  frequency: 'monthly',
  requestId: '12345678-1234-4234-8234-123456789abc',
};
await test('provider diagnostics preserve the failure without exposing messages or credentials', async () => {
  const error = Object.assign(
    new Error('private rk_live_fixture donor@example.invalid'),
    { statusCode: 403, code: 'permission_missing', requestId: 'req_fixture' },
  );
  const logs = [];
  await assert.rejects(
    providerStep(
      'account',
      () => Promise.reject(error),
      (...args) => logs.push(args),
    ),
    (e) => e === error,
  );
  const serialized = JSON.stringify(logs);
  assert.match(serialized, /permission_missing/);
  assert.doesNotMatch(serialized, /private|rk_live|donor@/);
  assert.equal(await providerStep('session', () => 42), 42);
});
await test('payment configuration fails closed for absent setup, live keys in preview, unexpected domains and missing ledger', () => {
  assert.throws(() => paymentSettings({}), /not connected/);
  for (const patch of [
    { STRIPE_RESTRICTED_KEY: 'rk_live_fixture' },
    { STARBURST_PAYMENT_ORIGIN: 'https://evil.example' },
    { STARBURST_DONATION_RUNTIME_URL: 'https://foreign.example' },
    { STRIPE_WEBHOOK_SECRET: '' },
  ])
    assert.throws(() => paymentSettings({ ...env, ...patch }));
  assert.equal(paymentSettings(env).live, false);
  assert.equal(
    paymentSettings({
      ...env,
      STRIPE_RESTRICTED_KEY: '',
      STRIPE_SECRET_KEY: 'sk_test_fixture',
    }).live,
    false,
  );
  assert.throws(
    () =>
      paymentSettings({
        ...env,
        VERCEL_ENV: 'production',
        VERCEL_GIT_COMMIT_REF: 'main',
        PLM_PRODUCTION_LAUNCH_APPROVED: 'true',
        STRIPE_RESTRICTED_KEY: 'rk_live_fixture',
        STARBURST_PAYMENT_ORIGIN: 'https://www.projectstarburst.org',
      }),
    /Live giving is not activated/,
  );
  assert.equal(
    paymentSettings(
      { ...env, STARBURST_PAYMENTS_ENABLED: 'false' },
      { allowDisabled: true },
    ).live,
    false,
  );
  assert.throws(() =>
    paymentSettings({
      ...env,
      VERCEL_ENV: 'production',
      VERCEL_GIT_COMMIT_REF: 'main',
      PLM_PRODUCTION_LAUNCH_APPROVED: 'true',
    }),
  );
});
await test('donation amount, frequency and UUID are validated before Stripe', () => {
  assert.deepEqual(donationInput(input), input);
  for (const patch of [
    { amountCents: 99 },
    { amountCents: 1000001 },
    { amountCents: 2500.2 },
    { amountCents: '2500' },
    { frequency: 'yearly' },
    { requestId: 'bad' },
    { price: 'client-price' },
  ])
    assert.throws(() => donationInput({ ...input, ...patch }));
});
await test('checkout parameters use server-owned USD amounts, monthly billing and fixed return URLs', () => {
  const p = checkoutParameters(input, paymentSettings(env));
  assert.equal(p.mode, 'subscription');
  assert.equal(p.line_items[0].price_data.recurring.interval, 'month');
  assert.equal(p.line_items[0].price_data.unit_amount, 2500);
  assert.equal(p.line_items[0].price_data.currency, 'usd');
  assert.ok(
    p.success_url.startsWith(env.STARBURST_PAYMENT_ORIGIN + '/donate?'),
  );
  assert.ok(!('payment_method_types' in p));
  assert.equal(
    checkoutParameters({ ...input, frequency: 'once' }, paymentSettings(env))
      .mode,
    'payment',
  );
});
await test('checkout checks receiving account and reuses Stripe idempotency key', async () => {
  const keys = [];
  const stripe = {
    accounts: { retrieve: async () => ({ id: 'acct_fixture' }) },
    checkout: {
      sessions: {
        create: async (_p, opts) => {
          keys.push(opts.idempotencyKey);
          return {
            livemode: false,
            url: 'https://checkout.stripe.com/c/pay/fixture',
          };
        },
      },
    },
  };
  await createDonation(input, paymentSettings(env), stripe);
  await createDonation(input, paymentSettings(env), stripe);
  assert.equal(keys[0], keys[1]);
  stripe.accounts.retrieve = async () => ({ id: 'acct_wrong' });
  await assert.rejects(
    createDonation(input, paymentSettings(env), stripe),
    /account unavailable/,
  );
});
await test('signed raw webhook bytes are forwarded only to the fixed PLM runtime and failures retry', async () => {
  const event = {
    id: 'evt_fixture',
    type: 'checkout.session.completed',
    livemode: false,
    created: 1,
    data: { object: { id: 'cs_fixture', payment_status: 'unpaid' } },
  };
  const raw = Buffer.from('{ "exact": "bytes" }');
  let captured;
  await recordDonationEvent(
    event,
    paymentSettings(env),
    async (url, opts) => {
      captured = { url, ...opts };
      return {
        ok: true,
        json: async () => ({ received: true, environment: 'sandbox' }),
      };
    },
    raw,
    'fixture-signature',
  );
  assert.equal(captured.url, env.STARBURST_DONATION_RUNTIME_URL);
  const body = JSON.parse(captured.body);
  assert.equal(body.action, 'event');
  assert.equal(Buffer.from(body.payload, 'base64').toString(), raw.toString());
  assert.equal(body.signature, 'fixture-signature');
  await assert.rejects(
    recordDonationEvent(
      event,
      paymentSettings(env),
      async () => ({ ok: false }),
      raw,
      'fixture-signature',
    ),
    /temporarily unavailable/,
  );
  await assert.rejects(
    recordDonationEvent({ ...event, livemode: true }, paymentSettings(env)),
    /environment/,
  );
  await assert.rejects(
    recordDonationEvent(event, paymentSettings(env)),
    /Missing signed event/,
  );
});
await test('distributed limiter receives a private fingerprint and denial blocks checkout', async () => {
  let request;
  const settings = paymentSettings(env),
    req = { headers: { 'x-forwarded-for': '192.0.2.5' } };
  await applyDonationLimit(req, settings, async (url, opts) => {
    request = JSON.parse(opts.body);
    return {
      ok: true,
      json: async () => ({ allowed: true, environment: 'sandbox' }),
    };
  });
  assert.equal(request.action, 'rate_limit');
  assert.match(request.client_hash, /^[a-f0-9]{64}$/);
  assert(!JSON.stringify(request).includes('192.0.2.5'));
  await assert.rejects(
    applyDonationLimit(req, settings, async () => ({
      ok: true,
      json: async () => ({ allowed: false, environment: 'sandbox' }),
    })),
    /Too many/,
  );
});
await test('raw body is byte exact and bounded', async () => {
  assert.equal(
    (await rawBody(Readable.from(['{ "raw":', ' true }']))).toString(),
    '{ "raw": true }',
  );
  await assert.rejects(rawBody(Readable.from(['12345']), 4), /too large/);
});
const response = () => ({
  headers: {},
  setHeader(k, v) {
    this.headers[k] = v;
  },
  end(body) {
    this.body = JSON.parse(body);
  },
});
await test('API methods, configuration, origin and webhook signatures reject before external calls', async () => {
  const saved = Object.fromEntries(
    Object.keys(env).map((k) => [k, process.env[k]]),
  );
  try {
    Object.assign(process.env, env);
    let res = response();
    await checkout({ method: 'GET' }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { enabled: true, test: true });
    res = response();
    await checkout(
      { method: 'POST', headers: { origin: 'https://evil.example' } },
      res,
    );
    assert.equal(res.statusCode, 403);
    const req = Readable.from(['{}']);
    req.method = 'POST';
    req.headers = { 'stripe-signature': 'invalid' };
    res = response();
    await webhook(req, res);
    assert.equal(res.statusCode, 400);
    // Real SDK signature check, including tamper rejection.
    const stripe = new Stripe(env.STRIPE_RESTRICTED_KEY);
    const payload = JSON.stringify({
      id: 'evt_fixture',
      type: 'ignored.event',
      livemode: false,
      data: { object: {} },
    });
    const signature = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: env.STRIPE_WEBHOOK_SECRET,
    });
    const signed = Readable.from([payload]);
    signed.method = 'POST';
    signed.headers = { 'stripe-signature': signature };
    res = response();
    await webhook(signed, res);
    assert.equal(res.statusCode, 200);
    assert.throws(() =>
      stripe.webhooks.constructEvent(
        payload + ' ',
        signature,
        env.STRIPE_WEBHOOK_SECRET,
      ),
    );
    process.env.STARBURST_PAYMENTS_ENABLED = 'false';
    res = response();
    await checkout({ method: 'GET' }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { enabled: false });
    res = response();
    await checkout({ method: 'POST' }, res);
    assert.equal(res.statusCode, 503);
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

await test('prepared Live checkout requires explicit flag, exact Live credentials and charge-capable account', async () => {
  const liveEnv = {
    ...env,
    VERCEL_ENV: 'production',
    VERCEL_GIT_COMMIT_REF: 'main',
    PLM_PRODUCTION_LAUNCH_APPROVED: 'true',
    STARBURST_DONATIONS_LIVE_ENABLED: 'true',
    STRIPE_RESTRICTED_KEY: 'rk_live_fixture',
    STARBURST_PAYMENT_ORIGIN: 'https://www.projectstarburst.org',
  };
  const settings = paymentSettings(liveEnv);
  assert.equal(settings.live, true);
  assert.throws(() =>
    paymentSettings({ ...liveEnv, STRIPE_RESTRICTED_KEY: 'rk_test_fixture' }),
  );
  let creates = 0;
  const stripe = {
    accounts: {
      retrieve: async () => ({ id: 'acct_fixture', charges_enabled: false }),
    },
    checkout: {
      sessions: {
        create: async () => {
          creates++;
          return { livemode: true, url: 'https://checkout.stripe.com/fixture' };
        },
      },
    },
  };
  await assert.rejects(
    createDonation(input, settings, stripe),
    /Payment account unavailable/,
  );
  assert.equal(creates, 0);
  stripe.accounts.retrieve = async () => ({
    id: 'acct_fixture',
    charges_enabled: true,
  });
  assert.equal(
    await createDonation(input, settings, stripe),
    'https://checkout.stripe.com/fixture',
  );
});

await test('Live checkout refuses a Sandbox runtime token response before creating a charge', async () => {
  const settings = { ...paymentSettings(env), live: true };
  await assert.rejects(
    applyDonationLimit(
      { headers: {}, socket: {} },
      settings,
      async () =>
        new Response(JSON.stringify({ allowed: true, environment: 'sandbox' })),
    ),
    /environment verification/,
  );
});
