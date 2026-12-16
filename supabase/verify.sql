-- Read-only deployment checks. Does not return passwords or private customer records.
SELECT count(*) AS application_tables,
       count(*) FILTER (WHERE rowsecurity) AS rls_protected_tables
FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations';

SELECT migration_name, finished_at IS NOT NULL AS applied
FROM public._prisma_migrations ORDER BY migration_name;

SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND grantee IN ('anon', 'authenticated');

SELECT count(*) AS active_admins
FROM public."User" WHERE role IN ('SUPER_ADMIN', 'ADMIN') AND active;
