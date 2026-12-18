# Project Starburst preview audit — December 14, 2026

Scope: the redesigned preview at https://projectstarburst.plm.site, all nine public routes, and the corresponding local static export. Live Wix was not changed. This is a page/readiness audit, not a penetration test or a WCAG conformance certification.

## Findings fixed

1. **Keyboard skip link:** public `main` landmarks now have `tabIndex={-1}` so “Skip to content” transfers keyboard focus reliably. Existing page IDs and layout remain unchanged.
2. **Repeated search descriptions:** About, Contact, Souper Supper and event details now have descriptions specific to their content. Approved-content hash updated. Existing titles and preview noindex policy retained.
3. **React security patch:** aligned React, React DOM and React Server DOM Webpack from 19.2.6 to 19.2.9. The installed RSC package was within the affected range in [GHSA-xqc2-xf4c-x3h3](https://github.com/advisories/GHSA-xqc2-xf4c-x3h3); 19.2.9 is a patched version. No framework major/minor upgrade or `audit fix --force` was applied. The RSC finding no longer appears in npm audit.

## Page review

| Page | Checked | Remaining owner/launch work |
| --- | --- | --- |
| Home | Help/Donate actions, event and bowl-kit links, images, icon system, shared header/footer, metadata, responsive layout | Confirm the reporting period and accuracy of published impact figures; replace stock photography when approved real photos are available |
| About Us | Programs, staff/board content, statistics, policy PDF, links, icons, responsive cards | Confirm current roster and impact figures; no names or figures changed during this audit |
| Contact | Directions link, map markup, shared hours, labeled form, required fields, preview draft feedback | Decide and connect actual message delivery; current preview prepares a draft and sends nothing |
| Donate | Disabled payment controls, clear unavailable status, monthly-giving phone option, goods/drop-off information | Starburst Stripe account, isolated records database, webhook, sandbox acceptance, donor-facing checkout and recurring donor management |
| Get Help | Location/hours, directions, service cards and main actions | Physical-device and real visitor/client review |
| Volunteer | Role cards, application link, current PDF availability, contact options | Replacement volunteer PDF still awaited; existing PDF is retained |
| Souper Supper | March 24, 2027 / 11 AM–3 PM / Three Girls Bakery details, supplied flyers, $20 kits and section links | Ticket availability, menu and sponsors await client details; do not enable old ticket sales |
| `/souper-supper` | Current season content and working alias | Review canonical/redirect policy before production indexing |
| `/event-details/souper-supper` | Current season content and event description | Review legacy event URL/canonical policy before production indexing |

## Evidence

- Nine routes at 320, 390, 768 and 1440px: 72 layout/metadata assertions; one main landmark and one h1, no duplicate IDs or horizontal overflow; no browser errors.
- axe-core WCAG 2 A/AA and 2.1 A/AA rules on all nine routes at 390 and 1440px: no detected violations. Image-background text contrast still requires manual review; automated checks do not prove all contrast cases.
- Thirteen unique internal destinations (nine pages, two PDFs, two original flyers): anonymous hosted HTTP 200; all discovered internal fragment targets exist in the export.
- Ten action checks: contact preview creates a visible draft without sending, mobile menu opens and Escape restores focus, donation input is disabled with clear status, volunteer PDF link remains, skip link reaches main content.
- After the React patch: 77 native-navigation checks pass, including actual cross-document transitions, reduced motion, stable header, overflow and back navigation.
- Lint, TypeScript, all 36 unit tests and both build targets pass. Export validates nine pages, 19 linked assets, 47 preserved original files, RSC routing, robots/sitemap, legacy PDF redirects and 404 output.
- Preview noindex remains intentional. Do not remove it until an approved production launch.

Audit tooling was installed only under ignored `outputs/audit-tools`; no accessibility-testing package was added to application dependencies. Synthetic test messages were not sent. No real payment, phone call, email, account setting, database migration or live DNS change was made.

## Still open before launch

1. Complete donations and contact delivery; verify success, failure, cancellation and receipts in a sandbox before enabling real processing.
2. Replace the volunteer form and primary logo when the client supplies the approved files.
3. Resolve the legacy Wix `/event-list` route with a reviewed implementation or relevant redirect. It is not one of the rebuilt public routes.
4. Complete dependency cleanup: `npm audit --omit=dev` still reports 25 findings (2 critical, 11 high, 11 moderate, 1 low). Remaining critical entries are `cross-spawn` and `proxy-addr`; other findings include the Vinext/tooling dependency trees. Exposure must be traced by runtime/build use, rather than equating package count with exploitable public endpoints. The current Vercel website uses static HTML/RSC exports plus the two disabled donation functions; the retained Cloudflare build has a different runtime. Do a reviewed update and test both targets before launch.
5. Verify real iPhone/iPad Safari, actual map interaction, content accuracy, image rights, and current impact reporting. This audit used Chromium emulation, not physical devices.
6. Finish PLM Site registration and editor authorization separately; the editor remains unbound. Preserve Wix records and recurring donor arrangements during any eventual migration.

No claim that the site is launch-ready or free of security issues is made. The visual/navigation page checks are clean, with the operational items above still outstanding.


## December 16: Bowl Kits purchase clarification

Owner-requested wording on the homepage Bowl Kits card and Souper Supper Bowl Kits section explicitly states cash or check accepted and no cards. In-person purchase and availability guidance remain. This applies to Bowl Kits purchases; donation payment behavior is unchanged. Lint, TypeScript, all36 existing tests, Cloudflare build and Vercel static build passed. Generated homepage and Souper Supper HTML both contain the no-cards wording. Preview published from95f8a95 in dpl_4RauyyF1jgbtddE2qNmubBCpQCok (Ready). The existing projectstarburst.plm.site preview alias points to this build; homepage and /soupersupper both returned200 and the no-cards wording. Live Wix site unchanged.
