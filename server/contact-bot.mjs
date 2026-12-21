import { checkBotId } from 'botid/server';
import { RequestError } from './donations.mjs';

export async function verifyContactBot(req, verifier = checkBotId) {
  let result;
  try {
    result = await verifier({
      advancedOptions: { checkLevel: 'basic', headers: req.headers },
      developmentOptions: {
        isDevelopment:
          !process.env.VERCEL_ENV && process.env.NODE_ENV !== 'production',
      },
    });
  } catch {
    throw new RequestError(
      503,
      'Browser verification is unavailable. Please retry, or contact us by phone or email.',
    );
  }
  if (result?.isBot !== false)
    throw new RequestError(
      403,
      'We could not verify your browser. Please reload this page and try again, or contact us by phone or email.',
    );
}
