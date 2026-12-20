# Wix donation history import — December 18, 2026

Joe supplied the three local CSVs and authorized bringing historical Wix donations into the existing Starburst Donations view. His mom handles online administration; no separate Dee account was requested or granted.

## Reconciled source and applied import

Orders.csv contains 62 unique orders, all Item=Donation, Payment status=Paid, USD, quantity one and zero refunds. Exact decimal-to-integer conversion reconciles gross and net to 2,307,000 cents ($23,070). Dates run July 2, 2025 through November 24, 2026. Payment methods: 35 Credit/Debit Cards, 14 PayPal, 11 Apple Pay and 2 Google Pay. This is an export snapshot, not a fresh provider reconciliation.

The reviewed import was applied transactionally to the private, Starburst-scoped site_historical_donations table. Source order identity is unique. Reapplying the identical prepared payload left the count, amount and refund totals unchanged. The original CSVs are unchanged and retained in Downloads and workspace Files; donor rows and the prepared private JSON remain outside Git/public assets.

Preserved fields: Wix order number, original date and clock text, billing name, contact email, gross/refunded/net amount in cents, currency, payment status/method, source file/row SHA256 and import timestamp. The export does not establish frequency or timezone. No recurring subscription was inferred or transferred; the UI displays date-only and frequency Not recorded.

PayPal-funded Wix orders are already included once. No direct PayPal account was linked. A later PayPal export must be reconciled against these Wix gifts before adding direct PayPal records; no PayPal transaction ID exists in this export. Matching donor/date/amount alone is not sufficient proof of a duplicate.

## Delivery and access

Verified PLM implementation: dpl_DzuCwd8MrHURWxihDp8hWNeJTzJM. The existing Admin and Studio renderer combines Stripe history and Wix imports in Live history; Sandbox never queries the real imported ledger. Open Donations, choose Live and All donations; Load older donations fetches additional records. Loaded paid totals are gross before fees/refunds, not a lifetime total or account balance. A Stripe outage shows an explicit warning while retaining available Wix history.

Imported donor details require the resolved Studio owner role (office owner and Joe's existing owner testing access), or existing authorized PLM Admin staff. Existing billing access to Stripe history remains. The table has RLS enabled, no direct anonymous/authenticated privileges and no public policies. Server reads use the existing authorized backend; no new public read endpoint or role grant was introduced.

Checks passed: 45 central runtime/access tests, six controlled browser cases across Admin/Studio at1440/768/390, three strict import-parser tests, three CSV-audit tests, duplicate import reconciliation, database grants/RLS reread, independent audit, and all1609 deployed source hashes. Actual hosted signed-in owner and physical phone/iPad acceptance remain pending. This PLM workspace release does not launch the client website or activate Live payment processing.

## Other supplied files

contacts.csv:79 valid rows; one duplicate email occurrence needs reconciliation before a contact import. No contacts were imported and no marketing consent/subscriber state changed. DNS CSV:14 valid rows, retained for a separately approved cutover; no DNS or mail settings changed.

Preparation can be repeated locally using scripts/prepare-wix-donations.py with a private output under outputs/. It validates the reviewed format and stops on ambiguous orders, duplicate IDs or financial mismatch. A conflicting existing order fingerprint requires review; do not silently replace historical amounts or create a second provider record.
