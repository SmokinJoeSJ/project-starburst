import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
const { chromium } = createRequire(import.meta.url)(
  process.env.PLM_PLAYWRIGHT_MODULE || 'playwright',
);
const root = resolve('dist/client'),
  out = 'outputs/editor-review/public';
mkdirSync(out, { recursive: true });
const config = JSON.parse(readFileSync('vercel.json'));
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let path = url.pathname;
  const redirect = config.redirects.find((r) => r.source === path);
  if (redirect) {
    res.writeHead(308, { Location: redirect.destination });
    return res.end();
  }
  if (path === '/plm-preview') {
    for (const header of config.headers.find((r) => r.source === path).headers)
      res.setHeader(header.key, header.value);
  }
  if (req.headers.rsc === '1')
    path = path === '/' ? '/index.rsc' : path + '.rsc';
  else
    path =
      path === '/' ? '/index.html' : !extname(path) ? path + '.html' : path;
  let file = resolve(root, '.' + path);
  if (!file.startsWith(root + sep) || !existsSync(file)) {
    res.statusCode = 404;
    file = resolve(root, '404.html');
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html; charset=utf-8',
      '.rsc': 'text/x-component',
      '.js': 'text/javascript; charset=utf-8',
      '.css': 'text/css',
      '.jpg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.woff2': 'font/woff2',
      '.pdf': 'application/pdf',
    }[extname(file)] || 'application/octet-stream',
  );
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({
  channel: process.env.PLM_BROWSER_CHANNEL || 'msedge',
  headless: true,
});
const page = await browser.newPage({ reducedMotion: 'reduce' }),
  errors = [],
  checks = [];
page.on('pageerror', (error) => errors.push(error.message));
const check = (value, name) => {
  if (!value) throw Error(name);
  checks.push(name);
};
try {
  await page.route('https://maps.google.com/**', (r) => r.abort());
  const expected = {};
  for (const width of [320, 390, 768, 1440])
    for (const route of [
      '/',
      '/about-us',
      '/contact',
      '/donate',
      '/get-help',
      '/volunteer',
      '/soupersupper',
      '/souper-supper',
      '/event-details/souper-supper',
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(origin + route, { waitUntil: 'networkidle' });
      const band = page.locator('.sb-facebook-band');
      await band.scrollIntoViewIfNeeded();
      check((await band.count()) === 1, 'one band ' + route + width);
      check(
        (await page
          .locator('a[href="https://www.facebook.com/ProjectStarburst"]')
          .count()) === 1,
        'one Facebook action',
      );
      const link = band.locator('a');
      check(
        (await link.getAttribute('target')) === '_blank' &&
          (await link.getAttribute('rel')).includes('noopener'),
        'safe external action',
      );
      check(
        (await band.locator('h2').innerText()) ===
          'Follow Project Starburst on Facebook',
        'shared title',
      );
      check(
        (await band.locator('p').innerText()) ===
          'Get updates on hours, events, and announcements.',
        'shared description',
      );
      check(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        'no overflow',
      );
      check(
        await band
          .locator('img')
          .evaluate((e) => e.complete && e.naturalWidth > 0),
        'icon loads',
      );
      const metrics = await band.locator('.facebook-card').evaluate((e) => {
        const s = getComputedStyle(e);
        return [
          Math.round(e.getBoundingClientRect().width),
          Math.round(e.getBoundingClientRect().height),
          s.padding,
          s.gridTemplateColumns,
        ];
      });
      if (!expected[width]) expected[width] = JSON.stringify(metrics);
      check(
        JSON.stringify(metrics) === expected[width],
        'same geometry across pages',
      );
      await link.focus();
      check(
        await link.evaluate(
          (e) =>
            document.activeElement === e &&
            getComputedStyle(e).outlineStyle !== 'none',
        ),
        'keyboard focus',
      );
      if (route === '/' && (width === 390 || width === 1440))
        await band.screenshot({ path: 'outputs/facebook-' + width + '.jpg' });
    }
  await page.goto(origin + '/plm-preview', { waitUntil: 'networkidle' });
  check(
    (await page.locator('.sb-facebook-band').count()) === 0,
    'unconnected editor remains isolated',
  );
  check(errors.length === 0, 'no page errors');
  console.log(
    'PASS ' +
      checks.length +
      ' shared Facebook checks across 36 page/width cases',
  );
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
