# V1 SEO audit-history CSV bridge — route and tenant acceptance

**Status: preparation only.** No V1 source change, V1 branch/PR, live tenant request, token issuance, production mutation, merge or deployment was performed.

## Evidence baseline

- TAKATAK V1 main: `d807861abd15748d081d37f6f33cae568382ae65`.
- V1 bridge `src/lib/seo/seotakatak-bridge.ts`: blob `3f8287683399ec0278e0bd8bbefaca010e7049e4`.
- V1 SEO static QA `scripts/verify-seo-free-tools.ts`: blob `a6c8278badf095efd2a039a5df7f86a0a586f84c`; it has no audit-history CSV route assertions.
- Existing V1 private CSV route `src/app/api/seo/sites/[siteId]/opportunities.csv/route.ts`: blob `d1b53e07634898b0d0ef3d49dd712f598b0fce8c`. Existing JSON snapshot route: blob `5a4ab3adacbe297b11714f3a8a616c83c576071d`.
- Backend PR #15 code checkpoint: `b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d`. Relevant files: `src/app.mjs` blob `a9a7e30f562674c19b1c393970044567f36f4b90`; `src/auth.mjs` blob `cf7029e7863d77a2ecdfa30047759cf9a3dd17f6`; `src/audit-history.mjs` blob `c7a9a7ba11373e079abd972b7999dded0bb5bff9`; `src/audit-page-set.mjs` blob `ab710d48574e31af7b5eb8f28bee8c9d00871cac`; `tests/audit-history.test.mjs` blob `3238e62d0504d0745748bae189b9114627ef23d4`.
- The backend CSV export implementation and tests are already in PR #15. This document does not recreate or modify them.

## Backend contract already present on PR #15

`GET /v1/sites/{siteId}/audit/history/{snapshotId}/export`

Backend dispatch verifies a signed V1 JWT and requires `seo:view` for GET; resolves the site with `ownedSite(tenantId, siteId)` (foreign tenant/site returns 404); requires audit history enabled and DNS-verified site; accepts a UUID snapshot ID and no query parameters; reads the active snapshot using signed tenant + site + snapshot IDs; and returns raw `text/csv; charset=utf-8`. The stored CSV renderer enforces a 2,000,000-byte cap and carries capture time, provenance and bounded coverage. GET does not crawl or write data.

Existing backend tests cover synthetic A/B, anonymous denial, `seo:import`-only denial, foreign site/snapshot 404, disabled history, unverified site and immutable export provenance. PostgREST HTTP integration runs against disposable local PostgreSQL/PostgREST. These are not real V1 sessions or production acceptance.

## Required V1 bridge change (coordinator-owned)

The current V1 `callSeo` helper is incompatible with this route in two ways: its strict path allowlist omits audit-history export, and it always sends `Accept: application/json` then parses `response.json()`. The backend endpoint returns raw CSV. **Do not route it through the generic JSON helper.** Add a dedicated server-only raw-CSV helper and Next route, preserving the JSON helper's invariants.

Recommended implementation:
- Bridge function: `downloadSeoAuditHistoryCsv(siteId, snapshotId)` in `src/lib/seo/seotakatak-bridge.ts`.
- API route: `GET /api/seo/sites/[siteId]/audit/history/[snapshotId]/export`, Node runtime and force-dynamic.
- Reject invalid/noncanonical UUIDs before any network call.
- Resolve `getServerAccessContext()`; require `access.mode === "client_scoped"`, `view_dashboard` and `view_reports`. Derive tenant from `access.activeClientId` and subject from `access.profileId`; never accept tenant, profile, permission, JWT or backend origin from the browser.
- Confirm the site is in `listSeoManagedSites()` for that selected workspace. Normalize a foreign/non-member site to 404 at the route boundary to avoid an existence oracle.
- Use the existing configured HTTPS origin and signing key. Sign with `manage:false, ingest:false`, which yields exactly `permissions:["seo:view"]` and a maximum 60-second JWT. Do not forward `seo:manage`, `seo:import` or require `manage_integrations` for this read.
- `merchant_account_id` is not needed for this audit export. It belongs to the separate Merchant API import/inspect contract and must not be fabricated or added to this token.
- Fetch only `/v1/sites/{siteId}/audit/history/{snapshotId}/export`, method GET, `Accept: text/csv`, no body/query, `cache:"no-store"`, `redirect:"error"`, bounded timeout.
- Require HTTP 200 and `text/csv`. Enforce 2,000,000 bytes while streaming (also reject oversized declared Content-Length); do not read an unbounded body before checking size.
- Preserve CSV bytes. Generate attachment filename from validated UUID, not an upstream header. Response headers: `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="seotakatak-audit-{snapshotId}.csv"`, `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`.
- Map insufficient V1 session to 403, foreign site/snapshot to 404, backend DNS/state conflict to 409, disabled/unconfigured to 503, malformed upstream content/oversize to generic 502/503. Never log tokens, workspace IDs, CSV body or raw upstream errors.

## Permission matrix

| V1 session | Expected result | Backend JWT |
|---|---|---|
| Selected client + `view_dashboard` + `view_reports` | Allow own export | `seo:view` only |
| Missing selected client / non-client-scoped mode | Deny before fetch | None |
| Missing `view_dashboard` or `view_reports` | 403 before fetch | None |
| `manage_integrations` without both read permissions | Deny before fetch | None |
| Manager with both read permissions | Allow; do not forward manage privilege | `seo:view` only |
| Invalid UUID or foreign site | Reject before fetch / 404 | None |
| Backend 401/403, 404, 409, 503 | 403, 404, 409, 503 | Short-lived read token |
| Wrong MIME, redirect, timeout, oversized body | Fail closed | Short-lived read token |

## V1 automated tests to add when a V1 feature branch is authorized

1. Bridge unit tests with mocked access context, permission resolver, portfolio lookup and fetch: valid selected tenant; invalid IDs; no workspace; missing each permission; foreign site; upstream failures.
2. Decode test JWT payload in memory and assert `iss=takatak-v1`, `aud=seotakatak`, tenant = activeClientId, subject = profileId, exact `permissions:["seo:view"]`, `exp-iat<=60`, and no `merchant_account_id`. Never print the token.
3. Assert exact GET path, `Accept:text/csv`, no body/query, no-store, redirect:error, timeout and streaming byte cap.
4. Route tests: 200 preserves CSV and safe attachment headers; 403/404/409/503 mapping; invalid MIME, redirect, timeout and oversize fail closed; private/no-store and nosniff always apply.
5. Extend `scripts/verify-seo-free-tools.ts` with static checks for the dedicated helper, both V1 permissions, active-tenant/site membership, exact path, read-only token, bounded raw CSV and route headers. Keep `callSeo` JSON-only.
6. Add V1 integration tests with independent mocked contexts A/B and mock backend: A only receives A's site/snapshot; B only B's; A→B and B→A return 404; A token cannot export B's site even with syntactically valid UUIDs.

## Real tenant A/B acceptance — read-only, not yet run

**Preconditions**
- Owner-approved staging/release with verified exact served backend SHA, trusted TLS, `/health=200`, `/ready=200` including DB/schema readiness, anonymous `/v1/sites=401`.
- Audit-history migration/feature flag already enabled in that test environment; no migration or flag change is part of this test.
- Two existing, distinct V1 client workspaces A/B. Each already has one DNS-verified SEO site and one active, non-expired audit snapshot. Do not create users, sites or snapshots for this GET-only test.
- Two separate authenticated V1 sessions/operator contexts. V1 issues fresh read-only `seo:view` tokens (maximum 60 seconds). Keep tokens only in ephemeral process memory/environment; never paste into chat, GitHub or Drive.

**Read-only sequence**
1. A exports its own site + snapshot: 200 CSV.
2. B exports its own site + snapshot: 200 CSV.
3. A requests B's site + snapshot: 404.
4. B requests A's site + snapshot: 404.
5. A requests its own site with a foreign snapshot ID, and B repeats the inverse: 404.
6. Anonymous/expired/bad-signature: backend 401. Missing V1 dashboard/report permission: 403 before backend.
7. Verify content type, capture timestamp, provenance and bounded coverage. Confirm no tenant ID, request ID, token, cookie, secret, raw page title/description or cross-tenant content appears.
8. Confirm only GETs occurred, no recrawl, and no site, snapshot, policy or customer record was created/changed.

Record aggregate pass/fail, HTTP status and non-identifying counts only. Do not record workspace IDs, domains, JWTs, CSV bodies or customer details.

## Existing test coverage and non-duplication

- Backend `scripts/verify-live-tenant-isolation.mjs` is read-only and accepts two V1-issued `seo:view` tokens. It checks health, readiness, anonymous 401, A/B portfolios, A-owned site 200, B-on-A-site 404 and first workspace export page. It does **not** test the V1 Next route or audit-history CSV.
- V1 `scripts/check-tenant-isolation.ts` creates real rows and test profiles in a database; its header requires a disposable database. Do not run against production or an unapproved database.
- Backend `tests/audit-history.test.mjs` and `scripts/smoke-audit-postgrest.mjs` already cover synthetic A/B and disposable PostgREST isolation for the backend CSV route. Do not duplicate or change the CSV implementation in PR #15.
- No open V1 SEO bridge PR was found in the open-PR scan; prior V1 SEO deletion-receipt PR #196 is closed. No V1 source branch or PR was created by this pass.

## Current release/CI evidence (2026-12-14)

- PR #14 head `ff401870d15dad487783c3e98f0274d76298f501`: no exact-head check runs/statuses. Last code checkpoint `766b5a7259b93654dcbdd7a00d9d7b40bd2076de` has CI #184 / run `49221371953` SUCCESS; comparison confirms later changes from that checkpoint are documentation only.
- PR #15 head `566562133a024e57f5f7ad0b04ea4c9d3bff2604`: no exact-head check runs/statuses. Parent code checkpoint `b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d` has CI #185 / run `49230975468` SUCCESS, including 153/153 Node tests, disposable PostgreSQL/PostgREST checks and Docker build. Do not transfer CI to the docs-only head.
- PR #14/#15 remain OPEN/DRAFT/UNMERGED. Main `62cd1921195890aa6a043354e07a89620d213c77` is unprotected. PR #15 still targets the PR #14 branch; its metadata base SHA was `402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f` while the current PR #14 branch head is `ff401870d15dad487783c3e98f0274d76298f501`. Coordinator should verify/synchronize the stacked base before integration; no rebase/merge was done.
- Fresh public GET: `https://takatak.ca/seo` returned HTTP 503 (marketing route only, not proof that SEO API returned 503). The alternate fetcher rejected the three `seo.takatak.ca` API URLs as `invalid_url` and timed out on Coolify health; ordinary web opens were inaccessible. No trusted TLS, API status or served SHA established. Do not loop on these probes.
- Verdict: bridge and A/B acceptance preparation advanced; no V1 code, production or live tenant changes; SEO project remains NOT FINALIZED / NO-GO / NOT LIVE.

## Next actions

1. V1 coordinator reviews this contract and authorizes a dedicated V1 feature branch; implement only the bridge helper, route and tests above.
2. Keep PR #15 backend CSV code unchanged; coordinator reconciles the stacked PR #15 base with current PR #14 before integration.
3. After V1/backend exact-head CI pass, obtain owner-approved staging infrastructure and existing A/B site/snapshot fixtures; run the read-only sequence with two fresh V1-issued `seo:view` tokens.
4. Only after separate owner approval, complete DNS/Coolify/database release gates and verify exact served SHA.

No email/external message, purchase/payment, reset, disconnect, merge, deployment, workflow dispatch/rerun, DNS/Coolify/database/V1 production mutation, production migration/GRANT, secret access, live crawl or scheduler activation was performed.


## 2026-12-14 02:59 EST — V1 source-level verification addendum

This addendum supersedes earlier assumptions where it is more specific. V1 source was inspected read-only at main SHA `d807861abd15748d081d37f6f33cae568382ae65`.

### Exact V1 source evidence

- `src/lib/seo/seotakatak-bridge.ts` blob `3f8287683399ec0278e0bd8bbefaca010e7049e4` imports `server-only`, owns `configuredEndpoint()` and `signWorkspace()`, and defines the strict JSON-only `callSeo()`.
- `signWorkspace({manage:false,ingest:false})` signs exactly `permissions:["seo:view"]`, `iss:"takatak-v1"`, `aud:"seotakatak"`, `sub:profileId`, `tenant_id:activeClientId`, `iat=now`, `exp=now+60`. The key remains server-side.
- `getServerAccessContext()` blob `02ad633dae19a8e98b74983c28fcac225fbe8a6f` returns the discriminated access context. Only `client_scoped` supplies `activeClientId` and `profileId`; the resolver uses React `cache()` for request-local deduplication.
- `hasEffectivePermission()` blob `709ccb89dd42b62136f535cabd2f59bd3bd83dd8` resolves base/custom permissions and removes denied permissions. Check both `view_dashboard` and `view_reports`.
- `listSeoManagedSites()` in the bridge reads the active workspace portfolio using the JSON bridge; use it for an explicit site-membership check before export. `downloadSeoSiteSnapshot()` already follows this pattern.
- Existing `downloadSeoOpportunities()` checks both required permissions and uses GET, `Accept:text/csv`, no-store, redirect:error and a 7-second timeout, but reads with `response.text()` and checks 200,000 JavaScript characters; it does not check the site against `listSeoManagedSites()`. Do not copy these weaknesses. The new route must preserve bytes and stream-count actual bytes against the backend 2,000,000-byte limit.
- Existing raw CSV route `src/app/api/seo/sites/[siteId]/opportunities.csv/route.ts` blob `d1b53e07634898b0d0ef3d49dd712f598b0fce8c` establishes `dynamic="force-dynamic"`, `runtime="nodejs"`, async params, raw `Response`, attachment, private/no-store and nosniff headers.
- Existing static QA `scripts/verify-seo-free-tools.ts` blob `a6c8278badf095efd2a039a5df7f86a0a586f84c`; package already has `qa:seo-free-tools`, and V1 CI already runs `qa:seo-history` and `qa:seo-free-tools`. CI blob `d279567e7495401a5a6040ecbc63153e2e27b583`. Add a dedicated `qa:seo-audit-history-csv` step rather than hiding the new tests in an unrelated suite.

### Backend response/status details confirmed

Backend `src/app.mjs` blob `a9a7e30f562674c19b1c393970044567f36f4b90` verifies the bearer before routing, requires `seo:view` for GET, and calls `store.ownedSite(tenantId,siteId)` before audit routing; a foreign/nonexistent site is 404. Backend `src/audit-history.mjs` blob `c7a9a7ba11373e079abd972b7999dded0bb5bff9` returns:
- invalid query: 400;
- missing/foreign snapshot: 404;
- site not DNS verified: 409;
- audit history disabled or invalid stored CSV: 503;
- successful export: raw CSV plus content type and generated filename.
Backend `src/server.mjs` blob `18b52e06a508a50591ef1946f80faf57bda238ea` sends the raw string with `Content-Type` and `Content-Disposition`, and sets no-store/nosniff defaults. Read quota can return 429.

### Coordinator package

A separate explicit approval package is now prepared at `docs/V1_BRIDGE_COORDINATOR_APPROVAL.md`. It names the V1 base SHA, proposed (not created) branch, exact allowed files, helper/route/test scope, existing npm/CI commands, status map and requested approval text. It explicitly says no V1 branch or source edit is authorized until the V1 coordinator approves. No V1 branch has been created.

### Current fleet recheck — 2026-12-14 02:59 EST

- SEOTAKATAK main: `cc5a1751d93d166edc22555eb4eff62dfd79985b`; PR #14 base metadata remains `62cd1921195890aa6a043354e07a89620d213c77`.
- PR #14 head `ff401870d15dad487783c3e98f0274d76298f501`: no exact-head status contexts/check runs. Last code checkpoint `766b5a7259b93654dcbdd7a00d9d7b40bd2076de`, CI #184 / run `49221371953`, completed SUCCESS.
- PR #14 vs latest main: 76 ahead, 7 behind, diverged; GitHub reports `mergeable=false`, `mergeable_state=dirty`.
- PR #15's previous observed head `f4200c53924547a6cd920ae06b33e971039841eb` was 21 ahead and 2 behind current PR #14 head `ff401870...`, merge base `402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f`. This stack must be rechecked at the latest PR #15 head after documentation updates. No rebase/merge.
- PR #15 code checkpoint `b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d`, CI #185 / run `49230975468`, completed SUCCESS. This is not CI for later documentation-only heads.
- Read-only direct opens of `https://seo.takatak.ca/health` and `/ready` were inaccessible at tool level and returned no HTTP status. Latest recorded DNS evidence in main's release notes is recursive NXDOMAIN for A/AAAA/CNAME; no fresh 200/200, TLS or served SHA was obtained. Do not loop on failed 503/URL probes.
- Competitor recheck is recorded in `docs/COMPETITIVE_RECHECK_2026-12-14.md`; it benchmarks Semrush, Ahrefs, SE Ranking and AgencyAnalytics against public TAKATAK claims. It is not hands-on account testing.
- Verdict remains NO-GO / NOT LIVE.

No V1 branch/source edit, tenant token/session, live tenant request, database write, migration, DNS/Coolify change, merge, deployment, workflow dispatch/rerun, email/external message, purchase/payment, reset, disconnect, live crawl or scheduler activation was performed.
