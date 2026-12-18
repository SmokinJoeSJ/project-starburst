import { test } from 'node:test';
import assert from 'node:assert/strict';
import { donationCents, checkoutAddress } from '../lib/donation-client.mjs';
await test('donor amount uses exact cents and rejects extra precision/range/scientific notation', () => {
  assert.equal(donationCents('25.01'), 2501);
  assert.equal(donationCents('10000'), 1000000);
  for (const v of ['0', '0.99', '10000.01', '25.001', '1e3', 'NaN', ''])
    assert.throws(() => donationCents(v));
});
await test('checkout redirects only to the exact Stripe HTTPS host', () => {
  assert.equal(
    checkoutAddress('https://checkout.stripe.com/c/pay/fixture'),
    'https://checkout.stripe.com/c/pay/fixture',
  );
  for (const v of [
    'javascript:alert(1)',
    'https://checkout.stripe.com.evil.test',
    'https://evil.test',
    'http://checkout.stripe.com',
    'https://user@checkout.stripe.com',
    'https://checkout.stripe.com:8443',
  ])
    assert.throws(() => checkoutAddress(v));
});
