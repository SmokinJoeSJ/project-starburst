import {
  paymentSettings,
  stripeClient,
  recordDonationEvent,
  rawBody,
  respond,
  failure,
  RequestError,
} from '../../server/donations.mjs';
export const config = { api: { bodyParser: false } };
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { error: 'Method not allowed.' });
  }
  try {
    const settings = paymentSettings(process.env, { allowDisabled: true });
    const body = await rawBody(req);
    let event;
    try {
      event = stripeClient(settings).webhooks.constructEvent(
        body,
        req.headers['stripe-signature'],
        settings.webhook,
      );
    } catch {
      throw new RequestError(400, 'Invalid webhook signature.');
    }
    await recordDonationEvent(
      event,
      settings,
      fetch,
      body,
      req.headers['stripe-signature'],
    );
    return respond(res, 200, { received: true });
  } catch (error) {
    return failure(res, error);
  }
}
