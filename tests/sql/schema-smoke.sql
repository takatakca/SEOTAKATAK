begin;
do $$
declare
 tenant uuid := '7d87a2c9-fb84-474a-8ccc-43d6fe47605c';
 site uuid := '7d87a2c9-fb84-474a-8ccc-43d6fe47605e';
 brief_id uuid := '7d87a2c9-fb84-474a-8ccc-43d6fe47605f';
begin
 insert into public.seo_sites(id,tenant_id,domain,niche,market) values(site,tenant,'ci-example.test','SEO tests','Canada');
 insert into public.seo_briefs(id,tenant_id,site_id,keyword,angle) values(brief_id,tenant,site,'original SEO','Original research with cited primary evidence');
 begin
  update public.seo_briefs set status='approved' where id=brief_id;
  raise exception 'Approval without reviewer must fail';
 exception when check_violation then null;
 end;
 begin
  update public.seo_briefs set status='rejected',reviewed_by='reviewer',reviewed_at=now() where id=brief_id;
  raise exception 'Rejection without reason must fail';
 exception when check_violation then null;
 end;
 update public.seo_briefs set status='approved',reviewed_by='reviewer',reviewed_at=now(),review_note='Human editor checked primary sources' where id=brief_id;
 if not exists(select 1 from public.seo_briefs where id=brief_id and status='approved') then raise exception 'Approved brief missing'; end if;
 insert into public.seo_opportunities(tenant_id,site_id,keyword,source,clicks,impressions,position,priority) values(tenant,site,'real search','search_console',2,100,8,65);
 insert into public.seo_prospects(tenant_id,site_id,publication,url,relevance) values(tenant,site,'Journal','https://example.org/story','Relevant editorial opportunity');
 begin
  insert into public.seo_opportunities(tenant_id,site_id,keyword,source,clicks,impressions,position,priority) values('8d87a2c9-fb84-474a-8ccc-43d6fe47605d',site,'cross tenant','search_console',0,10,8,55);
  raise exception 'Cross-tenant insertion must fail';
 exception when foreign_key_violation then null;
 end;
 -- Invalid tenant/domain cannot create a deletion receipt.
 if exists(select 1 from public.seo_delete_site_with_receipt(
  '8d87a2c9-fb84-474a-8ccc-43d6fe47605d',site,'ci-example.test','tester'
 )) then raise exception 'Wrong tenant allowed deletion'; end if;
 if exists(select 1 from public.seo_delete_site_with_receipt(
  tenant,site,'incorrect.example','tester'
 )) then raise exception 'Wrong domain allowed deletion'; end if;
 if exists(select 1 from public.seo_site_deletion_receipts where site_id=site) then
  raise exception 'Invalid deletion emitted receipt';
 end if;
 if not exists(select 1 from public.seo_delete_site_with_receipt(
  tenant,site,'ci-example.test','tester'
 )) then raise exception 'Correct owned deletion must produce receipt'; end if;
 if not exists(select 1 from public.seo_site_deletion_receipts
  where tenant_id=tenant and site_id=site and opportunities_removed=1
   and prospects_removed=1 and briefs_removed=1 and actor_subject='tester') then
  raise exception 'Deletion receipt missing or child counts incorrect';
 end if;
 if exists(select 1 from public.seo_delete_site_with_receipt(
  tenant,site,'ci-example.test','tester'
 )) then raise exception 'Repeated deletion must not create another receipt'; end if;
 if exists(select 1 from public.seo_briefs where site_id=site) or exists(select 1 from public.seo_opportunities where site_id=site) or exists(select 1 from public.seo_prospects where site_id=site) then raise exception 'Cascade failed'; end if;
end $$;
-- Authenticated and anonymous frontend roles must have no direct SEO table access.
do $audit$
declare
 table_name text;
begin
 foreach table_name in array array['seo_sites','seo_opportunities','seo_prospects','seo_briefs','seo_site_deletion_receipts','seo_api_rate_buckets'] loop
  if not exists (
   select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
   where n.nspname='public' and c.relname=table_name and c.relrowsecurity
  ) then raise exception 'RLS disabled on %',table_name; end if;
  if has_table_privilege('anon','public.'||table_name,'SELECT') or
     has_table_privilege('anon','public.'||table_name,'INSERT') or
     has_table_privilege('authenticated','public.'||table_name,'SELECT') or
     has_table_privilege('authenticated','public.'||table_name,'UPDATE') then
   raise exception 'Browser role has direct privileges on %',table_name;
  end if;
 end loop;
 if has_function_privilege('anon','public.seo_delete_site_with_receipt(uuid,uuid,text,text)','EXECUTE') or
    has_function_privilege('authenticated','public.seo_delete_site_with_receipt(uuid,uuid,text,text)','EXECUTE') then
  raise exception 'Client can call privileged deletion RPC';
 end if;
 if has_function_privilege('anon','public.seo_consume_api_quota(uuid,text,text)','EXECUTE') or
    has_function_privilege('authenticated','public.seo_consume_api_quota(uuid,text,text)','EXECUTE') then
   raise exception 'Browser can call shared quota RPC';
 end if;
 if not has_function_privilege('service_role','public.seo_consume_api_quota(uuid,text,text)','EXECUTE') then
   raise exception 'Service role cannot call shared quota RPC';
 end if;
 if not has_function_privilege('service_role','public.seo_delete_site_with_receipt(uuid,uuid,text,text)','EXECUTE') then
  raise exception 'Service role cannot use deletion RPC';
 end if;
end $audit$;
do $quota_test$
declare
 tenant uuid:='7d87a2c9-fb84-474a-8ccc-43d6fe47605c';
 other uuid:='8d87a2c9-fb84-474a-8ccc-43d6fe47605d';
 accepted boolean;
 retry integer;
 k integer;
begin
 for k in 1..8 loop
  select q.allowed,q.retry_after into accepted,retry
   from public.seo_consume_api_quota(tenant,'gsc-sync-user','import') q;
  if not accepted or retry<>0 then raise exception 'GSC request should pass'; end if;
 end loop;
 select q.allowed,q.retry_after into accepted,retry
  from public.seo_consume_api_quota(tenant,'gsc-sync-user','import') q;
 if accepted or retry<1 or retry>60 then raise exception 'Shared limit did not reject'; end if;
 select q.allowed,q.retry_after into accepted,retry
  from public.seo_consume_api_quota(other,'gsc-sync-user','import') q;
 if not accepted then raise exception 'Second tenant must be isolated'; end if;
 select q.allowed,q.retry_after into accepted,retry
  from public.seo_consume_api_quota(tenant,'different-user','import') q;
 if not accepted then raise exception 'Second actor must be isolated'; end if;
 if exists(select 1 from public.seo_api_rate_buckets
  where subject_hash='gsc-sync-user') then
  raise exception 'Quota must not store plaintext actors';
 end if;
end $quota_test$;
rollback;

-- Deletion RPC runtime role fixture: disposable CI only. The managed database
-- role/grants are an independent owner-approved production gate. All synthetic
-- rows, role attributes and fixture grants below are rolled back.
begin;
do $fixture_guard$
begin
 if current_database() <> 'seo_ci' then
  raise exception 'Deletion RPC role fixture requires disposable seo_ci';
 end if;
 if not exists(select 1 from pg_roles
  where rolname='service_role' and not rolsuper and not rolbypassrls) then
  raise exception 'Expected bare non-superuser service_role fixture';
 end if;
end $fixture_guard$;

insert into public.seo_sites(id,tenant_id,domain,niche,market) values
 ('10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','delete-a.test','SEO tests','Canada'),
 ('10000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002','delete-b.test','SEO tests','Canada');
insert into public.seo_opportunities(tenant_id,site_id,keyword,source,clicks,impressions,position,priority) values
 ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','fixture A','search_console',1,10,2,60),
 ('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','fixture B','search_console',1,10,2,60);
insert into public.seo_prospects(tenant_id,site_id,publication,url,relevance) values
 ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Fixture A','https://example.org/a','Synthetic relevant opportunity');
insert into public.seo_briefs(tenant_id,site_id,keyword,angle) values
 ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','fixture A','Synthetic research with primary sources');

-- Test actual invocation, not just the ACL catalog.
set local role anon;
do $anon_denied$
begin
 begin
  perform public.seo_delete_site_with_receipt('20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000001','delete-a.test','fixture');
  raise exception 'Anonymous deletion RPC invocation was not denied';
 exception when insufficient_privilege then null;
 end;
end $anon_denied$;
reset role;
set local role authenticated;
do $authenticated_denied$
begin
 begin
  perform public.seo_delete_site_with_receipt('20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000001','delete-a.test','fixture');
  raise exception 'Authenticated browser deletion RPC invocation was not denied';
 exception when insufficient_privilege then null;
 end;
end $authenticated_denied$;
reset role;

-- SECURITY INVOKER cannot substitute EXECUTE for table access.
set local role service_role;
do $bare_denied$
begin
 begin
  perform public.seo_delete_site_with_receipt('20000000-0000-4000-8000-000000000001',
   '10000000-0000-4000-8000-000000000001','delete-a.test','fixture');
  raise exception 'Bare service_role unexpectedly has deletion table access';
 exception when insufficient_privilege then null;
 end;
end $bare_denied$;
reset role;

-- Simulate the explicitly authorized server role in a disposable fixture,
-- never as a migration or production grant recipe. FOR UPDATE requires
-- UPDATE privilege on at least one column; receipt RETURNING requires SELECT.
grant usage on schema public to service_role;
grant select,delete on public.seo_sites to service_role;
grant update(id) on public.seo_sites to service_role;
grant select on public.seo_opportunities,public.seo_prospects,public.seo_briefs to service_role;
grant select,insert on public.seo_site_deletion_receipts to service_role;
set local role service_role;
do $rls_denied$
begin
 if exists(select 1 from public.seo_delete_site_with_receipt(
  '20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001',
  'delete-a.test','fixture')) then
  raise exception 'Non-bypass role must not see protected site through RLS';
 end if;
end $rls_denied$;
reset role;

alter role service_role bypassrls;
set local role service_role;
do $runtime_deletion$
declare
 a uuid:='20000000-0000-4000-8000-000000000001';
 b uuid:='20000000-0000-4000-8000-000000000002';
 sa uuid:='10000000-0000-4000-8000-000000000001';
 sb uuid:='10000000-0000-4000-8000-000000000002';
 receipt record;
begin
 if current_user <> 'service_role' or not exists(
  select 1 from pg_roles where rolname=current_user and not rolsuper and rolbypassrls
 ) then raise exception 'Deletion RPC test must execute as non-superuser server role'; end if;
 if exists(select 1 from public.seo_delete_site_with_receipt(b,sa,'delete-a.test','fixture')) or
    exists(select 1 from public.seo_delete_site_with_receipt(a,sa,'wrong.test','fixture')) then
  raise exception 'Wrong tenant or domain accepted by server-role RPC';
 end if;
 if exists(select 1 from public.seo_site_deletion_receipts where site_id=sa) then
  raise exception 'Invalid invocation emitted a receipt';
 end if;
 select * into strict receipt from public.seo_delete_site_with_receipt(a,sa,'delete-a.test','fixture');
 if receipt.receipt_id is null or receipt.deleted_site_id is distinct from sa or
    receipt.opportunities_removed is distinct from 1 or receipt.prospects_removed is distinct from 1 or
    receipt.briefs_removed is distinct from 1 then
  raise exception 'Runtime-role deletion receipt invalid';
 end if;
 if exists(select 1 from public.seo_delete_site_with_receipt(a,sa,'delete-a.test','fixture')) then
  raise exception 'Repeated runtime-role deletion emitted another receipt';
 end if;
 if exists(select 1 from public.seo_sites where id=sa) or
    exists(select 1 from public.seo_opportunities where site_id=sa) or
    exists(select 1 from public.seo_prospects where site_id=sa) or
    exists(select 1 from public.seo_briefs where site_id=sa) then
  raise exception 'Runtime-role deletion did not cascade';
 end if;
 if not exists(select 1 from public.seo_sites where id=sb and tenant_id=b) or
    not exists(select 1 from public.seo_opportunities where site_id=sb and tenant_id=b) then
  raise exception 'Other tenant fixture was modified';
 end if;
 if (select count(*) from public.seo_site_deletion_receipts where tenant_id=a and site_id=sa) <> 1 then
  raise exception 'Expected exactly one runtime-role receipt';
 end if;
end $runtime_deletion$;
reset role;
rollback;
\echo Deletion RPC non-superuser fixture PASS (disposable PostgreSQL only)
