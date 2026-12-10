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
