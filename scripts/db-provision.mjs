#!/usr/bin/env node
// Owner-run, explicit provisioning of the dedicated SEOTAKATAK PostgreSQL database.
// Never runs at startup or in a deploy. Dry run by default: it reads catalog
// metadata only. With --apply it runs, in ONE transaction:
//   sql/provision/before-migrations.sql, sql/0001..0005, sql/provision/after-migrations-app-role.sql
// and, if SEO_APP_DB_PASSWORD is set, sets the seotakatak_app password.
//
//   SEO_PROVISION_DATABASE_URL=postgres://<admin>@<host>:5432/<db> node scripts/db-provision.mjs
//   SEO_PROVISION_DATABASE_URL=... SEO_APP_DB_PASSWORD=... node scripts/db-provision.mjs --apply --confirm-database=<db>
//
// The URL and password are never printed. The target must be a database reserved
// for SEOTAKATAK: it refuses a database holding non-SEO tables (for example TAKATAK V1).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { createPgStore, pgTypes, validateDatabaseUrl } from '../src/pg-store.mjs';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
export const PROVISION_FILES=[
 'sql/provision/before-migrations.sql',
 'sql/0001_seo_core.sql',
 'sql/0002_domain_verification.sql',
 'sql/0003_brief_editorial_review.sql',
 'sql/0004_site_deletion_receipts.sql',
 'sql/0005_shared_rate_limits.sql',
 'sql/provision/after-migrations-app-role.sql'
];
const SEO_TABLES=['seo_sites','seo_opportunities','seo_prospects','seo_briefs','seo_site_deletion_receipts','seo_api_rate_buckets'];

export function parseArgs(argv){
 const options={apply:false,confirmDatabase:null};
 for(const arg of argv){
  if(arg==='--apply')options.apply=true;
  else if(arg.startsWith('--confirm-database='))options.confirmDatabase=arg.slice('--confirm-database='.length);
  else throw new Error('Unknown argument');
 }
 return options;
}
export function validAppPassword(value){
 return typeof value==='string'&&value.length>=32&&value.length<=200&&/^[\x21-\x7e]+$/.test(value);
}
// The app connection string the owner stores in Coolify, with the password left out.
export function appUrlTemplate(adminUrl,database){
 const url=new URL(adminUrl);
 return `postgres://seotakatak_app:<SEO_APP_DB_PASSWORD>@${url.hostname}${url.port?':'+url.port:''}/${encodeURIComponent(database)}`;
}

async function inspect(client){
 const {rows:[target]}=await client.query(`select current_database() as database,current_user as admin_role,
  current_setting('server_version') as server_version,
  (select rolsuper from pg_catalog.pg_roles where rolname=current_user) as admin_is_superuser`);
 const {rows:tables}=await client.query(`select tablename from pg_catalog.pg_tables where schemaname='public' order by tablename`);
 const {rows:roles}=await client.query(`select rolname from pg_catalog.pg_roles
  where rolname in ('anon','authenticated','service_role','seotakatak_app') order by rolname`);
 const names=tables.map(row=>row.tablename);
 return {
  ...target,
  seoTablesPresent:SEO_TABLES.filter(name=>names.includes(name)),
  nonSeoPublicTables:names.filter(name=>!name.startsWith('seo_')).length,
  rolesPresent:roles.map(row=>row.rolname)
 };
}

export async function main({argv=process.argv.slice(2),env=process.env,log=console.log}={}){
 const options=parseArgs(argv);
 const adminUrl=env.SEO_PROVISION_DATABASE_URL;
 if(!validateDatabaseUrl(adminUrl))throw new Error('Set SEO_PROVISION_DATABASE_URL to the postgres:// URL of an administrator of the SEOTAKATAK database.');
 const appPassword=env.SEO_APP_DB_PASSWORD;
 if(appPassword!==undefined&&!validAppPassword(appPassword))
  throw new Error('SEO_APP_DB_PASSWORD must be 32-200 printable ASCII characters without spaces.');
 const client=new pg.Client({connectionString:adminUrl,application_name:'seotakatak-provision',
  connectionTimeoutMillis:10_000,statement_timeout:120_000,types:pgTypes});
 await client.connect();
 try{
  const before=await inspect(client);
  log(JSON.stringify({event:'provision_target',mode:options.apply?'apply':'dry_run',...before}));
  if(before.nonSeoPublicTables>0)
   throw new Error('Refusing: the public schema holds non-SEO tables. Use a database reserved for SEOTAKATAK, never TAKATAK V1.');
  if(!options.apply){
   log(JSON.stringify({event:'provision_plan',files:PROVISION_FILES,
    setsAppPassword:appPassword!==undefined,next:'Re-run with --apply --confirm-database='+before.database}));
   return {applied:false,target:before};
  }
  if(options.confirmDatabase!==before.database)
   throw new Error('Refusing: --confirm-database must equal the connected database name.');
  if(before.admin_is_superuser!==true)
   throw new Error('Refusing: the BYPASSRLS app role can only be created by a superuser of this PostgreSQL.');
  const sql=PROVISION_FILES.map(file=>readFileSync(join(root,file),'utf8'));
  await client.query('begin');
  try{
   for(const text of sql)await client.query(text);
   if(appPassword!==undefined)
    await client.query('alter role seotakatak_app password '+client.escapeLiteral(appPassword));
   await client.query('commit');
  }catch(error){
   await client.query('rollback').catch(()=>{});
   throw error;
  }
  const after=await inspect(client);
  log(JSON.stringify({event:'provision_applied',database:after.database,seoTablesPresent:after.seoTablesPresent,
   rolesPresent:after.rolesPresent,appPasswordSet:appPassword!==undefined}));
  let appReady=null;
  if(appPassword!==undefined){
   const url=new URL(adminUrl);
   url.username='seotakatak_app';url.password=appPassword;
   const store=createPgStore({connectionString:url.toString(),log:()=>{}});
   try{appReady=await store.schemaReady();}catch{appReady=false;}finally{await store.close();}
   log(JSON.stringify({event:'app_role_readiness',ready:appReady}));
   if(appReady!==true)throw new Error('The seotakatak_app role could not pass the /ready schema and privilege check.');
  }
  log(JSON.stringify({event:'next_step',coolifyVariable:'SEO_DATABASE_URL',value:appUrlTemplate(adminUrl,after.database)}));
  return {applied:true,target:after,appReady};
 }finally{await client.end().catch(()=>{});}
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 main().catch(error=>{
  // pg errors carry a SQLSTATE code and a message without connection secrets.
  console.error(JSON.stringify({event:'provision_failed',code:typeof error?.code==='string'?error.code:null,
   message:String(error?.message||'provisioning failed').slice(0,300)}));
  process.exit(1);
 });
}
