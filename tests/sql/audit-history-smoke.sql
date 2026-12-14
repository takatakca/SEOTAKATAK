begin;
do $test$
declare
 a uuid:='7d87a2c9-fb84-474a-8ccc-43d6fe47605c'; b uuid:='8d87a2c9-fb84-474a-8ccc-43d6fe47605d';
 site uuid:='7d87a2c9-fb84-474a-8ccc-43d6fe47605e'; req uuid:=gen_random_uuid();
 r jsonb; first_id uuid; job uuid; token uuid; next_token uuid; old_due timestamptz;
 report jsonb:='{"version":1,"source":"caller_supplied_observations","coverage":"bounded_page_samples","independentlyFetched":false,"comparison":null,"siteDomain":"ci-example.test","pages":[{"id":0,"url":"https://ci-example.test/","status":200}],"issues":[],"links":{"linkSources":0,"checkedLinks":0,"unsampledLinks":0,"brokenLinks":[]}}';
begin
 insert into public.seo_sites(id,tenant_id,domain,niche,market,verified_at) values(site,a,'ci-example.test','SEO tests','Canada',now());
 if public.seo_capture_audit_snapshot(a,site,req,report)->>'outcome'<>'policy_required' then raise exception 'Consent missing'; end if;
 if public.seo_configure_audit_policy(b,site,30,24)->>'outcome'<>'site_unavailable' then raise exception 'Cross tenant policy'; end if;
 if public.seo_configure_audit_policy(a,site,91,24)->>'outcome'<>'invalid_policy' then raise exception 'Retention range'; end if;
 if public.seo_configure_audit_policy(a,site,30,null)->>'outcome'<>'ok' then raise exception 'Policy failed'; end if;
 if public.seo_claim_audit_job(a,site)->>'outcome'<>'not_planned' then raise exception 'History only scheduled'; end if;
 r:=public.seo_capture_audit_snapshot(a,site,req,report);
 if r->>'outcome'<>'created' then raise exception 'Capture failed: %',r; end if;
 first_id:=(r->'snapshot'->>'id')::uuid;
 r:=public.seo_capture_audit_snapshot(a,site,req,report);
 if r->>'outcome'<>'existing' or (r->'snapshot'->>'id')::uuid<>first_id then raise exception 'Idempotency failed'; end if;
 if public.seo_capture_audit_snapshot(a,site,req,report||'{"note":"different"}')->>'outcome'<>'conflict' then raise exception 'Idempotency mismatch'; end if;
 if public.seo_capture_audit_snapshot(b,site,req,report)->>'outcome'<>'site_unavailable' then raise exception 'Cross tenant capture'; end if;
 begin
  insert into public.seo_audit_snapshots(tenant_id,site_id,request_id,captured_at,expires_at,report)
   values(b,site,gen_random_uuid(),now(),now()+interval '1 day',report);
  raise exception 'Cross tenant FK missing';
 exception when foreign_key_violation then null; end;
 if not exists(select 1 from public.seo_active_audit_snapshots s where s.id=first_id) then raise exception 'Active view missing'; end if;
 update public.seo_audit_snapshots s set captured_at=now()-interval '2 days',expires_at=now()-interval '1 day' where s.id=first_id;
 if exists(select 1 from public.seo_active_audit_snapshots s where s.id=first_id) then raise exception 'Expired snapshot leaked'; end if;
 if public.seo_purge_expired_audit_history(b,site)<>0 or public.seo_purge_expired_audit_history(a,site)<>1 then raise exception 'Scoped purge failed'; end if;
 if public.seo_configure_audit_policy(a,site,30,24)->>'outcome'<>'ok' then raise exception 'Plan failed'; end if;
 if public.seo_claim_audit_job(a,site)->>'outcome'<>'not_due' then raise exception 'Early claim'; end if;
 update public.seo_audit_policies p set next_due_at=now()-interval '3 days' where p.site_id=site;
 select p.next_due_at into old_due from public.seo_audit_policies p where p.site_id=site;
 r:=public.seo_claim_audit_job(a,site);
 if r->>'outcome'<>'leased' or (r->>'scheduled_for')::timestamptz<>old_due then raise exception 'Claim failed: %',r; end if;
 job:=(r->>'job_id')::uuid;token:=(r->>'lease_token')::uuid;
 if public.seo_claim_audit_job(a,site)->>'outcome'<>'busy' then raise exception 'Duplicate lease'; end if;
 if public.seo_capture_audit_snapshot(a,site,job,report)->>'outcome'<>'lease_invalid' then raise exception 'Manual job impersonation'; end if;
 if public.seo_finish_audit_job(a,site,job,token,true)->>'outcome'<>'snapshot_required' then raise exception 'Success without snapshot'; end if;
 update public.seo_audit_jobs j set lease_until=now()-interval '1 second' where j.id=job;
 r:=public.seo_claim_audit_job(a,site);next_token:=(r->>'lease_token')::uuid;
 if r->>'outcome'<>'leased' or (r->>'job_id')::uuid<>job or next_token=token or (r->>'attempts')::integer<>2 then raise exception 'Lease recovery failed'; end if;
 if public.seo_capture_audit_snapshot(a,site,job,report,token)->>'outcome'<>'lease_invalid' then raise exception 'Stale lease capture'; end if;
 if public.seo_finish_audit_job(a,site,job,token,false)->>'outcome'<>'lease_invalid' then raise exception 'Stale lease finish'; end if;
 if public.seo_capture_audit_snapshot(a,site,job,report,next_token)->>'outcome'<>'created' then raise exception 'Worker snapshot failed'; end if;
 if public.seo_finish_audit_job(a,site,job,next_token,true)->>'outcome'<>'succeeded' then raise exception 'Worker finish failed'; end if;
 if public.seo_claim_audit_job(a,site)->>'outcome'<>'not_due' then raise exception 'Missed intervals not coalesced'; end if;
 update public.seo_audit_policies p set next_due_at=now()-interval '1 second' where p.site_id=site;
 r:=public.seo_claim_audit_job(a,site); job:=(r->>'job_id')::uuid;token:=(r->>'lease_token')::uuid;
 if public.seo_configure_audit_policy(a,site,30,null)->>'outcome'<>'ok' then raise exception 'Disable failed'; end if;
 if public.seo_finish_audit_job(a,site,job,token,false)->>'outcome'<>'lease_invalid' then raise exception 'Disabled schedule stale worker'; end if;
 if not exists(select 1 from public.seo_audit_jobs j where j.id=job and j.state='cancelled') then raise exception 'Cancellation absent'; end if;
 if not exists(select 1 from public.seo_delete_site_with_receipt(a,site,'ci-example.test','tester')) then raise exception 'Deletion failed'; end if;
 if exists(select 1 from public.seo_audit_policies p where p.site_id=site) or exists(select 1 from public.seo_audit_snapshots s where s.site_id=site)
  or exists(select 1 from public.seo_audit_jobs j where j.site_id=site) then raise exception 'History cascade failed'; end if;
end $test$;
do $permissions$
declare t text; f text;
begin
 foreach t in array array['seo_audit_policies','seo_audit_snapshots','seo_audit_jobs','seo_active_audit_snapshots'] loop
  if has_table_privilege('anon','public.'||t,'SELECT') or has_table_privilege('authenticated','public.'||t,'SELECT')
   or has_table_privilege('anon','public.'||t,'INSERT') or has_table_privilege('authenticated','public.'||t,'UPDATE')
   then raise exception 'Browser privilege on %',t; end if;
  if t<>'seo_active_audit_snapshots' and not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=t and c.relrowsecurity) then raise exception 'RLS missing on %',t; end if;
  if not has_table_privilege('service_role','public.'||t,'SELECT') then raise exception 'Service read missing %',t; end if;
 end loop;
 if has_table_privilege('service_role','public.seo_audit_snapshots','UPDATE') then raise exception 'Snapshots mutable by service'; end if;
 foreach f in array array['seo_configure_audit_policy(uuid,uuid,integer,integer)','seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)',
  'seo_claim_audit_job(uuid,uuid)','seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)','seo_purge_expired_audit_history(uuid,uuid)'] loop
  if has_function_privilege('anon','public.'||f,'EXECUTE') or has_function_privilege('authenticated','public.'||f,'EXECUTE')
   or not has_function_privilege('service_role','public.'||f,'EXECUTE') then raise exception 'Wrong RPC permission %',f; end if;
 end loop;
end $permissions$;

-- Exercise the real invoker role in the disposable DB, not just superuser SQL.
-- Supabase's server role bypasses RLS; the original CI fixture is intentionally
-- bare. These temporary role settings/grants are rolled back, never production.
alter role service_role bypassrls;
grant usage on schema public to service_role;
grant select,update on public.seo_sites to service_role;
insert into public.seo_sites(id,tenant_id,domain,niche,market,verified_at)
 values('7d87a2c9-fb84-474a-8ccc-43d6fe47606e','7d87a2c9-fb84-474a-8ccc-43d6fe47605c','ci-role.test','SEO tests','Canada',now());
set local role service_role;
do $role_test$
declare
 a uuid:='7d87a2c9-fb84-474a-8ccc-43d6fe47605c'; b uuid:='8d87a2c9-fb84-474a-8ccc-43d6fe47605d';
 site uuid:='7d87a2c9-fb84-474a-8ccc-43d6fe47606e'; first_req uuid:=gen_random_uuid();
 r jsonb; job uuid; token uuid; i integer;
 report jsonb:='{"version":1,"source":"caller_supplied_observations","coverage":"bounded_page_samples","independentlyFetched":false,"comparison":null,"siteDomain":"ci-role.test","pages":[{"id":0,"url":"https://ci-role.test/","status":200}],"issues":[],"links":{"linkSources":0,"checkedLinks":0,"unsampledLinks":0,"brokenLinks":[]}}';
begin
 if current_user<>'service_role' then raise exception 'Role not exercised'; end if;
 if public.seo_configure_audit_policy(a,site,30,24)->>'outcome'<>'ok' then raise exception 'Role configure failed'; end if;
 if public.seo_capture_audit_snapshot(a,site,first_req,report-'pages')->>'outcome'<>'invalid_report' then raise exception 'Missing pages accepted'; end if;
 if public.seo_capture_audit_snapshot(a,site,first_req,report||'{"rawHtml":"private"}')->>'outcome'<>'invalid_report' then raise exception 'Unexpected report field accepted'; end if;
 if public.seo_capture_audit_snapshot(a,site,first_req,report)->>'outcome'<>'created' then raise exception 'Role capture failed'; end if;
 for i in 2..100 loop
  if public.seo_capture_audit_snapshot(a,site,gen_random_uuid(),report)->>'outcome'<>'created' then raise exception 'Capacity early'; end if;
 end loop;
 if public.seo_capture_audit_snapshot(a,site,gen_random_uuid(),report)->>'outcome'<>'capacity' then raise exception 'Cap exceeded'; end if;
 if public.seo_capture_audit_snapshot(a,site,first_req,report)->>'outcome'<>'existing' then raise exception 'Existing replay blocked at cap'; end if;
 if (select count(*) from public.seo_active_audit_snapshots s where s.tenant_id=a and s.site_id=site)<>100 then raise exception 'Active count incorrect'; end if;
 if public.seo_capture_audit_snapshot(b,site,first_req,report)->>'outcome'<>'site_unavailable' then raise exception 'Cross tenant service RPC'; end if;
 begin
  update public.seo_audit_snapshots s set report=s.report where s.tenant_id=a and s.site_id=site;
  raise exception 'Service role modified immutable snapshot';
 exception when insufficient_privilege then null; end;
 update public.seo_audit_policies p set next_due_at=now()-interval '1 minute' where p.site_id=site;
 r:=public.seo_claim_audit_job(a,site); job:=(r->>'job_id')::uuid; token:=(r->>'lease_token')::uuid;
 if r->>'outcome'<>'leased' then raise exception 'Role claim failed'; end if;
 for i in 2..3 loop
  update public.seo_audit_jobs j set lease_until=now()-interval '1 second' where j.id=job;
  r:=public.seo_claim_audit_job(a,site);
  if r->>'outcome'<>'leased' or (r->>'attempts')::integer<>i or (r->>'job_id')::uuid<>job then raise exception 'Recovery attempt mismatch'; end if;
 end loop;
 update public.seo_audit_jobs j set lease_until=now()-interval '1 second' where j.id=job;
 if public.seo_claim_audit_job(a,site)->>'outcome'<>'exhausted' then raise exception 'Retry cap not enforced'; end if;
 if public.seo_claim_audit_job(a,site)->>'outcome'<>'not_due' then raise exception 'Exhausted job immediately repeated'; end if;
 if not exists(select 1 from public.seo_audit_jobs j where j.id=job and j.state='failed' and j.lease_token is null) then raise exception 'Exhausted job not terminal'; end if;
 update public.seo_sites s set verified_at=null where s.id=site;
 if public.seo_capture_audit_snapshot(a,site,first_req,report)->>'outcome'<>'site_unavailable' or
  public.seo_claim_audit_job(a,site)->>'outcome'<>'site_unavailable' then raise exception 'DNS revocation not rechecked'; end if;
end $role_test$;
reset role;
rollback;
