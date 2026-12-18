import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLM_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve('dist/client');
const server = http.createServer((req, res) => {
  let file = path.resolve(
    root,
    '.' + new URL(req.url, 'http://localhost').pathname,
  );
  if (!file.startsWith(root + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    'content-type',
    {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.svg': 'image/svg+xml',
    }[path.extname(file)] || 'application/octet-stream',
  );
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  for (const width of [1440, 390, 320]) {
    const p = await browser.newPage({
        viewport: { width, height: 1000 },
        reducedMotion: 'reduce',
      }),
      writes = [];
    await p.route('**/api/stripe/checkout', async (route) => {
      if (route.request().method() === 'GET')
        return route.fulfill({ json: { enabled: true, test: true } });
      writes.push(route.request().postDataJSON());
      await new Promise((r) => setTimeout(r, 100));
      return route.fulfill({
        status: 503,
        json: { error: 'Temporary test failure. Please retry.' },
      });
    });
    await p.goto('http://localhost:' + server.address().port + '/donate');
    await p.getByLabel('Donation amount (USD)').waitFor();
    await p.getByRole('link', { name: 'Donate Online', exact: true }).click();
    const headingBox = await p.locator('#donation-title').boundingBox(),
      headerBox = await p.locator('.site-header').boundingBox();
    assert(
      headingBox.y >= headerBox.y + headerBox.height,
      'Donation heading stays below the fixed header',
    );
    await p.getByRole('button', { name: '$100 USD', exact: true }).click();
    assert.equal(
      await p.getByLabel('Donation amount (USD)').inputValue(),
      '100',
    );
    assert.equal(
      await p
        .getByRole('button', { name: '$100 USD', exact: true })
        .getAttribute('aria-pressed'),
      'true',
    );
    await p.getByLabel('Monthly', { exact: true }).check();
    assert.equal(
      await p
        .getByRole('button', { name: '$100 / month', exact: true })
        .getAttribute('aria-pressed'),
      'true',
    );
    await p.getByLabel('Donation amount (USD)').fill('25.01');
    const submit = p.getByRole('button', {
      name: 'Continue with a monthly gift',
      exact: true,
    });
    await submit.click();
    await p
      .getByText('Temporary test failure. Please retry.', { exact: true })
      .waitFor();
    await submit.click();
    await p
      .getByText('Temporary test failure. Please retry.', { exact: true })
      .waitFor();
    assert.equal(writes.length, 2);
    assert.equal(writes[0].amountCents, 2501);
    assert.equal(writes[0].frequency, 'monthly');
    assert.equal(writes[0].requestId, writes[1].requestId);
    await p.getByLabel('Donation amount (USD)').fill('50');
    await submit.click();
    await p
      .getByText('Temporary test failure. Please retry.', { exact: true })
      .waitFor();
    assert.notEqual(writes[2].requestId, writes[0].requestId);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    fs.mkdirSync('outputs', { recursive: true });
    await p
      .locator('#donation')
      .screenshot({
        path: 'outputs/donation-form-' + width + '.png',
        style: '.site-header { visibility: hidden; }',
      });
    await p.close();
    console.log(
      width +
        ' monthly amount, retry idempotency, changed amount and no overflow passed',
    );
  }
  for (const data of [{ enabled: false }, { enabled: true, test: false }]) {
    const p = await browser.newPage();
    await p.route('**/api/stripe/checkout', (route) =>
      route.fulfill({ json: data }),
    );
    await p.goto(
      'http://localhost:' + server.address().port + '/donate?checkout=returned',
    );
    await p.getByText(/Online donations will be available soon/).waitFor();
    assert.equal(await p.getByRole('button', { name: /Continue/ }).count(), 0);
    await p
      .getByText(/Please check your Stripe receipt for payment confirmation/)
      .waitFor();
    await p.close();
  }
  console.log(
    'Disabled/wrong environment refuses checkout and return URL makes no success claim',
  );
} finally {
  await browser.close();
  server.close();
}
