## 2026-12-14 12:58 UTC — V1 bridge code gate passed; production remains NO-GO

V1 PR #619 exact HEAD `8ab15de469b250bd05ab8256e4a355184bfd3498` passed full CI run `49289635447` at `2026-12-14T12:58:09Z` (147/147 steps, including typecheck, lint, SEO access contracts, disposable tenant DB tests, webpack and clean artifact startup). PR #619 is still OPEN/DRAFT/UNMERGED. This does not prove the backend endpoint is deployed.

Production gate remains NO-GO: SEO main `4c233d83` docs-only `[skip ci]` with zero push CI; deploy #188 skipped. DNS/SNI attempt 13 gives authoritative NXDOMAIN and parent/child NS mismatch; generic Traefik default certs, strict HTTPS HTTP 000, insecure Coolify 503. The SEO app's actual `/ready` response is not reached. Backend PR #15 remains draft, stale/diverged from PR #14, without current-head CI.
## 2026-12-14 12:51 UTC — why production workflow #188 is skipped

- SEO main SHA `4c233d8301272a8fa4faf44645158a1789cfecc2` commit message is `docs: record SEO successor checkpoint 2026-12-14 04:53 EST [skip ci]`; commit file list is documentation-only (WORKLOG, AGENT_HANDOFF, DECISIONS, DEPLOYMENT, LIVE_RELEASE_GATE, PROJECT_STATUS, TASK_QUEUE, checkpoint).
- Exact-main push CI lookup for that SHA returns **0** runs. The checked-in `.github/workflows/ci.yml` only triggers on `push: branches: [main]` and `pull_request`; `[skip ci]` on the current main docs commit suppresses the main push CI.
- `.github/workflows/deploy.yml` is triggered by `workflow_run` of “SEOTAKATAK CI” completed, but the deploy job condition explicitly requires upstream `conclusion == success`, `head_branch == main`, and upstream `event == push`.
- Latest deployment run #188 / `49280251831` and prior #187 / `49279337792` are `workflow_run` event, completed **SKIPPED**. They contain only one skipped deploy job; no Coolify request/job log exists. This is not proof of an accepted deployment, nor of current app health.
- No manual dispatch was attempted. Production workflow #188 is skipped because no qualifying successful push CI for current main SHA exists; even after that, trusted DNS/TLS/app readiness remains independently unverified. No DNS, Coolify or database change was made.

# 2026-12-14 — release gate update

**Decision: NO-GO / NOT LIVE.**

Fresh public evidence: probe run 48832923642 attempt 13, job 151651304323, SUCCESS at 2026-12-14T12:44:13Z. .ca parent NS delegation to latte/mocha.ns.mochahost.com mismatches child-zone NS ns1–ns4.mysecurecloudhost.com; both child authorities answer NXDOMAIN for seo.takatak.ca. Both candidate IPs return the generic Traefik default cert; strict TLS GETs to /health, /ready and /v1/sites return HTTP 000; insecure diagnostic GETs return generic Coolify 503 HTML. Application readiness is not verified.

Code gates: main 4c233d8301272a8fa4faf44645158a1789cfecc2; production deploy #188 SKIPPED. Backend PR #15 f53e4232 has no exact-head CI and is stacked on a stale PR #14 base. V1 PR #619 head 8ab15de469b250bd05ab8256e4a355184bfd3498 after correcting a test-only escaped-regex assertion; exact-head run 49289635447 was queued at 12:47:18Z. No merge or deployment.

Required before GO: fix DNS authority, confirm SEO app vps1 IP and Coolify host routing, install hostname-valid certificate, prove /health 200, /ready 200 and anonymous /v1/sites 401 over trusted HTTPS; approve database/schema and optional 0006 independently; exact CI + review for backend and V1; then tenant A/B proof and exact served SHA. Details: [checkpoint](checkpoints/2026-12-14-1244-public-dns-tls-and-route-coverage.md).

## 2026-12-11 10:20 EST — current-main / Coolify / public LIVE recheck (read-only)

### GitHub state
- Current `main` before this documentation-only checkpoint: `b179267ae66ba7cb9534a5b1902681e3ee4af73d` (message `docs: record verified deploy 129 and remaining access gate [skip ci]`). Main is unprotected in the current GitHub metadata; no required branch-protection checks are configured.
- PR #12 remains merged at `4bd243c605f2b8922ec3b60690adc6a25116d20f`. Current open PR list is empty; current open issue search is empty.
- CI run #133 `48673629301` on merge SHA `4bd243c...` is SUCCESS. Production workflow run #129 `48673797474`, job `149606422263`, remains COMPLETED / FAILURE. Its log confirms checkout of `4bd243c...`; Coolify stayed `queued` through 60 polls, with 14 intermittent API read timeouts (25 seconds, zero bytes), and the GitHub job exited at `2026-12-11T00:00:00Z` with `Coolify did not complete within verification window`. This run did not perform the post-deploy public route/readiness probes.
- The documentation commits after the merge are all documentation-only and carry `[skip ci]`; no push CI run or combined status is currently reported for `main` `b179267...`. Do not confuse successful code CI #133 with a successful production release.

### Fresh read-only Coolify state
- The GET-only Coolify diagnostic was re-run; job `150078617426` completed SUCCESS at 2026-12-11T15:20:14Z. Coolify app GET returned HTTP 200 for UUID `fclefk1pcb8syvkwljmpmkka`, name `seotakatak`, FQDN `https://seo.takatak.ca`, repo `takatakca/SEOTAKATAK`, branch `main`, deployment source `HEAD`, destination `vps1`.
- Latest per-app deployment history now reports UUID `xizq5iufichcf15jqrbvkqo6`, commit `515694ef2bf24c02407bb4da7121feebf0a069d5`, status `finished`, created `2026-12-10T23:36:26Z`, updated `2026-12-11T01:28:23Z`, app `seotakatak`, server `vps1`. This record was still `queued` in the earlier read-only snapshot. It is evidence that Coolify eventually marked that request finished, NOT proof that the currently served runtime is healthy.
- Commit `515694e...` is a descendant of PR #12 merge `4bd243c...`; GitHub compare reports the intervening changes are documentation-only (seven project notes). Current main `b179267...` is newer still and is not pinned as the Coolify runtime SHA.
- Coolify application metadata reports branch `main` and `git_commit_sha=HEAD`, not an immutable release SHA. The deploy script on main strictly requires the returned deployment `.commit` to equal `EXPECTED_COMMIT_SHA`; it deliberately rejects a different or missing SHA before probing health. Do not weaken this equality or change the app's Git commit setting to force success. A production config change/pinning requires the authorized Coolify operator.
- VPS1 and VPS2 GET metadata both return HTTP 200 and `is_reachable=true`. VPS1 reports `concurrent_builds=1`, `deployment_queue_limit=25`; VPS2 reports `concurrent_builds=2`, limit 25. The global active queue GET returned HTTP 200; snapshot showed an unrelated `besoinavocat-portail` deployment in progress on VPS1, so do not cancel, reprioritize, or otherwise touch other applications. No environment variable values or secret values were inspected; the key-name/runtime-flag response only confirms metadata presence.

### Fresh public route/TLS proof (direct SNI to documented VPS1 IP; DNS deliberately bypassed)
- GET-only probe job `150078626326` completed SUCCESS at `2026-12-11T15:20:04Z`, targeting `seo.takatak.ca:443` at `209.145.49.63`.
- TCP/TLS handshake succeeds, but certificate is `CN=TRAEFIK DEFAULT CERT`, issuer same, with SAN only for an unrelated random `.traefik.default` hostname; it does not cover `seo.takatak.ca`. Certificate notBefore `Dec 11 15:18:52 2026 GMT`, notAfter `Dec 11 15:18:52 2027 GMT`.
- Standard certificate-verified GETs to `/health`, `/ready`, and `/v1/sites` each fail with curl error 60 (hostname SAN mismatch; HTTP 000). Diagnostic-only insecure GETs to all three paths return HTTP 503 and the default Coolify page “This site is not available at the moment”. Therefore the public health, readiness and anonymous 401 gates are NOT passed.
- The local resolver also still cannot resolve `seo.takatak.ca`; this is not authoritative DNS evidence. The direct-SNI probe above bypassed DNS and independently establishes the current default-certificate/503 behavior at the documentary VPS1 IP. No DNS record was modified.

### Exact blockers and required operator actions
1. **Coolify/VPS1 operator:** inspect existing app UUID `fclefk1pcb8syvkwljmpmkka` and deployment UUID `xizq5iufichcf15jqrbvkqo6`? No: the verified deployment-history UUID is exactly `xizq5iufichcf15jqrbvkqo6`. Inspect that deployment's container/build logs, actual image/source SHA, deployment result, domain/Traefik router and certificate binding. Determine why Coolify reports `finished` while direct SNI still reaches the default Traefik certificate and 503 page. Provide read-only evidence of the actual running container/image SHA and healthy app routes before any further deploy. Confirm how an immutable CI SHA is guaranteed while the app currently tracks `main`/ `HEAD`; do not weaken the strict SHA gate.
2. **DNS operator:** inspect the authoritative DNS zone for `seo.takatak.ca`, report current A/AAAA/CNAME and confirm the intended VPS1 public address. The documentary target `A 209.145.49.63 TTL 3600` is not proof of the published record. Make no DNS change without explicit operator authorization.
3. **DB owner/coordinator:** confirm the existing Coolify PostgreSQL/PostgREST gateway, approved backup and migrations `0001–0005`; then provide authorization/evidence for fresh read-only V1 JWT tenant A/B isolation smoke. No DB migration or query using production secrets was performed here.
4. **TAKATAK V1 coordinator:** extend/review the server-only bridge and UI/permissions for `/opportunity-insights`, `/audit/technical`, `/audit/pages`, `/backlinks/verify-observation`, `/backlinks/verify`, and approved per-tenant Merchant OAuth/account mapping. Prior V1 review showed these routes were not yet allowed/integrated; no V1 source change was made.
5. **Drive:** Google Drive connector rechecked as `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; no Drive tools are available in this session. A prior note saying “Drive accessible en lecture” is not revalidated now and must be treated as an older session observation, not current access. No Drive write/sync is claimed.

### Safety / verdict
- **NOT LIVE.** Do not say `TERMINÉ` until a trusted hostname-valid certificate, exact immutable deployed SHA, HTTPS `/health=200`, `/ready=200` with database/schema verified, anonymous `/v1/sites=401`, approved PostgreSQL readiness, tenant-isolation smoke and required V1 coordinator integration are independently evidenced.
- This checkpoint used GET-only GitHub/Coolify and public-route probes. No production deploy workflow was rerun; only the two read-only diagnostic jobs were rerun. No reset, purchase/payment, DNS/Coolify/DB mutation, secret-value read/change, other-app queue action, or email was performed. Keep completion email unsent.


## 2026-12-10 — PR #12 merged; production deploy #129 in progress

- PR #12 is now **MERGED** at 2026-12-10T23:34:10Z. Merge commit: `4bd243c605f2b8922ec3b60690adc6a25116d20f`. It recognizes Coolify `cancelled-by-user` / `canceled-by-user` as terminal failures and adds a queued → cancelled regression test.
- Corrected-head CI run `48673100808` (#130), job `149604011050`, succeeded. Exact `npm run check` output: 105 tests, 105 passed, 0 failed. Shell syntax, mocked Coolify queue regression, PostgreSQL migration/tenant isolation checks, and Docker build also passed.
- Merge triggered CI run `48673629301` (#133), SUCCESS, and production deploy run `48673797474` (#129) on the merge SHA. At the latest check, deploy job `149606422263` had checked out the verified commit and remained **IN_PROGRESS** in “Deploy through Coolify and verify database readiness”. This is not yet a successful deployment; wait for its terminal result and inspect the complete job logs/probes. No workflow was reset or manually rerun.
- DNS/TLS retry from this session: `getent ahostsv4 seo.takatak.ca` returned no address; `curl -Iv https://seo.takatak.ca/health` failed before connection with `Could not resolve host: seo.takatak.ca`; `openssl s_client` failed with temporary name-resolution failure. This proves only that the current session resolver cannot resolve the name, not what the authoritative zone publishes. No public certificate or HTTP status was obtained.
- Documentary destination remains `seo.takatak.ca A 209.145.49.63 TTL 3600`, but current authoritative A/CNAME must be inspected by the authorized DNS operator before any change. No DNS mutation was performed.
- Google Drive connector remains `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; no Drive note was written. GitHub notes are being updated with the verified merge and deployment status.
- Release gate remains **NOT LIVE** until the exact production SHA, trusted TLS chain, public `/health=200`, `/ready=200`, anonymous `/v1/sites=401`, real tenant isolation/readiness, and required V1 coordinator integration are proven. No purchase/payment, DNS/Coolify/database mutation, secret access, or completion email.


## 2026-12-10 — Final result of deployment #113 and PR #12 correction

- Deployment run #113 `48668446013`, job `149588743563`, has concluded **FAILURE**. It checked out the exact code SHA `be8728bf2048fa8c9559e64c13020e296aeb3876` (PR #6). Coolify returned `queued` during the early polls, intermittent API reads timed out after 25 seconds with zero bytes, and status changed to `cancelled-by-user` from poll 43 through poll 60. The deploy script did not recognize that status as terminal, kept polling, and exited at 23:29:08Z with `Coolify did not complete within verification window`. No production SHA, health/readiness or public TLS probe was established.
- Corrective PR #12: https://github.com/takatakca/SEOTAKATAK/pull/12 (open, unmerged), branch `fix/coolify-cancelled-by-user`, head `f951662181dd9aeec1b61be9d5f99ff65c9ec2a8`. It makes both `cancelled-by-user` and `canceled-by-user` terminal statuses and adds a regression test for queued → user-cancelled.
- PR #12 first CI attempt `48673025158` (#129) failed at `npm run check`: JS template-literal interpolation parsed the shell's `${...}` variables as JavaScript. This was corrected in commit `f951662...` by using shell variables without JavaScript template interpolation and explicit mock defaults. Corrected-head CI run `48673100808` (#130), job `149604011050`, is now SUCCESS. Steps passed: `npm run check` (105 tests: 105 passed, 0 failed), shell syntax checks, synthetic Coolify queue regression, PostgreSQL migration/tenant-isolation checks, and Docker build. The CI is for the PR's corrected head `f951662181dd9aeec1b61be9d5f99ff65c9ec2a8`; it validates code/tests only, not production deployment. PR #12 remains open and unmerged; keep it unmerged until the owner independently confirms DNS and the Coolify cancellation/queue state.
- DNS/TLS remains unverified. Local DNS/DoH/resolver connectivity failed from this session, which does not establish the authoritative zone answer. Historical hosted runner #105 had failed public probes with `Could not resolve host: seo.takatak.ca`. Documentary target remains `seo.takatak.ca A 209.145.49.63 TTL 3600`, subject to inspecting the current authoritative record first. No DNS or Coolify mutation occurred.
- Drive continuity note is not synchronized: the Drive connector is disabled by administrator / unavailable in this session. No Drive edit was claimed.
- Release remains **NOT LIVE**. No exact deployed SHA, valid TLS certificate, public `/health=200`, `/ready=200`, anonymous `/v1/sites=401`, real two-tenant V1 JWT smoke, approved live migration, or V1 coordinator bridge/OAuth integration has been proven. No reset/rerun, purchase/payment, DNS/Coolify/database mutation, secret inspection/change, Merchant call, or completion email was performed.

### Immediate next non-owner action
CI for PR #12 is now green. Keep that code-only PR open and unmerged until the authorized operator resolves/records the public DNS and Coolify cancellation state. After owner confirmation, coordinate whether the terminal-status improvement should merge; a merge alone does not authorize a production retry.


## 2026-12-10 — LIVE recheck after PR #6 (not yet production-verified)

- Current code HEAD at this checkpoint: `be8728bf2048fa8c9559e64c13020e296aeb3876` (PR #6, “Harden Coolify queue handling for production deploys”, merged at 2026-12-10T23:01:02Z). It requests supersession of queued Coolify deploys (`cancel_previous: queued`), falls back to the legacy payload only for HTTP 400/422, extends polling to 60 attempts, and scopes `cancel-in-progress: true` to the eligible deploy job.
- Exact CI for that SHA: run `48668219652` (#117), test job `149586947183`, SUCCESS. Passing steps: `npm run check`; shell syntax for all three deployment/SQL scripts; synthetic Coolify queue/fallback regression; PostgreSQL migration and tenant-isolation checks; Docker build. The queue regression uses mocked responses and is not a live Coolify test.
- Previous production run `48667038227` (#109), job `149582816083`, is now COMPLETED / CANCELLED. It checked out the expected older code SHA `5f24ddbb56ca362e60c0a59129f2aaba588fca88`. Its deployment step saw five 25-second Coolify API read timeouts (zero bytes), then the sixth status poll returned `queued` (poll 6/35); GitHub cancelled the step at 2026-12-10T23:02:40Z. No exact running SHA, public probes, readiness, anonymous 401 or TLS evidence was produced.
- New deploy run `48668446013` (#113), deploy job `149588743563`, was IN_PROGRESS at the latest check. Checkout completed and the Coolify deploy/readiness step was still running. Logs were not yet downloadable while the job remained active. Do not infer deployment completion from this status.
- DNS/TLS retry: local `getent` cannot resolve `seo.takatak.ca`; HTTPS health and OpenSSL cannot start because hostname resolution fails. Google/Cloudflare DoH hostnames also fail to resolve locally; direct UDP to 8.8.8.8 times out and direct HTTPS to 8.8.8.8 / 1.1.1.1 is refused. These are limitations of this session's network path, not authoritative DNS answers. The prior hosted-runner evidence in run `48625055669` recorded 12 public probes failing with `Could not resolve host: seo.takatak.ca`. No current authoritative A/CNAME answer, certificate chain, or public health response is verified.
- Documentary DNS destination remains `seo.takatak.ca A 209.145.49.63 TTL 3600` (VPS1), but the existing authoritative `seo` record must be inspected before changing it. No DNS or Coolify change was made.
- TAKATAK V1 bridge route allowlist, approved live PostgreSQL migrations/gateway, two fresh real V1 tenant JWT smoke, and Merchant OAuth/account mapping remain unverified/owner- or coordinator-gated. Google Drive is unavailable in this session (previous connection state: disabled by administrator); no Drive note was written.
- No manual workflow rerun/reset, purchase/payment, DNS/Coolify/DB mutation, secret inspection/change, Merchant call, or email was performed. Keep the release gate NOT LIVE. Do not send the completion email until exact production SHA, valid TLS, `/health=200`, `/ready=200`, anonymous `/v1/sites=401`, and required live tenant/coordinator gates are evidenced.

### Gate verdict at this checkpoint
- [x] Code PR #6 merged; CI #117 green, including synthetic queue regression.
- [ ] Exact production deployment and running commit SHA.
- [ ] Authoritative public DNS answer for `seo.takatak.ca`.
- [ ] Valid public TLS certificate/hostname chain.
- [ ] HTTPS `/health` returns 200 with expected body.
- [ ] HTTPS `/ready` returns 200 with database reachable and schema verified.
- [ ] Anonymous HTTPS `/v1/sites` returns 401 with expected body.
- [ ] Approved real PostgreSQL migration/readiness and two-tenant V1 JWT smoke.
- [ ] TAKATAK V1 coordinator routes/authorization and Merchant account mapping.
- [ ] Drive continuity note synchronization (connector unavailable here).
- Verdict: **NOT LIVE**. Keep completion email unsent.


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

## 2026-12-11 — Production deploy #129 terminal failure (verified from completed job logs)

- PR #12 is **MERGED** (not open): merge commit `4bd243c605f2b8922ec3b60690adc6a25116d20f`. Production deploy run `48673797474` (#129), job `149606422263`, is **COMPLETED / FAILURE**.
- Merge-triggered CI run `48673629301` (#133), test job `149605842703`, was independently rechecked and is **COMPLETED / SUCCESS**. This remains CI evidence only; production deployment #129 failed separately.
- The job checked out exactly `4bd243c605f2b8922ec3b60690adc6a25116d20f`; the post-checkout verification step passed. The deploy step started with configured Coolify URL/app UUID and health URL present (token masked; no secret inspected).
- Coolify status stayed `queued` through poll 60/60. API reads intermittently timed out after 25 seconds with zero bytes. The script ended at `2026-12-11T00:00:00Z` with `Coolify did not complete within verification window` (exit 1). The newly added `cancelled-by-user` terminal handling was not exercised because the observed status was continuously `queued`.
- Consequently, no successful Coolify deployment completion, running production SHA, DB readiness, public health/readiness/anonymous-401 probes, or TLS result was established by this run. This job did not reach those probes. The earlier local DNS resolution failures remain non-authoritative; current authoritative DNS is still unknown.
- Do not infer a deployment or change DNS. No rerun/reset, Coolify/DB/DNS mutation, purchase/payment, secret access, or completion email. Keep release gate **NOT LIVE**.
- Google Drive connector was rechecked and is `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; Drive notes cannot be updated in this session.
- Next owner/operator action: inspect the existing Coolify application and deployment queue/API health for resource `fclefk1pcb8syvkwljmpmkka`, establish why the request remains queued / API reads time out, and report the actual current deployed commit and app state. After operator evidence, re-run public DNS/TLS/health/readiness checks without changing DNS. Separately, authorized DNS operator must inspect the authoritative `seo.takatak.ca` record; do not alter it without approval.


## 2026-12-14 — continuation refresh: V1 public marketing route recovered; backend API still blocked

### Distinguish the public marketing page from the SEO API
- A newer public-browser run supersedes the earlier 503 observation in PR #13 comment #7701172395. TAKATAK V1 public browser run [49279064887](https://github.com/takatakca/takatak-v1/actions/runs/49279064887), attempt **6**, job [151716341772](https://github.com/takatakca/takatak-v1/actions/runs/49279064887/job/151716341772), completed SUCCESS. It loaded **34/34** French/English page views with HTTP 200, including `/seo`: FR-CA H1 “Soyez trouvé sur Google, sur la carte et dans les réponses d’IA.” and EN-CA H1 “Get found on Google, on the map and in AI answers.” Observation window 2026-12-14 14:21:23–14:23:31 UTC.
- The paired public readiness job [151716342687](https://github.com/takatakca/takatak-v1/actions/runs/49279064887/job/151716342687) reports valid TLS for `takatak.ca`, `GET /` HTTP 200, `GET /health` HTTP 200, and `GET /api/health/ready` HTTP 200. This is real public GET evidence for the TAKATAK website and its `/seo` marketing page at that time. The workflow was for a PR #616 merge candidate, not the current V1 main head; it is not proof that a subsequent production release happened.
- Do **not** repeat the older attempt-5 statement that all 34 views returned 503 as the latest state. Attempt 6 supersedes it with HTTP 200. This correction applies to the marketing website only.

### V1 post-merge deployment evidence
- V1 current main advanced to docs-only `5caadd1befa9e590c96dc219c5f72dbeebdb10a5` at 2026-12-14T17:47:18Z. Push CI [run 49352069110](https://github.com/takatakca/takatak-v1/actions/runs/49352069110), run #2310, was still IN_PROGRESS at the time of this note; no deployment run was yet listed for this new SHA.
- The preceding V1 code main SHA `56572deb9a49ba5e8f80492d37b7fb07d383f3af` has exact main CI [run 49313578336](https://github.com/takatakca/takatak-v1/actions/runs/49313578336) SUCCESS and staging deployment [run 49316605355](https://github.com/takatakca/takatak-v1/actions/runs/49316605355) SUCCESS.
- Its production deploy [run 49315837063](https://github.com/takatakca/takatak-v1/actions/runs/49315837063), #1555, FAILED. The single deploy job log shows the Coolify deploy webhook request returned HTTP 502 on all three curl attempts; no “Coolify deploy queued” success line appears. The exact production artifact validation [run 49315835689](https://github.com/takatakca/takatak-v1/actions/runs/49315835689), #1796, succeeded. Therefore artifact qualification and staging pass, but successful production deployment is not proved.
- V1 PR #619 remains OPEN / DRAFT / UNMERGED at `8ab15de469b250bd05ab8256e4a355184bfd3498`, base `d807861abd15748d081d37f6f33cae568382ae65`; current V1 main is now `5caadd1befa9e590c96dc219c5f72dbeebdb10a5`. Rebase/base synchronization is required before any merge; do not blindly merge.

### SEO API backend remains NO-GO
- The distinct API hostname `seo.takatak.ca` remains NXDOMAIN with the parent/child nameserver mismatch; strict TLS to the candidate IPs still presents `TRAEFIK DEFAULT CERT` and returns HTTP 000 for `/health`, `/ready`, `/v1/sites`; insecure diagnostics reach only the generic Coolify 503 page. The SEO application itself is not reached.
- SEO backend main remains `da05f63ec9cb68250f64fe0b9f52ee0750338bcd`, docs-only `[skip ci]`; production deploy #189 / [run 49303169513](https://github.com/takatakca/SEOTAKATAK/actions/runs/49303169513) is SKIPPED.
- Backend PR #17 head `0b09472c3e85ce727d8e1f533854bba479358958` has exact CI [run 49303071200](https://github.com/takatakca/SEOTAKATAK/actions/runs/49303071200) SUCCESS, but remains draft/open/unmerged. PR #14 and #15 current heads have no exact-head CI; PR #16 retains its earlier exact-head CI success.
- The live marketing page `https://takatak.ca/seo` being HTTP 200 is **not** equivalent to the backend API host being deployed or the SEO platform being fully operational.

### Drive and access
- Google Drive remains `DISABLED_BY_ADMIN / NOT_AVAILABLE`, not installed. Fresh Library search finds a general `takatak.ca` public audit note, but no dedicated SEO deployment note; the Library is not Google Drive and no Drive edit is claimed. Browser extension still lacks originating browser context; no Coolify or DNS connector was found.
- No DNS, Coolify, database, migration, code merge, production deploy, email, external message, purchase, payment, reset or sign-out action was performed in this continuation.
- **Disposition remains NO-GO / NOT LIVE for the SEO backend/API.** The marketing page has recent HTTP 200 evidence; the backend subdomain, production deployment, trusted TLS and application readiness remain unverified/blocked.


## 2026-12-14 22:51 UTC — latest live-gate recheck

**SEO API gate remains NO-GO / NOT LIVE.** Public diagnostic run 48832923642 attempt 16 / job 152091843052 completed SUCCESS, but it still finds a parent/child DNS authority mismatch and authoritative NXDOMAIN for `seo.takatak.ca`. Strict TLS to both IP candidates sees `TRAEFIK DEFAULT CERT` and HTTP 000 for `/health`, `/ready`, `/v1/sites`. In diagnostic-only insecure mode, candidate 31.220.96.134 returns /health 200 (`service=seotakatak`), /ready 503 and /v1/sites 401; 209.145.49.63 returns generic Coolify 503s. Do not treat insecure host-forced responses as trusted production proof.

Public Coolify check attempt 7 / job 152092888665 failed because the separate lab hostname returned HTTP 503. The public Coolify endpoint itself has valid TLS; root GET 401, `/api/v1/health` GET 200, `/login` GET 200. Authenticated read-only console access is unavailable: browser context error and no Coolify connector. Google Drive remains `DISABLED_BY_ADMIN / NOT_AVAILABLE`, not installed.

Backend main `da05f63...` remains `[skip ci]`; deploy #189 remains SKIPPED. PR #17 exact CI PASS but draft; #14/#15 no exact-head CI and are diverged; #16 exact CI PASS but stacked. V1 main `5caadd1...` CI #2310 PASS, but latest production #1577 and staging #1890 workflows SKIPPED on that SHA; earlier code production #1555 failed with Coolify webhook HTTP 502 x3. PR #619 exact CI PASS but is 6 commits behind current V1 main and remains draft.

**Exact blockers:** parent delegates to `latte.ns.mochahost.com` + `mocha.ns.mochahost.com`, child publishes `ns1–ns4.mysecurecloudhost.com`; `seo.takatak.ca` authoritative NXDOMAIN; default Traefik cert and strict TLS HTTP 000; candidate app `/ready` HTTP 503 under insecure diagnostic; no authenticated Coolify session; Drive disabled. No owner-approved DNS change, merge, deploy, migration or secret access.


## 2026-12-14 22:54 UTC — post-note branch-head reconciliation

- The six documentation-file commits in this pass advanced the diagnostic branch to exact HEAD `e38fa1913818fa32ebf814c6b3ecaa096561e25d`. PR #13 now points to that exact head, remains OPEN / DRAFT / UNMERGED / mergeable=false, and still targets an old base `43887a525da6fb0992a701e3cbbc28d7baeaae51`.
- Exact comparison current backend main `da05f63ec9cb68250f64fe0b9f52ee0750338bcd` → diagnostic branch HEAD `e38fa191...`: **51 ahead / 104 behind / DIVERGED**. No exact-head CI was triggered for the documentation SHA. Do not merge/rebase this diagnostic branch as a release.
- The latest backend Actions list remains deploy #189 SKIPPED and PR #17 CI #192 SUCCESS; no later backend production deployment is listed.
- Latest V1 Actions on main `5caadd1befa9e590c96dc219c5f72dbeebdb10a5` remain production #1577 SKIPPED, staging #1890 SKIPPED and artifact verification #1818 SKIPPED. Main CI #2310 succeeded. No later V1 deploy for this exact main SHA was listed in the current Actions page.
- All six note updates were read back; their latest blobs contain the attempt-16 DNS/API and attempt-7 Coolify results plus Drive-disabled status. Google Drive itself remains inaccessible; no Drive sync claimed.
