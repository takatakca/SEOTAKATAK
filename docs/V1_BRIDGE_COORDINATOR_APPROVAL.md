# V1 coordinator authorization package — SEOTAKATAK audit-history CSV

**Decision requested:** authorize a code-only V1 feature branch and implementation of the dedicated, tenant-scoped raw-CSV bridge.  
**Current decision:** NOT AUTHORIZED / NOT STARTED. This document is a request package, not approval.

## Target and baseline

- Repository: `takatakca/takatak-v1`
- Base: `main` at `d807861abd15748d081d37f6f33cae568382ae65`
- Proposed branch name (not created): `agent/v1-seotakatak-audit-history-csv-20261214`
- Backend repository: `takatakca/SEOTAKATAK`
- Backend route already implemented on draft PR #15: `GET /v1/sites/{siteId}/audit/history/{snapshotId}/export`
- Existing backend CSV code/tests must remain the single implementation of snapshot retrieval, serialization, provenance and storage. Do not duplicate backend CSV work in V1.

## Evidence from the current V1 main

| Source | Current blob SHA | Relevant behavior |
|---|---|---|
| `src/lib/seo/seotakatak-bridge.ts` | `3f8287683399ec0278e0bd8bbefaca010e7049e4` | Server-only bridge, HMAC JWT signing, JSON-only generic helper, existing CSV and JSON exports |
| `src/lib/security/access-context.ts` | `02ad633dae19a8e98b74983c28fcac225fbe8a6f` | Per-request cached access context; selected workspace, profile and runtime |
| `src/lib/security/effective-permissions.ts` | `709ccb89dd42b62136f535cabd2f59bd3bd83dd8` | Effective permission resolver including denied overrides |
| `src/app/api/seo/sites/[siteId]/opportunities.csv/route.ts` | `d1b53e07634898b0d0ef3d49dd712f598b0fce8c` | Existing Node/force-dynamic raw CSV route and safe download headers |
| `scripts/verify-seo-free-tools.ts` | `a6c8278badf095efd2a039a5df7f86a0a586f84c` | Existing static SEO access/route assertions |
| `.github/workflows/ci.yml` | `d279567e7495401a5a6040ecbc63153e2e27b583` | Existing SEO history and free-tools CI steps |

### Important existing-code constraints

1. The bridge module imports `server-only`; the signing key and JWT must remain server-side.
2. `signWorkspace({manage:false,ingest:false})` produces the exact backend scope `["seo:view"]`, with issuer `takatak-v1`, audience `seotakatak`, tenant from the selected client, subject from the authenticated profile, and a 60-second lifetime.
3. `getServerAccessContext()` returns a discriminated `access`; only `client_scoped` exposes the trusted `activeClientId` and `profileId`. The resolver is React-request cached; no user access token is returned.
4. `hasEffectivePermission` must be used for both `view_dashboard` and `view_reports`, respecting denied permissions.
5. `listSeoManagedSites()` reads the portfolio through the existing signed JSON bridge. Confirm the requested site is in that active workspace's portfolio before the raw export request.
6. Existing `downloadSeoSiteSnapshot` already demonstrates the portfolio-membership check before export.
7. Existing `downloadSeoOpportunities` is not a sufficient implementation template by itself: it uses `response.text()` and a 200,000-character check, and it does not first verify site membership. The new endpoint must preserve raw bytes and enforce the backend's 2,000,000-byte cap by bytes while streaming.
8. The generic `callSeo` helper is deliberately JSON-only and uses a strict path allowlist. Do not weaken its parser or route allowlist to accommodate a raw CSV response.

## Requested V1-only code scope

Create only the following on the proposed branch:

1. **Modify** `src/lib/seo/seotakatak-bridge.ts`:
   - Add `downloadSeoAuditHistoryCsv(siteId, snapshotId)`.
   - Validate both IDs against the existing canonical UUID pattern before any network request.
   - Require `access.mode === "client_scoped"`, `view_dashboard` and `view_reports`.
   - Resolve `listSeoManagedSites()`; if the site is not in the selected workspace, return not-found (do not disclose whether another tenant owns it).
   - Reuse the existing configured HTTPS origin and HMAC signing implementation. Sign only `seo:view`; never `seo:manage`, `seo:import` or a fabricated `merchant_account_id`.
   - Make one GET to the exact backend path with no query string/body, `Accept: text/csv`, `cache:"no-store"`, `redirect:"error"` and the existing bounded 7-second timeout.
   - Require HTTP 200 and a strict `text/csv` media type. Reject null body, redirects, malformed content type, oversized declared length and oversized actual streamed body.
   - Stream-count bytes; abort/cancel once the total exceeds 2,000,000 bytes. Preserve the original byte sequence; do not decode/re-encode CSV or buffer an unbounded `response.text()`.
   - Return a typed safe result; do not return raw backend error bodies, secrets, JWTs, or upstream URLs.

2. **Add** `src/app/api/seo/sites/[siteId]/audit/history/[snapshotId]/export/route.ts`:
   - Follow existing `dynamic="force-dynamic"`, `runtime="nodejs"`, and async `params:Promise<...>` conventions.
   - Return the CSV as a raw `Response`, not JSON.
   - Build the attachment name only from the validated snapshot UUID.
   - Always set `Content-Type:text/csv; charset=utf-8`, `Content-Disposition: attachment`, `Cache-Control: private, no-store`, and `X-Content-Type-Options:nosniff`.
   - Map only safe typed errors: unauthorized 403; foreign/missing site or snapshot 404; backend state conflict 409; backend disabled/unconfigured 503; invalid upstream response or oversized body 502/503; rate limit 429 with a sanitized retry hint only if supplied.
   - Do not expose response bodies, domains, tenant IDs, tokens or internal exceptions.

3. **Add** `scripts/verify-seo-audit-history-csv.ts` and an npm script `qa:seo-audit-history-csv`:
   - Test the pure streaming byte-cap helper at 0, exactly 2,000,000 and 2,000,001 bytes; multi-chunk boundary, declared-length oversize, absent body, malformed UTF-8 only if the implementation decodes, cancellation after overflow, and no partial download.
   - Test pure permission/site-membership policy with synthetic A and B contexts; A sees A only, B sees B only, A-to-B and B-to-A normalize to 404, missing either permission denies before fetch, non-client-scoped access denies.
   - Static source checks assert the dedicated exact path, GET, no query/body, no-store, redirect:error, timeout, both V1 permissions, selected workspace membership, exact `seo:view` scope, streaming byte cap and safe response headers.
   - Do not create database rows, profiles, sessions, real tenant fixtures or JWTs in production.

4. **Update** `scripts/verify-seo-free-tools.ts` only as needed to assert the new route remains separate from generic JSON `callSeo`.

5. **Update** `package.json` and `.github/workflows/ci.yml` to run the dedicated QA step. Existing CI already runs `qa:seo-history` and `qa:seo-free-tools`; retain both.

## Backend response contract and status map

The backend route in PR #15:
- Global GET authentication requires signed `seo:view`; missing scope returns 403, invalid/expired signature returns 401.
- The dispatch layer calls `store.ownedSite(tenantId, siteId)` before audit routing; foreign/nonexistent site returns 404.
- Audit history disabled returns 503 `audit_history_disabled`.
- Site not DNS verified returns 409 `site_not_dns_verified`.
- Export query parameters are rejected with 400 `invalid_audit_export_query`.
- Missing/foreign snapshot returns 404 `audit_snapshot_not_found`.
- Invalid stored report or CSV serialization failure returns 503 `audit_history_unavailable`.
- Success is raw CSV, `text/csv; charset=utf-8`, generated filename based on the snapshot UUID. The backend renderer enforces 2,000,000 output bytes.
- The backend server also uses no-store/nosniff and logs only request metadata, not raw URLs, tokens, bodies or customer identifiers.
- Shared read quota can return 429.

Do not make changes to `SEOTAKATAK` backend code, SQL, migrations, or deployment as part of the V1 branch.

## Required validation before V1 PR review

Run in the V1 repository/CI only:
- `npm run typecheck`
- `npm run lint`
- `npm run qa:website-seo`
- `npm run qa:seo-history`
- `npm run qa:seo-free-tools`
- `npm run qa:seo-audit-history-csv`
- `npm run build`
- Full V1 CI on the exact PR head.

No `qa:tenant-isolation` against production: that script creates test identities and database rows and explicitly requires a disposable database. No live tenant A/B request until owner-approved staging and two existing approved workspaces are available.

## Explicit authorization requested

The V1 coordinator should reply with all of the following before any V1 branch creation or source edit:

- [ ] Approve creation of `agent/v1-seotakatak-audit-history-csv-20261214` from exact V1 main SHA `d807861abd15748d081d37f6f33cae568382ae65`.
- [ ] Approve only the V1 files and code scope listed above.
- [ ] Approve local/offline synthetic tests and CI on the feature branch.
- [ ] Confirm the backend route in PR #15 is the intended API contract and the CSV limit remains 2,000,000 bytes.
- [ ] Confirm no production tenant, database, migration, DNS, Coolify, secret, Merchant OAuth or external messaging actions are authorized.
- [ ] Confirm V1 PR creation is allowed after exact-head CI passes, with no merge/deployment authority.

Suggested approval text:

> I authorize creation of the named V1 feature branch from main SHA d807861abd15748d081d37f6f33cae568382ae65 and implementation of the dedicated SEOTAKATAK audit-history raw-CSV bridge helper, Next route and synthetic tests strictly within the listed file scope. This approval does not authorize merge, deployment, production access or mutation, DNS/Coolify/database changes, secrets, real tenant token issuance, email or external messages.

**No authorization has been received in this pass.** Do not create the V1 branch or modify V1 source until the coordinator explicitly approves.

## Current release blockers (separate from this code-only task)

- V1 feature branch authorization is pending.
- PR #14 current head `ff401870d15dad487783c3e98f0274d76298f501` has no exact-head CI. Its last code checkpoint `766b5a7259b93654dcbdd7a00d9d7b40bd2076de` passed CI #184 / run `49221371953`.
- PR #15 current head `f4200c53924547a6cd920ae06b33e971039841eb` has no exact-head CI. Its backend code checkpoint `b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d` passed CI #185 / run `49230975468`.
- Main moved to `cc5a1751d93d166edc22555eb4eff62dfd79985b`. PR #14 is 76 commits ahead and 7 behind latest main (diverged) and GitHub reports `mergeable=false`, `mergeable_state=dirty`.
- PR #15 targets PR #14's branch but is 21 commits ahead and 2 behind current PR #14 head; merge base and recorded base remain `402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f`. GitHub reports PR #15 mergeable/clean, but its stack is not aligned to the current PR #14 head. Coordinator must reconcile normally; no rebase/merge was performed.
- Current public health/ready: direct web opens of `https://seo.takatak.ca/health` and `/ready` were inaccessible at tool level, with no HTTP status. The latest recorded DNS evidence in the repository notes is NXDOMAIN; no current public 200/200 or served SHA is proven. Do not repeat a failing 503 probe loop.
- Release verdict remains NO-GO / NOT LIVE.

No V1 branch or PR was created; no source code, production system, database, DNS, Coolify, secret, Merchant account, real tenant session or external communication was changed or used.
