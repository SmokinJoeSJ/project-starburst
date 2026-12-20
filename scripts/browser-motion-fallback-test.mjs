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
  for (const mode of ['no-js', 'no-animation-api']) {
    const context = await browser.newContext({
      javaScriptEnabled: mode !== 'no-js',
      viewport: { width: 390, height: 900 },
    });
    if (mode === 'no-animation-api')
      await context.addInitScript(() => {
        Element.prototype.animate = undefined;
        window.IntersectionObserver = undefined;
      });
    const fallback = await context.newPage();
    const failures = [];
    fallback.on('pageerror', (e) => failures.push(e.message));
    for (const route of ['/', '/donate', '/soupersupper']) {
      await fallback.goto(origin + route, { waitUntil: 'networkidle' });
      check(
        await fallback.locator('main h1').isVisible(),
        'fallback heading ' + mode + route,
      );
      check(
        await fallback
          .locator('main')
          .evaluate((e) => getComputedStyle(e).opacity === '1'),
        'fallback visible ' + mode + route,
      );
    }
    check(failures.length === 0, 'fallback no errors ' + mode);
    await context.close();
  }
  console.log('PASS ' + checks.length + ' fallback checks');
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
