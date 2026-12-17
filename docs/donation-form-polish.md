# Donation form polish — preview only

The Donate page now presents a clearer gift chooser: native one-time/monthly radio controls, four suggested amounts ($25/$50/$100/$250), an editable custom amount, a matching gift summary and the existing full-width Starburst checkout CTA. The form uses the existing Souvenir/Arial typography, gold/cream/ink palette and shared CTA component. Changes are scoped to DonationForm and its existing action-page CSS; no shared default, provider setting, fee policy or organization fact was changed.

Radio controls keep native keyboard behavior and visible focus. Preset buttons expose selected state; custom edits update the selection and total. Small screens use a two-column amount grid. Currency labels do not shrink/wrap, and the Donate online anchor leaves the heading below the fixed site header. Monthly recurrence is stated before Stripe; no gift is declared successful from a return URL.

The existing amount/cents validation, request lock, retry idempotency, exact Stripe redirect validation, Sandbox/Live mode checks and server-owned payment parameters are preserved. No cards are collected on the website, no real payment is made by testing, and Live activation/DNS/main remain untouched.

Validation: lint, TypeScript,44 unit tests and both build targets. Controlled Edge1440/390/320 tests exercise preset selection, frequency changes, custom cents, retry identity, changed-amount identity, narrow layouts and fixed-header anchor clearance. Disabled/wrong-mode refusal and return-URL acknowledgement checks remain. Form-only screenshots omit the fixed navigation for inspection; they are fixtures, not physical Safari acceptance.

Source: components/donation-form.tsx, app/actions.css and scripts/browser-donations-test.mjs. Delivery is through the existing feature PR9 into redesign-2026 and a Vercel Preview, never main/Production. Hosted preview verification is recorded after the release.
