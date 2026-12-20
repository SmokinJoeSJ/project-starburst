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
  for (const motion of ['reduce', 'no-preference'])
    for (const width of [390, 1440]) {
      await page.emulateMedia({ reducedMotion: motion });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(origin, { waitUntil: 'networkidle' });
      await page.evaluate(() => {
        window.__navigationMarker = 'preserved';
      });
      for (const route of [
        '/get-help',
        '/about-us',
        '/soupersupper',
        '/volunteer',
        '/contact',
        '/donate',
      ]) {
        await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
        const mobile = page.getByRole('button', {
          name: 'Open navigation',
          exact: true,
        });
        if (await mobile.isVisible()) {
          await mobile.click();
          await page
            .locator(
              'nav[aria-label="Mobile navigation"] a[href="' + route + '"]',
            )
            .click();
        } else
          await page.locator('.desktop-nav a[href="' + route + '"]').click();
        await page.waitForURL('**' + route);
        await page.waitForLoadState('networkidle');
        console.log(
          'Navigation',
          width,
          motion,
          route,
          await page.evaluate(() =>
            window.__navigationMarker === 'preserved' ? 'client' : 'document',
          ),
        );
        await page.evaluate(() => {
          window.__navigationMarker = 'preserved';
        });
        check(
          (await page.locator('main h1').count()) === 1,
          'one heading ' + route,
        );
        check(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          'no overflow ' + route,
        );
        check(
          await page.evaluate(() => scrollY < 150),
          'route starts near top ' + route,
        );
        await page.waitForTimeout(300);
        check(
          await page
            .locator('main')
            .evaluate((e) => getComputedStyle(e).opacity === '1'),
          'visible content',
        );
        if (motion === 'reduce')
          check(
            await page.evaluate(
              () =>
                document
                  .querySelector('main')
                  .getAnimations({ subtree: true })
                  .filter((a) => a.playState === 'running').length === 0,
            ),
            'reduced motion',
          );
      }
      await page
        .getByRole('link', { name: 'Donate Goods', exact: true })
        .click();
      await page.waitForTimeout(motion === 'reduce' ? 100 : 1000);
      check(
        await page.evaluate(() => {
          const e = document.getElementById('donate-goods');
          return (
            document.activeElement === e &&
            e.getBoundingClientRect().top >= 80 &&
            e.getBoundingClientRect().top < 240
          );
        }),
        'anchor focus and header clearance',
      );
      await page.goBack();
      await page.waitForLoadState('networkidle');
      check((await page.locator('main h1').count()) === 1, 'back navigation');
    }
  check(errors.length === 0, 'no browser errors');
  console.log(
    'PASS ' +
      checks.length +
      ' motion/navigation checks across 4 width/motion combinations',
  );
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
