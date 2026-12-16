# SARAN SPEED WAYS — Supabase database

Target project: `ieuqpistcsamyolocpnj` (West EU / Ireland).

The application runs on Vercel. Supabase hosts its PostgreSQL database. NextAuth
continues to authenticate application users stored in `public."User"`; these are
not Supabase Auth users. The existing server checks account status, session
version, roles, and shipment ownership on protected requests.

## Initial schema

`bootstrap.sql` combines the committed Prisma migrations in one transaction and
records their exact SHA-256 checksums in `_prisma_migrations`. It refuses to run
if the public schema already contains tables. Do not use it to overwrite or
reset an existing database.

Regenerate with `node scripts/build-supabase-bootstrap.mjs`. Run the entire file
once in the intended Supabase project's SQL Editor as `postgres`.

The result is 46 application tables plus Prisma's migration ledger. All have
Row Level Security enabled. `anon` and `authenticated` have no table privileges
or policies. Database access is server-side; never put a database password or
service-role key into a `NEXT_PUBLIC_*` variable, frontend bundle, or APK.

Run `verify.sql` after deployment. Expected: 46 application tables, 46 protected
application tables, four applied migrations, no anon/authenticated grants.
An empty deployment has zero administrator accounts until separately seeded.

## Connect the existing application

The project's **Connect → Direct → Session pooler** screen confirmed the host
`aws-1-eu-west-1.pooler.supabase.com`, user
`postgres.ieuqpistcsamyolocpnj`, database `postgres`, and port `5432`.

1. Copy `supabase/env.example` to the private, git-ignored `.env.supabase` file.
2. Add the database password there and run `npm run db:connect:supabase`.
   The script checks a TLS connection before updating `.env`, and keeps an
   owner-readable backup. It does not change tables or accounts.
3. Restart the development server. Run `npm run db:connect:supabase -- --check`
   for a read-only connection check.

On December 16, 2026 the initial bootstrap was applied to the empty project in
one transaction. All four migrations are applied, 46 application tables plus
Prisma's ledger have RLS enabled, and a testing super administrator was seeded.
No demonstration shipment or payment data was seeded. The local application
connects to this hosted database; the testing account is therefore a real account
in that database, not a production-independent mock.

Testing credentials stay in the ignored `.env` and `artifacts/local-test-login.txt`
files. Never commit these files. Use fresh production credentials and revoke
any testing access before opening the production site to users.

For a later Vercel deployment:

- Vercel `DATABASE_URL`: transaction pooler, port **6543**, with
  `pgbouncer=true&connection_limit=1&pool_timeout=20&sslmode=require`.
- Migrations: session pooler, port **5432**, with `sslmode=require`.
- Vercel `NEXTAUTH_URL`: `https://saran-speed-ways.vercel.app`.
- Vercel `NEXTAUTH_SECRET`: a new, securely generated production value.

This repository uses Prisma 6. For migration commands, supply the session URL
as `DATABASE_URL` through a private environment file. The schema does not require
a separate `DIRECT_URL` environment variable.

For example, create a private, git-ignored `.env.production-db` containing the session
connection `DATABASE_URL`, production auth URL/secret, and the administrator
email/password for the initial seed. Keep `SEED_DEMO=false`. Then:

```sh
node --env-file=.env.production-db node_modules/prisma/build/index.js migrate status
node --env-file=.env.production-db node_modules/prisma/build/index.js migrate deploy
node --env-file=.env.production-db node_modules/tsx/dist/cli.mjs prisma/seed.ts
```

The seed creates the initial super administrator and three standard FAQs. It
does not reset an existing account's password. Never reuse the local development
admin password or copy demonstration transactions into production.

After setting the Vercel environment, redeploy the web application and verify
customer registration/login, employee/admin login, and shipment isolation.
Deploying the database alone does not update Vercel's environment or release
new web routes. The interrupted Android/mobile work is separate from this task.

## Storage and notifications

The current application generates PDFs server-side and does not implement file
uploads to Supabase Storage. No public bucket is needed. In-app notifications
are stored in the `Notification` table. Firebase push delivery, SMS, email,
payments, and other provider integrations require their own configuration.

## Validation

The full bootstrap was executed on an isolated PostgreSQL 18 database, followed
by `verify.sql` and Prisma `migrate status`. All four migrations were recognized
as applied and all 46 application tables had RLS enabled. Live bootstrap deployment also completed with 47 protected tables. Prisma
`migrate diff` also reported no difference between the tested database and the
application models; an anonymous read of `User` correctly failed with permission
denied. The temporary validation database was stopped after the checks.

References: [Supabase with Prisma](https://supabase.com/docs/guides/database/prisma),
[Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security).

## People and Sharing

Administrators open `/admin/employees` from **People and Sharing** in the sidebar
or dashboard. **Add person** creates an account with a server-generated random
password and the selected role/branch. Passwords are shown only in that response
and stored only as bcrypt hashes in the database. Copy credentials or use
**Share invitation** to choose a sharing app; unsupported browsers fall back to
copy. No message is automatically sent. The invitation uses the current site's
origin, so it will use the production domain after deployment.

Open a person to change role/branch, deactivate access or reset a password.
Resetting or changing access revokes existing sessions. Only super administrators
can manage administrator accounts. Employees cannot access account management.
Users can change their generated password in **My profile**; this is not an
expiring invitation or a forced first-login password-change flow.

Run `node --env-file=.env scripts/smoke-people.mjs` against the running local app
to verify admin login, account creation, employee authorization, password reset
and deactivation. It removes only the test account it creates.
