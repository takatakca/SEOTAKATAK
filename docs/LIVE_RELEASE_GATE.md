## 2026-12-10 — TAKATAK V1 bridge compatibility check

TAKATAK V1 main `a6b859bab9e5d8e997c9c4648c92fce44ff6f1f1` was checked after the SEOTAKATAK PR #5 merge. Its server-only bridge `src/lib/seo/seotakatak-bridge.ts` is blob `3f8287683399ec0278e0bd8bbefaca010e7049e4`. The `callSeo()` path allowlist still covers the existing site, summary, CSV/snapshot, portfolio, prospects, briefs, verification, workspace export and deletion-receipt operations. It does **not** currently allow the newer SEOTAKATAK paths `/opportunity-insights`, `/audit/technical`, `/audit/pages`, `/backlinks/verify-observation` or `/backlinks/verify`; GitHub V1 code searches for these endpoint names returned no matching source references. The current V1 page exposes the pre-existing portfolio/evidence summary, CSV and JSON exports.

Consequence: these newer backend features are CI-tested in SEOTAKATAK but are not yet consumable through the V1 dashboard. A V1 coordinator-reviewed change must extend the server-only allowlist, retain active-client derivation and `view_reports/manage_integrations` authorization, add UI/routes as agreed, and run V1 CI. The V1 repository's AGENTS.md requires using its shared agent board and forbids non-coordinator merge/deploy; no V1 source files or branches were modified in this checkpoint. Merchant `inspect/diagnostics` routes also remain unintegrated and require verified per-merchant OAuth mapping.

---

## 2026-12-10 — SEOTAKATAK release reconciliation update (post-CI #112)

Exact code SHA `5f24ddbb56ca362e60c0a59129f2aaba588fca88` passed GitHub Actions CI run `48666336167` (#112). Its test job `149580367555` completed SUCCESS with all steps: `npm run check`, shell syntax check for deploy/SQL scripts, PostgreSQL migration + tenant-isolation tests, and Docker build. This confirms code/CI only, not a production release.

The corresponding deployment run `48667038227` (#109) was created at `2026-12-10T22:53:57Z`, pinned to that exact code SHA, and remained **queued at the GitHub Actions job level** when rechecked (job `149582816083`, no steps/logs started). No Coolify request or external probes can yet be inferred from this queued job. This is distinct from prior Coolify queue timeouts in runs `48660003436` and `48660018742`.

Fresh direct DNS probing from this session could not reach the public resolvers themselves (`dns.google` and `cloudflare-dns.com` failed to resolve through this session's local resolver); that is a local network limitation, not authoritative DNS evidence. The last independent hosted-runner evidence remains run `48625055669`, whose 12 probes on 2026-12-10 failed with `Could not resolve host: seo.takatak.ca`. No authoritative record change is confirmed.

The main continuity note commit is `ddf73531744cc30a9f6938befdbe968dd14fdab4` (docs-only, `[skip ci]`). Main currently points to that documentation commit while the deployment workflow remains pinned to the code SHA above. No DNS/Coolify/PostgreSQL mutation, provider call, secret access, purchase/payment or email was made. Keep the release gate NOT LIVE.

---

## 2026-12-10 — SEOTAKATAK release reconciliation (Chat / GPT-6)

**Current gate: FAIL / NOT LIVE.** The code merge is present, but public DNS and exact release proof are absent. Main merge `5f24ddbb56ca362e60c0a59129f2aaba588fca88`, CI run `48666336167` queued at last check, no deploy run for this SHA yet.

### Address mapping
VPS1 target `209.145.49.63`; VPS2/older controller `31.220.96.134`. Evidence and intended DNS record are documented in current handoff. Desired record: `seo.takatak.ca A 209.145.49.63 TTL 3600`, after checking for conflict. No DNS mutation.

### Failed / pending exact release evidence
- `48625055669`: Coolify exact SHA completed; all 12 public probes failed DNS resolution.
- `48660003436`: deployment never left `queued` within 35 polls; 504/timeouts.
- `48660018742`: deployment never left `queued` within 35 polls.
- `48666336167`: CI #112 on latest main still queued; no deploy workflow run returned.

### Hard acceptance requirements
- DNS A resolves to approved VPS1 target; no unintended AAAA; TLS valid.
- Coolify deployment finished at exact tested SHA; running app revision inspected.
- HTTPS `/health=200`, `/ready=200`, anonymous `/v1/sites=401`.
- Real authorized two-tenant read-only A/B smoke passes with fresh V1 JWTs; report routes are exposed by coordinator-reviewed V1.
- Approved PostgreSQL/PostgREST gateway and migrations 0001–0005 confirmed; no new billed resource.
- Existing Merchant Center OAuth/account mapping has genuine provider read evidence where claimed.

Email `TERMINÉ — SEOTAKATAK` must remain unsent until every required item is satisfied.

Drive sync status: unavailable because Google Drive integration is disabled by administrator. No claim of Drive update.

---

# LIVE release gate — 2026-12-05 (Taktak)

## Verified checkpoint
- main `a9fd3eb9cfc24e074986d10db182cbb554677ee5`, CI run `47601029878` success. No deployment run returned for this exact SHA in push-event lookup. Prior documented deployment `47593813297` failed before Coolify with four missing inputs.
- No open issues or PRs at initial inspection; PR #3 closed/merged per handoff. Keep closed issues #1/#2 unchanged.
- Drive living handoff, October 26 field lot and November 2 SEO audit reviewed; existing Merchant accounts/feeds must not be recreated. Local Free Listings source not recovered.
- Browser connector returned `Browser access requires the originating browser context`. No authenticated Coolify inventory or DB access established.

## Owner direction superseding legacy deployment assumptions
No purchases, no external sending without Matt's per-item approval, LIVE delivery only, no WordPress or MongoDB; PostgreSQL hosted on Coolify only. Existing PostgREST adapter requires a compatible server-side REST gateway: a plain PostgreSQL URL is not interchangeable with `SEO_SUPABASE_URL`. Do not provision hosted Supabase or change V1 identity. Determine whether the authorized Coolify PostgreSQL resource already has a private compatible PostgREST gateway; otherwise review a self-hosted gateway or a direct PostgreSQL adapter, preserving atomic quotas/deletion, tenant filters, RLS/grants and readiness. Do not expose DB or service role credentials publicly. No architecture change or DB migration was executed during this checkpoint.

## Exact next actions
1. Inspect existing Coolify resources and available capacity in authenticated owner session. Identify authorized existing PostgreSQL database, gateway, app UUID and HTTPS service origin. Never guess or duplicate resources.
2. Review migrations 0001–0005 with database coordinator, including role setup, backup and rollback. Apply only after approval to the correct Coolify database, never V1 by default.
3. Configure GitHub production variables `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` and secret `SEOTAKATAK_COOLIFY_API_TOKEN`. Use secure settings only. Confirm matching V1 signing configuration.
4. Release green SHA, confirm running SHA, `/health=200`, `/ready=200`, anonymous `/v1/sites=401`, then genuine V1-issued read-only A/B smoke. No pilot or demo counted as release; CI fixtures are not production evidence.
5. Merchant OAuth and Search Console provider proof remain outstanding; respect per-item external sending approval. No external sends, purchases, migrations, secrets or provider mutations performed here.

— Taktak
