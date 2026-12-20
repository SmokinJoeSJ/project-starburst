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
  for (const motion of ['reduce', 'no-preference'])
    for (const width of [390, 768, 1440]) {
      await page.emulateMedia({ reducedMotion: motion });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(origin, { waitUntil: 'networkidle' });
      const region = page.locator('#community-stories');
      await region.scrollIntoViewIfNeeded();
      check(
        (await region.locator('blockquote').count()) === 10,
        'ten real stories',
      );
      check(
        (await page.locator('.story-source').count()) === 3,
        'three attributed excerpts',
      );
      check(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        'no page overflow',
      );
      await page
        .getByRole('button', { name: 'Next stories', exact: true })
        .click();
      await page.waitForFunction(
        () => document.querySelector('#community-stories').scrollLeft > 50,
      );
      await page.waitForTimeout(700);
      check(await region.evaluate((e) => e.scrollLeft > 50), 'next moves');
      await page
        .getByRole('button', { name: 'Previous stories', exact: true })
        .click();
      await page.waitForFunction(
        () => document.querySelector('#community-stories').scrollLeft < 3,
      );
      await region.focus();
      await page.keyboard.press('End');
      await page.waitForFunction(() => {
        const e = document.querySelector('#community-stories');
        return e.scrollLeft >= e.scrollWidth - e.clientWidth - 3;
      });
      await page.waitForFunction(() =>
        document.querySelector('.story-count').textContent.endsWith('10 of 10'),
      );
      check(
        (await page.locator('.story-count').innerText()).endsWith('10 of 10'),
        'last story reachable',
      );
      await page
        .getByRole('button', { name: 'Next stories', exact: true })
        .click();
      await page.waitForFunction(
        () => document.querySelector('#community-stories').scrollLeft < 3,
      );
      check(await region.evaluate((e) => e.scrollLeft < 3), 'wrap next');
      await page
        .getByRole('button', { name: 'Previous stories', exact: true })
        .click();
      await page.waitForFunction(() => {
        const e = document.querySelector('#community-stories');
        return e.scrollLeft >= e.scrollWidth - e.clientWidth - 3;
      });
      check(
        await region.evaluate(
          (e) => e.scrollLeft >= e.scrollWidth - e.clientWidth - 3,
        ),
        'wrap previous',
      );
      await region.focus();
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(
        () => document.querySelector('#community-stories').scrollLeft > 50,
      );
      await page.waitForTimeout(700);
      check(await region.evaluate((e) => e.scrollLeft > 50), 'keyboard next');
      await page.mouse.move(
        (await region.boundingBox()).x + 100,
        (await region.boundingBox()).y + 100,
      );
      await page.mouse.wheel(400, 0);
      await page.waitForTimeout(700);
      check(
        await region.evaluate((e) => e.scrollLeft > 350),
        'native horizontal scroll',
      );
      if (width === 1440 && motion === 'reduce')
        await page.screenshot({ path: 'outputs/stories-desktop.jpg' });
    }
  check(errors.length === 0, 'no page errors');
  console.log(
    'PASS ' +
      checks.length +
      ' story carousel checks: 3 widths, 2 motion settings',
  );
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
