# Wix migration intake — December 17, 2026

Status: preparation only. Joe explicitly deferred going live. No Production deployment, DNS/registrar change, payment activation, email delivery, bulk contact/order import or recurring-gift transfer is authorized by this intake.

## Received in the existing private Starburst workspace

The exact Starburst site/client file inventory confirms these active files:

| Export | Stored bytes | Next review |
| --- | ---: | --- |
| contacts.csv | 17,146 | Parse headers; count records; identify duplicates and missing contact identifiers; preserve consent/labels; map to site-scoped records before applying any import. |
| Orders.csv | 21,153 | Identify order types, payment state, refunds and currency; reconcile totals and source IDs; retain as historical Wix records. Do not create Stripe charges, paid-donation assertions or recurring subscriptions from an order export. |
| projectstarburst.org-dns-records.csv | 1,091 | Compare every record with authoritative DNS; preserve Google MX and SPF/DKIM/DMARC plus verification records; prepare a separate reviewed web-only cutover and rollback. |

This is metadata verification, not a CSV-content audit. No export records or private fields are copied into Git or public assets. A local read-only download attempt could not obtain private storage access because Vercel correctly omits Production Secret values from environment pulls. No credential was printed, changed, fetched through a broader workaround, or placed in a local env file. Use the existing authorized Files download/session for the content review; uploads remain stored in the workspace.

## Public domain findings

Read-only registrar RDAP reports GoDaddy.com, LLC (registrar handle146). Authoritative DNS currently uses ns12.wixdns.net and ns13.wixdns.net; www aliases cdn3.wixdns.net. MX records point to Google's aspmx/alt1/alt2/alt3/alt4 mail servers. Registration, DNS service and website hosting are distinct; a domain registered outside Wix can still use Wix DNS. No change is needed to continue preview work.

Source: https://rdap.publicinterestregistry.org/rdap/domain/projectstarburst.org and system DNS NS/MX/CNAME lookups. Observations are time-sensitive; recheck before a future launch. The uploaded DNS export has not yet been parsed or reconciled. Do not cancel Wix DNS or switch nameservers without preserving the full zone and rollback.

## Current read-only preview verification

- /api/contact: HTTP200, enabled=true, test=true.
- /api/stripe/checkout: HTTP200, enabled=true, test=true. No Checkout was created by this recheck.
- /donate: HTTP200.
- /event-list: HTTP308 to /soupersupper.
- Unknown route: HTTP404.
- /sitemap.xml: HTTP200, empty URL list.
- All44 client tests passed. No implementation changes require new build/deployment in this intake.

## Remaining work

1. Private CSV-content audit and proposed field mappings/duplicate handling, followed by a separately reviewable site-scoped import. Originals remain retained.
2. Confirm whether Wix has additional form submissions, event registrations, member records, analytics/verification configuration and active recurring gifts. Orders.csv alone does not establish completeness or transfer subscriptions.
3. Complete the outstanding Stripe Sandbox lifecycle tests and actual Connie/Dee signed-in acceptance from the launch-readiness checklist.
4. Complete owner content review and physical phone/browser acceptance. Publish no Live activation/cutover until Joe explicitly requests the final launch.

See launch-readiness-2026-12-17.md and payments/stripe-readiness.md. Main and the live Wix site remain unchanged.

## December 18: owner decisions and historical donation scope

Joe confirmed everything currently uploaded in the workspace is from the Wix site. His mom will handle online administration; a separate Dee account or grant is no longer needed. Keep the existing office owner and Joe testing access; this decision does not remove any existing access.

Joe authorized bringing old Wix donations into the site's Donations view so the office can track historical and new giving together. Keep historical records labeled Wix with the original transaction/order reference and original date, amount, currency, payment method and payment/refund status. An imported record is history, not a new Stripe payment or subscription. Separate ticket/product orders from gifts; do not infer that every row in Orders.csv is a donation. Preserve source IDs and import-batch provenance so rerunning an import cannot duplicate records.

Joe reports an existing PayPal account, but deferred deciding whether to connect it. First inspect the Wix export for PayPal payment references. A PayPal-funded Wix order must remain one gift if a later PayPal export describes the same transaction. Uncertain matches require reconciliation before totals include them. A direct PayPal connection, new PayPal checkout or subscription transfer is not part of this historical-import instruction.

The active contacts.csv and Orders.csv metadata was reverified. Both have no stored download URL. Connected database tools expose metadata, not Storage object contents; native browser access also timed out. CSV contents remain unavailable and no donation records have been imported. Obtain the existing authorized Files download or an attached private copy of Orders.csv before choosing the actual field mapping and applying the site-scoped import. Keep donor rows/private exports out of Git and public assets.

Later December 18 checkpoint: Joe supplied the local Downloads paths. All three CSVs were audited; the reviewed Orders export was imported into the private donation-history ledger and the Admin/Studio history adapter released. This supersedes the missing-file/no-import blocker above. See [Wix donation history import](wix-donations-import-2026-12-18.md) for mapping, reconciliation, access, delivery and remaining limits. Contacts and DNS were audited but not imported/changed.
