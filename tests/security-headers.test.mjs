import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
await test('explicit routing applies security headers before serving public files and preserves editor framing', () => {
  const continuing = config.routes.filter((route) => route.continue === true);
  const headersFor = (path) => Object.assign({}, ...continuing.filter((route) => new RegExp(route.src).test(path)).map((route) => route.headers));
  for (const path of ['/', '/contact', '/donate', '/donate.rsc', '/robots.txt', '/api/contact']) {
    const headers = headersFor(path);
    assert.equal(headers['X-Content-Type-Options'], 'nosniff');
    assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
    assert.match(headers['Content-Security-Policy'], /object-src 'none'/);
    assert.match(headers['Content-Security-Policy'], /base-uri 'self'/);
  }
  for (const path of ['/plm-preview', '/plm-preview.rsc']) {
    const headers = headersFor(path);
    assert.equal(headers['Content-Security-Policy'], "frame-ancestors 'none'");
    assert.equal(headers['Referrer-Policy'], 'no-referrer');
    assert.equal(headers['Cache-Control'], 'private, no-store');
  }
  assert.equal(config.routes[0].continue, true);
});
