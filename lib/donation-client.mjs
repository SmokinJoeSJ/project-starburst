/** Convert a visible dollar amount without rounding away extra decimal places. */
export function donationCents(value) {
  if (!/^\d{1,5}(?:\.\d{1,2})?$/.test(String(value).trim()))
    throw Error(
      'Enter a donation from $1 to $10,000, with no more than two decimal places.',
    );
  const cents = Math.round(Number(value) * 100);
  if (cents < 100 || cents > 1000000)
    throw Error('Choose a donation from $1 to $10,000.');
  return cents;
}

export function checkoutAddress(value) {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.hostname !== 'checkout.stripe.com' ||
    url.username ||
    url.password ||
    url.port
  )
    throw Error('Secure checkout is unavailable. Please try again.');
  return url.href;
}
