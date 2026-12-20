# Project Starburst — Friday launch readiness

This is the current operational checklist; older setup inventories describe the original Wix migration baseline. Wix stays live until Joe authorizes the exact launch/cutover.

## Verified

- Latest owner copy: formula and Household essentials removed, Joie directly after Dee, accepted goods displayed in three columns.
- Nine public routes at seven widths (375,390,430,768,1024,1440,1920): automated Edge layout, headings, assets and noindex checks; actual navigation, mobile menu Escape/focus, anchors, PDFs, contact draft fallback and no-JavaScript home. 275 checks, zero browser exceptions. Historical pixel-baseline comparisons are explicitly opt-in because owner-approved content/layout changed.
- Both build targets, lint, types and44 client tests passed before the hosted release. Central contact7 tests and independent audit passed; Admin Messages fixtures at390/1440 verify malicious text, long data, pagination retry, Back and signout cleanup.
- Fake Stripe $1 once and $1/month first payment: two paid checkout.session.completed +one paid invoice.paid received by the signed webhook and stored in the Starburst-only Sandbox ledger. Declined card and cancelled-checkout return verified. No real payment details/money.
- Contact backend migration: service-only, separate Sandbox/Live storage, request deduplication/content conflict, fixed office recipient and transactional Live email outbox. SQL rollback tests passed; no office test email sent.

## Current implementation / verification in progress

- Old /event-list permanently redirects to /soupersupper in Vercel. Updated monthly-giving guidance links to the form without claiming it is already live.
- Contact form readiness and submission API: Sandbox saves Admin messages without office email; Live delivery prepared behind explicit website launch and server email gates. Hosted submission and Admin release verification recorded below after completion.
- Protected Developer references/history updated alongside PLM Admin changes.

## Required before launch

1. Stripe Dashboard/connector access: cancel fake Sandbox subscription and verify cancellation event; verify future renewal/failure, refunds/disputes, merchant payouts and receipt settings. Current connector needs reauthentication. Reconcile existing Wix recurring gifts; none were migrated or cancelled.
2. Complete separate Live donation runtime/account/webhook and deploy the approved main Production build with Live-only settings. Preview remains Sandbox. No Live giving switch is enabled yet.
3. Verify Connie and Dee can sign in and see their site with the intended owner/treasurer access. Contact roles alone do not grant workspace membership. Signed-in Admin/Studio acceptance requires an available authenticated session.
4. Activate and verify office contact mail only for the approved Live site. Pending queued delivery must be monitored separately from saved-message acknowledgement. Preview must not send to br@projectstarburst.org.
5. Export/preserve Wix contacts/submissions/payment arrangements/analytics and verification records. Keep Wix available for rollback.
6. Joe approves exact release and cutover. Record Wix DNS/TTLs, preserve MX/SPF/DKIM/DMARC, verify apex/www canonical, SSL, robots/sitemap, forms and payments afterward. No DNS/main launch action is implicit in feature work.

Physical Safari/iPhone/iPad/VoiceOver acceptance remains separate from desktop Edge viewport tests. No production-email deliverability, actual authenticated client history, or live payment acceptance is claimed.

## Hosted contact acceptance and gated Live preparation

Preview release dpl_BhLhzMz5GGXBs7goRrw2QL5gqpAb (47a1e32) verified ready. Browser submission displayed the saved Sandbox confirmation, reset all fields, and database verification found exactly one fictional test message with email_status suppressed and zero office emails queued. GET contact and checkout both enabled/test=true; /event-list reaches /soupersupper; an unknown page returns404. PLMAdmin contact release dpl_E85NMmDeaS1Qai7VKBGy8LT1eB7Z matched1594source hashes; protected docs dpl_BV2JKJ25vLqa5DzQo3iuH4vadVvf matched133.

Prepared Live donation code has independent website and central production gates, strict Live key/account checks and charges_enabled, no diagnostic Live checkouts, and runtime-mode acknowledgements before Checkout creation and for signed receipts. A retained Sandbox token cannot authorize Live Checkout. Contact submissions also bind the intended environment before storage. Central20/client44 tests and independent followup audit pass. Live registry/token, account ID and webhook secret are now prepared through authenticated Admin setup; Live settings revision 11 is synced to hosting. The Live registry remains disabled and payment/contact activation flags remain false. No Live charge or office message was sent. Provider account capabilities and future Live webhook delivery remain unverified. The Sandbox fake monthly subscription still needs cancellation when Stripe access is restored.


## Final pre-Wix recheck

- Stable preview contact and checkout readiness both return HTTP 200, enabled=true, test=true.
- /event-list redirects to /soupersupper; unknown route returns 404.
- Donation page includes noindex metadata; Preview sitemap remains empty.
- Database registry confirms Sandbox enabled and Live disabled. Signed Sandbox receipts remain two checkout.session.completed and one invoice.paid.
- All 44 client tests pass again. No implementation or hosting settings changed during this recheck.
- Stripe connector still returns reauthentication required. No payout-readiness, cancellation or authenticated client-access acceptance is inferred from the Stripe Home screenshot.

## Wix handoff collection

Collect these before changing the domain or closing Wix:

1. Contacts CSV, including subscription/consent status and labels; all form submissions and inbox history needed by the office.
2. Donation/payment transaction export and active recurring-gift list: provider, amount, interval and status. Record how existing recurring gifts continue; never assume they transfer with the website.
3. Event records, registrations, any member records and automations still used by the office.
4. Current URL/redirect list and downloads; analytics property IDs, Search Console verification and any other installed integrations.
5. Full DNS record names/types/values/TTLs and domain-management access, including MX/SPF/DKIM/DMARC. Preserve email records and keep Wix as the rollback site.
6. Reconcile exported counts with Wix, store files in an authorized private location, and agree on a final export near cutover so late submissions are preserved.

Then verify Connie/Dee access, Stripe capabilities and receipt settings, cancel the fake Sandbox subscription, complete lifecycle acceptance, and obtain approval for the exact final Production release. After that release and domain cutover, activate/verify the Live webhook and contact delivery, run controlled Live acceptance, and monitor before retiring Wix.

## Received Wix exports and registrar clarification

See [Wix migration intake](wix-migration-intake-2026-12-17.md). Three active workspace exports are confirmed by metadata: contacts.csv, Orders.csv and the DNS CSV. Their content has not yet been parsed or imported. Public RDAP identifies GoDaddy as registrar, while DNS remains on Wix and MX points to Google. Joe explicitly deferred going live. Latest read-only Preview readiness remains Sandbox and all44 client tests passed; no launch, DNS or provider activation was performed.

## Donation completion work and export review helper

The shared donation backend repair is verified at dpl_FQmYpNSQU4sZPCPVAUHQzsFLDvrs: pausing checkout authorization no longer drops correctly signed lifecycle receipts. Token/site/environment/signature checks, Live activation gates and append-only delivery remain.40 central access/runtime tests passed, including delayed success/failure, cancellation, refunds/disputes, duplicates, storage retry and out-of-order fixtures; these do not replace actual Stripe lifecycle acceptance. Hosted negative Preview requests were rejected without creating Checkout. Preview is still Sandbox; Live is disabled.

A private local CSV review helper is available as scripts/audit-wix-exports.py. It does not download files, connect to a database, import records, move subscriptions, execute CSV formulas, or write originals. It checks UTF-8/BOM CSV structure, counts malformed/blank records, reports missing values and duplicate candidate email/source IDs, and lists consent/financial columns for mapping review. Reports include headers/counts/hashes, not row values. Three fixture tests cover BOM/multiline/duplicate handling, source preservation/privacy, malformed rows and duplicate-header refusal.

After authorized downloads, use:

```powershell
python scripts/audit-wix-exports.py --contacts "<private path to contacts.csv>" --orders "<private path to Orders.csv>" --dns "<private path to DNS CSV>" --output outputs/wix-export-review.json
```

Keep the downloaded originals outside Git/public assets. /outputs is already ignored. The actual uploaded export contents have not yet been retrieved or imported. Duplicate source IDs, consent and existing recurring-gift arrangements require review before applying any import. An order export does not transfer subscriptions.

Remaining external acceptance: actual Sandbox cancellation/refund/renewal/failure checks need Stripe reconnection; Dee's account email/membership needs confirmation; actual owner sign-in and Joe's phone/iPad review remain separate. No GoDaddy/DNS/Wix cutover, office email or Live giving activation occurred.

## Stripe reconnection: actual test cleanup and refund verified

The Starburst Sandbox connection is restored. The original $1/month fake subscription is cancelled (no final invoice/proration); no active subscriptions remain in the account's complete list. The fake $1 one-time charge is fully refunded. Both cancellation and refund webhook updates were received and recorded in the separate Sandbox ledger. No Live Stripe action occurred. See payments/stripe-readiness.md for the distinction between these completed provider checks and the remaining renewal/failure/dispute/authenticated-history acceptance. This supersedes the preceding reconnection blocker for cancellation/refund only.

Later Sandbox checkpoint: initial monthly failure was verified with Stripe's failing test payment method and its actual invoice.payment_failed receipt. Temporary subscriptions were closed; the failed invoice is void, the diagnostic product archived, and regular plus clock-scoped lists show no active subscriptions. Stripe Tax stayed off as Joe confirmed. The Dashboard clock advance could not be verified after native automation timeouts, so natural renewal remains pending. See payments/stripe-readiness.md; do not equate a paid subscription_create invoice with a renewal.

Latest checkpoint: a new isolated $1/month Sandbox diagnostic automatically generated a subscription_cycle invoice after a two-minute initial stub period. It was explicitly finalized early but is still open/unpaid, awaiting Stripe's scheduled collection. The test subscription has scheduled cancellation two hours after this checkpoint, and its diagnostic product is archived. The earlier no-active-subscriptions statement is historical. See payments/stripe-readiness.md and ignored operator evidence for the pending collection/cancellation follow-up. No launch or real payment occurred.
