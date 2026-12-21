import {
  contactSettings,
  contactInput,
  contactRuntime,
  contactFingerprint,
} from '../server/contact.mjs';
import {
  rawBody,
  respond,
  failure,
  RequestError,
} from '../server/donations.mjs';
import { verifyContactBot } from '../server/contact-bot.mjs';
export const config = { api: { bodyParser: false } };
export function createContactHandler({
  verify = verifyContactBot,
  runtime = contactRuntime,
  settings = contactSettings,
} = {}) {
  return async function handler(req, res) {
    if (req.method === 'GET') {
      try {
        const s = settings(),
          r = await runtime(s, { action: 'readiness' });
        return respond(res, 200, {
          enabled: r.enabled === true && r.test === !s.live,
          test: !s.live,
        });
      } catch {
        return respond(res, 200, { enabled: false });
      }
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return respond(res, 405, { error: 'Method not allowed.' });
    }
    try {
      const s = settings();
      if (req.headers.origin !== s.origin)
        throw new RequestError(403, 'Request origin not allowed.');
      if (!req.headers['content-type']?.startsWith('application/json'))
        throw new RequestError(415, 'JSON required.');
      let body;
      try {
        body = JSON.parse((await rawBody(req, 14000)).toString('utf8'));
      } catch (e) {
        if (e instanceof RequestError) throw e;
        throw new RequestError(400, 'Invalid message.');
      }
      const c = contactInput(body);
      await verify(req);
      const r = await runtime(s, {
        action: 'submit',
        contact: c,
        client_hash: contactFingerprint(req, s),
      });
      return respond(res, 200, {
        received: true,
        test: r.test === true,
        email: r.email,
      });
    } catch (e) {
      return failure(res, e);
    }
  };
}
export default createContactHandler();
