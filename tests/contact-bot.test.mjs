import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { verifyContactBot } from '../server/contact-bot.mjs';
import { createContactHandler } from '../api/contact.mjs';
import { RequestError } from '../server/donations.mjs';

const contact = {
  firstName: 'Fictional',
  lastName: 'Visitor',
  email: 'visitor@example.com',
  phone: '',
  message: 'A fictional test message.',
  website: '',
  requestId: '00000000-0000-4000-8000-000000000001',
};
function response() {
  return {
    setHeader() {},
    end(value) {
      this.body = JSON.parse(value);
    },
  };
}
function request() {
  const req = Readable.from([JSON.stringify(contact)]);
  req.method = 'POST';
  req.headers = {
    origin: 'https://www.projectstarburst.org',
    'content-type': 'application/json',
  };
  return req;
}
const settings = () => ({
  live: true,
  token: 'a'.repeat(64),
  origin: 'https://www.projectstarburst.org',
});

await test('browser verdict blocks bots, missing verdicts and verification outages', async () => {
  for (const verdict of [{ isBot: true }, {}, null])
    await assert.rejects(
      () => verifyContactBot({ headers: {} }, async () => verdict),
      (e) => e.status === 403,
    );
  await assert.rejects(
    () =>
      verifyContactBot({ headers: {} }, async () => {
        throw Error('private provider detail');
      }),
    (e) => e.status === 503 && !e.message.includes('private provider'),
  );
});
await test('verification uses Basic and the incoming headers; Vercel environments never use local development mode', async () => {
  const before = process.env.VERCEL_ENV;
  try {
    for (const environment of ['production', 'preview']) {
      process.env.VERCEL_ENV = environment;
      const headers = { origin: 'https://www.projectstarburst.org' };
      await verifyContactBot({ headers }, async (options) => {
        assert.equal(options.advancedOptions.checkLevel, 'basic');
        assert.equal(options.advancedOptions.headers, headers);
        assert.equal(options.developmentOptions.isDevelopment, false);
        return { isBot: false };
      });
    }
  } finally {
    if (before === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = before;
  }
});
await test('blocked or unavailable verification cannot save a message or queue office mail', async () => {
  for (const status of [403, 503]) {
    let saves = 0;
    const handler = createContactHandler({
      settings,
      verify: async () => {
        throw new RequestError(status, 'Verification failed.');
      },
      runtime: async () => {
        saves++;
      },
    });
    const res = response();
    await handler(request(), res);
    assert.equal(res.statusCode, status);
    assert.equal(saves, 0);
    assert.equal(res.body.received, undefined);
  }
});
await test('verified messages retain the durable save and email contract; readiness remains unchallenged', async () => {
  let checks = 0,
    saves = 0;
  const handler = createContactHandler({
    settings,
    verify: async () => {
      checks++;
    },
    runtime: async (_settings, body) => {
      if (body.action === 'readiness') return { enabled: true, test: false };
      saves++;
      assert.equal(body.contact.requestId, contact.requestId);
      assert.equal(body.contact.email, contact.email);
      return { received: true, test: false, email: 'queued' };
    },
  });
  let res = response();
  await handler({ method: 'GET' }, res);
  assert.equal(checks, 0);
  assert.equal(res.body.enabled, true);
  res = response();
  await handler(request(), res);
  assert.equal(checks, 1);
  assert.equal(saves, 1);
  assert.deepEqual(res.body, { received: true, test: false, email: 'queued' });
});

