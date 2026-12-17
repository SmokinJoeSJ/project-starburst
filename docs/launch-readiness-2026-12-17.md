# Project Starburst — Friday launch readiness

This is the current operational checklist; older setup inventories describe the original Wix migration baseline. Wix stays live until Joe authorizes the exact launch/cutover.

## Verified

- Latest owner copy: formula and Household essentials removed, Joie directly after Dee, accepted goods displayed in three columns.
- Nine public routes at seven widths (375,390,430,768,1024,1440,1920): automated Edge layout, headings, assets and noindex checks; actual navigation, mobile menu Escape/focus, anchors, PDFs, contact draft fallback and no-JavaScript home. 275 checks, zero browser exceptions. Historical pixel-baseline comparisons are explicitly opt-in because owner-approved content/layout changed.
- Both build targets, lint, types and42 client tests passed before the hosted release. Central contact7 tests and independent audit passed; Admin Messages fixtures at390/1440 verify malicious text, long data, pagination retry, Back and signout cleanup.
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
