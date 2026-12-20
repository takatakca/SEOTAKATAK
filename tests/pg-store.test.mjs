import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';
import {createPgStore,diagnosticCode,mapPgError,pgTypes,validateDatabaseUrl} from '../src/pg-store.mjs';
import {DatabaseError} from '../src/store.mjs';
import {appUrlTemplate,parseArgs,validAppPassword,main as provision} from '../scripts/db-provision.mjs';

const tenant='7d87a2c9-fb84-474a-8ccc-43d6fe47605c',site='3f2b1c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d';
function fakePool(handler=()=>({rows:[]})){
 const calls=[];
 return {calls,pool:{async query(config){calls.push(config);return handler(config);}}};
}

test('database URL validation accepts only postgres URLs with user, host and database',()=>{
 assert.equal(validateDatabaseUrl('postgres://seotakatak_app:secret@db-internal:5432/seotakatak'),true);
 assert.equal(validateDatabaseUrl('postgresql://u:p@10.0.1.4/seo'),true);
 for(const bad of [undefined,'','https://x.supabase.co','postgres://db:5432/seo','postgres://u:p@db:5432/','postgres://u:p@db','x'.repeat(3000)])
  assert.equal(validateDatabaseUrl(bad),false,String(bad).slice(0,40));
 assert.throws(()=>createPgStore({connectionString:'https://example.supabase.co'}),/PostgreSQL configuration required/);
});

test('type parsers return the same JSON shapes as PostgREST',()=>{
 assert.equal(pgTypes.getTypeParser(1184,'text')('2026-12-10 19:10:21.123+00'),'2026-12-10T19:10:21.123Z');
 assert.equal(pgTypes.getTypeParser(1700,'text')('7.250'),7.25);
 assert.equal(pgTypes.getTypeParser(20,'text')('42'),42);
 assert.equal(pgTypes.getTypeParser(1184,'text')('infinity'),null);
});

test('PostgreSQL errors map to PostgREST-equivalent statuses without leaking detail',()=>{
 assert.equal(mapPgError({code:'23505',detail:'Key (domain)=(secret.ca) exists'}).status,409);
 assert.equal(mapPgError({code:'23503'}).status,409);
 assert.equal(mapPgError({code:'22P02'}).status,400);
 assert.equal(mapPgError({code:'23514'}).status,400);
 assert.equal(mapPgError({code:'ECONNREFUSED'}).status,503);
 assert.equal(mapPgError(new Error('boom')).status,503);
 const error=mapPgError({code:'23505',message:'duplicate key value violates unique constraint'});
 assert.equal(error.message,'SEO datastore unavailable');
});

test('every read and write binds the signed tenant as a parameter, never as SQL text',async()=>{
 const {calls,pool}=fakePool(()=>({rows:[{id:site}]}));
 const store=createPgStore({pool});
 await store.listSites(tenant);
 await store.ownedSite(tenant,site);
 await store.createSite(tenant,{domain:'example.ca',niche:'plumbing',market:'Montreal',locale:'fr-CA'});
 await store.updateSiteVerification(tenant,site,{verified_at:'2026-12-10T00:00:00Z',verification_token:null},'a'.repeat(64));
 await store.listOpportunities(tenant,site);
 await store.importOpportunities(tenant,site,[{keyword:'k1',source:'search_console',clicks:1,impressions:2,position:3,priority:4,updated_at:'2026-12-10T00:00:00Z'}]);
 await store.listProspects(tenant,site);
 await store.createProspect(tenant,site,{publication:'P',url:'https://p.example/x',relevance:'relevant text',status:'identified'});
 await store.updateProspect(tenant,site,site,{status:'contacted',updated_at:'2026-12-10T00:00:00Z'});
 await store.listBriefs(tenant,site);
 await store.createBrief(tenant,site,{keyword:'k',angle:'angle text here',status:'draft'});
 await store.reviewBrief(tenant,site,site,{status:'approved',review_note:null,reviewed_by:'s',reviewed_at:'2026-12-10T00:00:00Z'});
 await store.exportWorkspacePage(tenant,'sites',0,200);
 await store.listDeletionReceipts(tenant,0);
 await store.deleteSite(tenant,site,'example.ca','actor');
 assert.equal(calls.length,15);
 for(const call of calls){
  assert.equal(call.values[0],tenant,call.text);
  assert.equal(call.text.includes(tenant),false);
  assert.match(call.text,/tenant_id=\$1|\(tenant_id,|\(\$1(::uuid)?,/);
 }
 const update=calls[3];
 assert.match(update.text,/where tenant_id=\$1 and id=\$2 and verification_token=\$5 returning \*/);
 assert.match(calls[11].text,/and status='draft' returning \*/);
 assert.match(calls[5].text,/on conflict \(tenant_id,site_id,keyword,source\) do update set/);
});

test('history snapshot reads bind both scope keys and never fetch the report for a list',async()=>{
 const {calls,pool}=fakePool(()=>({rows:[{id:site}]}));
 const store=createPgStore({pool,auditHistoryReadOnly:true});
 assert.equal(store.auditHistoryReadOnly,true);
 assert.deepEqual(await store.listAuditSnapshots(tenant,site,25),{items:[{id:site}],hasMore:false});
 assert.deepEqual(await store.getAuditSnapshot(tenant,site,site),{id:site});
 assert.deepEqual(calls.map(({values})=>values),[[tenant,site,25],[tenant,site,site]]);
 assert.match(calls[0].text,/^select id,captured_at,expires_at from public\.seo_active_audit_snapshots\s+where tenant_id=\$1 and site_id=\$2 .*limit 26 offset \$3$/);
 assert.match(calls[1].text,/^select id,captured_at,expires_at,report from public\.seo_active_audit_snapshots\s+where tenant_id=\$1 and site_id=\$2 and id=\$3 limit 1$/);
 await assert.rejects(store.listAuditSnapshots(tenant,site,101),e=>e.status===400);
 assert.equal(calls.length,2);
});

test('unknown or missing columns are refused before any SQL is sent',async()=>{
 const {calls,pool}=fakePool();
 const store=createPgStore({pool});
 await assert.rejects(store.createSite(tenant,{domain:'a.ca',tenant_id:'other'}),e=>e instanceof DatabaseError&&e.status===400);
 await assert.rejects(store.updateProspect(tenant,site,site,{'status" = 1; drop table x; --':'x'}),e=>e.status===400);
 await assert.rejects(store.reviewBrief(tenant,site,site,{}),e=>e.status===400);
 await assert.rejects(store.importOpportunities(tenant,site,[
  {keyword:'a',source:'search_console',clicks:1,impressions:1,position:1,priority:1,updated_at:'x'},
  {keyword:'b',source:'search_console',clicks:1,impressions:1,position:1,priority:1}
 ]),e=>e.status===400);
 await assert.rejects(store.exportWorkspacePage(tenant,'seo_sites',0,200),e=>e.status===400);
 await assert.rejects(store.listDeletionReceipts(tenant,-1),e=>e.status===400);
 assert.deepEqual(await store.importOpportunities(tenant,site,[]),[]);
 assert.equal(calls.length,0);
});

test('readiness requires columns, privileges, functions, row-security bypass and a non-superuser role, and is cached',async()=>{
 const ok={tables_ok:true,functions_ok:true,rls_bypass:true,is_superuser:false};
 let checks=ok;
 const {calls,pool}=fakePool(config=>config.text.includes('has_table_privilege')?{rows:[checks]}:{rows:[]});
 const lines=[];
 const store=createPgStore({pool,log:line=>lines.push(JSON.parse(line))});
 assert.equal(await store.schemaReady(),true);
 assert.equal(await store.schemaReady(),true);
 assert.equal(calls.length,7);
 assert.ok(calls.slice(0,6).every(call=>/ limit 0$/.test(call.text)));
 assert.deepEqual(lines,[{event:'datastore_readiness',state:'ready'}]);
 const refusals=[
  [{is_superuser:true},'superuser_role'],[{is_superuser:undefined},'superuser_role'],
  [{rls_bypass:false},'no_rls_bypass'],[{tables_ok:false},'missing_table_privileges'],
  [{functions_ok:false},'missing_function_privileges']
 ];
 for(const [change,state] of refusals){
  checks={...ok,...change};
  const seen=[];
  const fresh=createPgStore({pool,log:line=>seen.push(JSON.parse(line))});
  await assert.rejects(fresh.schemaReady(),e=>e instanceof DatabaseError&&e.status===503);
  assert.deepEqual(seen,[{event:'datastore_readiness',state}]);
 }
 const seen=[];
 const broken=createPgStore({pool:{query:async()=>{throw Object.assign(new Error('relation "public.seo_sites" does not exist on db-host'),{code:'42P01'});}},
  log:line=>seen.push(line)});
 await assert.rejects(broken.schemaReady(),e=>e.status===503);
 assert.deepEqual(seen.map(line=>JSON.parse(line)),[{event:'datastore_readiness',state:'database_error',code:'42P01'}]);
 assert.equal(seen.join().includes('db-host'),false);
});

test('diagnostic codes keep only SQLSTATE or errno classes',()=>{
 assert.equal(diagnosticCode({code:'28P01'}),'28P01');
 assert.equal(diagnosticCode({code:'ECONNREFUSED'}),'ECONNREFUSED');
 for(const bad of [undefined,{},{code:42},{code:'password=secret'},{code:'e'.repeat(40)}])
  assert.equal(diagnosticCode(bad),'unknown');
});

test('shared quota rejects malformed database answers',async()=>{
 const store=createPgStore({pool:{query:async()=>({rows:[{allowed:'yes',retry_after:0}]})}});
 await assert.rejects(store.consumeQuota(tenant,'subject','read'),e=>e.status===503);
 const good=createPgStore({pool:{query:async()=>({rows:[{allowed:false,retry_after:12}]})}});
 assert.deepEqual(await good.consumeQuota(tenant,'subject','read'),{allowed:false,retryAfter:12});
});

test('provisioning helpers never print the password and refuse unsafe input',async()=>{
 assert.deepEqual(parseArgs([]),{apply:false,confirmDatabase:null});
 assert.deepEqual(parseArgs(['--apply','--confirm-database=seo']),{apply:true,confirmDatabase:'seo'});
 assert.throws(()=>parseArgs(['--force']),/Unknown argument/);
 assert.equal(validAppPassword('a'.repeat(64)),true);
 assert.equal(validAppPassword('short'),false);
 assert.equal(validAppPassword('a'.repeat(40)+' space'),false);
 const template=appUrlTemplate('postgres://postgres:admin-secret@seo-db-internal:5432/postgres','seotakatak');
 assert.equal(template,'postgres://seotakatak_app:<SEO_APP_DB_PASSWORD>@seo-db-internal:5432/seotakatak');
 assert.equal(template.includes('admin-secret'),false);
 await assert.rejects(provision({argv:[],env:{},log(){}}),/SEO_PROVISION_DATABASE_URL/);
 await assert.rejects(provision({argv:[],env:{SEO_PROVISION_DATABASE_URL:'postgres://u:p@h:5432/d',SEO_APP_DB_PASSWORD:'weak'},log(){}}),/SEO_APP_DB_PASSWORD/);
});

async function freePort(){
 const server=createServer();
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 const port=server.address().port;
 await new Promise(resolve=>server.close(resolve));
 return port;
}
function run(env){
 return freePort().then(port=>{
  const child=spawn(process.execPath,['src/server.mjs'],{cwd:process.cwd(),
   env:{...process.env,PORT:String(port),SEOTAKATAK_SIGNING_KEY:'a'.repeat(64),SEO_SUPABASE_URL:'',SEO_SUPABASE_SERVICE_ROLE_KEY:'',...env},
   stdio:['ignore','pipe','pipe']});
  let output='';
  child.stdout.on('data',chunk=>{output+=chunk;});child.stderr.on('data',chunk=>{output+=chunk;});
  return {child,root:'http://127.0.0.1:'+port,logs:()=>output};
 });
}

test('server selects PostgreSQL from SEO_DATABASE_URL, never logs it, and fails closed when invalid',async()=>{
 const secretUrl='postgres://seotakatak_app:never-log-this-secret@127.0.0.1:1/seotakatak';
 const {child,root,logs}=await run({NODE_ENV:'production',SEO_DATABASE_URL:secretUrl,SOURCE_COMMIT:'HEAD'});
 try{
  let ready=null;
  for(let attempt=0;attempt<80&&!ready;attempt++){
   try{ready=await fetch(root+'/ready',{signal:AbortSignal.timeout(6000)});}catch{await delay(50);}
  }
  assert.ok(ready,'server did not start: '+logs());
  assert.equal(ready.status,503);
  assert.deepEqual(await ready.json(),{ok:false,error:'database_unavailable',release_sha:null});
  assert.match(logs(),/"adapter":"postgresql"/);
  assert.equal(logs().includes('never-log-this-secret'),false);
  const diagnostic=/"event":"datastore_readiness","state":"database_error","code":"ECONNREFUSED"/;
  for(let attempt=0;attempt<40&&!diagnostic.test(logs());attempt++)await delay(50);
  assert.match(logs(),diagnostic);
 }finally{child.kill();}
 const invalid=await run({NODE_ENV:'production',SEO_DATABASE_URL:'https://not-postgres.example'});
 const code=await new Promise(resolve=>invalid.child.once('exit',resolve));
 assert.equal(code,1);
 assert.match(invalid.logs(),/production configuration missing/);
});
