# SARAN SPEED WAYS

A working Next.js / PostgreSQL transport operations application. **This is a substantial initial implementation, not the complete production-ready platform described in the master specification.** See `DEVELOPMENT_PROGRESS.md` for the tested scope and remaining requirements.

## Run locally

Node 22+, PostgreSQL 16+ recommended. This workspace was tested with Node 22.15 and PostgreSQL 18.

```sh
npm ci
cp .env.example .env
# Set DATABASE_URL, NEXTAUTH_URL, NEXTAUTH_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD.
# Generate a secret with: openssl rand -hex 32
npm run db:migrate
node --env-file=.env node_modules/tsx/dist/cli.mjs prisma/seed.ts
npm run dev
```

Open http://localhost:3000. `/register` creates a customer account; `/login` accepts both customer and employee accounts. Customers go to `/#shipment-tracking`; admin and employee accounts go to their respective dashboards. Customers cannot access the portal or operational APIs. The seed creates the initial super administrator using environment variables; it never prints or hardcodes a production password.

### This workspace

An isolated local PostgreSQL cluster was created in `postgres-data`, listening only on `127.0.0.1:5433`. Connection settings and a generated local administrator password are in the ignored, owner-readable `.env` file. This local cluster uses trust authentication and **must not be exposed or reused for production**.

```sh
/opt/homebrew/opt/postgresql@18/bin/pg_ctl -D postgres-data -l /tmp/saran-postgres.log -o '-p 5433 -h 127.0.0.1' start
# Stop it when no longer needed:
/opt/homebrew/opt/postgresql@18/bin/pg_ctl -D postgres-data stop
```

## Main workflows

1. Customers register or receive an admin-created tracking account. Public enquiries go to the contact form. Staff creates bookings with pickup, delivery and goods details, assigning the correct customer account.
2. Operations staff opens the booking, confirms it, and receives a generated LR number.
3. Fleet staff creates vehicles and drivers. A super administrator creates a DRIVER user; the Drivers screen links the login to a driver record through `/api/operations`.
4. Operations assigns an available vehicle and driver. Assignments use serializable transactions and validate driver licence expiry.
5. Assigned drivers or operations staff update the allowed shipment statuses. Delivery requires a receiver name and typed acknowledgement. Completion releases vehicle and driver availability.
6. Authorized staff download LR, invoice and delivery acknowledgement PDFs from booking details. Customers can only track their shipments on the home page. Tracking requires a valid login. Customers can view only their own shipments; staff access follows shipment permissions and booking scope. Anonymous API requests return 401 and other-customer shipment requests return 404.
7. Accountants issue invoices and record cash/bank/credit payments. Overpayments are rejected and partial payment status updates atomically.
8. Staff records quotation requests and the customer’s response. Accepted quotations can be converted to bookings by authorized staff.
9. Staff manages support tickets and replies. Customers contact the team through the public enquiry form.
10. Admins create and edit public content, blogs, FAQs and testimonials. Published records appear on the public website; draft records remain private.

## Architecture

- Next.js App Router, React, TypeScript, Tailwind, Lucide, React Hook Form, Zod.
- Radix Slot / CVA button component following shadcn conventions.
- Auth.js/NextAuth credentials provider with bcrypt, expiring JWT sessions and database checks for active status, role and session version on every protected request.
- Prisma and PostgreSQL with committed SQL migrations. Monetary columns use decimal types.
- Central authorization in `src/lib/data.ts`, role permissions in `src/lib/permissions.ts`, state transitions in the same permission module.
- Typed resource schemas and shared create/edit forms avoid duplicating basic management screens.
- PDF generation with pdf-lib; CSV exports escape spreadsheet formula injection prefixes.
- Rate limiting is persisted in PostgreSQL. Deploy behind a trusted proxy that overwrites forwarded-IP headers; client-supplied proxy headers must not reach the app unchanged.
- Same-origin checks protect state-changing API calls; Auth.js handles its own auth CSRF tokens.
- HTML content is rendered as text, not untrusted HTML. Uploads are not enabled until a private storage implementation is completed.

## Database and demo data

```sh
npm run db:migrate
node --env-file=.env node_modules/tsx/dist/cli.mjs prisma/seed.ts
```

Optional explicit demonstration data: set `SEED_DEMO=true` and a unique `DEMO_PASSWORD` (12+ characters), then seed. This adds `customer@example.test`, a demo branch, vehicle, driver, route, booking, shipment, tracking and invoice. Booking references carry `DEMO`; `LR-DEMO-001` is the demo tracking number (login required). The default seed does not create business transactions or inflate statistics. Existing account passwords are not overwritten by re-seeding.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npx prisma validate
npm run build
# With the local server running, on a development database only:
npm run test:e2e
node --env-file=.env node_modules/tsx/dist/cli.mjs scripts/clean-test-data.ts
```

The Playwright API workflow tests create uniquely named TEST accounts and business records. Never run it against a production database. The cleanup script removes only TEST-named accounts on example.test and their related workflow data, plus TEST-prefixed vehicles. Browser screenshots can be regenerated with `node scripts/visual-check.mjs`; install a compatible Playwright browser or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

The build uses supported Webpack mode because this environment rejected Turbopack's CSS worker socket. Prisma 6's transitive `effect` and `deepmerge-ts` packages are overridden to patched versions; migrations, generation and build are verified after the override.

## External integrations

No external credentials were supplied. No remote integration is represented as tested or live.

- **Razorpay:** server-side order creation and signature verification are implemented at `/api/payments/razorpay`; `/api/webhooks/razorpay` checks the raw-body webhook signature, retrieves the authoritative order and records captured INR payments idempotently. Set the three Razorpay variables. Complete browser Checkout, refund/reconciliation workflows and provider sandbox tests before enabling real online payments. Manual bank/cash payment recording already works.
- **Email:** a configurable bearer-authenticated JSON provider adapter is used for password reset. Configure `EMAIL_API_URL`, `EMAIL_API_KEY`, `EMAIL_FROM`. Provider payload is `{from,to,subject,text}`. Missing configuration returns a clear 503 setup state. Delivery has not been externally tested.
- **Google Maps/Directions, GPS, SMS, WhatsApp, S3/Cloudinary:** environment placeholders and setup-state UI are present. Their adapters, upload handling and end-to-end integrations are not implemented yet. Tracking never invents GPS positions.
- In-app booking, tracking, invoice and payment notifications persist immediately. External notification jobs/retries and delivery logs still need implementation.

## Deployment

1. Provision managed PostgreSQL with TLS, backups and a dedicated application user. Use connection pooling appropriate for serverless execution.
2. Import the project into Vercel. Set environment variables in Vercel; never commit `.env`. Use the production HTTPS URL for `NEXTAUTH_URL` and a new random `NEXTAUTH_SECRET`.
3. Run `npm ci`, `npx prisma migrate deploy` in a controlled release step, then `npm run build`. Build does not run migrations automatically.
4. Run the environment-driven administrator seed once through a trusted administrative environment. Remove seed credentials from the runtime after setup.
5. Complete the outstanding requirements in `DEVELOPMENT_PROGRESS.md`, provide approved company/legal content and test external integrations in sandbox environments.
6. Test backup restoration, access isolation, logging, monitoring, throttling and payment reconciliation before business launch.

### Vercel runtime configuration

For the public deployment, configure `NEXTAUTH_URL=https://saranspeedways.in`, a generated `NEXTAUTH_SECRET`, and a hosted PostgreSQL `DATABASE_URL`. A connection to `localhost` or `127.0.0.1` points at the hosting container, not this development machine. Do not copy the local database URL or local administrator password into a public file.

When Vercel exposes its system variables, missing/localhost auth URLs are corrected in server code using the production domain (`VERCEL_PROJECT_PRODUCTION_URL`) or the preview deployment (`VERCEL_URL`). Explicit custom domains are preserved. Request Host headers are not used to choose the trusted production origin. Authentication, metadata and password-recovery links use the canonical origin. API form submissions always accept the exact business origins `https://saranspeedways.in` and `https://www.saranspeedways.in`, including on Hostinger when older auth configuration remains. They also accept the configured canonical origin and exact deployment/project domains from Vercel. Add other website aliases to `ALLOWED_ORIGINS` as comma-separated full origins. Arbitrary hosts, lookalike domains and other Vercel projects remain blocked. Local/LAN same-origin URLs are supported in development.

### Fare estimates

- Public calculator: `/#estimate-fare` and `/quote`. The vehicle/service field opens a popup containing all 14 advertised services plus standard transport. Initial transport rates are **₹10/km**, with base fare, minimum fare, loading, unloading and tax set to zero. Service choices and rates come from admin fare settings; warehousing/storage and other service-specific charges require a separate quotation.
- Administrators and super administrators manage rates at `/admin/fare-settings`. Save vehicle/service rates, base/minimum fares, handling charges, tax percentage and availability. Saved settings live in the existing `SystemSetting` table; no migration or environment change is required. Each save is recorded in the audit log.
- Older saved settings receive missing service options while retaining existing prices and availability, up to the 30-rate limit. Saving from the admin form records the catalogue version, so subsequent removals stay removed.
- Estimates are calculated on the server using the latest saved settings for every request. Client-supplied prices/totals are ignored. Transport charge is `max(base + distance × rate, minimum fare)`. Selected handling fees and saved route toll are added; configured tax applies to the subtotal. Line items round to paise before summing. These settings do not change existing quotations or invoices.
- Maintain directional route distances (km) and tolls (₹) in `/admin/routes`. Active routes appear in the calculator. For other journeys customers enter one-way road distance; toll is excluded and must be confirmed separately. This is not a live maps/directions integration.
- The result shows every charge and can be included in a contact enquiry. It is an estimate, not a confirmed booking. Parking, waiting, insurance and special handling are excluded.

Optional public content reads tolerate missing database configuration, connection failures and unapplied CMS tables, using the existing built-in page copy. Server logs record safe diagnostic codes without connection strings. This keeps the marketing website readable; it does **not** create a production database or enable login, tracking, enquiries and admin operations without a working database and migrations. Private data and mutations remain protected and fail when their backing database is unavailable.

To reproduce deployment failures locally after building, run `node --env-file=.env scripts/deployment-smoke.mjs`. It starts temporary local servers with missing/unreachable database settings and simulated Vercel domains; it does not change environment files or cloud settings.

After configuring the hosted database, apply `npx prisma migrate deploy` and run the administrator seed from a trusted environment using the production database credentials. Database contents and users are not transferred by pushing the Git repository.

## Content

The homepage stock photograph is served from Unsplash and is illustrative, not a representation of owned fleet assets. Replace it with licensed company photography for launch. Company statistics, testimonials, partner logos, branch coverage and leadership claims are not fabricated. Unavailable legal policies are visibly marked as awaiting publication.

## December 16 redesign and portal separation

- Public website uses a light-blue, coral and sage palette, locally hosted **Plus Jakarta Sans** (SIL Open Font License in `public/fonts/OFL.txt`). This is an open-source font with a similar rounded feel, not a claim to use PayPal's proprietary font.
- Original animated SVG truck, moving road/wheels/clouds, decorative service ticker and gentle scroll motion. Truck motion can be paused; system reduced-motion preferences disable animations.
- Customer login: `/login` (also `/customer/login`). Successful login opens `/#shipment-tracking`; legacy `/customer/*` dashboard URLs redirect home. There is no customer dashboard.
- Administrator portal: `/admin` and `/admin/login` (ADMIN and SUPER_ADMIN).
- Employee/driver portal: `/employee` and `/employee/login`.
- Shared module implementations are internally rewritten by `src/proxy.ts`. Server-side layouts and APIs enforce actual user roles; routing is not the authorization layer. Legacy `/portal` links redirect to the proper portal.
- Administrators create employee accounts at `/admin/employees/new`, receive a cryptographically generated password once, and can copy credentials, reset passwords, assign a role/branch, or deactivate access. Password reset/access changes revoke existing sessions. Only SUPER_ADMIN can create or change administrator privileges. Employee logins use `/employee/login`. Customer tracking accounts can be created at `/admin/customers/new`.
- Home tracking results and staff booking details include **Share tracking**: native device sharing when supported, otherwise clipboard copy. Shared links require login and return the authorized account to the requested shipment. They do not grant access to another customer’s shipment. No PayPal payment integration was requested or added.

### Enable customer login providers

Email/password continues to work. Provider buttons clearly show setup pending while credentials are absent. No real Google/Apple OAuth or SMS delivery has been tested without your provider accounts.

**Google:** create an OAuth web application and configure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Authorized callback: `https://YOUR_DOMAIN/api/auth/callback/google`. For local Google testing, separately allow `http://localhost:3000/api/auth/callback/google` in the Google application.

**Apple:** configure a Sign in with Apple Service ID as `APPLE_CLIENT_ID` and its signed client-secret JWT as `APPLE_CLIENT_SECRET`. Configure `https://YOUR_DOMAIN/api/auth/callback/apple` as the return URL. Use a verified HTTPS domain and rotate the expiring Apple client-secret JWT before expiry.

**Mobile:** configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_VERIFY_SERVICE_SID`. Numbers must use E.164 international format. OTP issuance and verification happen server-side, with phone/IP attempt limits. No development bypass or hardcoded OTP exists. Trial service restrictions and message charges are controlled by your Twilio account.

New provider identities create CUSTOMER accounts only. Existing password accounts are not silently merged by matching email. Provider subject mappings are persisted in `LoginIdentity`; changing a profile phone number does not change its verified login identity. Provider account linking after login is not implemented.

Reference documentation: [NextAuth OAuth](https://next-auth.js.org/configuration/providers/oauth), [Twilio Verify](https://www.twilio.com/docs/verify/api).

### Real moving-truck hero

The current hero uses actual filmed footage rather than the previous SVG illustration. `public/media/truck-driving.mp4` is a locally served, silent 6.2-second loop; `truck-driving-poster.jpg` provides the real-truck still image before playback or when motion is reduced. Play/pause and offscreen/background pausing are supported. Stock footage source and license are recorded in `public/media/CREDITS.md`; this is not a representation of company-owned fleet. Browser verification script: `scripts/real-truck-check.mjs` (set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if needed).
