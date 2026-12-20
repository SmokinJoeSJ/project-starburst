# Starburst Sandbox donation setup — December17,2026

Owner approved using PLM’s existing database with Starburst kept separate. The code uses the veterans server-to-server pattern with a new Starburst-only runtime, ledger and limiter. No veterans credentials/tables/email rules are reused. Live giving is explicitly blocked in both website settings and central runtime; Wix and production DNS stay unchanged.

## Current connections

Sandbox keys are saved in PLM Admin and automatically synchronized to Vercel Preview only. Live keys remain independently stored for future launch. The saved Sandbox API value was a standard sk_test_ secret labeled as restricted: corrected by the existing metadata-only rename RPC to STRIPE_SECRET_KEY without re-entering or exposing its value. Restricted rk_test_ keys remain preferred; both types are supported in Sandbox, matching the veterans flow. No key is hardcoded or included in browser output.

Runtime-only settings: STARBURST_STRIPE_ACCOUNT_ID, STRIPE_WEBHOOK_SECRET, STRIPE_RESTRICTED_KEY or STRIPE_SECRET_KEY; STARBURST_DONATION_RUNTIME_TOKEN; fixed STARBURST_DONATION_RUNTIME_URL=https://platinumluxemedia.com/api/starburst-donation-runtime; STARBURST_PAYMENT_ORIGIN=https://projectstarburst.plm.site; STARBURST_PAYMENTS_ENABLED. Sandbox payment flag is enabled and revision 12 is synchronized to Vercel Preview. Live remains blocked. Runtime token is newly generated, unique to Starburst/Sandbox, stored encrypted/sensitive; the registry stores only its SHA256.

## Data and confirmation path

POST/api/stripe/checkout validates exact origin/JSON/amount/frequency/UUID, then calls the central distributed rate limiter with an HMAC fingerprint before creating Checkout. Account ID and test-session mode are verified; stable idempotency protects retries. One-time and monthly modes use server-owned USD price_data; card/payment methods stay on Stripe. Dynamic payment methods are managed in Stripe, not hardcoded.

POST/api/stripe/webhook verifies the untouched raw body with Stripe SDK, then forwards those same bytes and signature server-to-server to PLM. PLM independently verifies signature/timestamp, account/mode and allowlisted event type before inserting a minimal, duplicate-safe receipt in public.starburst_payment_events. Stored event/object/account IDs, timestamp, status/mode and diagnostic flag contain no donor email/name/card/full payload. Non2xx storage/transport errors make Stripe retry. Unknown events are acknowledged without mutation. Webhook handling remains available with checkout disabled so pending confirmations are not dropped.

PLM migrations20261217170000_starburst_payment_runtime and20261217171000_starburst_standard_test_secret are authoritative; the original client donation-event-ledger.sql is historical documentation only and must not be applied. No PLM database service credential is copied to the client project. The central runtime is hardcoded to the registered Sandbox and exact Starburst site. Limiter:10requests/client/minute,100global/minute, separate table; no raw IP persisted.

## Donor form and history

One-time/monthly form checks runtime configuration/mode, uses a submission lock, keeps UUID across unchanged-gift retries and rotates it for changed gifts, validates exact cents and allows only checkout.stripe.com HTTPS redirects. Return/cancel query parameters never establish success. Missing setup preserves the coming-soon fallback. Shared Admin/Studio history reads current Stripe records server-side; it is not the receipt table, donor balance or subscription projection. Client owner/billing membership is separate from Contact titles.

## Checks and remaining acceptance

Local lint/type-check/39unit tests/worker build/Vercel static export pass. Controlled Chromium1440/390 donor fixtures verify monthly selection, cents, retry identity, changed-gift ID, mode refusal and no success claim from return URLs. Central aliased Stripe23.3.0 runtime6tests and giving6tests pass; SQL rollback verified rate limits and duplicate receipts. Actual provider account and one-time/monthly Checkout probes passed; diagnostic sessions were immediately expired. Public preview one-time and monthly Checkout creation returned HTTP 200. The donor form opened the correct Project Starburst Sandbox hosted checkout for a $1 gift. Secure Stripe iframe input rejected automated focus, so a completed fake-card payment and webhook receipt remain unverified; the receipt ledger was empty at the final check. No real donation processing, main merge or live launch is authorized by this Sandbox work.

Stripe connector reauthentication remains unavailable. Operator probes use only a new scoped runtime token; no existing Stripe secret is read into tools or logs. A missing event.account on ordinary Stripe events cannot alone prove key/webhook provenance; endpoint setup and actual delivery provide that evidence. Before production: review separate Live runtime, keys/account/webhook, rates, receipt/portal settings, failures/cancellation/refunds/disputes, member access and launch approval.

Enabled preview: dpl_5zcJQnv4X2ZU5KDJuhZfMrinL9LF, Git 0832b76b73ca3d75961a9e564f948a00e8b19727, https://projectstarburst.plm.site/donate. Both build commands completed successfully. No real card or live charge was used.

## Hosted fake-card acceptance — December 17 (historical checkpoint)

On the stable preview, completed one $1 one-time gift and one $1/month subscription using Stripe's fake 4242 card, fictional test names and example.com email addresses. No real payment information was used and Link save-information was unchecked. Both returned from hosted Checkout. The return page correctly asks for Stripe confirmation instead of treating its query string as proof of payment.

The actual signed endpoint delivered two Sandbox checkout.session.completed receipts with payment_status paid and one Sandbox invoice.paid receipt with payment_status paid to the separate Starburst ledger. No Live receipts exist. The declined fake 4000…0002 card displayed “Your card was declined. Try another payment method or card.” Back navigation displayed the cancelled-checkout message without claiming payment success.

Remaining acceptance at that checkpoint: the new fake monthly subscription is still active in Sandbox; cancel it when Stripe Dashboard/connector access is available, and verify customer.subscription.deleted delivery. Future renewal/failure lifecycle, refunds/disputes and authenticated Admin/Studio history remain unverified. The Stripe connector requires reauthentication, and the available Admin browser redirects to sign-in; no access controls were bypassed or membership grants made. No real-money monthly subscription was created. Donation-history source tests passed previously, but this is not evidence of a signed-in hosted history check. No Stripe Tax settings were enabled for these donation tests.

## Paused-checkout receipt regression (pre-reconnection checkpoint)

The central adapter now limits its saved enabled availability flag to new checkout authorization/readiness. Registered, correctly signed delayed payment, refund/dispute, renewal/failure and cancellation receipts remain append-only while checkout is paused. Separate Live activation/production gates and credential revocation remain. Verified central implementation: dpl_FQmYpNSQU4sZPCPVAUHQzsFLDvrs.40 central tests passed; the signed fictional fixtures are not actual provider lifecycle acceptance. Actual fake subscription cleanup/refund/renewal acceptance is still blocked by Stripe reauthentication. No Live activation or real payment was performed.

## Provider Sandbox cancellation/refund acceptance — December 18 checkpoint

Stripe's connected app is restored and the selected account is Project Starburst Sandbox (livemode=false). The existing $1/month test subscription was verified as the Starburst integration and cancelled immediately with invoice_now=false/prorate=false. A follow-up provider read shows cancelled and no other active subscriptions in this Sandbox account.

The existing successful $1 one-time Starburst test charge was refunded in full. Stripe returned succeeded; the follow-up charge read shows refunded=true and amount_refunded=100 USD cents. These were fake Sandbox funds only; no Live account or real donation was changed.

Both actual signed updates reached the hosted endpoint and the separate Starburst Sandbox ledger: one customer.subscription.deleted with cancelled status and one charge.refunded receipt. The endpoint is enabled on the existing preview URL and subscribes to the intended checkout, invoice, cancellation, refund and dispute events. Original paid Checkout/invoice receipts remain retained.

This supersedes the earlier pending cancellation/refund and expired-connection notes. Future renewal and monthly failure simulation, actual disputes, and authenticated Admin/Studio history acceptance remain distinct pending checks. The connector's operation search did not expose test-clock advancement; no new clock/customer/subscription has been created for that flow. A confirmation about keeping Stripe Tax off was requested before creating a new test subscription, as required by the subscription tool. Existing tax settings were not changed.

## Later December 18 checkpoint: monthly failure and simulation cleanup

Joe confirmed Stripe Tax should stay off. Created an isolated Sandbox test clock and fictional diagnostic customer, then a $1/month test subscription with automatic_tax=false. Its initial invoice was paid. The existing inline Checkout product/price was archived, so a dedicated diagnostic product was used rather than unarchiving or changing the original catalog objects.

Joe identified the Joe Chrome profile. Dashboard showed Project Starburst Sandbox and the correct simulation; native capture timed out when opening Advance time and failed again after fresh window recovery. The provider showed only the initial subscription_create invoice, not a subscription_cycle renewal. No successful clock advance or renewal is claimed. That temporary subscription was cancelled with no final invoice/proration.

A separate fictional customer used Stripe's failing test payment method. The new $1/month subscription became incomplete, with an attempted/open invoice, amount_paid=0 and automatic_tax=false. The actual signed invoice.payment_failed event was received in the Starburst Sandbox ledger. Cleanup closed that subscription as incomplete_expired; its invoice is now void. The diagnostic product was archived. Complete regular and test-clock-scoped subscription lists both show no active subscriptions. The clock and fictional customers remain in Sandbox as evidence; no new real customer or live subscription was created.

Current actual signed Sandbox receipts: two checkout.session.completed/paid, two invoice.paid/paid, one charge.refunded, two customer.subscription.deleted/canceled, one customer.subscription.updated/incomplete_expired and one invoice.payment_failed/open. The payment-failed receipt preserves the state when delivered; a later invoice read showed void after cleanup. Receipts are append-only, not current invoice/subscription state.

Remaining: natural time-advanced renewal, actual disputes and authenticated hosted Admin/Studio history acceptance. These are concrete remaining checks, not assertions of a site failure. No Live writes, DNS/launch, office email or real payment occurred.

## Automatic cycle invoice — later December 18 checkpoint

A separate fictional Sandbox customer (no email) and $1/month diagnostic subscription used a 120-second initial stub period, no proration, and automatic_tax=false. After the anchor passed, Stripe automatically generated a non-proration subscription_cycle invoice for the next monthly period. This verifies recurring invoice generation, not merely subscription_create.

The invoice initially remained draft with automatic collection scheduled about one hour later. Explicit early finalization made it open; amount_paid remains zero and the scheduled payment attempt remains. No completed recurring collection or matching invoice.paid receipt is claimed yet. The connector did not expose a pay operation. This is not a successful calendar-month test-clock advance.

The provider confirmed cancellation scheduled for two hours after this checkpoint (Unix1797607066), after the pending collection and before another monthly cycle, with no proration. The diagnostic product is archived. This subscription remains active until scheduled cancellation, superseding the earlier no-active-subscriptions checkpoint. The signed active subscription update was received in the separate Sandbox ledger. Private identifiers are recorded only in ignored outputs/starburst-provider-acceptance-private.json.

Next: reread the diagnostic invoice after its scheduled attempt (Unix1797603343), verify its signed paid/failure receipt, and confirm scheduled cancellation. Actual disputes and authenticated hosted Admin/Studio history remain pending. No Live action, office email, DNS change or client launch occurred.
