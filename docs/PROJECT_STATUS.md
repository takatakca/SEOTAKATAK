## 2026-12-14 12:58 UTC — V1 snapshot CSV bridge exact-head CI passed

- V1 PR #619 `https://github.com/takatakca/takatak-v1/pull/619` remains OPEN / DRAFT / UNMERGED, exact branch head `8ab15de469b250bd05ab8256e4a355184bfd3498`, based on V1 main `d807861abd15748d081d37f6f33cae568382ae65`.
- Exact V1 workflow run [49289635447](https://github.com/takatakca/takatak-v1/actions/runs/49289635447) completed **SUCCESS** at `2026-12-14T12:58:09Z` on that exact SHA. Its single `linux-quality-and-artifact` job completed all 147 steps successfully: clean install, Prisma generation, required source checks, RLS/access/isolation suites, typecheck, lint, SEO free-tools/access contracts, disposable Supabase/PostgreSQL/PostgREST tests, webpack build, compiled-module checks, Linux artifact packing/path/content validation, clean artifact startup and artifact upload.
- The earlier exact-head failure on older SHA `71891a45...` was limited to the static QA assertion for history `view_reports` using incorrectly escaped regex whitespace. The check was corrected to a literal expected-guard assertion; the new exact SHA passed the full V1 pipeline.
- PR #619 body and a new PR comment `7699679585` now record the exact-head pass. This is code validation only. The SEO backend CSV endpoint remains on SEO draft PR #15 and has no production deployment; the V1 branch is not merged/deployed.
- SEO production remains NO-GO: latest SEO main `4c233d8301272a8fa4faf44645158a1789cfecc2`; deploy workflow #188 / `49280251831` SKIPPED because current main is a documentation-only `[skip ci]` SHA with zero qualifying push CI runs. Independently, attempt 13 public probe #11 still confirms authoritative NXDOMAIN, NS mismatch, generic Traefik certificates, strict HTTPS HTTP 000 and generic Coolify 503 diagnostics; application `/ready` is not reached or certified.
- No DNS, Coolify, database, migration, merge, deploy, email, purchase, payment, reset or sign-out action was performed.

## 2026-12-14 12:51 UTC — why production workflow #188 is skipped

- SEO main SHA `4c233d8301272a8fa4faf44645158a1789cfecc2` commit message is `docs: record SEO successor checkpoint 2026-12-14 04:53 EST [skip ci]`; commit file list is documentation-only (WORKLOG, AGENT_HANDOFF, DECISIONS, DEPLOYMENT, LIVE_RELEASE_GATE, PROJECT_STATUS, TASK_QUEUE, checkpoint).
- Exact-main push CI lookup for that SHA returns **0** runs. The checked-in `.github/workflows/ci.yml` only triggers on `push: branches: [main]` and `pull_request`; `[skip ci]` on the current main docs commit suppresses the main push CI.
- `.github/workflows/deploy.yml` is triggered by `workflow_run` of “SEOTAKATAK CI” completed, but the deploy job condition explicitly requires upstream `conclusion == success`, `head_branch == main`, and upstream `event == push`.
- Latest deployment run #188 / `49280251831` and prior #187 / `49279337792` are `workflow_run` event, completed **SKIPPED**. They contain only one skipped deploy job; no Coolify request/job log exists. This is not proof of an accepted deployment, nor of current app health.
- No manual dispatch was attempted. Production workflow #188 is skipped because no qualifying successful push CI for current main SHA exists; even after that, trusted DNS/TLS/app readiness remains independently unverified. No DNS, Coolify or database change was made.

# 2026-12-14 — current SEO live gates (NO-GO)

Latest public-only probe [48832923642 attempt 13](https://github.com/takatakca/SEOTAKATAK/actions/runs/48832923642/job/151651304323) finished SUCCESS at 12:44:13Z. It confirms: all four .ca parent authorities delegate to latte.ns.mochahost.com + mocha.ns.mochahost.com; both child authorities publish NS ns1–ns4.mysecurecloudhost.com and directly return NXDOMAIN for seo.takatak.ca; recursive local/8.8.8.8/1.1.1.1 also NXDOMAIN. Candidate IPs 31.220.96.134 and 209.145.49.63 both serve a generic Traefik default certificate. Strict HTTPS to /health, /ready, /v1/sites = HTTP 000; insecure diagnostics = generic Coolify 503. Application /ready has not been reached or certified.

GitHub state: SEO main 4c233d8301272a8fa4faf44645158a1789cfecc2; deploy #188 (49280251831) SKIPPED. PR #14/#15 remain OPEN/DRAFT/UNMERGED and mergeable=false. PR #15's current SHA f53e4232efd43dd0c1777c74d577b567245fe68f has no exact-head CI run; its older successful CI relates to a different SHA. PR #16 remains draft; exact CI #189 passed for f814eb0ff64e965a61c5b9f922bbef962af83e12 only.

V1 integration: PR #619 remains OPEN/DRAFT. First exact-head CI failed only because its new static contract assertion had incorrectly escaped regex syntax; typecheck/lint had passed. The assertion was replaced by a literal route-permission includes contract and branch head is now 8ab15de469b250bd05ab8256e4a355184bfd3498. Exact-head CI run 49289635447 was queued at 12:47:18Z; do not claim pass until terminal. The integration adds a private tenant-scoped history list + snapshot CSV reader only; it does not activate the optional backend feature.

Full route map and hard release gates: [2026-12-14 checkpoint](checkpoints/2026-12-14-1244-public-dns-tls-and-route-coverage.md). Production status remains **NO-GO / NOT LIVE**. Google Drive is disabled by workspace admin; no Drive mirror can be updated.

---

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



## 2026-12-11 — Reprise Chat, contrôle du déploiement 129

Journal GitHub du job 149606422263 relu directement : checkout 4bd243c605f2b8922ec3b60690adc6a25116d20f, quatre paramètres production présents (jeton masqué), 46 états queued et 14 timeouts sur 60 contrôles, échec à 00:00 UTC. La demande a été acceptée mais son état actuel côté Coolify reste inconnu. Dernier commit retrouvé 515694ef2bf24c02407bb4da7121feebf0a069d5 (documentation skip ci). Drive accessible en lecture dans cette session; sa dernière note confirme le diagnostic. Accès navigateur refusé/non autorisé, aucun accès direct Coolify établi. Prochaine action : inspecter la file existante sur vps1 et le worker bloquant, sans relance ni annulation des autres applications; confirmer IP publique et DNS autoritatif, TLS, SHA, health/ready/401, PostgreSQL, JWT A/B et Google réel. Aucun reset, achat, merge, mutation production ni courriel. NO-GO LIVE.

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

### Release status
CI/code: green. Production deployment: in progress at last observation, not verified. Public DNS/TLS: unverified. Database readiness and tenant smoke: unverified. V1 route exposure and Merchant OAuth: pending. Overall release status: NOT LIVE.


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

**Status: NOT 100% LIVE — infrastructure and tenant proof still blocked.**

Current source of truth at this checkpoint: `main` code merge `5f24ddbb56ca362e60c0a59129f2aaba588fca88` (PR #5 merged at 2026-12-10T22:49:43Z). PR #5 adds bounded tenant-scoped Search Console opportunity insights, a bounded multi-page audit/comparison, and stricter independent HTTPS backlink checks with a conservative static-HTML parser. PR body records 103 local Node 24 tests; that is not a substitute for repository CI. Exact-main CI run `48666336167` (#112) was still **queued** when checked; test job `149580367555` had no conclusion. No deploy workflow run was returned yet for this merge SHA. Do not attribute production status to it.

### VPS identity / DNS destination — documentary reconciliation

The stronger, newer cross-project release evidence resolves the historical label inversion:

- TAKATAK V1 `docs/DEPLOYMENT.md` at main `a6b859bab9e5d8e997c9c4648c92fce44ff6f1f1` states the current apex target is **VPS1 = `209.145.49.63`**, identifies the current V1 Coolify app, and distinguishes the older VPS2 instance: https://github.com/takatakca/takatak-v1/blob/a6b859bab9e5d8e997c9c4648c92fce44ff6f1f1/docs/DEPLOYMENT.md
- TAKATAK V1 `docs/PROJECT_STATUS.md` at the same main confirms actual takatak.ca DNS target VPS1 = `209.145.49.63`: https://github.com/takatakca/takatak-v1/blob/a6b859bab9e5d8e997c9c4648c92fce44ff6f1f1/docs/PROJECT_STATUS.md
- Ocarina release note `docs/RELEASE_20261107.md` records controller VPS2 = `31.220.96.134`, actual destination VPS1 = `209.145.49.63`: https://github.com/takatakca/ocarinaspa/blob/1a59f9adfea68301bbcce520b5bb8e1ba58076e1/docs/RELEASE_20261107.md
- SEOTAKATAK's 2026-12-09 Coolify inventory names the SEOTAKATAK resource's server `vps1`. The older BesoinAvocat Oct-29 note that called `31.220.96.134` VPS1 is superseded by the newer Nov-7/Dec-8 deployment evidence.

**Intended record for the existing SEOTAKATAK Coolify resource:** `seo.takatak.ca A 209.145.49.63 TTL 3600`. Do not add AAAA without a verified IPv6 target. This is a documentary target resolution, not confirmation that the DNS record exists and not proof that an origin currently answers. No DNS/cPanel edit was made. Before applying, read the existing `seo` A/CNAME at the authoritative zone and preserve apex, www, MX, mail and all unrelated records.

### Latest actual release evidence

- Deploy run `48625055669` (job `149434629367`, SHA `7a77b05b9fc1f9c2a6168b714402d1ad1b575b70`): Coolify reported completion and exact-SHA check progressed; all 12 external probes failed with `Could not resolve host: seo.takatak.ca`. Thus no externally verified `/health=200`, `/ready=200`, anonymous `/v1/sites=401`, or public TLS.
- Deploy run `48660003436` (job `149558057964`, SHA `055bf440011487b820e6e58d4c863c4658f89934`): Coolify stayed `queued` through 35 polls; transient 504 / 25-second read timeouts; ended `Coolify did not complete within verification window`.
- Deploy run `48660018742` (job `149568696695`, SHA `db1dfb5527cf7b542e20415a9209052ced15b524`): also stayed `queued` through 35 polls; verification window failure. These are deployment-queue failures, distinct from the prior DNS probe failure.
- Latest main SHA `5f24ddbb56ca362e60c0a59129f2aaba588fca88`: CI `48666336167` #112 was queued; no deployment run yet returned for this SHA.

### Remaining release gates (not 100% LIVE)

1. Authorized operator checks the existing authoritative MochaHost `bolonca` zone for any conflicting `seo` A/CNAME, then applies only `seo A 209.145.49.63 TTL 3600` with a rollback record; preserve all mail and unrelated DNS.
2. Authorized Coolify operator inspects the existing `seotakatak` app/build queue on VPS1, clears/reconciles any stuck deployment without duplicating resources, and deploys the exact tested code SHA. No Coolify access or queue mutation was available here.
3. After DNS and deployment, verify certificate and exact running image/source SHA, then public HTTPS `/health=200`, `/ready=200`, anonymous `/v1/sites=401`. Earlier container HEALTHCHECK only established internal liveness, not database readiness.
4. Confirm the existing authorized Coolify PostgreSQL resource and compatible private PostgREST gateway. Owner/database-coordinator approval, backup and ordered migrations `0001→0005` are required; no production migration or credential read/change was made.
5. Run `npm run smoke:live-tenants` with two fresh real V1-issued read-only `seo:view` JWTs from distinct authorized tenants and an existing tenant-A site. No real JWTs were present, so no live A/B tenant isolation claim is made.
6. TAKATAK V1 coordinator must expose/review the new reporting routes and separately own Merchant per-client OAuth/account mapping. No actual Merchant OAuth or provider read occurred; existing accounts/feeds must not be recreated.
7. Google Drive continuity copy could not be read or updated: the Drive connector status is disabled by administrator and not available in this session. GitHub is the updated source of truth for this checkpoint.

No purchase/payment, email, external sending, DNS/Coolify/database mutation, migration, secret inspection/change, or Merchant/account mutation was performed. Do not send the completion email until every gate above is evidenced, not merely documented.

---

## 2026-12-10 17:42 EST — SEOTAKATAK · PR #5

The API has a 103-test local candidate on PR #5. Production remains unverified. On main db1dfb55 the CI passed, but public DNS returned NXDOMAIN. V1 portfolio PRs #182 and #196 merged. The V1 bridge at a6b859ba does not expose the new reports, backlink checks or Merchant routes.

## 2026-12-09 18:50 EST — Santé Coolify vérifiée, domaine seo.takatak.ca à poser · Claude (Opus 5.5)

- **HEAD :** `main = 9a41e2b` (« Add offline technical SEO audit engine »). CI `48368941930` SUCCESS.
- **Déploiement GitHub `48369023911` (9a41e2b) :** les réglages `production` sont maintenant présents (COOLIFY_API_URL = https://coolify.takatak.ca, APP_UUID = fclefk1pcb8syvkwljmpmkka, HEALTH_URL = https://seo.takatak.ca, jeton masqué). Coolify a mis le déploiement en file puis l'a terminé avec le commit exact 9a41e2b (contrôle du script réussi). **Seul échec restant :** `curl: (6) Could not resolve host: seo.takatak.ca` sur les 12 sondes /health, /ready, /v1/sites.
- **Coolify (lecture seule, navigateur du propriétaire) :** application `seotakatak`, projet GROUPE TAKATAK, serveur `vps1` (hôte de Coolify), Dockerfile, port 3000, domaine unique `https://seo.takatak.ca`. Statut **Running / Healthy**. Historique : 9a41e2b Success (API, 6 min 34 s) ; 9b90377 Success (manuel). « Healthy » = HEALTHCHECK Docker sur `http://127.0.0.1:3000/health` dans le conteneur : prouve /health, **pas** /ready (base) ni le 401 anonyme.
- **FQDN interne** relevé dans le journal Drive : `seotakatak.efzgyaemf2vaw.vps1.takatak.ca`. Non joignable depuis cette session (proxy : hôte non autorisé) : non vérifié.
- **DNS public (Google DNS, 9 déc.) :** `seo.takatak.ca` = NXDOMAIN. Zone `takatak.ca` servie par ns1–ns4.mysecurecloudhost.com (MochaHost), SOA série 2026120900. `takatak.ca` A = 31.220.96.134 ; `coolify.takatak.ca` A = 209.145.49.63.
- **Contradiction IP à trancher avant de poser l'enregistrement :** le fichier d'hébergement Drive dit vps1 = 31.220.96.134 et vps2 = 209.145.49.63, mais Coolify dit que vps1 est le serveur qui fait tourner Coolify, et `coolify.takatak.ca` pointe vers 209.145.49.63. L'IP publique de vps1 n'a pas pu être lue (champ masqué, navigateur devenu muet).
- **Aucun DNS modifié, aucun réglage Coolify modifié, aucun redéploiement lancé.**

### Réglages domaine exacts à poser (propriétaire)
1. Confirmer l'IP publique de vps1 : Coolify → Settings → « Instance's public IPv4 », ou `curl -4 ifconfig.me` sur vps1. Attendu : 31.220.96.134 ou 209.145.49.63.
2. Zone `takatak.ca` (cPanel MochaHost bolonca → Zone Editor) : ajouter **`seo` A `<IP vps1 confirmée>` TTL 3600**. Pas de AAAA (aucune IPv6 confirmée). Ne rien changer d'autre dans la zone (courriel, takatak.ca, www).
3. Vérifier qu'aucun CNAME ou A `seo` ne existe déjà.
4. Ports 80 et 443 de vps1 ouverts (Let's Encrypt HTTP-01 par le proxy Coolify). Le serveur vps1 affiche « Attention required » dans Coolify : à regarder.
5. Rien à changer dans Coolify : le domaine `https://seo.takatak.ca` y est déjà posé.
6. Après propagation : relancer « Re-run jobs » du déploiement `48369023911` (ou pousser un commit). Il doit afficher « SEOTAKATAK production ready. Verified /health (200), /ready (200) and anonymous /v1/sites (401). »
7. Vérifier que `SEOTAKATAK_API_URL` côté takatak-v1 vaut `https://seo.takatak.ca`.

### Prochaine action agent
Après DNS : relire le déploiement, confirmer /health, /ready, 401 et le certificat ; puis `npm run smoke:live-tenants` avec deux JWT V1 frais. — Claude

## 2026-12-08 16:15 EST — Enquête sur les 4 déploiements échoués de 14 h 45–14 h 47 · Claude (Opus 5.5)

- **HEAD vérifié :** `main = d96481be4def2aff3a3fb9baf5542adadfd64de4`. CI verte sur chaque commit : 3e62a35 (`48145628355`), 927e01f (`48145834679`), dac4828 (`48146009232`), d96481b (`48146016777`).
- **Déploiements échoués relus un par un (journaux GitHub) :** `48145717793` (3e62a35), `48145922289` (927e01f), `48146090914` et `48146092446` (affichés « d96481b »). Les quatre s'arrêtent à l'étape `Deploy through Coolify and verify database readiness`, **avant tout appel à Coolify**, avec exactement : `Missing production setting: COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`.
- **Cause unique :** l'environnement GitHub `production` de SEOTAKATAK ne fournit pas les variables `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` ni le secret `SEOTAKATAK_COOLIFY_API_TOKEN`. Le code, la CI et le workflow ne sont pas en cause : le script échoue volontairement (fail-closed) quand ces réglages manquent.
- **« d96481b deux fois » n'est pas un doublon :** pour un déclencheur `workflow_run`, GitHub affiche le HEAD de `main` au moment du lancement. Les journaux montrent que le job `147760437277` a extrait **dac4828** et le job `147760344388` **d96481b** — un déploiement par commit poussé, comme prévu par le correctif 927e01f. Les 4 exécutions « skipped » de 3e62a35 sont des fins d'autres workflows, filtrées par la condition `if` : comportement normal.
- **Aucune modification de code :** rien à corriger dans le dépôt. Rendre le workflow « vert » sans configuration masquerait l'absence de production (interdit par AGENTS.md, règle 7).
- **Redéploiement et vérification en direct : impossibles dans cette session.** Aucune application SEOTAKATAK n'est inscrite dans le fichier principal d'hébergement Coolify (Drive, « 2026-11-04 — TAKATAK hosting… ») ; aucun domaine public connu (seo.takatak.ca, seotakatak.takatak.ca, api.seo.takatak.ca : aucune réponse). Le jeton `gh` de la session est invalide et l'API des environnements répond 403 : l'agent ne peut ni lire ni écrire les réglages `production`. Le jeton Coolify est un secret réservé au propriétaire.
- **Ce commit de notes** déclenchera une CI puis un nouveau déploiement qui échouera pour la même raison tant que les réglages manquent. Attendu.
- **Gestes propriétaire (Matt), dans l'ordre :** (1) créer ou désigner l'application SEOTAKATAK dans Coolify (vps1 ou vps2) avec un domaine HTTPS ; (2) GitHub → SEOTAKATAK → Settings → Environments → production : variables `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`, secret `SEOTAKATAK_COOLIFY_API_TOKEN` (jeton Coolify à portée minimale) ; (3) base PostgreSQL existante non facturable approuvée + migrations 0001→0005 autorisées ; (4) relancer « Re-run jobs » du dernier déploiement.
- **Prochaine action agent :** après ces gestes, relire le déploiement, confirmer le SHA servi, `/health=200`, `/ready=200`, `/v1/sites` anonyme = 401 ; puis `npm run smoke:live-tenants` avec deux JWT `seo:view` V1 frais.
- Aucun secret lu ou écrit, aucune migration, aucune mutation Merchant. — Claude

## 2026-12-06 — MODE FINALISATION / Taktak

Baseline main `dcff0b04f177ec18b004eb9887909364784cc785`, PR #4 merged, CI `47653572660` success. No push-event deployment run returned for that SHA; last documented deployment failed before Coolify. Browser access again failed: originating browser context required. Drive living handoff reviewed. No owner secrets, database migrations, purchases or external sends. Coolify PostgreSQL only; preserve V1 identity. Semrush public comparison (https://www.semrush.com/features/site-audit/): technical crawl, internal links, indexability, AI crawler and performance checks exceed verified SEO backend coverage. Independent incremental improvement: `GET /v1/sites/:siteId/opportunity-insights` computes weighted CTR and bounded low-CTR candidates from existing tenant-scoped stored Search Console rows; no network, no paid dependency, no fabricated metrics. Source files `src/opportunity-insights.mjs`, `src/app.mjs`, `tests/opportunity-insights.test.mjs`; code commits fbe86faf, 3c406bce, e12f1f87. CI for new branch not yet verified; not LIVE. Do not claim crawler/audit parity. Existing V1 audit must be reviewed before duplicating. Next: CI, authorized Coolify PostgreSQL/gateway and four production settings, migrations 0001–0005 approval, deployed SHA and real V1 A/B and Google evidence. Existing accounts and feeds untouched. — Taktak

## 2026-12-05 — Read-only live tenant A/B verification prepared (not executed against real users)

Current main resumed at `6b0bbd86`, CI 47590209559 passed; production deploy 47590246035 FAILED because four required Coolify/health variables were missing. PR #3 merged and V1 #196 merged by coordinator. Two old issues #1/#2 are closed `not_planned`, without resolving technical prerequisites. New script `scripts/verify-live-tenant-isolation.mjs` accepts two **real fresh** `seo:view` JWTs from V1 central identity, rejects duplicate tenant or expired tokens, limits HTTPS/JSON responses and performs *only GET* health/readiness/anonymous/portfolio/site/export checks; no client mutation or provider login. Mocked regression tests are in `tests/live-smoke.test.mjs`, with command `npm run smoke:live-tenants`. Live pass is impossible to declare until owner-authorized Coolify/database configuration and real V1 tokens/sites are supplied; this is a safe independent release-preparation increment, not a production verification.

## 2026-12-05 — Vérification de production · Codex pour Taktak

La branche de vérification passe 63 tests locaux. Le parcours public du portfolio atteint la connexion TAKATAK. La lecture des sites d’un client connecté, l’import Search Console, l’export et la lecture Merchant avec consentement restent à constater en production.

## Vérifications finales de la session 2026-10-28

`SEOTAKATAK/main` documentation SHA `3f81e1894f4151e437c2c720b070608f09d292ab` : GitHub CI `40742192681` **SUCCESS**. Coolify workflow `40742258184` **FAILURE** avec `Missing production setting: COOLIFY_API_URL`. Prérequis réels inchangés : OAuth marchand V1 et relation par entreprise (issue #2), ressources Coolify/database approuvées (issue #1). Intégration Merchant API seulement backend, tests en mocks Google, pas d'API client réellement connectée.

## 2026-10-28 — Read-only Merchant API v1 data sources and account issues

New backend-only `POST /v1/sites/{siteId}/merchant/diagnostics` reads existing Google Merchant API v1 DataSources plus account-level Issues using an owner-authorized token (when one is supplied by the future server-only V1 bridge); source fetch secrets and upstream private fields are filtered. Access requires signed 60s TAKATAK `seo:import`, signed account ID, selected tenant-owned site and DNS ownership. No new merchant, feed, payment or Google ad operation is performed. The initial `merchant/inspect` reads processed products, returns empty result correctly and never invents a Google approval state. Mock-only CI `40741845323` succeeded on SHA `b35d0ddb`, after tests of authorization, token leaks, wrong account, array bounds and pagination. Real OAuth and merchant-account linking are NOT implemented in V1; issue #2 tracks the coordinator-owned connection. Backend deployment still blocked by Coolify and owner-approved database. Never label any merchant `connected` from this code alone.

## 2026-10-28 — Merchant API v1 backend probe, not a live merchant connection

Implemented `src/merchant.mjs` (official Google Merchant API v1 GET account + processed product statuses; bounded read-only response and strict safe URL/token validation). `POST /v1/sites/{siteId}/merchant/inspect` requires the **signed** `seo:import` permission, `merchant_account_id` claim minted by trusted V1 backend, tenant-owned SEO site and its verified DNS challenge, plus a short-lived Google OAuth access token supplied by the V1 server. The API calls Google directly only when those prerequisites pass, returns provider-measured status/diagnostics and never stores OAuth token, account or feed data. Tests use controlled provider mocks, with negative wrong tenant/scopes/account/site checks. No actual merchant account was connected or probed. Commits `bc91d5a9` and `65a0fe50`; full CI `40740549546` success. Coolify deployment `40740617448` failed on missing `COOLIFY_API_URL`. Additional V1 OAuth mapping and owner approvals are required; this feature is not live or in V1 dashboard yet.

## 2026-10-28 — Actualisation GitHub + Drive

Dernier SHA vérifié avant reprise: `711c64a1337cf265a368c8a3f7173698c6f303a9`, CI verte `40297914773`, déploiement Coolify échoué `40297957121`. PR V1 #196 ouverte, non fusionnée. Les nouveaux guides terrain (`TAKATAK_FIELD_STATE.md`, `FREE_LISTINGS_CONNECTION_GUIDE.md`) proviennent du commit du 26 octobre, confirmé par la note Drive correspondante. Aucun moteur Free Listings local signalé sur Drive n'a été retrouvé dans le dépôt distant; ne pas confondre dossier local `~/workspace/free-listings-engine/` et code GitHub publié. L'ancienne Content API for Shopping est périmée depuis le 18 août 2026; Merchant API v1 remplace cette intégration. OAuth et accès marchands réels restent à vérifier. Aucun déploiement opérationnel ni marchand « connecté » attesté.

# SEOTAKATAK — project status

Last audit: **2026-10-15** · GitHub repository: `takatakca/SEOTAKATAK` · branch: `main`.

## Implemented
- Node 22 HTTP API, Docker image and basic liveness/readiness endpoints.
- TAKATAK V1-issued 60-second HMAC-signed identity tokens; `seo:view`, `seo:manage`, `seo:import` roles and enforced tenant/site ownership.
- Tenant-separated site registry, content briefs, backlink prospects (not falsely labeled earned), Search Console ingest endpoint reserved for verified V1 server-side connector.
- Stored query opportunity scoring; bounded 200-row opportunity/brief/prospect data reads, honestly labeled sampled summary and formula-injection-safe CSV opportunity export.
- Supabase/PostgREST adapter, PostgreSQL schema proposal with RLS and tenant foreign keys.
- CI tests + Docker checks and GitHub Actions Coolify deployment job gated on green CI, with DB-ready probe.
- TAKATAK V1 dashboard integration in **PR #182** (existing SEO pages retained): public /free-tools, authenticated /dashboard/seo/free-tools and /dashboard/seo/portfolio; Google Search Console verified server-side import is under review.

## Not yet done / no false success
- Live Supabase database not provisioned or tested; `sql/0001_seo_core.sql` not applied to production.
- Coolify app, API token, app UUID, HTTPS service URL and runtime secrets **not confirmed**. The latest deployment attempts fail at GitHub environment configuration (first observed missing COOLIFY_API_URL).
- TAKATAK V1 PR #182 is open; only its designated coordinator may merge and deploy.
- Real backlink verification, real LLM citation/rankings provider, scheduled Google imports, multilingual content publishing, outreach delivery and full operational audit log remain future features. No guaranteed SEO outcome.
- A true immutable deployed revision has not been validated in a running application.

## Production criterion
CI success alone is insufficient. Require approved database, deployed HTTPS container, successful /ready DB probe, authenticated V1 client-scoped cross-tenant smoke, verified version and official V1 production promotion.

## Most recent verified checks

At backend SHA `c1be583a1c18750cc4fd2c9dae49a54a87992ede`, GitHub CI run `38793391043` passed. Automatic production job `38793423983` failed; see [release blocker issue #1](https://github.com/takatakca/SEOTAKATAK/issues/1). No hosted service is confirmed.

### Verified build pipeline milestone

Commit `bde41fb7` has green CI run `38794560027`. The deployment script checks Coolify's reported commit against the exact GitHub-verified SHA and requires database readiness. The subsequent deployment still failed on absent infrastructure configuration, so **production is not live**.

### 2026-10-15 domain ownership milestone
- Implemented 256-bit randomized DNS TXT challenge at `_seotakatak.<domain>`, seven-day expiry, strict tenant-managed endpoints, live DNS comparison, and conditional database update that refuses a rotated challenge.
- Read-only SEO users cannot fetch or start the TXT challenge; site-list and site-detail JSON explicitly redact stored challenge token and issuance time.
- New **pending** SQL migration `sql/0002_domain_verification.sql` adds challenge/verified columns. Neither this nor `0001` was executed against production.
- Backend CI passed on code SHA `4bcdc57c769ba92228e8c98090180a85c904d2bf`, run `38798985084`; corresponding production deployment `38799021739` failed due previously documented Coolify setup blockage. Client dashboard integration awaits V1 PR #182 coordinator review.

### 2026-10-15 runtime safety update

- Per-tenant-and-signer quotas enforced in-process (120 reads / 30 writes / 8 imports per minute, with 429 and Retry-After). This is **not** a shared multi-instance limiter.
- Readiness checks the exact columns of sites/verification, opportunities, prospects and briefs via PostgREST without returning customer data. A missing DNS verification migration now prevents production from reporting ready.
- Code CI passed at `c1d7861f`, run `38799814574`; following deployment job `38799844905` failed. **No successful live deployment has been demonstrated.**

### HTTP request-size hardening (2026-10-15)

`src/server.mjs` now measures JSON upload size using raw bytes, preventing multibyte UTF-8 content from exceeding the 64 KiB cap undetected. Latest CI after this change is pending; earlier backend CI `38800026740` was green. TAKATAK V1 PR #182 CI `38800217288` passed, but PR remains open and neither production deployment is verified.

### Data lifecycle / client-owned site removal (2026-10-15)

- Server accepts a JSON DELETE for `/v1/sites/{id}` only with a signed `seo:manage` token, matching tenant ownership, `confirmDelete:true` and the exact registered domain in `confirmDomain`.
- `seo_sites` is removed through a tenant-filtered PostgREST DELETE. Migration 0001 already defines foreign-key `ON DELETE CASCADE` for opportunity, backlink prospect and content-brief records. This never deletes the TAKATAK identity/client workspace.
- Backend API and actual Node HTTP regression tests passed CI at `6308c81fd97156dab620690bd5fbb629875299c0`, run `38841219269`. Production remains not verified (Coolify GitHub environment missing `COOLIFY_API_URL`).
- TAKATAK V1 PR #182 adds destructive-action UI with required typed domain + acknowledgment. Its CI must be checked before coordinator review. This feature does not implement full GDPR erasure of other TAKATAK product records.

### Public readiness hardening (2026-10-15)

The public `/ready` endpoint now coalesces concurrent PostgREST schema checks into one four-table probe. Successful checks cache for 10 seconds; failed checks for 5 seconds, always responding unavailable on a cached failure. This reduces unauthenticated database-request amplification, but is not a global edge rate limiter. Backend SHA `220902cd67211aabbbe8c9bb380b722072883878` passed `SEOTAKATAK CI` run `38841642177`; following Coolify deploy `38841667084` failed without configured deployment settings, not because of test failures.

### Original content brief review — 2026-10-15

A client workspace manager can move an unpublished SEO content brief from `draft` to `approved` or `rejected` once. The signed server authenticates the reviewer; the PostgREST PATCH constrains tenant, site, brief ID and `status=eq.draft` in one atomic update. Rejections require a meaningful reason; reviewer identity is saved server-side but omitted from the general list response. An approved **editorial plan is not a published article**. SQL `0003_brief_editorial_review.sql` is a proposed, *unapplied* migration adding review fields, constraints and allowed statuses; readiness now requires its columns. A coordinator must approve migration order 0001→0002→0003 before a live /ready can pass. Backend CI passed on implementation SHA `3fc053d3`, run `38842223371`; subsequent immutable-review tests must still be checked.

### PostgreSQL integration validation in GitHub Actions (2026-10-15)

Isolated Postgres 16 migrations `0001→0002→0003` have now been executed successfully in CI; the test checks a real database against tenant/site FK separation, editorial reviewer metadata/rejection constraints, and cascade deletion of SEO child rows. GitHub CI **passed** SHA `9df805b778b98504036490fa5bd0a8a91d28ab30`, run `38842836948`. The temporary CI container creates Supabase-like test roles; it is not a replacement for real Supabase RLS/security validation or an approved production migration. The production Coolify blocker still exists.

### SEO site privacy export (2026-10-15)

Implemented `GET /v1/sites/:siteId/export`, secured by the same signed TAKATAK tenant and `seo:view` scope as other site reads. The returned `seotakatak-site-snapshot` includes site metadata and sampled opportunities, prospects and content briefs; fields are explicitly allowlisted, excluding DNS verification challenges, reviewer profile identifiers and unrecognized private database columns. Each collection has a 200-row read ceiling and an explicit `coverage.guaranteedComplete:false` / `limitReached` marker: it is **not** claimed to be a full export or a complete measurement history. The V1 bridge additionally requires `view_reports` and an authorized active workspace. Backend feature SHA `24b2c1b4a214f806cd6707529ed690455420f6bd`, GitHub CI `38843705978` **PASSED**; V1 PR #182 new CI must be checked. No production data exported.

### Paginated workspace data export (2026-10-15)

In addition to per-site partial snapshots, the API implements `GET /v1/workspace/export?collection={sites|opportunities|prospects|briefs}&offset=N`. Each call is signed and tenant-scoped, with 200 records/page and a 201st-row lookahead to determine `hasMore` and `nextOffset`. PostgREST uses stable `id.asc` and an explicit SELECT allowlist *at the database query*, so DNS TXT challenge values, internal reviewer profile IDs and future private columns are never requested. The V1 PR #182 has a workspace export dashboard and authenticated downloads; users must traverse every page/collection. Pages are nontransactional and changes between pages may alter coverage; the system is not a legally complete cross-product erasure/export service. CI passed code SHA `fd0ff79f82fd29277a0c3c968c67ea0f50f5a498` in run `38844277527`. Production deployment remains unverified.

### PostgreSQL permissions CI and API pagination HTTP checks (2026-10-15)

The existing disposable Postgres migration test was strengthened to verify `relrowsecurity=true` and denial of direct SELECT/INSERT/UPDATE privileges to Supabase-style `anon` and `authenticated` test roles across all four SEO tables. Also expanded live Node HTTP tests to verify malformed signed workspace-pagination queries are refused. Both checks passed along with SQL migrations 0001→0003, Node unit/integration tests and Docker build at **`c6f65e803edb1d96aede633b2edd848fc84c85d3`**, GitHub CI **`38844898256`**. The release pipeline remains separate; it has never been verified live.

## 2026-10-16 — SQL-backed, tenant-scoped SEO deletion receipts

SEOTAKATAK now uses a new proposed migration `sql/0004_site_deletion_receipts.sql`. The server calls `public.seo_delete_site_with_receipt`, a PostgreSQL SECURITY INVOKER, server-only `service_role` function. The function locks the verified tenant-owned site, checks the requested domain, counts its existing child SEO rows, inserts an operational receipt with authenticated `actor_subject` and SHA-256 of the hostname (not plaintext), then deletes the site and cascades child rows atomically. Incorrect tenant/domain or a repeated deletion returns no success. The server exposes a sanitized receipt ID/UTC date/deleted counts; `GET /v1/workspace/deletion-receipts?offset=N` requires `seo:manage`, filters by the signed tenant and omits the actor. Normal site API serializers now allowlist fields rather than exposing future database additions. SQL 0004 was verified with a disposable PostgreSQL 16 database on backend SHA `02f2c0120f495a52b8ab42612676b8559ebb53d8`, CI `38883517261` **PASSED**; follow-up API/privacy CI must be checked. No owner-approved live migration was executed. TAKATAK V1 PR #182 was merged 2026-10-16, and new **draft** PR #196 adds a manager-only receipt UI on an isolated branch. No verified SEO production backend.

### Backend API privacy serializers and request diagnostics (2026-10-16)

Regular site, opportunity, prospect and content-brief API read/write responses now use explicit allowlists, protecting against accidental disclosure of `tenant_id`, internal `reviewed_by`, future private schema fields and verification challenge secrets. The Node HTTP entrypoint issues one random UUID `X-Request-ID` per response, emits only privacy-minimized structured request diagnostics (route group, status, latency, method, request ID), and returns a safe HTTP 503 on unexpected dispatcher exceptions without exposing user data or secrets. Code SHA `216b205b5096f1dcb424af8d6129f813f861d448` **PASSED** CI `38885007096`, including Node HTTP/unit tests, isolated PostgreSQL migrations 0001–0004 and Docker. There is no deployed/connected log aggregation or full operational alert system yet.

### Data adapter transport-memory safety (2026-10-16)

A 1 MiB PostgREST response limit is now enforced on the actual received UTF-8 bytes while consuming the stream. This avoids `response.text()` buffering oversized external responses before checking their length; oversized upstream streams are cancelled. Tests exercise an unbounded streaming source, Unicode payload and a bounded JSON response. Code SHA `c402191f` passed all GitHub CI at run `38941677513`. Follow-up SHA `d745f3ab` strengthens ordinary list queries to SELECT only approved non-secret fields at the database boundary; its CI was queued at this checkpoint. No SQL migrations or production data changed.

### Shared cross-replica SEO rate limiting (2026-10-16)

The backend now uses both existing process-local rate controls and an atomic PostgreSQL RPC shared across all replicas. Quotas are fixed per signed TAKATAK `tenant_id`, hashed actor, and read/write/import bucket: 120/30/8 requests per 60s. Shared counters use the PostgreSQL clock and a unique-key `ON CONFLICT` row update, preventing parallel app instances from each granting a separate allowance. The upstream quota fails closed if PostgREST is unavailable and returns 429 with Retry-After on depletion. New owner-review-required `sql/0005_shared_rate_limits.sql` grants RPC only to `service_role`, prohibits browser role table access, and makes `/ready` verify the sixth schema table. In disposable PostgreSQL CI, 20 simultaneous import calls for one actor gave exactly 8 admitted and 12 refused; separate tenants and actors do not share a counter. Code SHA `5274fb80` **PASS** backend CI `38942967374`. Real production DB/Coolify remains unconfigured; this is not yet a live distributed quota.


## 2026-12-08 — Reprise Chat / vérification des workflows LIVE

- HEAD réel de `main` relu via GitHub : `123d74b53ca2643b9a80bbe265f096f9c4399665` (commit du 2026-12-06, documentation de l'écart concurrentiel Ahrefs). CI exacte `47682685480` : SUCCESS; étapes vérifiées : `npm run check`, syntaxe shell, migrations PostgreSQL dans conteneur jetable, tests d'isolation et build Docker.
- Déploiement correspondant `47682738664`, job `146187294211` : FAILURE avant tout appel Coolify. Journal : `COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` sont vides. Les variables attendues dans GitHub Environment `production` sont `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`; secret attendu `SEOTAKATAK_COOLIFY_API_TOKEN`. Aucun SHA de conteneur en production, /health, /ready ni smoke A/B réel n'est prouvé.
- Relève Drive relue intégralement : document « SEOTAKATAK — Relève GitHub et Merchant API v1 — 2026-10-28 », modifié 2026-12-06 01:35 UTC. Elle confirme que les comptes/flux Merchant préexistants ne doivent pas être recréés et que les accès OAuth et migrations réelles sont des dépendances d'autorisation.
- Recherche code GitHub sur `Resend`, `resend`, `SMTP`, `nodemailer` : aucun résultat dans le dépôt. `package.json` ne déclare aucune dépendance runtime d'email; `.env.example` ne définit aucun paramètre SMTP. Conclusion limitée : aucun envoi email ni intégration Resend/SMTP n'est implémenté dans ce dépôt; aucun remplacement SMTP n'est requis tant qu'aucune fonctionnalité email n'est ajoutée. Ne pas prétendre que SMTP est configuré.
- Aucun code métier modifié : pas de modification sûre possible pour contourner des paramètres secrets absents, une ressource Coolify non identifiée, une base PostgreSQL non autorisée ou des JWT V1 non fournis. Pas de secret consulté, généré ou changé; pas de migration réelle; pas de mutation Merchant; pas d'envoi externe.
- Le backlog Ahrefs du commit `123d74b` est une analyse/documentation seulement, pas une fonction livrée. Audit technique, backlinks vérifiés, imports GSC planifiés et citations IA restent non implémentés.
- Actions exactes bloquées par propriétaire/coordinateur : renseigner les 4 paramètres dans l'environnement GitHub production depuis la ressource Coolify déjà autorisée; confirmer la base PostgreSQL Coolify existante, son éventuelle passerelle PostgREST compatible et autoriser les migrations 0001→0005 avec sauvegarde; configurer le secret de signature commun côté V1; obtenir deux JWT courts `seo:view` de tenants distincts et un site existant A; obtenir OAuth Merchant individuel par V1. Ne pas créer de service/base payants ou de nouvelle identité.
- Résultat : dépôt CI-vert, déploiement LIVE échoué. Le projet n'est PAS finalisé à 100 %. Courriel final non envoyé volontairement.

— Taktak / reprise Chat, 2026-12-08


## 2026-12-10 14:10 EST — Audit technique + vérification backlinks livrés en code · Chat

- Baseline fonctionnelle vérifiée : `af5eabd8c69dc7e9c5b60d42f75b6cb6ebf55b30`.
- CI `48624751672` : **SUCCESS**. `npm run check`, syntaxe shell, migrations/isolation PostgreSQL en conteneur et build Docker ont tous réussi.
- Audit technique : `POST /v1/sites/:siteId/audit/technical` exige un JWT V1 `seo:manage`, un site appartenant au tenant et un site DNS vérifié. L'URL auditée doit rester sur le domaine enregistré (ou un sous-domaine). Le moteur conserve une provenance explicite `caller_supplied_observations` et ne prétend ni indexation ni classement.
- Backlinks, preuve fournie : `POST /v1/sites/:siteId/backlinks/verify-observation` valide une observation bornée (200 liens maximum), exige source HTTPS externe et cible HTTPS du site vérifié, expose `nofollow`/`sponsored`/`ugc`, et garde `earnedBacklinkVerified=false`.
- Backlinks, vérification indépendante : `POST /v1/sites/:siteId/backlinks/verify` effectue un GET HTTPS borné avec résolution DNS contrôlée et adresse épinglée au transport, refuse les IP loopback/privées/link-local/documentation, refuse HTTP/crédentials/ports non standards, limite à 3 redirections et 512 KiB, et revalide chaque destination de redirection. `backlinkVerified=true` signifie seulement que le lien cible a été observé sur la page source au moment du contrôle; `earnedBacklinkVerified` reste toujours faux et aucun impact SEO n'est inféré.
- Isolation/sécurité testées : autre tenant => 404; `seo:view` => 403 sur les routes POST; site non vérifié => 409; cible hors site => 400; DNS privé/redirection privée => refus avant transport; preuves surdimensionnées bornées.
- Fichiers code concernés : `src/app.mjs`, `src/technical-audit.mjs`, `src/backlink-verification.mjs`, `tests/technical-audit.test.mjs`, `tests/backlink-verification.test.mjs`, `tests/engine.test.mjs`, `package.json`.
- Aucun changement de schéma/base, aucune migration réelle, aucune mutation Merchant/OAuth, aucun achat, aucun secret lu/modifié et aucun accès Coolify forcé.
- Production : ne pas réutiliser comme état actuel les anciens messages du 8 déc. disant que les quatre réglages GitHub étaient absents. Les notes autoritaires du 9 déc. indiquent qu'ils sont maintenant présents et que Coolify a exécuté le SHA 9a41e2b; le blocage LIVE restant documenté est le DNS public `seo.takatak.ca`/IP vps1 à confirmer, puis `/ready`, 401 anonyme, smoke A/B avec deux JWT V1 réels, PostgreSQL/migrations autorisées et OAuth Merchant.
- La lecture du document Drive a été tentée à nouveau avant le code via `get_document_text`, `fetch` et `search`; le connecteur Google Drive a retourné une erreur interne à chaque tentative. Aucune instruction Drive n'a été inventée. Une écriture de relève Drive doit encore être tentée; si elle échoue, ce défaut connecteur reste un blocage documentaire séparé.
- Prochaine étape après synchronisation Drive : vérifier le déploiement déclenché par ce SHA sans modifier Coolify, puis, après actions propriétaire, exécuter les contrôles LIVE. Une éventuelle persistance/historique des preuves backlink devra utiliser une migration PostgreSQL explicitement approuvée.

— Taktak / Chat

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


## 2026-12-14 22:51 UTC — verified continuation status

- Marketing page `https://takatak.ca/seo` is readable; current page labels SEO TAKATAK **Early access**, lists 15 free tools and live site audit/Core Web Vitals; Search Console opportunities are Early access and backlinks Planned. Earlier browser smoke attempt 6 recorded 34/34 FR/EN views HTTP 200.
- Backend API remains **NO-GO**: attempt 16 found `seo.takatak.ca` NXDOMAIN with parent/child NS mismatch; default Traefik certificate on both candidates; strict HTTPS routes HTTP 000. Candidate 31.220.96.134 returns app /health 200 and protected /v1/sites 401 only with TLS verification bypassed; /ready is HTTP 503.
- Public Coolify TLS and health endpoint are live at the time of attempt 7: root 401, `/api/v1/health` 200, login 200. Separate `lab.takatak.ca` still returns generic 503, causing the lab-readiness workflow to fail. No authenticated Coolify console access.
- Backend main `da05f63...` has no push CI due `[skip ci]`; deploy #189 SKIPPED. PR #17 exact-head CI passes but remains draft; #14/#15 have no exact-head CI and are diverged; #16 exact CI passes but is stacked.
- V1 main `5caadd1...` CI #2310 passes, but current-head production deploy #1577 and staging deploy #1890 are SKIPPED. Last code production deploy #1555 failed with webhook HTTP 502 x3. V1 PR #619 has 147/147 CI pass but is draft and 6 commits behind current main.
- Google Drive is `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`, not installed; no Drive note was written. No merge, deploy, migration, DNS/Coolify mutation, secret inspection, email, external message, purchase, reset or sign-out.


## 2026-12-14 22:54 UTC — post-note branch-head reconciliation

- The six documentation-file commits in this pass advanced the diagnostic branch to exact HEAD `e38fa1913818fa32ebf814c6b3ecaa096561e25d`. PR #13 now points to that exact head, remains OPEN / DRAFT / UNMERGED / mergeable=false, and still targets an old base `43887a525da6fb0992a701e3cbbc28d7baeaae51`.
- Exact comparison current backend main `da05f63ec9cb68250f64fe0b9f52ee0750338bcd` → diagnostic branch HEAD `e38fa191...`: **51 ahead / 104 behind / DIVERGED**. No exact-head CI was triggered for the documentation SHA. Do not merge/rebase this diagnostic branch as a release.
- The latest backend Actions list remains deploy #189 SKIPPED and PR #17 CI #192 SUCCESS; no later backend production deployment is listed.
- Latest V1 Actions on main `5caadd1befa9e590c96dc219c5f72dbeebdb10a5` remain production #1577 SKIPPED, staging #1890 SKIPPED and artifact verification #1818 SKIPPED. Main CI #2310 succeeded. No later V1 deploy for this exact main SHA was listed in the current Actions page.
- All six note updates were read back; their latest blobs contain the attempt-16 DNS/API and attempt-7 Coolify results plus Drive-disabled status. Google Drive itself remains inaccessible; no Drive sync claimed.
