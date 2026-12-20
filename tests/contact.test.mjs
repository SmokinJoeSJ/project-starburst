import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  contactInput,
  contactSettings,
  contactRuntime,
  contactFingerprint,
} from '../server/contact.mjs';
const input = {
  firstName: 'Test',
  lastName: 'Visitor',
  email: 'test@example.com',
  phone: '',
  message: 'A fictional test message.',
  requestId: '00000000-0000-4000-8000-000000000001',
  website: '',
};
void test('contact rejects bad email, empty message, header controls, honeypot, oversized text and unknown fields', () => {
  for (const extra of [
    { email: 'bad' },
    { message: ' ' },
    { firstName: 'x\nBcc:bad' },
    { message: 'x'.repeat(2001) },
    { website: 'bot' },
    { secret: 'value' },
    { requestId: 'not-an-id' },
  ])
    assert.throws(() => contactInput({ ...input, ...extra }));
  assert.equal(contactInput(input).email, input.email);
});
void test('contact configuration refuses production and missing token, and only fingerprints server IP', () => {
  assert.throws(() =>
    contactSettings({
      VERCEL_ENV: 'production',
      STARBURST_DONATION_RUNTIME_TOKEN: 'a'.repeat(64),
    }),
  );
  assert.throws(() => contactSettings({}));
  const s = contactSettings({
      STARBURST_DONATION_RUNTIME_TOKEN: 'a'.repeat(64),
    }),
    h = contactFingerprint(
      { headers: { 'x-vercel-forwarded-for': '192.0.2.1' } },
      s,
    );
  assert.match(h, /^[a-f0-9]{64}$/);
  assert(!h.includes('192.0.2.1'));
  assert.equal(
    s.url,
    'https://platinumluxemedia.com/api/starburst-contact-runtime',
  );
});
void test('contact requires durable acknowledgement; unknown errors do not expose provider data', async () => {
  const s = contactSettings({
    STARBURST_DONATION_RUNTIME_TOKEN: 'a'.repeat(64),
  });
  await assert.rejects(
    contactRuntime(s, { action: 'submit' }, async () => new Response('{}')),
  );
  await assert.rejects(
    contactRuntime(s, { action: 'submit' }, async () => {
      throw Error('private detail');
    }),
    (e) => !e.message.includes('private'),
  );
  assert.equal(
    (
      await contactRuntime(
        s,
        { action: 'submit' },
        async () => new Response('{"received":true,"test":true}'),
      )
    ).received,
    true,
  );
});
