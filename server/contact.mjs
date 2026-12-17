import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { RequestError } from './donations.mjs';
export function contactSettings(env = process.env) {
  const live = env.VERCEL_ENV === 'production';
  if (
    live &&
    (env.VERCEL_GIT_COMMIT_REF !== 'main' ||
      env.PLM_PRODUCTION_LAUNCH_APPROVED !== 'true' ||
      env.STARBURST_CONTACTS_LIVE_ENABLED !== 'true')
  )
    throw new RequestError(503, 'Live contact delivery is not activated.');
  const token = env.STARBURST_DONATION_RUNTIME_TOKEN;
  if (!/^[a-f0-9]{64}$/.test(token || ''))
    throw new RequestError(503, 'Contact service unavailable.');
  return {
    token,
    live,
    origin: live
      ? 'https://www.projectstarburst.org'
      : 'https://projectstarburst.plm.site',
    url: 'https://platinumluxemedia.com/api/starburst-contact-runtime',
  };
}
export function contactInput(body) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some(
      (k) =>
        ![
          'firstName',
          'lastName',
          'email',
          'phone',
          'message',
          'requestId',
          'website',
        ].includes(k),
    )
  )
    throw new RequestError(400, 'Check your message.');
  if (body.website) throw new RequestError(400, 'Check your message.');
  const c = {};
  for (const [key, max] of Object.entries({
    firstName: 100,
    lastName: 100,
    email: 254,
    phone: 40,
    message: 2000,
  })) {
    if (typeof body[key] !== 'string' || body[key].length > max)
      throw new RequestError(400, 'Check your message.');
    c[key] = body[key].trim();
    if (
      [...c[key]].some((ch) => {
        const code = ch.charCodeAt(0);
        return (code < 32 && ![9, 10, 13].includes(code)) || code === 127;
      }) ||
      (key !== 'message' && /[\r\n]/.test(c[key]))
    )
      throw new RequestError(400, 'Check your message.');
  }
  if (
    !c.message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
      body.requestId || '',
    )
  )
    throw new RequestError(400, 'Check your email and message.');
  return { ...c, requestId: body.requestId.toLowerCase() };
}
export async function contactRuntime(settings, body, fetcher = fetch) {
  let r, d;
  try {
    r = await fetcher(settings.url, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + settings.token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...body,
        environment: settings.live ? 'live' : 'sandbox',
      }),
      signal: AbortSignal.timeout(12000),
    });
    d = await r.json();
  } catch {
    throw new RequestError(
      503,
      'Message service is unavailable. Please try again.',
    );
  }
  if (!r.ok || (body.action === 'submit' && d.received !== true))
    throw new RequestError(
      r.status === 429 ? 429 : 503,
      r.status === 429
        ? 'Too many messages. Please try again later.'
        : 'Your message could not be saved. Please try again.',
    );
  return d;
}
export function contactFingerprint(req, settings) {
  const raw =
      req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || '',
    ip = typeof raw === 'string' && isIP(raw.trim()) ? raw.trim() : 'unknown';
  return createHmac('sha256', settings.token)
    .update('starburst-contact:' + ip)
    .digest('hex');
}
