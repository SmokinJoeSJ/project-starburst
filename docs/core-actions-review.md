# Core action pages — review guide

This feature fully redesigns /get-help, /donate, and /volunteer on feature/core-actions, based on redesign-2026 at 7ec5c5d. The PR targets redesign-2026 and requires review before merge. This is a Preview feature, not a production launch.

## What changed

- A shared Starburst action system in components/cta.tsx: CtaLink and CtaButton, primary/secondary/text variants, consistent decorative SVG icons, keyboard focus, hover/press, native disabled/loading button states, comfortable touch targets, and reduced motion.
- Shared ActionHero, PantryDetails, and ActionClosing components in components/action-page.tsx. The new page styles live in app/actions.css and reuse the existing Souvenir font, logo, photography, and Starburst gold.
- Get Help: immediate hours/location and call actions, three confirmed service groups, the existing in-person registration / household groceries / wagon pickup process, entry directions, and phone/email support.
- Donate: a direct focus/scroll action to the original DonationForm, accepted goods, drop-off details, employer matching, fundraising, planned giving, previously published impact figures, and the unchanged tax statement.
- Volunteer: six existing opportunities, application instructions drawn from the original PDF, explicit in-person community-service application requirement, visible PDF download and separate view action, and contact details to confirm next steps.
- Homepage: Get Help and About Project Starburst in the hero, consistent Get Help / Donate / Volunteer actions later. Existing sections and photography remain. Two paragraph colors were darkened slightly to meet contrast requirements.
- Header/footer: Get Help and Donate priority, all existing destinations retained, a visible Get Help action beside the mobile menu, and centralized contact information.
- About and Contact: only shared contact data, published figure references, and clearer CTA labels; no page redesign. Other pages and public URLs remain intact.

## Content source and integrity

Sources are the existing integration-branch pages and original public files, cross-checked against the current Wix [Get Help](https://www.projectstarburst.org/get-help), [Donate](https://www.projectstarburst.org/donate), and [Volunteer](https://www.projectstarburst.org/volunteer) pages during implementation. The About page confirms the diaper bank, hygiene support, donated Bombas socks, and referrals.

lib/organization.ts now owns the repeated address, building entry directions, phone, email, public hours, counties, founding year, social/map links, nonprofit statement, local-giving statement, accepted goods, volunteer opportunities, application details, and previously published impact values. lib/site-config.ts references the same contact data. No provider settings, organization facts, staff/board lists, event copy, photos, or PDF contents were replaced.

The original 47-file asset inventory remains the integrity baseline. The volunteer application remains the same one-page, 187 KB PDF, including its signature, background-check and photo-consent statements. It has no interactive form fields. The download action saves the original bytes; the view action retains the original new-tab behavior.

## Owner fact review before launch

| Item                            | Preserved source and review needed                                                                                                                                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Public hours versus application | Website: Monday, Wednesday & Friday, 10 AM–4 PM. The Volunteer/Intern PDF, updated August 9, 2024, says Monday–Friday, 10 AM–4 PM. The PDF is unchanged; the page asks visitors to call about volunteer availability. Confirm whether the PDF should be updated in a separate approved task.                                         |
| Application return and shifts   | No confirmed online submission endpoint, return method, or required schedule exists in repository content. The page directs applicants to call/email to confirm availability and how to return it. Confirm the intended process. Community-service applicants still must apply in person.                                            |
| Impact reporting                | Existing values: 14,350 individuals, 574,000 / 574,000+ meals, 3,561 families, and 705 clients. A reporting year is not documented. The original homepage annual labels remain; Donate identifies its figures as previously reported. Verify reporting period and the About/Donate difference in the 705-client label before launch. |
| Local-giving claim              | The existing “100% of your donation” statement is preserved verbatim and centralized. Owner confirmation is still needed before launch.                                                                                                                                                                                              |
| Volunteer schedule              | The existing Monthly Food Truck description says the third Friday of each month. Confirm that schedule; it was not silently changed.                                                                                                                                                                                                 |
| Tax statement                   | Existing approved 501(c)(3) / tax-deductibility wording is unchanged. Do not alter its legal meaning as part of a visual review.                                                                                                                                                                                                     |

## Integration behavior preserved

- DonationForm still uses donationPaymentLink and the existing environment policy. Preview accepts only PLM_STRIPE_TEST_PAYMENT_LINK in Stripe test-link format; production selection remains unchanged.
- No Payment Link has been supplied. The original $25 / $50 / $100 reference amounts, minimum amount, comments field, and unavailable state remain disabled. There is no simulated success, payment submission, or new provider. A clear telephone alternative is present.
- When an approved test link is configured, the existing Stripe-hosted, customer-chooses-amount checkout remains the action. Provider checkout success/failure cannot be certified without that test configuration.
- There is no PayPal SDK, webhook, payment server, volunteer submission API, or email delivery service in this repository.
- ContactForm still validates input and prepares a draft. Preview defaults to an on-page draft with no email sent; optional PLM_PREVIEW_EMAIL uses the approved test inbox. Production recipient and existing mailto behavior are unchanged.
- Public tel/mailto links, directions, and Facebook remain real external actions. Automated review verifies their destinations without calling, sending email, or submitting data to external services.
- No new environment variable is required. Do not configure a live payment link or production form recipient in Preview.

## Vercel navigation compatibility

The feature exposed a compiled-navigation failure: direct HTML and RSC requests succeeded, but a Link click failed because the dynamic navigation import had lost its named exports when bundled into the client entry. The Vercel-only client build now uses preserveEntrySignatures: strict. This preserves the router namespace while keeping code splitting and the existing RSC routes. The Cloudflare target, provider settings, dependency versions, production guards, and domains are unchanged. See [Rolldown’s entry-signature behavior](https://rolldown.rs/reference/InputOptions.preserveEntrySignatures).

The corrected static output was served locally and exercised in a real browser: homepage Get Help and header Donate, Volunteer, About, and Contact all navigated with valid RSC responses and no console/page errors. This catches a failure that a dev-server check or HTTP-only export check would miss.

## Validation completed

- npm run lint and npm run type-check: passed.
- npm test: all 9 safety/deployment tests passed.
- npm run build: existing Cloudflare target passed; local build only.
- npm run build:vercel: static export passed for all 9 public routes, 40 linked assets, all 47 preserved public files, RSC routing, preview SEO, sitemap/robots, legacy PDF redirects, and custom 404.
- Real Chromium/Edge browser checks at 375, 390, 430, 768, 1024, and 1440 px: the three action pages load with one H1, no horizontal overflow, and visible comfortable primary actions. Enlarged text at 200% was also checked at 390 px.
- Axe-core WCAG A/AA checks: no violations on the three action pages, homepage, About, or Contact at 390 and 1440 px; the open mobile menu also passed. Automated audits supplement, rather than replace, assistive-technology and owner review.
- Keyboard checks: in-page CTA focus transfer, reduced-motion behavior, menu focus trapping/Escape/return focus, menu route navigation, disabled donation fields, and validated on-page contact drafts passed.
- The browser downloaded the volunteer PDF and its SHA-256 matched the original file. Screenshots were visually reviewed for mobile, tablet, desktop, and the location/form/application details.
- No real payment, phone call, email delivery, or external form submission was attempted. Stripe end-to-end testing awaits an owner-supplied test Payment Link. Viewport tests use browser emulation, not physical phones.

## Preview review

Open the feature Preview from the PR; use its owner-enabled share link when reviewing without a Vercel account. Test the hero actions, in-page focus targets, phone/email links, donation availability message, application download, and mobile navigation. A provider test checkout is a separate check once Joe supplies the Stripe test Payment Link.

Review at 375, 390, and 430 px, plus tablet and desktop. Use keyboard-only navigation, Escape to close the mobile menu, reduced motion, and enlarged text. The visual design is ready for owner feedback; the rest of the site's visual redesign is intentionally outside this feature.

The standard [launch checklist](launch-checklist.md) and [rollback procedure](launch-checklist.md#release-and-rollback) remain in force. No feature preview or successful build authorizes merging, production deployment, DNS changes, or changes to the live Wix site.

## December 14 owner review: anniversary, recurring support and Souper Supper

Feature/anniversary-giving-event starts from origin/redesign-2026 and retains the separately reviewed board-officer correction from 1a902cb so the shared family preview does not lose that update. No integration/main merge or live Wix change. Owner conversation authorizes monthly-donor wording, third-Friday noon-to-4 hours in the shared public-hours value, and group opportunities to unload the monthly delivery. Donate removes the decorative grocery-cart mark and adds a call-to-discuss monthly giving section; recurring payment processing remains unavailable.

Owner-supplied flyers are retained byte-for-byte under public/assets/events; WebP display derivatives use quality88, width1024. The filename says 2026 but the save-the-date flyer explicitly specifies Wednesday March24,2027,11AM–3PM,9thAnnual,ThreeGirlsBakery,106N.MichiganAvenue. components/souper-season.tsx renders both existing event routes with the current flyer, readable event details and a separate 20-dollar bowl-kit block. No new navigation tab, online purchase, ticket price or sale date invented. Original sponsor/event components remain recoverable in parent Git history; no old sponsor is represented as a 2027 sponsor. Separate anniversary logo and replacement volunteer application are pending; existing header logo and original PDF remain unchanged. No logo was extracted from the flyer.

New season/monthly-giving blocks are source-managed and not enrolled in the content-editor manifest. Existing shared hours and volunteer field IDs remain unchanged and document hash recalculated. Coverage caveat recorded in editor/content-coverage.md. Existing original asset integrity checks remain; four supplied/derived assets are additive. Validation: lint,typecheck,29tests,Cloudflare build and Vercel static export pass. Browser/hosted verification follows below; no real checkout, phone call, email or submission performed.

Controlled Chromium acceptance:73 checks across15 route/width cases (390,768,1440) passed for Donate,Volunteer,Contact,SouperSupper,event details; oneH1,nooverflow,loadedimages,updatedhours,monthlygiving,truckunloading and currentevent facts verified. Desktop Souper Supper and phone Donate screenshots inspected. Existing browser-public-test completed its all-route viewport checks but its historical exact27text/geometry baseline comparison intentionally fails because approved hours/content changed; baseline was not overwritten. Focused reproducible scripts/browser-anniversary-test.mjs passes and does not perform external actions. Physical Safari, real payment/delivery, new logo and replacement PDF remain pending.

Private review delivery: implementation68b0d9e7bbd5fe6e59023549be720ef9e1e0c8db,Vercel dpl_Bb5PEFJc5VieXZHLYjP2PvXu6AZ9 READY. Assigned only projectstarburst.plm.site to project-starburst-47gofiz41-platinum-luxe-media.vercel.app. Anonymous GETs for Donate,Volunteer,Contact,SouperSupper,event details returned200 with expected current wording and noindex; no Vercel login required. Review PR#9 targets redesign-2026 and remains unmerged. Wix/apex/www, production recipients, credentials and payment settings unchanged. Prior preview alias rollback: project-starburst-lf62jxqfa-platinum-luxe-media.vercel.app. New source-managed content has not been enrolled in the PLM editor.

December14 navigation refinement: shared NavigationLinks now orders GetHelp,AboutUs,SouperSupper,Volunteer,ContactUs,Donate. Same order in desktop/mobile/footer; GetHelp retains existing primary gold CTA, Donate retains secondary outlined CTA at the end. Routes, active-page semantics, mobile quick-help, menu focus and styling contracts unchanged. Lint,typecheck,29tests,both builds/static export pass.32 controlled Chromium checks at390,768,1024,1440 on Home/Donate passed for order, nooverflow, mobile open/Escape close and desktop CTA variants; desktop screenshot inspected. No physical-device acceptance claimed. Continues PR#9; preview-only.
Navigation preview verified:548270944d00f1ec58f0b7953d0187b651e58821,dpl_ALPUaRD9DdzJp5vvmCZ4RyBXSky1 READY; projectstarburst.plm.site assigned to project-starburst-hasocf1rg-platinum-luxe-media.vercel.app. Anonymous homepage200 and exact menu order confirmed. No integration/main merge or live Wix change.

December14 persistent header: existing shared Header stays fixed over photo heroes and sticky/in-flow on action pages; logo190x68 desktop,160x58mobile,footer unchanged. Passive scroll/pageshow listeners toggle a boolean at24px with cleanup. Gradient pseudo-surface fades in with backdrop-filter and Safari prefix; opaque gradient fallback and reduced-motion override retained. No continuous JS animation or dependency. Shared navigation order/CTAs,menu focus,route semantics unchanged; scroll-padding108px clears anchors. Lint,typecheck,29tests,both build targets/static export passed.176 Chromium checks across40 page/width cases at320,390,768,1024,1440 confirm pinning, initial/scroll states, blur support,no horizontal overflow and desktop logo/navigation separation. Dark desktop/light phone screenshots inspected; physical Safari/unsupported-blur browser acceptance pending. No public Wix/production change; PR#9 preview continuation.
Header private delivery:728e2986d489d1b0f8fea558a6df4d4814cecb25,dpl_3wZeLJ1XtgJDaiPiMQ4MZYGEuNVz READY. projectstarburst.plm.site assigned to project-starburst-8iq3x8nhs-platinum-luxe-media.vercel.app; anonymous homepage200 with new data-scrolled header and noindex confirmed. Physical-device acceptance pending; live Wix/main/integration untouched.
