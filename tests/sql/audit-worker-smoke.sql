begin;
do $worker$
declare
 a uuid:='7d87a2c9-fb84-474a-8ccc-43d6fe47605c'; b uuid:='8d87a2c9-fb84-474a-8ccc-43d6fe47605d';
 site uuid:='7d87a2c9-fb84-474a-8ccc-43d6fe47605e'; job uuid; token uuid; r jsonb;
 proof text:=repeat('a',64);
 report jsonb:='{"version":1,"source":"independent_bounded_https_fetch","coverage":"bounded_page_samples","independentlyFetched":true,"comparison":null,"siteDomain":"ci-example.test","pages":[{"id":0,"url":"https://ci-example.test/","status":200}],"issues":[],"links":{},"crawl":{"requested":1,"observed":1}}';
begin
 insert into public.seo_sites(id,tenant_id,domain,niche,market,verified_at,audit_dns_proof_hash,audit_dns_proof_at)
 values(site,a,'ci-example.test','SEO','Canada',now(),proof,now());
 perform public.seo_configure_audit_policy(a,site,30,24);
 update public.seo_audit_policies p set next_due_at=now()-interval '1 minute' where p.site_id=site;
 r:=public.seo_claim_audit_job(a,site);job:=(r->>'job_id')::uuid;token:=(r->>'lease_token')::uuid;
 if r->>'outcome'<>'leased' then raise exception 'Worker lease missing'; end if;
 if public.seo_audit_lease_active(b,site,job,token,proof) or public.seo_audit_lease_active(a,site,job,token,repeat('b',64)) then raise exception 'Wrong proof or tenant accepted'; end if;
 if not public.seo_audit_lease_active(a,site,job,token,proof) then raise exception 'Active lease absent'; end if;
 if public.seo_capture_audit_snapshot(a,site,gen_random_uuid(),report)->>'outcome'<>'invalid_report' then raise exception 'Manual independent spoof accepted'; end if;
 if public.seo_commit_crawled_audit(a,site,job,gen_random_uuid(),proof,report)->>'outcome'<>'lease_invalid' then raise exception 'Stale token accepted'; end if;
 if public.seo_commit_crawled_audit(b,site,job,token,proof,report)->>'outcome'<>'lease_invalid' then raise exception 'Cross tenant commit'; end if;
 if public.seo_commit_crawled_audit(a,site,job,token,proof,report-'crawl')->>'outcome'<>'invalid_report' then raise exception 'Missing crawl evidence accepted'; end if;
 update public.seo_sites s set verified_at=now()+interval '1 second' where s.id=site;
 if public.seo_commit_crawled_audit(a,site,job,token,proof,report)->>'outcome'<>'lease_invalid' then raise exception 'Changed proof timestamp accepted'; end if;
 update public.seo_sites s set audit_dns_proof_at=s.verified_at where s.id=site;
 if public.seo_commit_crawled_audit(a,site,job,token,proof,report)->>'outcome'<>'succeeded' then raise exception 'Atomic worker commit failed'; end if;
 if not exists(select 1 from public.seo_audit_jobs j where j.id=job and j.state='succeeded' and j.lease_token is null) or
    not exists(select 1 from public.seo_audit_snapshots s where s.tenant_id=a and s.site_id=site and s.request_id=job and s.report->>'source'='independent_bounded_https_fetch')
 then raise exception 'Atomic snapshot or terminal job missing'; end if;
 if public.seo_commit_crawled_audit(a,site,job,token,proof,report)->>'outcome'<>'lease_invalid' then raise exception 'Completed lease reused'; end if;
 if (select count(*) from public.seo_audit_snapshots s where s.request_id=job)<>1 then raise exception 'Duplicate worker snapshot'; end if;
end $worker$;
do $permissions$
declare f text;
begin
 foreach f in array array['seo_audit_lease_active(uuid,uuid,uuid,uuid,text)','seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'] loop
  if has_function_privilege('anon','public.'||f,'EXECUTE') or has_function_privilege('authenticated','public.'||f,'EXECUTE') or
   not has_function_privilege('service_role','public.'||f,'EXECUTE') then raise exception 'Wrong worker permissions %',f; end if;
 end loop;
end $permissions$;
rollback;
