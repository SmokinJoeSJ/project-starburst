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

December14 RealStories carousel: retained all seven existing approved testimonials byte-for-byte; added three short verbatim excerpts with public display names observed directly on GoogleMaps ProjectStarburst listing (place0x8818d32c0a6f9503:0x6b801c92d8c694eb) on December14,2026. Attribution/source links open that listing. No star rating,total review count,publication date or claim of complete/live Google feed added. Browser research verified names/text rather than using search snippets. New excerpts are source-managed; editor coverage caveat recorded.

Existing horizontal track now uses measured card width plus16pxgap, explicit20px scroll padding, edge wrapping, visible range counter, native touch/trackpad scrolling and focusable region with Arrow/Home/End keys. No autoplay or cloned reviews. Smooth button movement respects reduced motion; passive scroll/resize state and optional ResizeObserver have cleanup and resize fallback. Scrollbar hidden but buttons/keyboard/native scrolling remain. Existing focus tokens retained;44px+ controls. Two focused lint accommodations explain keyboard handling on the native scroll region; quotations are not a listbox/widget. Lint,TypeScript,29tests,both builds and static export pass. Browser validation follows below; live Wix unchanged.
Carousel acceptance:55 Chromium assertions across390/768/1440 widths and normal/reduced motion passed: ten cards,three source links,no page overflow,next/previous,first/last wrapping,Home/End/arrows,native horizontal wheel and updated range. Fixed missing scroll-padding revealed by reverse navigation; waited for rendered range updates rather than conflating scroll position with React commit. Screenshot visually inspected. Reproducible harness scripts/browser-stories-test.mjs; physical touch/Safari and unsupported ResizeObserver fallback remain unverified. No external review posts,likes,messages or Google changes made.
Stories private delivery:abe5336b85aa434295bd6d9f877ff06e4f2dea30,dpl_55rHER1c2Cqt1qMa8wL76NveRb8N READY. projectstarburst.plm.site assigned to project-starburst-hczgk0580-platinum-luxe-media.vercel.app; anonymous homepage200 with ten blockquotes,three source links,noindex verified. Shared family preview remains no-login; PR#9 unmerged,live Wix/main/integration unchanged. No live Google feed or physical Safari acceptance claimed.

December14 motion/interaction polish: components/page-motion.tsx mounts via existing SiteChrome; /plm-preview stays excluded. Existing native smooth anchors,CtaLink focus/scroll logic,static routes/header/menu/content remain. One260ms6px intro on copy only; one-time260ms8px section entrances use IntersectionObserver48px pre-entry margin and WebAnimations. Initial opacity0.82 never hides content; images/hero background are not animated. No route timeout,exit delay,scroll interception,extra library or backend. Motion only enhances supported browsers; missing APIs leave SSR visible. Reduced-motion changes cancel active animations/observer; all listeners/observers/animations cleaned up. Replaced earlier550ms photo/copy arrival to avoid duplicate effects; fine-pointer flyer/sponsor/nav/control feedback180/140ms only. React review: stable scalar pathname dependency,component has no state or added data requests,explicit cleanup/fallback and no hydration-hidden styles.

Validation:lint,typecheck,29tests,both build targets/static export pass.117 controlled Chromium navigation/motion assertions across390/1440 and normal/reduced motion;14 noJS/noanimationAPI fallback assertions pass. Actual header/mobile links,top arrival,oneH1,nooverflow,anchor focus/header clearance,Back and no browser errors checked. Scripts/browser-motion-test.mjs and browser-motion-fallback-test.mjs repeat evidence. Observed full document navigation despite RSC prefetch in this static build; no seamless-SPA or field-speed claim. Historical browser navigation checks only proved successful routes,not document reuse. Framework optimization is a separate unresolved investigation; routing/dependencies not patched speculatively. Physical Safari/device performance and field CWV remain unverified. No live Wix/main/integration change; PR#9 continues.
Motion private release:1365ac28412452bec05cc26f1a9edaa2102ec9b1,dpl_5djuRHjZ2aFtcFyaLKu2vXnsKRfB READY; projectstarburst.plm.site assigned to project-starburst-jchmtn5ow-platinum-luxe-media.vercel.app. Anonymous homepage200,noindex and client script references verified. Controlled navigation/fallback evidence above; physical-device and real-user speed remain pending. Prior alias rollback8iq3x8nhs/hczgk0580 recorded in earlier entries. No integration/main merge or live Wix change.

December14 About presentation refresh: components/pages/about.tsx retains all51ContentText bindings in identical order,approved content JSON unchanged. All original main text (whitespace-normalized),link destinations,images,programs,statistics,staff/board roles and policyPDF remain. app/about.css uses scoped .about-page styling only: left-aligned existing photo hero/brand serif headings,lighter sans reading text,compact contact panel,editorial chapter grid,process inset,four impact cards,three values cards,and separate staff/board panels. Existing TextSection,PageHero,CtaLink,FacebookBand,header/footer and motion reuse retained. New stylesheet imported by root layout; selectors stay About-scoped. At320px statcards stack to preserve long figures; no clipped numbers. No approved facts,claims,date labels or permissions changed.

Validation:lint,TypeScript,29tests,both build targets/static export pass; finalCSScompiled in Vercel export.31 Chromium checks at320/390/768/1024/1440 confirm exact full-main text,51fieldbindings,alllinks,oneH1,loadedimages,no horizontal overflow. Phone/desktop full-page screenshots inspected; content fidelity verified against saved pre-change HTML/source. Physical Safari,assistive technology and field performance remain pending. Continues PR#9; live Wix/main/integration unchanged.
About private delivery:b0b64476ca777fdcd4ea739f53550548ad3fd5d0,dpl_8BZNmdKL9ur6EywwWZ8bLvnDYyND READY. projectstarburst.plm.site assigned to project-starburst-k1636fz0d-platinum-luxe-media.vercel.app; anonymous About200 with scoped page/two team panels/noindex verified. All wording/links/bindings preserved by controlled before-after comparison. PR#9 remains unmerged; live Wix/main/integration unchanged.

December14 Contact presentation refresh: components/pages/contact.tsx retains all original ContentText bindings and approved values; groups Phone,Email,OperatingHours into one panel alongside ContactForm. Location is a rounded split address/entrance/directions/map card with larger realGoogle embed. app/contact.css stays .contact-page/contact-methods scoped; root stylesheet import. ContactForm adds five purely structural field wrappers and two-column name/email-phone layout,stacking on smallscreens; original IDs,names,types,required,maxLength,autocomplete,validation,draftserializer,recipient/preview props,status messages and transport unchanged. No email-delivery backend,recipient changes or map-provider/API changes.

Validation:lint,TypeScript,29tests,both builds/static export pass;51 controlled Chromium checks at320/390/768/1024/1440 preserve all main text,links,content bindings and form controls,oneH1,nooverflow,lazy map,requiredemail validation and truthful fictional on-page draft. Tests block external maps deliberately; separate unblocked Chromium check/screenshot confirmed realGoogle Maps renders ProjectStarburst at120SStateSt. Desktop/phone screenshots inspected; no real email,phone call or external form submission performed. Physical Safari and real email delivery remain unverified. Approved content JSON unchanged; PR#9 preview only,live Wix/main/integration unchanged.
Contact private delivery:ec574e4e2fc2e5c1841e8be1ba39be3991c1b096,dpl_5P22coCfWDqwJj7KH7datVTywSsF READY. projectstarburst.plm.site assigned to project-starburst-dxc268qht-platinum-luxe-media.vercel.app; anonymous Contact200,scoped layout,five actual field wrappers,noindex verified. Existing recipient/draft behavior,approved content,map source unchanged. PR#9 remains unmerged; live Wix/main/integration untouched.

December14 shared footer refresh: existing Footer now has a modern-footer/footer-shell adapter and app/footer.css,imported once in root layout. Darkteal base/goldrule,larger existingStarburst mark,quiet native navlinks from the same navigationarray,mission/contact grid,white partner-logo panels and separated legalrow. Header NavigationLinks/CTA hierarchy unchanged; footer plainlinks are an intentional contextual presentation. Labels added as wrappers around identical existing text. Source image bytes/alttext/destinations unchanged:logo.svg,united-way.jpg,fremont-area.jpg; no cropping/recoloring or inferred partnerclaims. Existing mission,hours/thirdFriday,phone,address/mailingbox,email,copyright2025/nonprofit wording and contentfield bindings retained; no new PLM brandmark or legalclaim.

Validation:lint,TypeScript,29tests,both builds/static export pass.136 Chromium checks acrossHome/About/Contact and320/390/768/1024/1440 preserve all footertext,links,fields,imageURLs/alts;imagesloaded,object-fitcontain,nohorizontaloverflow,sixnative navdestinations and visiblekeyboardfocus verified. Desktop/phone screenshots inspected. ScopedCSS only; no new backend,permissions,recipient,data or production/Wix change. Physical Safari/touch/assistive technology remains pending. Continues PR#9 preview.
Footer private delivery:49514f75734c7255bffc9879145d8d1f1eb45862,dpl_3uXq2EwQnyqBmak3TvMKW7VmYwvD READY. projectstarburst.plm.site assigned to project-starburst-dkhn2guys-platinum-luxe-media.vercel.app; anonymous Home/Contact200,newfooter/bothpartnerassetreferences/noindex verified before recording. PR#9 remains unmerged; live Wix/main/integration unchanged.

December14 Facebook consistency: one FacebookBand in SiteChrome immediately aboveFooter on the existing nine publicRoutes; removed page-local bands/action-follow/contact-icon variants. Authorized PreviewCanvas mounts the same component within its unchanged ContentProvider; unconnected /plm-preview waiting screen remains isolated. Existing shared.facebook heading/description/action definitions are already registered for all nine manifest pages; approved content/manifest/binding/auth unchanged. app/facebook.css uses sb-facebook-band scoping,48/40px unchangedFacebookSVG,subtle white/blue card,brand typography and existing secondaryCtaLink. One externalFacebook destination with noopener/noreferrer and newtab cue; no SDK,embed,feed,tracking or new permission. Page-specific historical follow fields remain in approved source for compatibility but no longer render as competing variants; sourcecoverage note follows.

Validation:lint,TypeScript,29tests,both build targets/static export pass.326 Chromium checks acrossnine routes at320/390/768/1440 confirm exactlyoneband/oneFacebookaction,identical sharedcopy and card geometry,safe target/rel,loadedicon,nohorizontaloverflow and visiblekeyboardfocus. Unconnectededitor has noband; authorizedconnectedediting remains unverified. Desktop/phone screenshots inspected. scripts/browser-facebook-test.mjs repeatschecks without opening Facebook or sendinganything. Content/page-info other than explicitly consolidatedsocial wording unchanged. PR#9 previewonly;physicalSafari/liveWix/main/integration unchanged.
Facebook private delivery:977a37a4f8350c87b5a50059818b649286c2da05,dpl_A924964bGX6w5PeaBMXEE9iALL5m READY. projectstarburst.plm.site assigned to project-starburst-nto46juil-platinum-luxe-media.vercel.app; anonymous Home/Contact/Donate200,exactlyoneactualsharedFacebooksection and noindex verified before recording. Remaining route/width consistency covered by controlledchecks above. PR#9 remains unmerged;liveWix/main/integration unchanged.

December14 header alignment: app/actions.css centers only .site-header .desktop-nav against viewport50% at1200px+,with existing menuorder/CTAstyles. Brandposition/size,headerheight/material/scroll,footer and content unchanged.1001–1199px uses existing compactmenu/GetHelpcontrols to avoid crowding the fixed brand;previous1000px-and-below behavior retained. No JS or provider change.

Lint,TypeScript,29tests,both builds/static export pass.101 Chromium checks acrossHome/Donate at320/390/768/1024/1199/1200/1280/1440/1920 verify unchanged originalbrandx/width,nooverflow,menu midpoint within1px ofviewportcenter atdesktop,and allsix compactmenu destinations/Escapeclose. Measured1200px gap13.55px,1280gap48.76px,1440gap119.16px;desktop screenshot inspected. Physical-device acceptance pending. ContinuesPR#9 previewonly;liveWix/main/integration unchanged.

Header alignment preview delivery: implementation 22ab0b0b53531081820b8f8cb036d56ab685101d deployed READY as dpl_GFrktZgTvALMGd7DBNpisnynZUis (project-starburst-4xaq8peof-platinum-luxe-media.vercel.app). Assigned only projectstarburst.plm.site; separate anonymous request returned HTTP 200 and verified centered desktop header CSS. Live Wix and production branches unchanged.


December 14 Stripe backend preparation: added disabled Vercel checkout/webhook functions, server-only configuration guards, one-time/monthly USD Checkout creation, account binding and request idempotency, signed raw-body event validation, duplicate-safe append-only receipt storage, and an unapplied isolated-database migration. No UI activation, credentials, provider account, database or PLM registration changes. Stripe app requires reauthentication. See docs/payments/stripe-readiness.md for remaining sandbox, frontend, portal, abuse protection and launch acceptance. Lint, TypeScript, 36 tests and both existing builds pass; hosted function packaging and disabled response verification follows. No real payment processed.


Stripe preparation preview verified: df958e56143af471b1c75e725f885a715551299b deployed READY as dpl_CeY1FE48b3mMpy99RRR2YmD1KLnZ (project-starburst-lpm2kdnpi-platinum-luxe-media.vercel.app). Vercel inspect confirms both Node functions packaged. Only projectstarburst.plm.site reassigned. Separate anonymous checks: Home/Donate HTTP200; both API GET405 and POST503 with not-connected message/no-store. Server-only payment variable names absent from public HTML/RSC/JS output. No credentials supplied, database migration applied, Stripe checkout created or payment processed. Hosted sandbox acceptance remains pending.


December 14 calmer surfaces/mobile footer: replaced colored gradients with even header surfaces, neutral photo shades and plain white Facebook cards. Sticky positioning, centered menu and brand placement unchanged; blur reduced to8px. Footer mobile navigation uses3columns above360px (2below), contact details2columns, smaller brand/artwork panels and reduced spacing. All mission/contact/hours/legal copy and partner assets retained. Measured footer heights before/after:390px1040.75→701.39,320px1092.5→832.84,600px966.25→617.63;768/1440 unchanged.226 Chromium checks across9public routes×5widths confirm no overflow,loaded artwork,6links with44px touch targets,sharedhours/legalcopy,and flat header/Facebook backgrounds;phone/footer and desktop/header screenshots inspected. Lint,typecheck,36tests,bothbuilds pass. Physical devices not tested. Preview-only continuation; payments remain disabled.


Calmer surfaces private delivery: a7b78b70c6854033d9eb450e74d7fbd298c9c04d deployed READY as dpl_FLAwmtUipFWPrt74mp2TC8L9xyZs (project-starburst-d2olxd1ii-platinum-luxe-media.vercel.app). Assigned only projectstarburst.plm.site; separate anonymous HTTP200 and removed custom gradient/compact mobile CSS verification passed. No Wix/main/integration or payment configuration change.


December14 homepage consistency: all9public pages and renderer use the same white sticky header with dark links/goldGetHelp/outlinedDonate; removed the now-unused scroll listener and gradient pseudo-surface. Desktop centered menu/logo position retained. Home uses clearer approved heading/copy,GetHelp+Donate priorities,shared-hours/address visit strip,and two supplied-flyer event/bowl-kit features with current2027details and in-person-only availability. Historical impact claims remain unchanged. Facebook reduced to a quiet compact strip; compact footer retained. No new photography fabricated; existing photo and supplied flyers reused. Stripe/form/newvolunteerPDF still pending,not falsely activated. React component review: existing accessibleDialog/landmarks,oneh1,staticlinks/lazyflyers,no new dependency,effects or client state. Lint,typecheck,36tests,bothbuilds pass.291 Chromiumchecks across9routes×7widths320–1440 verify uniformwhite/dark sticky header,nooverflow,compactFacebook,Homecopy/actions/sharedhours,loadedflyers,mobilemenu/Escape,eventCTAandbowlanchor. Desktop/phone screenshots inspected. Physical devices nottested. Previewonly,liveWix unchanged.


Homepage private delivery:674fa48df2f000acfd4e79b021a98ad95adc9d9a deployedREADY as dpl_ByE49sNx1q1DU7QqvGTJfzyMttzn(project-starburst-7w4addot3-platinum-luxe-media.vercel.app).Assigned only projectstarburst.plm.site.Separate anonymous GETs acrossall9routes returned200withuniformheader;Homeheadline,visitstrip,seasonfeatures,currenteventdateandbowlanchor verified.LiveWix/main/integration/paymentconfiguration unchanged.


December14 icons: shared FeatureIcon provides56pxdesktop/48pxphone cream badges with28px/24pxdarkoutline Lucide icons at1.75stroke. Home replaces6legacyillustrations; About adds8matching icons and removesdecorativeemoji while retainingfactcopy; Help3,Donate4,Volunteer6featureicons adopt samebadge. ExistingUIlineicons normalized to1.75stroke;logo/Facebook/partner/flyerartwork untouched. Homeimpactcards aligned and reducedemptyspace forsmallericons.85browserchecks5routes×4widths confirm consistentbadge/icon dimensions,stroke,color,aria-hidden,legacyillustrationsabsent,Aboutemojiabsent,nooverflow; screenshots inspected. Lint/types/36tests/bothbuilds pass. No payments/provider/production changes.

Icon preview delivery:487d675f6be97b9ab6c6059391aa6d4da8d569f0 deployedREADY as dpl_38bZsSjT9BCZcMNpSCpg2rNpnKKb(project-starburst-7ivbqtnun-platinum-luxe-media.vercel.app).Assigned only projectstarburst.plm.site.Separate anonymousfive-pageHTTP200 checks verifiedexactfeatureiconcounts6/8/3/4/6 andnolegacyiconimages.LiveWix/main/integration/paymentconfigurationunchanged.


December14 footer colors/copyright: footer uses sharedpaper/ink/muted colors,goldtoprule,neutralborders and whitepartnerpanels;compactmobilespacing preserved. Legalcopy now©currentyear ProjectStarburst.Allrightsreserved.,with separate501(c)(3)nonprofitline.CopyrightYear rendersbuildyearinstaticHTMLthen updatesbrowseryearonmount,focus/pageshowandboundedtimer;handlesopenNewYearandoldstaticHTMLwithoutrebuild,withtimer/listenercleanup.111Chromiumchecks9routes×4widthsconfirmcolors,nooverflow,originalpartnerartandlegalcopy;virtualclockverifies2026→2027openpageandreloadagainst2026HTML.Screenshotinspected.Lint/types/36tests/bothbuildspass.Physicaldevicesnottested.NoWix/production/providerchanges.


Footer copyright/colors preview delivery:e280f9999894cd6d270625094a2b24051dab2f4d deployedREADY as dpl_AzYyie4LpuP41cQCyKqmgPhJcYiN(project-starburst-eywbxxdik-platinum-luxe-media.vercel.app).Assigned only projectstarburst.plm.site.Separate anonymousHTTP200 verified2026copyrightmarkup,updatednonprofitlineandlightfooterCSS.LiveWix/main/integration unchanged.


December14 larger/colorful icons: sharedfeaturebadges88pxdesktop/72pxphone,impact104px/88px;glyph48px/40px,impact56px/48px,consistent2pxstroke.Semanticpalettegreenfood/home,bluepeople/support,coralcare,goldlogistics/givingwithmatchingsoftbackgrounds/borders.SmallCTA/menuiconsandbrandartunmodified.85Chromiumchecks5routes×4widthsverifydimensions,palette,stroke,decorativesemantics,nooverflow,andpreservedfeaturecounts.Screenshotsinspected.Lint/types/36tests/bothbuildspass.Previewonly.


Larger/colorful icon preview delivery:d1dc9683d95a9bf677fee21f45571a722f686e7c deployedREADY as dpl_GNU8cTjbSUgFJA2XgwrLe4QhAuQi(project-starburst-6dpy6xmb4-platinum-luxe-media.vercel.app).Assignedonlyprojectstarburst.plm.site.SeparateanonymousHTTP200verifiedcolorvariantsandenlargedimpactCSS.LiveWix/productionunchanged.


December14 featureiconhover:CSS-only220msbadgelift4px/tilt-3degwithsoftshadow;glyph280mscountertilt7deg/scale1.06.Onlyfinepointerswithhoverandno-preference;noinfiniteanimation,clickbehaviorornewJS.22Chromiumchecksacross5featurepagesverifyhover/rest,glyphmotion,nolayoutshift,reducedmotiondisabledandtouchwithoutstickyhover.Lint/types/36tests/bothbuildspass.NoWix/production/paymentchanges.


Iconhoverpreviewdelivery:9fc95bcf5d34355440f071dd6fad184a4058f4be deployedREADY as dpl_GvMVmrLZ8ztqRwej8zbcsYmR7jZ3(project-starburst-17l7pmesc-platinum-luxe-media.vercel.app).Assignedonlyprojectstarburst.plm.site.SeparateanonymousHTTP200verifiedhoverCSS.LiveWix/productionunchanged.


December14 removed repetitive homevisitstrip(address/hours/PlanYourVisit)perownerScreenshot.CleanedunusedhomevisitCSSandorganizationimport.HeronowdirectlyfollowedbySouperSupperfeature;hours/addressremainsharedonHelp/Contact/footer.17Chromiumchecks4widths320/390/768/1440verifyremovedstrip,directsectionadjacency,nooverflowandretainedfooterhours.Lint/types/36tests/bothbuildspass.Previewonly.


Visitstripremovalpreviewdelivery:37a6f79a57b673d98d1974cb37d5a614c5284ae8 deployedREADY as dpl_FgpK3LNfvKPUXChJHQEG6BjViv4U(project-starburst-8s3l154dj-platinum-luxe-media.vercel.app).Assignedonlyprojectstarburst.plm.site.SeparateanonymousHTTP200verifiedstrip/PlanYourVisitabsent,seasonfollowheroandfooterhoursretained.LiveWix/productionunchanged.


December14 smootherpagechanges:app/navigation.cssoptsbothdocumentstosame-originnativecross-documentviewtransitions(180msout/320msin),withsharednamedheaderkeptsteady.Nolinkinterception,routerreplacement,routewait,forcedscroll,spinnerornewdependency;existingPageMotionfallbackretained.Reducedmotionoptsout.Nativebrowserpagerevealconfirmedactualtransitionson24realmenunavigations(6routes×2widths390/1440×2motionpreferences);77checkscoverpreference,header,overflow/backnavigation,noerrors.14existingno-JS/no-animation-APIfallbackcheckspass.Lint/types/36tests/bothbuildspass.PhysicalSafariacceptancepending.Reference:https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@view-transition.Previewonly.


Navigationpreviewdelivery:03de779db51470cfc5404ca6aba3679b3a12a5c5 deployedREADY as dpl_FCnqvC1jh5QqRLE9Kh94N39fEom7(project-starburst-f4q6o5qqf-platinum-luxe-media.vercel.app).Assignedonlyprojectstarburst.plm.site.SeparateanonymousHTTP200checksHome/About/DonateverifiednativecrossfadeandheaderCSS.LiveWix/productionunchanged.


December14 textloadstability:reproducedfallback→Souvenirswapwithdelayedfontrequests(fontsizeCSSunchanged,butglyphmetricschanged).PreloadbothlocalWOFF2weightsfromrootheadwithfont/CORSattributes;usefont-display:optionaltopreventlatereflow.Slowfontdownloadsretainreadablefallbackforthatviewinsteadofswappinglater;fast/cachedfontspreservebrandface.htmltext-size-adjust100%(includingWebKit)stabilizesmobileautosizingwithoutdisablingpinchzoom.44Chromiumchecks7routes×2widths390/1440with1200msfontdelayconfirmh1/h2height,textwidth/textheightunchangedafterfontcompletion,bothpreloads,andtextadjust;fast-loadvisibility/noerrorspass.Lint/types/36tests/bothbuildspass.PhysicalSafariacceptancepending.NoWix/production/providerchanges.


Fontstabilitypreviewdelivery:4497cb04e838a0b618f3f4f3ce09355300822342 deployedREADY as dpl_FDHVRX8C9cgyuZGraDdbqn9qoxfx(project-starburst-ao5apsxkw-platinum-luxe-media.vercel.app).Assignedonlyprojectstarburst.plm.site.SeparateanonymousHTTP200verifiedbothfontpreloads,font-displayoptional,andmobiletextadjustCSS.LiveWix/productionunchanged.


December14 all-pageaudit:see docs/review-audit-2026-12-14.md for9-routefindings,evidenceandlaunchgaps.FixedkeyboardSkipToContentfocuswithtabIndex-1onmain,4reusedSEOdescriptions,andalignedReact/DOM/RSC19.2.6→19.2.9securitypatch.Nounrelateddependencyupgrade.72layout/metadataassertions4widths,18axeWCAGrunswithnodetectedviolations,13anonymousinternaldestinationsHTTP200,noanchorissues,10actionchecks,77navigationchecksand36unittests;lint/types/bothbuildspass.Remaining25npmprod-dependencyadvisoriesinclude2critical;donations/delivery/PDF/PLMregistration/legacyroute/physicalSafariandcontentapprovalremainopen.Noclaimoflaunchreadiness.LiveWixunchanged.


Auditfixpreviewdelivery:6287b93901105ab6cca3bbdf5d28d2ef57209a17 deployedREADY as dpl_2uZG5iSmS1i4GhDSBSgpK5ERZfgA(project-starburst-pqilnxlmm-platinum-luxe-media.vercel.app).Assignedonlyprojectstarburst.plm.site.Separateanonymousnine-routeHTTP200verifiedfocusablemainlandmarksandupdateddescriptions.LiveWix/productionunchanged.


December 15 admin preview link: at the owner's explicit request, updated the existing Starburst Site preview_url to https://projectstarburst.plm.site through the connected Supabase tool. Guarded single-record update and independent readback confirmed the new preview URL; public_url remains https://www.projectstarburst.org/. Anonymous preview GET returned HTTP200. No duplicate Site, migration state, editor registration, live URL or DNS change. No private IDs or credentials recorded here.


## December 15 desktop proportions

Desktop homepage hero now uses clamp(640px,74svh,820px), previously560px. Desktop shared header height is80px instead of88px; logo190×68 and menu type sizing are retained. Mobile hero/header rules are unchanged. Controlled Chromium checked1440×900,1920×1080,1280×800 and390×844: hero666/799/640/500px, desktop header80px, no horizontal overflow. Screenshot outputs/desktop-hero-update.png. Lint, type-check,36 tests, Cloudflare build and Vercel export passed. Physical device checks pending. Implementation2de42fb; feature Preview delivery pending. Live Wix unchanged.

Preview delivery verified:2de42fb is READY at dpl_UX8Z4RYJ4hkZhFqEv6eb7W9qnv7m (project-starburst-cloluob9t-platinum-luxe-media.vercel.app), assigned only to https://projectstarburst.plm.site. Anonymous homepage returned200 and delivered CSS contains74svh desktop hero sizing. LiveWix/main/integration/payment settings unchanged.

## December 15 shared light surfaces

Replaced heavy legacygray card fills with shared --sb-surface(#fcfdfb) and softened --sb-surface-line(#e4e9df). Home impact/help/stories/event cards, About cards, Contact panels/forms and Donate/Volunteer/action cards now use the same near-white surface. Colorful icon tiles and intentional section backgrounds remain. Source25258d4. Lint,type-check,36tests,Cloudflare build and Vercel export pass. Controlled Chromium checked7routes at1440px and390px:35sampledcards per width share the exact computedfill and no horizontal overflow. Souper Supper returned no matching targeted card selectors; its original imagery/layout retained. Screenshot outputs/light-container-update.png. Physical-device checks pending.

Surfacepreviewdelivery:25258d4 READY as dpl_7dka8Yvg7MWgXHoBYvEVRqHHdLLb(project-starburst-499wpeswz-platinum-luxe-media.vercel.app), assigned only projectstarburst.plm.site. Anonymous homepage200 and shared near-white CSS verified. LiveWix/main/integration unchanged.

## December 15 About spacing

About-only CSS1fa5823 replaces narrow side headings with centered headings above centered content columns(max1040px, readable copy760px). Desktop section padding88px and heading/content gap40px; mobile56px/32px. Contact strip no longer overlaps hero; centered hero copy, wider card gaps and centered closing actions. All approved content fields, links and assets retained. Lint,type-check,36tests,Cloudflare build and Vercel export pass; final width-only tweak rebuilt Vercel export. Chromium1440/1100/820/390 checks:all7sections and headings centered within1px,no horizontal overflow. Screenshot outputs/about-spacing-update.png. Physical-device checks pending.

Aboutpreviewdelivery:1fa5823 READY as dpl_9b8jT7NsRyvTsaANxotdQU5bd2KN(project-starburst-7r2ha7toz-platinum-luxe-media.vercel.app),assigned onlyprojectstarburst.plm.site.AnonymousAbout200;loadedCSSreadbackconfirmedcenteredgrid,max-width1040px,padding88px0andheadingcentering.LiveWix/main/integrationunchanged.

## December 15 About contact icons

First About contact card now groups unchanged address,hours,phone,email under four decorative shared FeatureIcons(MapPin green,Clock gold,Phone blue,Mail coral),with visible labels. Two-column desktop/single-column mobile;64px tiles and34px glyphs use existing hover/reduced-motion behavior. Implementationf41ce58. Lint,type-check,36tests,Cloudflare build,Vercel export pass. Chromium1440/1100/820/390 verifiedfouricons,nooverflow andretainedsectioncentering. Screenshot outputs/about-contact-icons.png. Physicaldevicespending.

Contacticonpreviewdelivery:f41ce58 READY as dpl_AHpGTDSK8Ljaa4EYtXThcLBfffGV(project-starburst-bsie7qarw-platinum-luxe-media.vercel.app),assigned onlyprojectstarburst.plm.site.AnonymousAbout200andfourcontactgroupsverified.LiveWix/main/integrationunchanged.

## December 15 Contact hero alignment

Contact hero title and intro centered using existing container and auto inline margins; typography,image,content and all lower sections retained. Implementationc503245. Lint,type-check,36tests,bothbuildtargets pass. Chromium1440/1100/820/390 verifiedcenteredheroandheading,nohorizontaloverflow.Screenshot outputs/contact-centered-hero.png.Physicaldevicespending.

Contactheropreviewdelivery:c503245 READY as dpl_FtrWi3a3MGGhHbFKoLgKqaeV4chh(project-starburst-eerksjik1-platinum-luxe-media.vercel.app),assignedonlyprojectstarburst.plm.site.AnonymousContact200;hostedheroalignmentCSSreadbackverified.LiveWix/main/integrationunchanged.

## December 15 homepage hero alignment

Home headline,intro andCTArow centered in existingtallerhero;fonts,copy,image andactionsretained.Implementation55d885b.Lint,type-check,36tests,bothbuildtargets pass.Chromium1440/1100/820/390verifiedcenteredcontainer/title/buttons,nooverflow.Screenshot outputs/home-centered-hero.png.Physicaldevicespending.

Homeheropreviewdelivery:55d885b READY as dpl_B19LE1bUwMi1HZqp5DaUEcJLAbFf(project-starburst-m4etkprx5-platinum-luxe-media.vercel.app),assignedonlyprojectstarburst.plm.site.LiveWix/main/integrationunchanged.

## December 15 case management alignment

About Individual Case Management copy is centered beneath its existing heading; referral list is a centered compact group with readable left-aligned entries. CSS only, all information retained. Sourcefb12562. Lint,type-check,36tests,bothbuildtargets pass. Chromium1440/1100/820/390 checked textalignment,listcentering,nooverflow.Screenshot outputs/about-support-centered.png.Physicaldevicespending.

Finalcasealignment264c2d8includesinheritedleft-copycentering;Vercelbuildandfourwidthbrowserchecksrepeated.PreviewREADYdpl_5YL5Dh4RacDTHiGjEEa8XLVfKxvc(project-starburst-rjyi7khw6-platinum-luxe-media.vercel.app),assignedonlyprojectstarburst.plm.site.LiveWix/main/integrationunchanged.

## December 15 optical alignment refinement

Aboutreferralnamesnowcenteredindividuallywithoutoffsetbulletmarkers;semanticlistretained.Centeredimpactintroandstatcardcopy/iconsaswell.CSSonly8f7fb66.Alloriginalinformationretained.Lintpassedafterremovingredundantroleannotation;type-check,36tests,bothbuildtargets passed.Chromiumfourwidthcheckscenteredcopy/listandnooverflowpassed.Physicaldevicespending.

Opticalrefinementpreview8f7fb66READYdpl_3pzimLAt6YXYtjBH7LMLP67DCn9J(project-starburst-gslp64a8r-platinum-luxe-media.vercel.app),assignedonlyprojectstarburst.plm.site.LiveWix/main/integrationunchanged.

## December 15 grocery program alignment

WhatWeDo groceryprogram icon/title row,description andHowItWorks copy centered without alteringcontent.Source390031f.Lint,type-check,36tests,bothbuildtargets pass.Chromium1440/1100/820/390checkedcenteredrow/processcopy,headingcenteringandnooverflow.Screenshot outputs/about-program-centered.png.Physicaldevicespending.

Programalignmentpreview390031fREADYdpl_2Q2aWCQ9eq1ZYqDMxRPMRSVhr2Ho(project-starburst-71uuws446-platinum-luxe-media.vercel.app),assignedonlyprojectstarburst.plm.site.LiveWix/main/integrationunchanged.

## December 15 anniversary header and favicon

Header uses supplied combinedwordmark/55-yearbadge JPG,originalbytes retained;CSSviewportremovesunusedwhitecanvaswithoutredrawingart.Logocontainersremain190×68desktop/160×58mobile.FavicondedicatedSVG reusesoriginalyellowStarburstsymbolpathswithsquareviewBox;fullwordmarkremovedfromtabicon.Footermarkunchanged.Source26951b8.Lint,type-check,36tests,bothbuildtargets pass.Chromium1440/1920/1280/390verifiedheadersizing,nooverflow;desktopimageinspected.Physicaldevicespending.Screenshot outputs/desktop-hero-update.png.

Anniversaryheaderpreview26951b8READYdpl_HM1Avdt53UmKpC8nm5jQigzExRZ8(project-starburst-p3tk23h2w-platinum-luxe-media.vercel.app),assignedonlyprojectstarburst.plm.site.LiveWix/main/integrationunchanged.

## December 15 owner corrections, fiscal-year totals, and new assets

Applied the pantry manager’s supplied corrections in 1386ce3. Shared current totals are 16,087 individuals/clients served and 482,610 meals for fiscal year 2025/2026. Homepage and Donate labels identify that period. About displays the confirmed individual/meal totals; the older unconfirmed family total and duplicate client card were removed rather than relabeled as current. Donation’s requested Individuals Served and Total Clients Served labels both use16,087, as supplied.

Removed the homepage Emergency Support claim. Current service rows describe food, some hygiene items, eligibility-based diaper assistance, local referrals, and the shortened community-partner statement. About’s grocery step3 is now simply pickup; the three named agency referrals are no longer rendered, and T-shirts/underwear plus a separate Bomba’s socks line are included. Stable content field IDs are retained; unused historical agency field values are not displayed. Recomputed the approved content hash using the existing canonical hash function.

The new original one-page printable 2027 volunteer PDF is served at /documents/volunteer-application-2027.pdf, with matching file size and current form description. Original bytes verified against attachment. The image-based PDF was rendered and visually inspected; no fillable-form claim is made. Legacy PDF stays preserved, but current site download/view links use the new file. The supplied Warm Bowls, Warm Hearts artwork appears in the homepage fundraiser section and Bowl Kits area; original JPG retained, CSS presentation only. Bowl Kits capitalization updated.

Validation: lint,type-check,36 unit checks,Cloudflare build,Vercel export pass. Controlled Chromium inspected Home/About/Donate/Volunteer/Souper Supper at1440 and390px: correct totals/period, absent old claims/named agencies, clothing additions,new PDF links,loaded banner,and no horizontal overflow. Final banner presentation rebuilt/rechecked. Full public browser regression result tracked separately. No emails,live Wix changes,payment activation,main or integration merge.

Owner feedback preview1386ce3 READY as dpl_57jCSKpCFaFJEgp6pzQHLiLbChr8(project-starburst-eqjffdwea-platinum-luxe-media.vercel.app),assigned onlyprojectstarburst.plm.site. Hosted content/PDF verification pending below.

Hosted verification: five changed routes returnedHTTP200 with current totals or PDF links as applicable. /documents/volunteer-application-2027.pdf returnedHTTP200 andSHA256matches the supplied PDF. Full legacy public-browser runner completed63route/viewport renders with no browser exceptions,overflow or missing images, then stopped at its historical27 text/position baseline comparisons (expected intentional owner/design changes); the whole legacy run is NOT recorded as passed. Targeted owner-content/browser acceptance passed all10 route/width cases. Existing baseline snapshots were not silently replaced. LiveWix/main/integration unchanged.

## December 15 fundraiser centering and transparent banner

Fundraiser heading/banner/description centered. Generated a transparent PNG sibling asset with the built-in imagegen background-extraction tool; original JPG retained. Header cards and layout stay unchanged. Both Home and Bowl Kits use public/assets/events/warm-bowls-warm-hearts-transparent.png (2172×724). PNG alpha verified, corner alpha0; visual review confirmed white lettering/navy brushstroke/red heart and no white outer rectangle. No raster-processing fallback was used.

Final edit prompt: Remove ONLY the white/off-white background outside the navy brushstroke, make it alpha transparent; preserve the white Warm Bowls/Warm Hearts lettering, red heart, navy brushstroke and ragged tips; no redesign/recolor/new elements; crop surplus outer canvas without clipping tips. Original full prompt and tool-generated source are retained in session evidence.

Implementation c73ae14. Lint,type-check,36tests,bothbuildtargets pass. Targeted Chromium10 route/width checks passed, including banner midpoint within1px and centered heading at1440/390,nooverflow,loaded image. Screenshot outputs/fundraiser-centered-transparent.png. Physical devices pending.

Fundraiserpreviewc73ae14READYdpl_4H6i6NTskHK82ij4Q5dCwvToUcon(project-starburst-ohdlg9cqw-platinum-luxe-media.vercel.app),assignedonlyprojectstarburst.plm.site.LiveWix/main/integrationunchanged.

## December 15 separate hygiene and clothing lines

Owner wording applied exactly in About: Personal hygiene items, based on availability; then a real line break; Donated Bomba’s socks, t-shirts and underwear. Source8d45575,approvedcontenthashrecomputed.Lint,type-check,36tests,bothbuildtargets pass.GeneratedHTMLlinebreak/exactwording checked.Noothercopychanged.

Delivery verified: preview deployment dpl_GhptaqdyLJwaghKfsaAKwqpEyeD6 is Ready, stable projectstarburst.plm.site alias updated, and hosted About HTML contains the exact two sentences separated by a br element.

## Fillable 2027 volunteer application
Added five empty interactive text fields for name, address, phone, email, and major, retaining original artwork and handwritten signature/date lines. Preserved original PDF and linked a versioned fillable PDF. Verified saved sample values through PyMuPDF and pypdf canonical fields and widget appearances, and visually reviewed filled render. Lint, type-check, 36 tests, and both builds passed.

## Selectable volunteer days and opportunities
Added seven independent AcroForm checkboxes over existing circles: Monday, Wednesday, Friday, pantry groceries, truck unloading/stocking, food drives, and other opportunities. All start unchecked. Five existing text fields and original signature/date lines retained. New versioned PDF linked; previous originals preserved. Checked canonical field values, widget selected appearances, rendered checkmarks and pixel-identical blank appearance. Lint, type-check, 36 tests, both builds passed.

## Centered PDF option marks
Replaced checkbox font glyph appearances with centered vector X paths, avoiding missing-glyph boxes and font-dependent alignment. Off/Yes states and independent selections preserved, twelve total fields. Reviewed selected render in MuPDF and PDFium; all seven X marks centered inside original circles. New versioned centered PDF linked. Lint, type-check, 36 tests and both builds passed.

## December 16 Souper Supper hero
Replaced stacked seasonal hero with centered title, annual eyebrow, short supporting copy, existing March 24 2027 11AM-3PM details and anchors to event details/Bowl Kits. Generated generic soup-and-bread illustrative photo with built-in imagegen; optimized WebP 239918 bytes. Dark neutral overlay and typography align with other photographic page heroes. Original asset retained. Shared PageHero gains optional eyebrow, existing callers unaffected. Desktop1440/mobile390 screenshots reviewed; centered heading, image load, no overflow, event anchor clearance and Bowl Kits anchor tested. Lint, type-check,36 tests,both builds passed. Remaining owner email changes pending.

## December 16 owner screenshot notes
Read ps website notes.docx text and four embedded screenshots. Home hygiene adds (based on availability), referral sentence uses owner exact local support agencies/based on needs wording, outreach includes businesses and organizations and starts Community outreach instead of We. Home Bowl Kits teaser and Souper Supper purchase copy state cash or check; other event purchase methods not inferred from tentative user comment, donation flow unchanged. Desktop1440/mobile390 checked four route/width cases for exact copy and no overflow; mobile screenshot reviewed. Lint,type-check,36 tests,both builds pass.

## Managed site identity from PLM Admin
Starburst shared chrome now reads the public allowlisted PLM identity endpoint for selected logo/favicon. Original anniversary header/footer/logo and local yellow favicon remain fallbacks. Provider validates exact PLM origin/path/site/asset/revision and excludes credentials, uses omitted credentials/no-store, refreshes on focus/visibility and reapplies favicon after route navigation. Managed logo load failure restores original art in both header/footer; favicon load error restores localSVG. New logo uses contain within existing dimensions. No public launch/Wix changes. Lint,type-check,36 tests,both builds pass;8 fictional Chromium cases1440/390 cover updates, focus revision refresh, route persistence, metadata failure, asset503 fallback and unsafe URL rejection. Physical Safari remains pending. Client settings are file-backed and public identity exposes only explicit selected brand assets/name, never Files paths/contact details. Preview deployment evidence pending.
