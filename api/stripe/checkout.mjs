import {
  paymentSettings,
  createDonation,
  donationInput,
  applyDonationLimit,
  rawBody,
  respond,
  failure,
  RequestError,
} from '../../server/donations.mjs';
export const config = { api: { bodyParser: false } };
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const settings = paymentSettings();
      return respond(res, 200, { enabled: true, test: !settings.live });
    } catch {
      return respond(res, 200, { enabled: false });
    }
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return respond(res, 405, { error: 'Method not allowed.' });
  }
  try {
    const settings = paymentSettings();
    if (req.headers.origin !== settings.origin)
      throw new RequestError(403, 'Request origin not allowed.');
    if (!req.headers['content-type']?.startsWith('application/json'))
      throw new RequestError(415, 'JSON required.');
    let body;
    try {
      body = JSON.parse((await rawBody(req, 2048)).toString('utf8'));
    } catch (error) {
      if (error instanceof RequestError) throw error;
      throw new RequestError(400, 'Invalid JSON.');
    }
    donationInput(body);
    await applyDonationLimit(req, settings);
    return respond(res, 200, { url: await createDonation(body, settings) });
  } catch (error) {
    return failure(res, error);
  }
}
