# SARAN SPEED WAYS — development handoff

Updated 2026-12-16. Original workspace was empty. The implementation is working but **does not yet satisfy the complete enterprise master specification**. Do not describe it as production-ready.

## Implemented and tested end-to-end

- Next.js 16 / React 19 / TypeScript / Tailwind application, shared responsive public and portal layouts.
- PostgreSQL / Prisma schema and two applied migrations: `initial`, `session_revocation`.
- Credentials registration/login, bcrypt hashes, ten roles, API-side authorization, customer and driver record isolation, active-account checks, session expiration and password-change session revocation.
- Booking creation → confirmation → unique LR → available vehicle/driver assignment → allowed tracking transitions → receiver acknowledgement → delivery; transactional assignment and release.
- Public tracking with city-level route and timestamped event history; explicit GPS-unavailable state.
- Permission-checked LR, invoice and delivery-acknowledgement PDF downloads.
- Invoices with discounts, decimal monetary storage, GST totals, interstate/intrastate PDF breakdown; partial/full manual payments with overpayment protection.
- Quotation request → quoted total → acceptance/rejection → conversion to booking.
- Support ticket creation, ownership checks, threaded replies and API status updates.
- In-app booking, tracking, invoice and payment notifications.
- Permission-scoped CSV exports with date filters and spreadsheet-formula escaping.

## Implemented, with verification still needed beyond basic checks

- Public homepage, about, 14 service detail pages, fleet, network, industries, locations, branches, contact, FAQ, careers, partners, blog, policies, login/registration and recovery routes.
- CMS published home/static page content, blogs, FAQs and testimonials; enquiry and newsletter persistence.
- Basic create/list/edit management for vehicles, drivers, maintenance, routes, branches, warehouses, expenses, addresses, content, coupons and notification templates. Forms use related-record selects for core references.
- Employee creation, role/activation management API and edit screen; fixed permission matrix view.
- Warehouse stock movement, driver attendance and driver-user linking APIs and portal forms; stock bounds and attendance verified against PostgreSQL.
- Dashboard totals and status distributions from database data; financial summary restricted by role.
- Password reset token workflow and configurable email adapter; external delivery unverified.
- Razorpay order, signature, captured-payment and webhook handlers; local HMAC tests pass, remote sandbox verification and checkout UI pending.
- Persisted rate limits, same-origin checks, secure response headers, audit events and generic API errors.

## Verification evidence

- Final TypeScript compilation, ESLint, Prisma validation and production build passed.
- 22 Vitest domain tests passed (role restrictions, booking transitions, registration, invoice math and payment signatures).
- Two Playwright API integration tests passed against the production build and PostgreSQL: registration, ownership isolation, booking confirmation, LR access, assignment, driver updates, POD requirement, vehicle release, public tracking privacy, invoicing, partial/full payment, quotation conversion, support isolation, report permissions, CSRF origin rejection, warehouse capacity bounds, attendance and password-change session revocation.
- Production Webpack build passed. Turbopack CSS-worker socket binding failed in this machine's sandbox; Webpack is the configured production fallback.
- Desktop and 390px mobile homepage screenshots inspected; no browser errors or horizontal overflow. Login mobile screenshot captured. Administrator browser login and desktop/mobile portal screenshots also passed without console errors or horizontal overflow.
- npm audit after patched transitive overrides: zero vulnerabilities.
- Screenshots in `artifacts/`. Tests in `tests/domain.test.ts` and `tests/e2e/workflow.spec.ts`.

## Remaining master-specification requirements

1. Full production content: verified company statistics/history/leadership/achievements, partner data and approved legal policies. Public service pages still use common structure; service-level CMS override, hero/media controls and complete SEO/structured data remain.
2. Dedicated admin/customer/employee/driver route trees (currently unified `/portal` with role-specific access and navigation). Specialized driver navigation and camera/signature capture UI, assignment and delivery scheduling, failed-attempt scheduling and photo POD.
3. Complete CRUD/archive/history and specialized screens for all fleet fields/documents/expiry reminders, fuel records, driver attendance/performance, route stops/comparison/maps, branch managers and inter-branch transfer workflows.
4. Warehouse stock UI, receiving/dispatch linkage, inventory per consignment and transfer history. API stock movement currently only records aggregate quantity.
5. Expanded quotation fields, itemized charges/taxes/discounts, expiry, PDF quotations, email sending and approval controls.
6. Full LR template (company legal identity, GST, charges, payment terms, signature) and persisted revision/reissue history. Current PDF is a basic operational receipt. Invoice PDF currently selects the first invoice for a booking; multiple invoice selection and pagination are pending.
7. Full invoice line editing, invoice cancellation, credit notes, GST reports, refund handling, Razorpay Checkout UI, offline payment receipts and reconciliation. The current financial summary is explicitly not a ledger.
8. External integrations: Google Maps/Directions, GPS adapters/map UI/position ingestion, private S3/Cloudinary upload/download, email verification, SMS and WhatsApp adapters. No live service credentials were provided.
9. Notification outbox, templates applied to triggers, external delivery logs, retries, reminders and scheduling.
10. Support attachments, staff assignment, priority and status UI. Current status updates work through the API.
11. Granular editable permission models (currently a fixed Role enum/matrix), customer editing/deactivation UI and all-role integration tests.
12. Full analytics charts/filters and all requested reports; XLSX/PDF report export. Current CSV reports cap at 10,000 records and support date filtering; advanced status/branch/service filters remain.
13. Signed private file uploads with MIME verification/size limits, security review, production CSP, infrastructure rate limits, retention jobs and comprehensive audit coverage. Some basic resource mutations audit after the write rather than in the same transaction.
14. Complete relational models/constraints for the master spec: UserRole/Permission/Employee/Customer identities are currently consolidated in User with a single Role; not every operational status is a database enum. Add DB-level nonnegative/check constraints, soft deletion and complete archive flows.
15. Comprehensive automated test coverage for every module, real browser form journeys across all roles, load/accessibility tests, payment sandbox/webhook replay tests, deployment and disaster-recovery validation.

## Next exact implementation task

Implement private storage with signed downloads and validated uploads before adding vehicle documents, support attachments and photographic POD. Then expand quotation pricing/PDF output and connect Razorpay Checkout with sandbox tests. Retain and extend the passing booking/payment/warehouse/session tests.

## Files and runtime

- `src/app/`: public pages, unified portal, REST handlers, metadata and error/loading states.
- `src/components/`: shared public/portal layouts, forms, tables, tracking and shipment actions.
- `src/lib/`: database, auth, permissions, validation, resource definitions, form options, payments/email adapters.
- `prisma/schema.prisma`, `prisma/migrations`, `prisma/seed.ts`.
- `.env.example`, `README.md`, `scripts/`, `tests/`, `artifacts/`.
- Local PostgreSQL in ignored `postgres-data`, loopback port 5433; local credentials in ignored `.env`. No production deployment performed.

Final local data cleanup removed TEST accounts and their workflow records. No demo business records were left enabled. The local administrator and initial FAQs remain.

## Latest request: motion redesign, separate portals and customer sign-in

Implemented: entire shared public/dashboard theme updated to light blue/coral/sage; locally licensed Plus Jakarta Sans; original animated truck scene with wheels/road/clouds, pause and reduced-motion support; redesigned customer/admin/employee login screens; separate `/customer`, `/admin`, `/employee` entrypoints with server-enforced role isolation; administrators can create employees without escalating administrator privileges; tracking-link sharing and automatic public tracking load.

Added conditional Google/Apple OAuth providers and Twilio Verify mobile OTP flow, persisted provider identities, no automatic email-based account merging, no unverified profile-phone login. Applied migration `20261216085341_customer_login_identities`. Credentials are absent: all three remote sign-in methods remain explicitly setup-pending, with existing email sign-in available. Remote OAuth/SMS delivery is not claimed as tested. PayPal payments were explicitly declined by the user; only similar rounded typography was requested.

Verification: production build, 30 unit tests and 3 PostgreSQL integration workflows passed; portal role separation and missing-SMS configuration tested; browser checked desktop/mobile homepage, login, active truck animation, pause and reduced-motion. No page errors or horizontal overflow. Reference Pinterest pin could be resolved but its visual/video content was unavailable; design follows the user's described direction, not a verified pixel match.

This supersedes the older remaining-work entry about unified portal URLs. All other previously documented unfinished enterprise features remain outstanding.

Final browser workflow checks also passed: super administrator created an ACCOUNTANT account through the employee form without assigning a branch; that account signed in at `/employee/login` and received restricted navigation. Tracking-share clipboard fallback copied the correct LR URL and a fresh public browser automatically loaded the recorded shipment history. Temporary test accounts and shipments were removed. Final build, TypeScript and lint passed after portal guard and optional-branch fixes. Local preview is running on port 3000.

## Real-truck hero correction

Replaced the illustrated SVG truck with genuine red semi-truck footage by EJ Merl (Pexels, clip 17899033), locally hosted as a muted 6.2-second H.264 loop (approximately 1.5 MB). Photo poster is extracted from the same footage. Rounded video treatment retains the light-blue/coral layout. Play/pause controls, autoplay-blocked fallback, reduced-motion support and offscreen/background pausing are included. No claim that this stock vehicle is company-owned. Source/license recorded in `public/media/CREDITS.md`. This supersedes earlier SVG-animation notes.

Real-footage verification passed: production build, TypeScript, lint, desktop and mobile playback, actual time progression, pause/resume, loop wraparound, reduced-motion paused startup, no browser errors and no horizontal overflow. Final local preview remains running on port 3000. Screenshots: `artifacts/real-truck-desktop.png`, `artifacts/real-truck-mobile.png`.

## Header simplification

Replaced the upper Customer portal link with plain Login, opening `/login` directly. Main header/mobile CTA now reads Enquiry and opens the public `/contact#enquiry` form without requiring sign-in. Footer/mobile login naming is consistent. Added an enquiry heading and sticky-header anchor spacing. Production build, lint and TypeScript checks passed.

## Header alignment and authenticated tracking

Removed Login from the top strip and placed it inline with Home and the main navigation. Enquiry remains directly accessible. Tracking now requires an active login at the page and API; customer access is limited to their own bookings, and staff use existing shipment permissions and booking scope. Shared links preserve the requested LR through login, with a restricted tracking-only return path. Responses are private/no-store; tracking was removed from the sitemap. This supersedes earlier public-tracking behavior.

Validation: production build/TypeScript and lint passed; 32 unit tests and 3 API workflow tests passed, including anonymous tracking denial, owner access, other-customer denial and revoked-session denial. Desktop/mobile navigation and shared-link login-return checks passed without browser errors or mobile overflow. Temporary TEST records were removed.

## Cinematic transport homepage

Reworked the opening banner around the supplied visual reference: the homepage header and hero now share a rounded deep-teal scene, with the existing licensed real-truck footage filling the background. Light-blue type, coral actions, perspective route lines, a subtle road grid and a translucent pickup/line-haul/delivery panel add visual depth. This is layered video/CSS perspective, not a WebGL 3D model. Login and Enquiry remain in the main navigation; other public pages retain their light header.

The mobile layout places copy above the truck footage. Video pause/resume, looping, offscreen behavior and reduced-motion support remain; decorative route movement pauses with the video. Validation: production build/TypeScript and lint passed, desktop/tablet/mobile screenshots reviewed, no horizontal overflow or browser errors, video playback/loop/reduced-motion and Login/Enquiry navigation checks passed. Local server is running on port 3000.

## Daylight full-screen banner revision

Replaced the dark cinematic grading and inset rounded frame with an edge-to-edge sky-blue/white masthead. Desktop hero fills the viewport, with a light header, blue headline accent and coral quote action. Removed the decorative route overlay and large floating card; a compact journey line stays below the main composition. The truck is shown in natural colours with a light text-side fade.

Added the licensed source footage at its native 1920 × 1080 resolution as `truck-driving-hd.mp4` (5.5 MB, 6.2 seconds, H.264 fast-start, no audio), plus an HD poster. The existing smaller asset remains on login pages. Credits updated. This supersedes the preceding deep-teal homepage design.

Validation: production build/TypeScript and lint passed. Browser playback verified a 1920px video, pause/resume, loop and reduced-motion behavior. Login and Enquiry desktop/mobile navigation passed with no browser errors. Reviewed 390px mobile, 1440px desktop and 1920px monitor screenshots; banner spans the viewport width without horizontal overflow, and the 1920×1080 monitor banner fills the entire viewport.

## Shipment lookup card UI

Replaced the long tracking strip and loosely spaced trust text with a light-blue/white card: clear two-line heading, visible LR/docket label, search input, full-width blue action, login requirement and direct sign-in link. Four illustrated service benefits sit in an integrated footer; mobile stacks the form and uses a two-column benefits layout.

Added accessible inline empty/whitespace validation, focus on the input after errors, a 60-character limit and trimmed LR submission. Authentication and ownership enforcement remain at the existing tracking page/API. Validation: production build/TypeScript and lint passed. Reviewed desktop and 390px/320px mobile screenshots; tested keyboard submission, inline errors, preserved LR login return and direct sign-in. No browser errors or horizontal overflow. Local server remains at localhost:3000.

## Featured service cards matched to supplied reference

Rebuilt “Every load has a solution” with an orange eyebrow/rule and heading accent, outlined directory button, three rounded white cards, blue/coral/green service icons, photographic lower-right illustrations and a pale curved lower panel. Existing FTL/PTL/warehousing descriptions and service destinations are preserved. Hover/focus states and reduced-motion styling are included; tablet uses two columns and mobile stacks the cards.

Three illustrative assets were generated separately with the built-in image_gen tool and copied into public/media/services. Exact prompts, saved paths and provenance are in public/media/services/ASSETS.md. Responsive lazy-loaded Next Image delivery is used.

Validation: production build/TypeScript and lint passed. Images loaded and no horizontal overflow at 1440px, 820px, 390px and 320px. Desktop/mobile screenshots reviewed. All three service-card destinations and Explore all services passed browser checks with no page errors. Local server remains at localhost:3000.

## Tracking section matched to dashboard reference

Updated the homepage tracking card to the supplied screenshot: blue badge, navy/blue two-line headline with orange underline, branded truck/warehouse illustration, prominent LR label, large input and blue gradient action. The footer uses four pale-blue icon tiles. The right-side help link opens the enquiry form, and an explicit login link preserves the tracking return destination.

The wording describes latest recorded status rather than claiming unconfigured live GPS. Existing login and ownership enforcement, inline validation and LR return handling are retained. The new image was created with built-in image_gen; saved asset and full prompt are documented in public/media/tracking/ASSETS.md.

Validation: production build/TypeScript and lint passed. Reviewed 1440px desktop, 820px tablet, 390px and 320px mobile layouts. Image loading, empty input feedback, keyboard submission, trimmed LR login return, direct login and help navigation passed; no horizontal overflow or browser page errors. Local app is running on localhost:3000.

## Partner and network overview matched to reference

Replaced the older partner/network block with a dedicated PartnerNetwork component. The left column has orange eyebrow text, navy heading with blue confidence highlight and orange underline, three benefit rows with blue icon tiles/dividers, and a branded convoy/warehouse illustration. The right column uses a rounded pale-blue network card, three route rows with orange icons and an orange Explore our network action. Existing serviceability and quotation wording is retained.

The decorative image was generated with built-in image_gen and copied to public/media/network/saran-fleet.png. Full prompt and provenance are in public/media/network/ASSETS.md; the image is illustrative, not documentary fleet evidence. Responsive Next Image delivery is used.

Validation: production build/TypeScript and lint passed. Reviewed 1440px desktop, 820px tablet, 390px and 320px mobile screenshots; image loads and no horizontal or text overflow. Explore our network opens the existing /network page correctly. No browser page errors. Local production server is running at localhost:3000.

## Four-step shipment section matched to reference

Replaced the old numbered text block with ShipmentSteps: pale-blue background and subtle wave, orange eyebrow and final punctuation, four oversized 01–04 numbers, blue/orange vector icons, navy step headings and fine column dividers. Original process wording is preserved in a semantic ordered list. Desktop shows four columns, tablet two, and mobile a vertical list with horizontal separators. Icons and background are code-native SVG/CSS, so no new raster assets or generation dependency is needed.

Validation: production build/TypeScript and lint passed. Desktop, tablet, 390px and 320px mobile screenshots reviewed. Four-step content, expected responsive column counts and text visibility checked; no text/page overflow or browser errors. Local production server remains available at localhost:3000.

## Fleet and industries cards matched to reference

Replaced the plain fleet/industries columns with CapacityIndustries: two rounded white cards, orange eyebrow labels, navy headings with blue cargo/commerce highlights, curved pale-blue background accents, branded truck imagery and a warehouse/carton scene. Fleet uses an outlined action; industries uses an orange action. Existing descriptions and /fleet, /industries destinations are retained. Cards stack on mobile with space reserved for imagery below content.

Both illustrative images were generated with built-in image_gen and saved in public/media/capacity. Full prompts, saved paths and provenance are in public/media/capacity/ASSETS.md. Next Image provides responsive optimized delivery.

Validation: production build/TypeScript and lint passed. Desktop, tablet, 390px and 320px mobile screenshots reviewed. Both images load; both buttons reach their intended pages. No text/page overflow or browser errors. Local production server remains available on localhost:3000.

## Footer matched to logistics reference

Replaced the shared public footer with a deep-teal layout, subtle generated highway/truck background, white/orange vector wordmark, orange column underlines, four desktop columns and a policy/copyright bar. Added the reference-supplied contact@saranspeedways.com mailto link and direct enquiry link. Retained service, company, FAQ, customer support, login, admin and employee destinations; copyright uses the current year. Mobile groups the brand, services/company and help links into readable rows.

The background is illustrative and generated using built-in image_gen. Asset path and exact prompt are documented in public/media/footer/ASSETS.md. The wordmark/icon is code-native SVG/text and the image is delivered through Next Image.

Validation: production build/TypeScript and lint passed. Desktop, tablet, 390px and 320px mobile screenshots reviewed; no overflow or browser errors. All 27 internal footer destinations returned successful responses, supplied email href matched, enquiry navigation and tracking/admin/employee login redirects passed. Local production server remains at localhost:3000.

## FAQ and contact reference refresh — 2026-12-16

- Replaced the homepage FAQ/contact layout with a pale blue two-column section matching the supplied FAQ reference: orange eyebrow, blue highlighted heading with swoosh, icon accordions, branded truck/highway artwork, and a warehouse-backed blue contact/newsletter card.
- Kept published database FAQ content, with fallback questions when none are published. Native exclusive accordions support keyboard interaction; the first question is initially expanded.
- Added a newsletter client form connected to the existing newsletter API, with inline validation, pending/disabled state, success and error feedback. This saves subscribers; sending campaigns remains outside this UI change.
- Contact action opens `/contact#enquiry`. Added generated image provenance and exact prompt in `public/media/faq/ASSETS.md`.
- Validation: production build, TypeScript compilation and ESLint passed. Browser checks at 1440, 820, 390 and 320 pixels passed without horizontal overflow. Reviewed desktop/mobile screenshots in `artifacts/faq-*.png`. Verified accordion mouse/keyboard behavior, empty-email validation, a real subscription persisted to PostgreSQL, simulated API error feedback, and contact navigation. Temporary subscriber removed after verification; no browser runtime errors observed.

## Final quotation banner refresh — 2026-12-16

- Replaced the plain final homepage call-to-action with the supplied reference's light blue full-width design, sweeping background curves, orange eyebrow accent, navy heading with blue/orange highlighted ending, branded truck visual and orange quotation action with a truck icon.
- Reused the existing generated fleet illustration (`public/media/capacity/fleet.png`); provenance and prompt remain in that directory's ASSETS.md. No new image generation was needed.
- Responsive three-column desktop layout becomes a compact tablet arrangement and stacked mobile layout. Added keyboard focus treatment and reduced-motion support for the button's hover effect.
- Preserved the `/quote` action and its existing customer sign-in flow.
- Validation: production build (including TypeScript) and ESLint passed. Browser layouts at 1920, 1440, 820, 390 and 320 pixels had no horizontal overflow. Reviewed desktop/mobile screenshots (`artifacts/quotation-banner-*.png`). Keyboard activation reached `/customer/login`; no browser runtime errors. Initial test expected a generic login callback URL, then was corrected to assert the application's existing customer-login route.

## Homepage header and hero reference refresh — 2026-12-16

- Restyled the homepage masthead to match the supplied light blue/orange reference: floating rounded white navigation, a navy/orange SVG truck wordmark, Home underline, Services chevron, Login icon/divider, and orange Enquiry action.
- Updated the hero with large navy/blue typography, orange swoosh, icon buttons, coordination badge and a full-width pickup/line-haul/delivery strip. Kept the existing HD moving-truck footage and its playback/reduced-motion behavior; no new image assets were generated.
- Preserved quotation, booking, login and enquiry destinations. Public header uses the new wordmark; the portal's existing Logo default remains unchanged.
- Replaced the previous cinematic CSS block rather than adding another competing masthead layer. Tablet/mobile stack the copy, video and journey strip to keep the text readable.
- Validation: production build/TypeScript and ESLint passed. Browser checks at 1692, 1440, 1024, 820, 390 and 320 pixels found no horizontal overflow or content/journey overlap. Reviewed desktop/tablet/mobile captures in `artifacts/masthead-*.png`. Verified actual video time advancement, pause/resume (including mobile), reduced-motion pause, keyboard Services menu, mobile Login and desktop Enquiry navigation; no browser runtime errors.

## About, Services and Contact redesign — 2026-12-16

- Extended the homepage's rounded white navigation, blue/orange palette, spacious typography, illustrated hero treatment and consistent CTA styling to `/about`, `/services`, all 14 service detail routes, and `/contact`.
- Added a complete About page with company/service overview, mission, vision, four operating principles, industry needs, shipment process, customer-portal features and enquiry preparation. Published About CMS content is retained as a company note when present. No invented establishment date, leadership biography, fleet count or performance statistics were added.
- Grouped the service catalogue into road freight, pickup/delivery and business logistics. Wrote distinct descriptions, suitable use cases, preparation requirements and coordination details for all 14 services; related services stay within the same category. The featured-services action now jumps to the catalogue when used on that page.
- Rebuilt Contact with enquiry/support/network channels, a responsive form, next-step explanations and exclusive FAQ accordions. The form uses the existing `/api/contact` persistence endpoint, with field-specific validation/focus, disabled pending state, failure feedback that retains input and success/reset behavior. No outbound email integration was added.
- Added current-page navigation markers, an all-services menu destination and automatic menu closing after selection. Reused existing illustrative assets and their documented provenance; no new image generation.
- Validation: production build/TypeScript and ESLint passed. Checked About, Services, Contact, FTL and Warehousing layouts at 1440, 820, 390 and 320 pixels without horizontal overflow. All 14 detail routes returned 200. Verified active navigation, mobile menu close/navigation, empty form validation/focus, simulated server failure, actual enquiry persistence and reset, and keyboard FAQ behavior. Temporary test enquiry deleted after verification. An initial alert assertion also matched Next's route announcer; scoping it to the form resolved the test-selector issue. Reviewed screenshots in `artifacts/`.

## Content separation correction — 2026-12-16

- Clarified user intent: reuse the homepage's visual styling only; keep each page's own subject matter and avoid repeating homepage sections.
- About now contains its introduction, company overview, mission, vision, values and any published About CMS note. Removed the homepage services, industry promotion, shipment steps, portal feature promotion, enquiry-preparation section and quotation banner from About.
- Removed the repeated homepage featured-services, shipment steps and quotation banner from the Services catalogue. Kept the 14-service catalogue, categories and service-selection information.
- Removed homepage shipment steps/quotation banner and generic portal/support promotions from service detail pages. Retained each service's overview, suitability, preparation requirements and related services.
- Kept Contact's own enquiry form, contact channels and enquiry-specific content. Homepage content and shared visual styling are unchanged.
- Validation: production build/TypeScript and ESLint passed. Browser checks at 1440 and 390 pixels confirmed no homepage sections on About, Services, service details or Contact, with required page content present and no horizontal overflow. Confirmed homepage sections remain on `/`; no browser runtime errors.

## Fleet and Network UI refresh — 2026-12-16

- Added dedicated `/fleet` and `/network` pages using the shared blue/orange visual style and rounded header. Kept the content specific to those pages; no homepage service, journey, FAQ or quotation sections were copied.
- Fleet presents the existing light/medium/heavy/dedicated capacity categories as illustrated cards, with load/dimension/access/schedule considerations and a capacity enquiry action. Illustrations are schematic SVGs; no invented payload figures or fleet counts were added.
- Network presents local/regional/interstate route coordination, a serviceability enquiry diagram and active branch contacts. Existing published CMS content and active branch information remain available; if no active branches exist, a location enquiry card appears. Coverage is confirmed by the team rather than shown as a fabricated map or instant availability result.
- Reused existing generated hero assets and their provenance notes. No new image generation or data mutations.
- Validation: production build/TypeScript and ESLint passed. Reviewed desktop/mobile screenshots and verified 1440, 820, 390 and 320 pixel layouts without horizontal overflow. Checked page-specific content, active navigation, mobile menu routing/closing, four fleet categories, active branch count against the database, capacity login destination and serviceability enquiry link. No browser runtime errors.

## Customer tracking-only access and admin account management — 2026-12-16

- Latest user requirements supersede the earlier customer dashboard/booking workflows: customer sign-in now returns to the home page tracking section. Admin and staff sign-in go to their respective dashboards, selected from the persisted account role on the server. A full navigation after sign-in preserves the tracking section anchor and refreshes authenticated state.
- Added home-page shipment results (route, status, expected delivery when recorded, timestamped events and sharing). Legacy tracking URLs preserve the LR through sign-in. Only the owning customer can view a shipment; no public tracking or customer access to operational APIs, invoices or dashboards. Legacy customer dashboard paths redirect home. Public booking/quotation actions now open the contact enquiry form.
- Added signed-in navigation and sign-out, while retaining the established homepage design. Updated default FAQs and relevant public text to match the new workflow. Database FAQ updates matched only the unchanged seeded answers.
- Admin dashboard includes employee creation, customer tracking accounts and operations/report shortcuts, alongside persisted booking and financial metrics. All 30 admin module pages returned HTTP 200 in a read-only check.
- Admins can generate employee credentials, choose role and optional branch (required for branch managers), copy the generated credentials, reset employee passwords and update/deactivate access. Passwords use cryptographic random generation and bcrypt storage; plaintext credentials are returned once with no-store responses, never written to audit logs. Access changes and password resets revoke existing sessions. Only super administrators can manage administrator privileges. Invalid/inactive branch assignment and duplicate emails return actionable errors. Self access editing remains blocked and is presented read-only.
- Admin-created customer accounts have tracking-only permissions regardless of submitted role. Staff links shipments to the customer account when creating bookings. Employee dashboards remain scoped to the assigned role; a DRIVER login must be linked to the driver record through the existing Drivers module.
- Validation: production build/TypeScript, lint and 33 unit tests passed. Four API workflow tests cover staff-managed booking through delivery and payment, customer isolation, portal redirects, stock/driver operations and employee account creation/reset/revocation. Two browser tests cover actual customer home tracking and admin-created employee login; screenshots are in `artifacts/customer-home-tracking-*.png`, `admin-dashboard-access.png` and `employee-accountant-dashboard.png`. Test fixtures are deleted by exact invocation-specific identifiers.
- Live GPS, Google/Apple OAuth, SMS and email recovery still depend on provider setup. The user's term “RXG” is not identified; clarification was requested while completing the independent portal work. No unknown integration is claimed as configured.
- Final verification: all 6 browser/API end-to-end tests passed on the final production build. Signed-in home layouts passed at 1440, 1280, 1024, 820, 390 and 320 pixels. Added an earlier compact-menu breakpoint for authenticated navigation after the 1280px check exposed overflow. Final server runs at http://localhost:3000.

## Public Vercel error recovery — 2026-12-16

- Reproduced the public deployment's HTTP 500 at `https://saran-speed-ways.vercel.app/`; `/login` and `/api/auth/providers` returned 200. The auth providers response incorrectly advertised `http://localhost:3000` callback URLs.
- User explicitly requested code-only changes and declined browser/dashboard inspection. No Vercel settings, cloud database, or credentials were inspected or changed. The underlying production database error is not confirmed from private logs.
- Added narrow optional-public-read handling for absent DATABASE_URL, Prisma initialization/connectivity failures and missing CMS tables. Existing default homepage/About/Fleet/Network content renders, while unavailable testimonials/branches are omitted. Unexpected errors propagate, and private authorization/APIs keep their existing failure behavior. Logs include only source labels and safe error codes.
- Added a trusted site-origin resolver using Vercel-provided domains when NEXTAUTH_URL is missing or points at localhost. Explicit custom domains and local development are preserved. NextAuth, origin checks, metadata, sitemap/robots and recovery links share the resolved origin. No request Host header is trusted to select the canonical origin.
- Changed the generic error screen copy to identify a server problem instead of blaming the visitor's connection. Added deployment instructions explaining hosted PostgreSQL, migration/seed requirements and the boundary between a readable public site and working operational features.
- Validation: production build/TypeScript, 44 unit tests and all 6 browser/API regression tests passed. `scripts/deployment-smoke.mjs` verified nine public routes each with missing and unreachable database settings, verified corrected NextAuth provider URLs under simulated Vercel configuration, and verified private APIs still require authentication and reject untrusted origins. Local build initially ran out of disk space; only the project's generated `.next/cache` was removed before the successful rebuild.
