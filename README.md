# SEOTAKATAK — Organic SEO Operations Engine

**GROUPE TAKATAK** · A tenant-scoped SEO backend built to integrate into the existing **TAKATAK V1** dashboard. TAKATAK Auth remains the identity and customer master. This service does not have a separate customer login.

## Features implemented

- Site registry per TAKATAK V1 client workspace (domain, niche, target market, locale)
- Domain ownership verification via random seven-day DNS TXT challenge, with tenant-scoped checks and replay-safe conditional updates (requires reviewed migration `sql/0002_domain_verification.sql`)
- Real Search Console query import (clicks, impressions and position) with a transparent opportunity priority score
- Editorial backlink prospect management (identified, researching, contacted, declined; earned is reserved for future independently verified links)
- Original content brief queue requiring human editorial review
- 60-second signed JWT API authentication and read/manage scopes; tenant and site ownership enforced for every operation
- Per-process burst controls **plus** shared PostgreSQL 60-second quotas (120 reads/30 writes/8 imports per signed profile and tenant), with Retry-After; requires approved migration 0005
- PostgreSQL schema, PostgREST service integration, Docker image and Node 22 tests

The API supports bounded technical audits and a single-source HTTPS backlink check. Production connectivity, live Google authorization, persistence and tenant isolation still need verification. Scheduled crawling, historical tracking, AI answer citations and automatic publication are outside the current release. No ranking outcome is guaranteed.

## API

All routes under /v1 require a signed 60-second server-to-server token issued by TAKATAK V1 with issuer=takatak-v1, audience=seotakatak, sub=the authenticated TAKATAK profile ID, tenant_id=the selected and authorized workspace UUID, permissions=[seo:view,seo:manage,seo:import]. Regular writes require seo:manage. The import and Merchant routes require the dedicated seo:import scope.

- GET /health (public liveness)
- GET /ready (database and signing configuration readiness)
- GET /v1/sites
- POST /v1/sites {domain,niche,market,locale}
- GET /v1/sites/:siteId
- DELETE /v1/sites/:siteId {confirmDomain:"exact.example",confirmDelete:true} — atomic, auditable, irreversible tenant-scoped deletion of the SEO site; on database approval, foreign-key ON DELETE CASCADE also removes its keywords, prospects and briefs; TAKATAK master identity is unchanged
- GET /v1/sites/:siteId/verification (seo:manage only; DNS challenge details)
- POST /v1/sites/:siteId/verification/start (issues/rotates DNS TXT challenge)
- POST /v1/sites/:siteId/verification/check (verifies live DNS, conditionally persists proof)
- GET /v1/workspace/deletion-receipts?offset=0 — **seo:manage** only; paginated tenant-specific operational receipts (IDs, timestamp, counts; no actor identity), 100 rows/page; requires SQL migration 0004; NOT legal certification of ecosystem-wide data erasure.
- GET /v1/workspace/export?collection=sites|opportunities|prospects|briefs&offset=0 — signed tenant-scoped, paginated JSON export; 200 records/page, `hasMore` and `nextOffset`, allowlisted database columns, no DNS tokens or reviewer IDs. Follow pagination for each category. Exports are nontransactional.
- GET /v1/sites/:siteId/export — client-tenant-scoped **bounded JSON site snapshot** with up to 200 SEO records from each collection, explicit coverage flags and redacted DNS/reviewer secrets. NOT a full account/workspace export.
- GET /v1/sites/:siteId/summary (explicitly sampled, evidence-aware reporting)
- GET /v1/sites/:siteId/opportunities.csv (tenant-filtered, spreadsheet-safe CSV)
- GET /v1/sites/:siteId/opportunities
- POST /v1/sites/:siteId/opportunities/import {source:"search_console",rows:[{keyword,clicks,impressions,position}]} — requires dedicated seo:import server scope; seo:manage alone is forbidden
- GET/POST /v1/sites/:siteId/prospects; POST {publication,url,relevance}
- PATCH /v1/sites/:siteId/prospects/:id/status {status}
- GET/POST /v1/sites/:siteId/briefs; POST {keyword,angle} (always begins as an unpublished draft)
- PATCH /v1/sites/:siteId/briefs/:briefId/review {status:"approved"|"rejected",note} — a one-time server-attributed editorial decision, never a CMS publication; rejected reviews require a 10+ character reason

## Reports for an owned site

The following paths are relative to `/v1/sites/:siteId`. The server checks the signed workspace before reading site data.

| Method and path | Permission | Evidence |
| --- | --- | --- |
| `GET /opportunity-insights` | `seo:view` | Weighted CTR from up to 200 stored Search Console rows ordered by priority. Up to 20 suggestions with position 4–20, at least 100 impressions and CTR below the sample average. No CTR when there are no valid impressions. |
| `POST /audit/technical` | `seo:manage` and DNS proof | One observed page, with optional AI crawler policies, script dependence, HTML size and structured data types. |
| `POST /audit/pages` | `seo:manage` and DNS proof | A current page sample and an optional comparison sample. Groups issues by severity and affected pages. |
| `POST /audit/pages/export` | `seo:manage` and DNS proof | A tenant-scoped CSV snapshot of every observed finding and affected URL, including source, coverage and explicit comparison states. No crawl or history is stored. |
| `POST /backlinks/verify-observation` | `seo:manage` and DNS proof | Validates submitted source and target URLs, status, content type and links without fetching a page. |
| `POST /backlinks/verify` | `seo:manage` and DNS proof | Checks one external HTTPS source for a link to the verified site in static HTML. Requires `sourceUrl` and `targetUrl`. |

### Comparing pages

Send `pages` and, optionally, `previousPages` as arrays of 1–25 observations each. The entire JSON body is limited to 64 KiB. Each observation includes an absolute HTTP(S) `url`, an integer `status`, strings `title`, `description`, `canonical`, `robots`, non-negative integer counts `h1Count`, `imagesWithoutAlt` and a boolean `viewport`. Use empty strings for absent tags. Optional fields are `requiresJavaScript`, `htmlBytes`, `structuredDataTypes`, `aiCrawlerRules` and up to 50 `internalLinks` per page. Supply only links within the verified domain. Resolve relative links against the document base before submission if the page uses a different base URL. Omit private URLs and credentials.

Use `report.pages` to look up the zero-based page references in `issues` and `links.brokenLinks`. A broken link requires a matching target observation with status 400–599. Fragments are ignored and query strings are retained. Missing targets are counted separately. Only required single-page checks are compared across samples. Content checks require a 200 in both samples. A missing URL is listed in `comparison.notResampled`. `comparison.statusChanges` records the previous and current observed HTTP status only for URLs present in both samples whose status differs; this is not independently verified repair. The server neither fetches nor persists these audit samples.

For a consolidated CSV, POST the same body to `/v1/sites/:siteId/audit/pages/export`. The file contains one row per finding and page, explicit link rows with source/target URLs and target HTTP status for observed 4xx/5xx links, plus comparison rows for `not_resampled`, `appeared`, `still_present`, `no_longer_observed_not_verified_fixed`, `added` and `content_not_comparable`. The target URL/status and sample link coverage counters (`link_sources`, `checked_links`, `unsampled_links`) preserve link evidence; unsampled targets are not asserted broken. `http_status_changed` comparison rows include the prior HTTP code in the appended `previous_http_status` column and the current code in `http_status`, including transitions between two non-200 codes. Other rows leave the prior status empty. It records `caller_supplied_observations`, bounded coverage and processing time. A missing or no-longer-observed issue is not proof of repair. This export requires a DNS-verified site and signed `seo:manage` permission; it does not persist data or create a public link.

Backlink verification makes a separate network request only on the independent verification route. It evaluates a maximum of 512 KiB per response and follows up to three validated HTTPS redirects. The scan excludes inert markup and does not run JavaScript. A match at check time establishes neither editorial endorsement nor ranking impact.

## Install & deploy

Requires Node 22. Run `npm ci` then `npm run check`. One runtime dependency, pinned by the lockfile: `pg` 8.23.1 (node-postgres), used only when `SEO_DATABASE_URL` is set.

**Datastore, recommended path (Coolify PostgreSQL, no PostgREST):** create a PostgreSQL database in Coolify on the same server as the app, then run the owner-only `scripts/db-provision.mjs` once from the app's terminal (dry run first; `--apply --confirm-database=<name>` applies `sql/provision/before-migrations.sql`, migrations 0001→0005 and the least-privilege `seotakatak_app` role in one transaction). Set `SEO_DATABASE_URL=postgres://seotakatak_app:<password>@<internal host>:5432/<db>` as a Coolify runtime secret and redeploy. `/ready` refuses a superuser or a role without `BYPASSRLS`, and logs a credential-free `datastore_readiness` line explaining why. Step-by-step: `docs/DEPLOYMENT.md` (2026-12-15 section). The legacy PostgREST settings below remain supported when `SEO_DATABASE_URL` is unset.

1. Review and apply `sql/0001_seo_core.sql` followed by `sql/0002_domain_verification.sql`, `sql/0003_brief_editorial_review.sql`, `sql/0004_site_deletion_receipts.sql` and `sql/0005_shared_rate_limits.sql`, in that order, on the approved existing Coolify PostgreSQL instance with a compatible PostgREST gateway. This is a new schema: DO NOT change the TAKATAK V1 production DB without the database release coordinator approval.
2. Set all variables in .env.example as runtime secrets in Coolify, never at build time. The service role key must never be sent to a browser.
3. Set identical SEOTAKATAK_SIGNING_KEY in TAKATAK V1 and the SEO service. Configure SEOTAKATAK_API_URL in TAKATAK V1, pointing to the internal HTTPS SEO API.
4. Build using the repository Dockerfile. Check GET /health = 200, GET /ready = 200, and GET /v1/sites without a valid token = 401. Test real database reads/writes and cross-tenant access before production launch.
5. The V1 portfolio and deletion receipts have merged. The V1 coordinator must allow each additional reporting route and verify its permissions in the dashboard. Preserve the existing audit and ranking pages.

## Safety and scope

Only independent editorial outreach, relevant content and compliant citations; no purchased link packages or automated manipulative reciprocal links. Search Console measurements are evidence-backed, not invented. Do not expose cross-tenant metrics. Store service role secrets server-side only.

See docs/ROADMAP.md for the remaining phases and production prerequisites.

## Abuse prevention and complete schema readiness

The Node service applies per-process authenticated request quotas: read 120/minute, write 30/minute and trusted Search Console ingestion 8/minute per tenant and signer. The API returns HTTP 429 and Retry-After when exceeded. These process-local limits are not an organization-wide distributed quota; production should additionally apply Coolify/reverse-proxy or shared-store limits. The public `/ready` endpoint verifies required columns in all four SEO PostgREST tables, **including verification columns from SQL migration 0002**, without returning tenant records. It cannot report readiness before both migrations are present.

## Isolated SQL migration verification

`SEOTAKATAK CI` now starts a disposable PostgreSQL 16 container, bootstraps only its test-only Supabase `anon` and `authenticated` roles, runs migrations `0001` through `0005` in order and asserts review consistency, composite tenant foreign keys and cascading deletion in a rollback transaction. Run `bash scripts/test-sql.sh` where Docker is available. **This never migrates production or connects to a paid database.** Real migrations still require owner approval, backups and release coordination.

## SEO data export integrity and role validation

The `/v1/workspace/export` API is an authenticated, per-tenant paginated view, not a guaranteed point-in-time snapshot. Retrieve every page of the four collections, following `nextOffset`, to obtain the currently available records. The content may change between page requests. Public/visitor roles must never have direct table privileges: CI now asserts PostgreSQL RLS on all SEO tables and no `anon` or `authenticated` table read/write privileges. This is tested in disposable Postgres, not by inspecting the owner's production grants.

## Atomic SEO deletion receipts (reviewed migration 0004 required)

A signed `seo:manage` operator can delete one owned SEO site after the exact-hostname and separate-confirmation checks. The server calls `seo_delete_site_with_receipt` in PostgreSQL: a single transaction locks the owned site, records deleted-child counts and the server-authenticated reviewer profile ID, deletes the site and cascades its dependent SEO rows. A wrong workspace/domain or a repeated request produces no successful receipt. The database retains a tenant-scoped receipt without retaining the deleted hostname in plaintext; the receipt API never returns the actor ID. Server-only `service_role` has EXECUTE permission, while `anon` and `authenticated` do not. An operational database receipt is **not** a cryptographic seal, a complete cross-product erasure certificate, or a retention-policy substitute. Approval of 0004 and a written retention/subject-access policy are outstanding.

## Privacy-safe operational observability

Each HTTP response includes a server-generated `X-Request-ID` UUID. The Node listener logs structured `http_request` records containing only request ID, broad route category (`health`/`ready`/`api`), method, status and elapsed milliseconds; it never logs tokens, request body, original URL/query, customer identifiers or IP addresses. Unexpected handler exceptions produce a 503 `service_unavailable` with a matching, identifier-only error log, not a stack trace to the browser. CI exercises real HTTP request IDs and ensures no token/body leak. Managers can use the request ID to correlate operational problems when Coolify logging is enabled; there is no external alerting integration yet.

## PostgREST memory and privacy boundary (2026-10-16)

The server-side data adapter enforces the maximum size of a PostgREST response **during stream consumption**, before buffering it in memory: 1,048,576 UTF-8 bytes per response. Larger payloads cancel the upstream stream and return a safe API unavailable status without exposing service-role secrets. JSON returned under this bound is still parsed and validated by the existing API. Normal site, opportunity, prospect and brief lists query only their explicit public columns at the PostgREST `select` layer, never `*`; privileged operations such as DNS ownership checks still retrieve the additional private fields they legitimately need. This limit protects the application process; it does not create additional records or guarantee full export coverage.

## Multi-instance request quotas (reviewed migration 0005 required)

Migration `sql/0005_shared_rate_limits.sql` adds `seo_api_rate_buckets` and privileged SECURITY INVOKER `seo_consume_api_quota` with atomic `INSERT ... ON CONFLICT DO UPDATE` counters. The subject is hashed before storage, with separate tenant and read/write/import buckets. The database clock controls the 60-second windows across multiple Node instances. Locally rejected bursts avoid a database call; requests otherwise must also pass this shared quota. A limit hit returns HTTP 429 with Retry-After; an unavailable quota datastore yields a safe HTTP 503 rather than silently allowing access. PostgreSQL integration tests prove 8 allowed/12 denied when 20 import requests run concurrently. Only server-side `service_role` can execute the RPC; anon/authenticated are denied. Counters are operational, **not** an approved customer billing or legal retention policy. No actual Supabase database has been migrated yet.

## Google Merchant Center Free Listings — initial read-only backend integration

`POST /v1/sites/:siteId/merchant/inspect` is a **server-to-server only** read-only Merchant API v1 inspection (account GET, processed products GET, actual reported destination statuses/issues). Requires a 60-second TAKATAK V1 JWT with `seo:import` **and** a trusted `merchant_account_id` claim, tenant-owned **DNS verified** SEO site, and a short-lived OAuth token obtained by the matching merchant's V1 server-side Google connection. Product pages are bounded (max 50) and source responses capped at 1 MiB; the result never returns or stores OAuth tokens. This is not a product upload, a linked/connected dashboard status, or evidence of Google listing appearance. **No real OAuth merchant connection has been activated.** See `docs/MERCHANT_API_V1_INTEGRATION.md`. Google's legacy Content API for Shopping sunset 2026-08-18; Merchant API v1 is required.

### Merchant diagnostic inspection (read-only, not yet connected)

`POST /v1/sites/:siteId/merchant/diagnostics` reports the existing account's **Google Merchant API v1 data-source metadata and account issues** via fixed Google GET endpoints only. Uses the same signed TAKATAK tenant/site/`seo:import`/`merchant_account_id` authorization as `/merchant/inspect`, including DNS ownership proof and transient server-only OAuth access token. The JSON output is bounded and redacts private feed-fetch credentials and unknown provider fields. Product and data-source collection pagination is independent. Empty provider arrays and absent product status are not errors or guarantees. All development tests use synthetic identifiers and mocked provider responses; no real Merchant Center account, feed or customer data was accessed or uploaded. See [issue #2](https://github.com/takatakca/SEOTAKATAK/issues/2) for required owner-approved Merchant OAuth/V1 bridge.

## Operator-only, read-only tenant isolation smoke

After approval, supply `SEOTAKATAK_HEALTH_URL` and `EXPECTED_COMMIT_SHA` from the verified release. Set `SEO_SMOKE_V1_VIEW_TOKEN_A` and `SEO_SMOKE_V1_VIEW_TOKEN_B` only in an ephemeral operator session. TAKATAK V1 must issue both tokens for separate authorized workspaces with `seo:view` alone and a lifetime of at most 60 seconds. Tenant A needs one existing site.

Run `npm run smoke:live-tenants`. The command requires the approved SHA on both public health responses and the anonymous 401 before it uses either token. It compares all site IDs returned in the two portfolios and their first export pages, then reports the checks, revision and counts. It also checks one owner lookup and the corresponding cross-workspace 404. Coverage is limited to those samples. Authenticated GETs consume quota. No site or customer record is changed. See [database checks](docs/DEPLOYMENT.md#read-only-service-access-check) if readiness or the first signed request returns 503.

## Optional persistent audit history (draft release gate)

The existing stateless audit routes are unchanged. A separate opt-in API stores bounded, tenant-scoped server-generated audit snapshots after explicit retention consent; supports read-only history comparison, and prepares a durable schedule/lease contract without a running crawler or timer. See [audit history and scheduled-crawl readiness](docs/AUDIT_HISTORY_READINESS.md). Migration `0006_audit_history.sql` and `SEO_AUDIT_HISTORY_ENABLED=true` require database-owner approval and staging evidence; the flag is false by default. No production activation is part of this PR.

The optional [approved static audit collector and lease worker](docs/AUDIT_CRAWLER_READINESS.md) is not connected to runtime scheduling. It requires fresh DNS ownership proof and an explicit per-site path allowlist; CI exercises only synthetic HTTPS/DNS fixtures and disposable SQL. No real crawl is part of this PR.
