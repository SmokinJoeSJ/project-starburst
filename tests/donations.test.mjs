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
} from '../server/donations.mjs';
import checkout from '../api/stripe/checkout.mjs';
import webhook from '../api/stripe/webhook.mjs';
const env = {
  STARBURST_PAYMENTS_ENABLED: 'true',
  STRIPE_RESTRICTED_KEY: 'rk_test_fixture',
  STARBURST_PAYMENT_ORIGIN: 'https://projectstarburst.plm.site',
  STARBURST_STRIPE_ACCOUNT_ID: 'acct_fixture',
  STRIPE_WEBHOOK_SECRET: 'whsec_fixture',
  STARBURST_DONATION_DATABASE_URL: 'https://fixture.supabase.co',
  STARBURST_DONATION_DATABASE_SERVICE_KEY: 'fixture-only',
};
const input = {
  amountCents: 2500,
  frequency: 'monthly',
  requestId: '12345678-1234-4234-8234-123456789abc',
};
await test('payment configuration fails closed for absent setup, live keys in preview, unexpected domains and missing ledger', () => {
  assert.throws(() => paymentSettings({}), /not connected/);
  for (const patch of [
    { STRIPE_RESTRICTED_KEY: 'rk_live_fixture' },
    { STARBURST_PAYMENT_ORIGIN: 'https://evil.example' },
    { STARBURST_DONATION_DATABASE_URL: '' },
    { STRIPE_WEBHOOK_SECRET: '' },
  ])
    assert.throws(() => paymentSettings({ ...env, ...patch }));
  assert.equal(paymentSettings(env).live, false);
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
await test('webhook receipts use durable duplicate-safe inserts without donor data and retry failed storage', async () => {
  const event = {
    id: 'evt_fixture',
    type: 'checkout.session.completed',
    livemode: false,
    created: 1,
    data: {
      object: {
        id: 'cs_fixture',
        payment_status: 'unpaid',
        customer_details: { email: 'never-store@example.org' },
      },
    },
  };
  let captured;
  await recordDonationEvent(event, paymentSettings(env), async (url, opts) => {
    captured = { url, ...opts };
    return { ok: true };
  });
  assert.match(captured.url, /on_conflict=event_id/);
  assert.equal(
    captured.headers.Prefer,
    'resolution=ignore-duplicates,return=minimal',
  );
  assert.equal(JSON.parse(captured.body).payment_status, 'unpaid');
  assert.ok(!captured.body.includes('never-store'));
  await assert.rejects(
    recordDonationEvent(event, paymentSettings(env), async () => ({
      ok: false,
    })),
    /temporarily unavailable/,
  );
  await assert.rejects(
    recordDonationEvent({ ...event, livemode: true }, paymentSettings(env)),
    /environment/,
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
