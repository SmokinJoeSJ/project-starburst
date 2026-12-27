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
  // Exercise the built-in identity even if Studio has a custom logo set.
  await page.route('https://platinumluxemedia.com/api/site-identity**', (r) =>
    r.fulfill({ json: { logo: null } }),
  );
  await page.goto(origin + '/');
  const logo = page.locator('.anniversary-header-logo');
  check(
    (await logo.locator('img').getAttribute('src')) === '/assets/logo.svg',
    'transparent header wordmark',
  );
  check(
    await logo.locator('svg image').evaluate((image) => {
      const clip = image.ownerSVGElement.querySelector('clipPath');
      return clip && image.getAttribute('clip-path') === `url(#${clip.id})`;
    }),
    'only the clipped anniversary seal uses the JPEG',
  );
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const mark = await logo.locator('img').boundingBox();
    const seal = await logo.locator('svg').boundingBox();
    const next = await page
      .locator('.site-header :is(.desktop-nav, .header-quick-help):visible')
      .boundingBox();
    check(
      mark.width > 0 && seal.width > 0 &&
        mark.x + mark.width < seal.x && seal.x + seal.width + 8 <= next.x,
      'wordmark, anniversary seal and navigation have space at ' + width,
    );
  }
  for (const width of [390, 768, 1440])
    for (const route of [
      '/donate',
      '/volunteer',
      '/contact',
      '/soupersupper',
      '/event-details/souper-supper',
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(origin + route, { waitUntil: 'networkidle' });
      for (const img of await page.locator('img[loading=lazy]').all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((node) => node.decode());
      }
      await page.evaluate(() => document.fonts.ready);
      const text = await page.locator('body').innerText();
      check(
        (await page.locator('h1').count()) === 1,
        'one H1 ' + route + width,
      );
      check(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        'no overflow ' + route + width,
      );
      check(
        await page.evaluate(() =>
          [...document.images].every((i) => i.complete && i.naturalWidth > 0),
        ),
        'images load ' + route + width,
      );
      check(
        text.includes('third Friday of each month: 12 – 4 PM'),
        'hours ' + route + width,
      );
      if (route === '/donate')
        check(
          text.includes('Become a monthly donor.') &&
            text.includes('Choose Monthly in the donation form above when online giving is available.') &&
            (await page.getByRole('link', { name: 'Choose a monthly gift' }).getAttribute('href')) === '#donation',
          'monthly giving',
        );
      if (route === '/volunteer')
        check(
          text.includes('help unload our monthly food delivery'),
          'delivery role',
        );
      if (route.includes('souper'))
        check(
          text.includes('March 24, 2027') &&
            text.includes('Each $20 kit includes') &&
            !text.includes('8th Annual') &&
            !text.includes('Sale ended'),
          'new event',
        );
      if (route === '/soupersupper' && width === 1440)
        await page.screenshot({
          path: 'outputs/anniversary-souper.jpg',
          fullPage: true,
        });
      if (route === '/donate' && width === 390)
        await page.screenshot({
          path: 'outputs/anniversary-donate.jpg',
          fullPage: true,
        });
    }
  check(errors.length === 0, 'no page errors');
  console.log(
    'PASS ' +
      checks.length +
      ' compiled browser checks, 15 route/width cases; no external actions',
  );
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
