# Contact form bot protection

The contact form initializes `botid/client/core` for POST `/api/contact` using
Basic verification. The server calls `botid/server` with the same check level
and incoming request headers after input validation and before contacting the
durable message runtime. Only an explicit non-bot verdict proceeds. Errors
return an unavailable message; a bot or missing verdict returns 403. No bot
token or verdict is accepted from form fields.

Vercel Preview and Production explicitly disable the SDK's local-development
mode. Local development keeps the SDK's supported development behavior. Basic
is selected on both client and server, so this change does not enable paid Deep
Analysis. No CAPTCHA keys, new account, firewall exception, or authentication
changes are required. The browser/server deployment must be released together.

Existing same-origin enforcement, JSON/body limits, honeypot, durable rate
limiting, idempotent message storage and office email outbox remain in place.
Readiness GET is unchallenged; donations and Stripe webhooks are not protected
by this client policy. Failed submissions retain typed content and provide
phone/email alternatives. Previously received messages are unchanged.

Validation includes bot/missing verdict rejection, provider outage behavior,
Basic configuration parity, no local development mode in Vercel environments,
no message/email runtime calls after rejection, and the verified message and
readiness response contracts. No new office test email is authorized by this
change.

Reference: https://vercel.com/docs/botid/get-started and
https://vercel.com/docs/botid/advanced-configuration .
