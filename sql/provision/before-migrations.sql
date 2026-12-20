-- Owner-run provisioning, step 1 of 3, on the owner-approved SEOTAKATAK PostgreSQL only.
-- Migrations 0001..0005 revoke/grant against the Supabase role names anon,
-- authenticated and service_role. A plain Coolify PostgreSQL does not have them,
-- so create them as NOLOGIN placeholders. Idempotent; grants nothing.
do $roles$
begin
 if not exists (select 1 from pg_catalog.pg_roles where rolname='anon') then
  create role anon nologin;
 end if;
 if not exists (select 1 from pg_catalog.pg_roles where rolname='authenticated') then
  create role authenticated nologin;
 end if;
 if not exists (select 1 from pg_catalog.pg_roles where rolname='service_role') then
  create role service_role nologin;
 end if;
end
$roles$;
