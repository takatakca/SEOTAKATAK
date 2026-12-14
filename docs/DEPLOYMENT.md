## 2026-12-13 — approved static crawler and worker (PR #14 draft)

Resumed d23a6eb0 CI #164 127/127. Collector dde6991e CI #165 SUCCESS. Worker 4c0ba00b CI #166 Node passed, disposable SQL failed due malformed declaration from replacement-string expansion; Docker skipped. Current correction restores complete 0006 SQL header, with fresh TXT digest, dedicated atomic SQL independent capture, scoped purge and synthetic tests. See [collector readiness](AUDIT_CRAWLER_READINESS.md). Recheck exact current-head CI. No runtime scheduler/worker activation, real crawl, production migration, merge or deploy. Public GET 22:06:47 HNE failed DNS resolution for all 3 SEO endpoints; web also inaccessible. Main held. Next independent priority: disabled-by-default operator runner, global/tenant caps and cleanup, disposable PostgREST integration. Owner infrastructure and V1/Google gates unchanged. NOT LIVE.

## 2026-12-13 — persistent audit history / schedule readiness (PR #14 draft)

Baseline `757147354ce0f37d0738afea5a43cc8b5f6bd9e6`, CI #162 SUCCESS 121/121, main `62cd1921` untouched. New additive optional migration 0006, signed opt-in history API and database lease contract; no actual scheduler or crawler. See [audit history readiness](AUDIT_HISTORY_READINESS.md). Recheck exact current-head CI on PR #14; no LIVE claim. Public HTTPS attempts at 21:52 HNE failed DNS resolution; last externally verified authoritative probe at 21:23 HNE remains negative. DB-owner approval, retention/physical cleanup policy, approved staging role and V1 proof required; DNS/vps1, Coolify, TLS, production DB and Google provider gates unchanged. Next independent priority: bounded SSRF-safe observation collector and lease-aware worker on synthetic fixtures, no activation. No main change, merge, deploy, production migration, purchase or email.

## 2026-12-13 20:21 EST — CI #156 confirmation

PR #14 documentation commit `7f91e49f068de49cc1ee3e39f4cffbddb379db5a` passed pull_request CI #156. No deploy workflow ran. Main's automatic workflow_run deploy remains active; PR #14's manual exact-SHA gate is still unmerged. The public origin remains unverified and NOT LIVE.

## 2026-12-13 20:06 EST — docs CI result

PR #14 docs commit `9a69a3221df0a4edf56f2b9cbb49990f4f8d3e4f` passed CI #155 (`49190739832`). This PR pull_request run did not invoke the production workflow. Main still uses its existing workflow_run production path; PR #14's manual exact-SHA workflow remains only on the draft branch. No production dispatch, deployment or restart occurred.

## 2026-12-13 20:06 EST — current production gate evidence

The latest public-only PR #13 probe (#11, attempt 6) completed successfully as a diagnostic job, but the service did **not** pass production verification:
- seo.takatak.ca A/AAAA/CNAME: authoritative and recursive NXDOMAIN; SOA serial 2026121001.
- Candidate origins 31.220.96.134 and 209.145.49.63: CN=TRAEFIK DEFAULT CERT; strict TLS HTTP 000.
- Insecure-only diagnostics: generic Coolify default HTTP 503 on /health, /ready and /v1/sites for both candidates. No exact serving SHA or healthy application route was established.

Main remains 62cd1921 and its deploy workflow still listens to successful main push CI (workflow_run). PR #14's manual workflow_dispatch/exact-SHA gate exists only on its unmerged draft branch. Do not use a main push as a release trigger and do not dispatch production from the draft.

Before release, obtain the confirmed vps1 public IPv4 and hostname route/certificate, approved existing PostgreSQL with migrations 0001–0005 and required service-role quota permissions, then verify exact deployed SHA and strict /health 200, /ready 200 and anonymous /v1/sites 401. Afterward, V1 coordinator must run the two-workspace read-only smoke and real provider checks. Use scripts/check-service-access.sql only as a catalog-only diagnostic on the confirmed database; it does not authorize grants or migration changes.

## 2026-12-13 03:38 EST — Draft #14 verification — ChatGPT / Codex

## Read-only service access check

Run [scripts/check-service-access.sql](../scripts/check-service-access.sql) through an approved read-only SQL session on the confirmed SEO database. It reads the PostgreSQL catalog only. It never invokes the quota function, reads customer rows or changes privileges. The output has one row per expected table.

1. Check that the role, schema access, six relations and quota function exist. Missing objects produce false or null flags. Validate the actual target and migrations before considering any changes.
2. For a readiness failure, check `can_read_table` on all six rows. If any flag is false, compare against the intended grants and column access with the database owner.
3. For a signed GET that returns `rate_limit_unavailable`, check `can_call_quota` and the bucket row's `quota_insert` and `quota_update`. The quota function runs with caller privileges. A signed read can consume quota even when health and readiness pass.
4. The flags do not prove effective row policies, PostgREST configuration, schema cache freshness or the identity of the runtime role. Verify those separately. Do not change grants or replay migrations based on these flags alone.

Local reproduction on PostgreSQL 16.16 and PostgREST 16.8 with synthetic accounts and the five existing migrations

| Disposable role state | /ready | Signed GET /v1/sites |
| --- | --- | --- |
| No table access | 503, six upstream 403 responses | Not attempted |
| Read access to six tables | 200 | 503, rate_limit_unavailable |
| Reads plus quota insert and update | 200 | 200, all nine sample checks passed |

No change to browser role access. These results do not diagnose production.

## 2026-12-13 02:37 EST — PR #14 draft — ChatGPT / Codex

Public .ca RDAP lists latte and mocha.ns.mochahost.com while the apex advertises ns1–ns4.mysecurecloudhost.com. Coolify controller reads timed out at 02:34–02:35 EST and the connected browser context was unavailable. No queue or image confirmation. Use the [public verifier](RELEASE_GATE_PROPOSAL.md#verify-the-responding-revision-without-deploying) without triggering another deployment. Do not replay #142.

## 2026-12-11 12:44 EST — Deployment and origin recheck

- Main at recheck start: d8cf09cdc9d8b0d4ce29759e8d0536ce30619850; PR #12 merged; PR #13 remains open/draft/unmerged.
- Production workflow #142 48828743347 remains terminal FAILURE. Latest main deploy workflow #147 48832995189 remains SKIPPED. No deployment rerun or retry made.
- PR #13 CI #151 48832923640 and public DNS/SNI probe #11 48832923642 remain successful. PR diagnostic workflow contains no production environment or secrets and makes only public DNS/HTTPS GET probes.
- Public proof #11: parent .ca delegation latte/mocha.ns.mochahost.com; direct child apex NS on both delegated servers = ns1–ns4.mysecurecloudhost.com; authoritative A/AAAA/CNAME NXDOMAIN for seo hostname. Public recursive resolvers also NXDOMAIN.
- TLS proof #11: both 31.220.96.134 and 209.145.49.63 present default Traefik certificates; normal verified HTTPS fails. Diagnostic-only results for first IP: health 200, ready 503, sites 401. Second IP: Coolify default 503 for all paths.
- Local-container check could not resolve seo.takatak.ca or connect to either candidate IP. No new external proof from this local environment.
- Owner blockers: DNS operator choose/align provider and add seo record after confirmed vps1 IP; Coolify operator verify actual server IP/image/domain/cert; DB operator fix readiness; V1 coordinator complete API/tenant/OAuth proof. Repository admin must enable branch protection and required CI checks.
- Google Drive DISABLED_BY_ADMIN / NOT_AVAILABLE; no sync claimed. No email, purchase, DNS/Coolify/DB write, or production rerun.

## Repository governance prerequisite
- `main` currently reports `protected=false` and no required status checks (enforcement off). Repository administrator must enable and verify branch protection/ruleset requiring CI before relying on status checks for production release control. Protection API access returned 403; no change was made.

## 2026-12-11 — Continued deployment-state recheck

- Main at start of recheck: `bd96a09c1db7890ae7e2807f49358a44a11ae6ba`; PR #12 remains merged; PR #13 remains open/draft/unmerged at `e535b4e7ea00076eca9a579815330f5357255bae`.
- Production run #142 `48828743347` remains terminal FAILURE; latest main deploy workflow #147 `48832995189` is SKIPPED. No manual production retry or rerun was performed.
- PR #13 CI #151 `48832923640` and public DNS/SNI probe #11 `48832923642` passed. PR workflow contains no production environment binding, Coolify token, secrets or production variables.
- Probe #11's direct authoritative DNS results: parent .ca delegation `latte/mocha.ns.mochahost.com`; both delegated servers return apex child NS `ns1–ns4.mysecurecloudhost.com`; both return authoritative NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME. Recursive Google/Cloudflare DNS also NXDOMAIN.
- Probe #11's TLS/origin results: both `31.220.96.134` and `209.145.49.63` present `TRAEFIK DEFAULT CERT` and fail verified HTTPS. In insecure diagnostic mode, first IP reports health 200, ready 503, sites 401; second IP serves default Coolify 503.
- Independent local-container attempt failed DNS resolution and could not connect outbound to either IP; no independent result established. Public workflow #11 remains the latest successful external diagnostic.
- Blockers: DNS owner aligns delegation then creates seo record only after vps1 IP confirmed; Coolify owner confirms server IP/image/route and trusted TLS; DB owner resolves /ready; V1 coordinator verifies API, tenant and OAuth requirements.
- Drive `DISABLED_BY_ADMIN / NOT_AVAILABLE`; no sync. No email, purchase, DNS/Coolify/DB write, production rerun or personal data shared.

## 2026-12-11 — Deployment and public origin recheck

- Production run #142: `48828743347`, job `150137033699`, checked out expected commit `894986754fcfd7fb3341bdf76768f70532e977f5`. Coolify deployment record `g7np0b9numeht3gzssntsdvz` was observed finished, but the workflow subsequently failed its origin health/readiness/anonymous-access gate. The log shows DNS-resolution retries for `seo.takatak.ca` followed by the gate failure. No retry initiated.
- The latest main production workflow run #146 (`48832648619`) was skipped after a `[skip ci]` docs-only update. Main remains `e2160c2200d6410bdade49d02626c3e781ede1da`.
- Latest public-only PR probe #11 (`48832923642`) completed success. It queried all four .ca parent servers and directly queried apex NS on both delegated authoritative servers. Parent delegation is `latte/mocha.ns.mochahost.com`; child apex NS RRset from both is `ns1–ns4.mysecurecloudhost.com`; SOA MNAME `ns1.mysecurecloudhost.com`, serial `2026121001`. Both delegated authorities answer authoritative NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME.
- Public SNI diagnostics: `31.220.96.134` returns default Traefik certificate; with verification disabled only, GETs are health 200, ready 503, sites 401. `209.145.49.63` returns default Traefik certificate and Coolify default 503 pages for each path. Verified TLS to the requested hostname fails at both IPs.
- PR #13 was hardened so its `pull_request` workflow does not use the production environment, Coolify token, or production variables; it only performs public DNS and HTTPS GET probes. PR #13 remains draft/open/unmerged; CI #151 passed.
- Owner actions: reconcile DNS parent/child NS; confirm vps1's public IP before publishing `seo`; verify Coolify domain routing and trusted certificate; resolve DB readiness. No production config changes here.
- Drive remains `DISABLED_BY_ADMIN / NOT_AVAILABLE`; no sync. No email, purchase, manual deploy rerun, DNS/Coolify/DB write, or secret inspection.

## 2026-12-11 11:54 EST — deployment #142 terminal result and definitive parent DNS delegation

### Production deployment result (automatic workflow; no manual rerun)
- GitHub deployment workflow run #142 `48828743347`, job `150137033699`, completed **FAILURE** at `2026-12-11T16:52:52Z`. It was triggered automatically by the main-push CI chain after documentation commits; no manual production deployment command or rerun was issued.
- Its log records `EXPECTED_COMMIT_SHA=894986754fcfd7fb3341bdf76768f70532e977f5` (exact 40-character SHA, verified directly from the completed job log).
- The deployment script polled Coolify: `queued` for polls 1–12; `in_progress` for polls 13–23. It then completed the deployment polling / SHA comparison and reached the post-deploy gate, which ended with `The production origin failed its health, database readiness or anonymous-access check.` No successful release gate was produced.
- Fresh Coolify app-history/detail GET confirms the newest request is UUID `g7np0b9numeht3gzssntsdvz`, app `seotakatak`, server `vps1`, status **finished**, commit `894986754fcfd7fb3341bdf76768f70532e977f5`, created `2026-12-11T16:46:05Z`, updated `2026-12-11T16:51:50Z`, finished `2026-12-11T16:51:45Z`. This matches the SHA expected by run #142. It proves Coolify recorded a finished deployment for that SHA, but not that public readiness or trusted HTTPS is good.
- The route probe still gets certificate validation failure for all three paths on both candidate IPs. With validation bypassed strictly for diagnosis, `31.220.96.134` returns `/health=200` (JSON `ok=true, service=seotakatak, status=ok`), `/ready=503`, and `/v1/sites=401`; `209.145.49.63` still returns Coolify's default 503 page on all three. These results do not pass the trusted TLS release gate.

### Definitive DNS delegation evidence
- PR #13 diagnostic run #9 `48829978557`, job `150141430601`, completed SUCCESS; PR #13 CI #149 `48829978521` also completed SUCCESS. PR #13 remains **OPEN / DRAFT / UNMERGED**.
- The four authoritative `.ca` parent nameservers queried directly — `any.ca-servers.ca`, `c.ca-servers.ca`, `d.ca-servers.ca`, `j.ca-servers.ca` — all returned the same parent delegation for `takatak.ca`: `latte.ns.mochahost.com` and `mocha.ns.mochahost.com` (TTL 86400).
- The child zone's own NS RRset returned by recursive lookup lists `ns1.mysecurecloudhost.com`, `ns2.mysecurecloudhost.com`, `ns3.mysecurecloudhost.com`, `ns4.mysecurecloudhost.com` (TTL about 86399). The zone SOA MNAME is `ns1.mysecurecloudhost.com`, serial `2026121001`.
- This is a verified **parent/child nameserver delegation mismatch**: the .ca parent delegates to MochaHost (`latte/mocha`), while the child zone advertises the MySecureCloudHost quartet. The actually delegated MochaHost servers return authoritative (`AA`) `NXDOMAIN` for `seo.takatak.ca` A, AAAA and CNAME; Google Public DNS and Cloudflare also report NXDOMAIN. The SEO hostname currently does not exist in the public delegated zone.
- **DNS operator action:** reconcile the .ca registrar delegation and the child-zone NS records so they point to one intentionally chosen authoritative DNS provider. Verify the published A/AAAA records there. Only after that, and only after the actual vps1 public IPv4 is confirmed, add `seo A <confirmed vps1 public IPv4>`; preserve apex, www, MX/mail and all unrelated records. No DNS change was made here.

### Origin mapping and remaining production gates
- Coolify resource `fclefk1pcb8syvkwljmpmkka` is assigned to server `vps1` UUID `vciqinvdsxjknbwztsuosthj`, whose API metadata exposes internal `host.docker.internal` and no public IPv4. `vps2` UUID `ohcfcjzr1bk4lluxnaxgcjfi` is `209.145.49.63`. The apex A is `31.220.96.134`; this candidate responds like the app but the operator must confirm it is the public IPv4 of the assigned vps1 before DNS edits.
- **Coolify/infrastructure operator:** confirm vps1 public IPv4, actual running container/image SHA and intended app destination; configure hostname routing and a trusted certificate for `seo.takatak.ca` on the confirmed origin. Current probes see only `TRAEFIK DEFAULT CERT`, SAN mismatch.
- **DB owner:** investigate why `/ready` is 503, verify PostgreSQL connectivity/schema readiness and approved migrations/backup; no DB writes or secret reads occurred.
- **V1 coordinator:** tenant JWT isolation and bridge/UI/permission/Merchant integration remain unverified.
- GitHub current `main` after notes is updated by docs-only `[skip ci]` commits; PR #13 stays draft and unmerged. Google Drive remains `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`, no Drive write/sync. Email remains unsent. No manual deploy rerun, reset, DNS/Coolify/DB mutation, purchase/payment, secret-value access, other-app action, approval or personal-data sharing occurred.
- **NOT LIVE.** Do not claim `TERMINÉ` until parent/child DNS is reconciled, the hostname resolves to the confirmed origin, TLS validates normally, exact deployed SHA is confirmed active, `/health=200`, `/ready=200` with database reachable/schema verified, and anonymous `/v1/sites=401` succeeds under trusted TLS, with the tenant/V1 gates completed.


## 2026-12-11 11:55 EST — active Coolify request follow-up (GET-only)

- Diagnostic PR #13 run #8 `48829301668`, job `150139036352`, completed SUCCESS; its CI #148 `48829301661` completed SUCCESS on diagnostic branch head `835fd0e189eb66660a8e0c639811b9a3d073267e`. PR #13 remains DRAFT / OPEN / UNMERGED.
- Coolify GET-only app history and global-active snapshot now show deployment UUID `g7np0b9numeht3gzssntsdvz` changed from `queued` to **`in_progress`**, app `seotakatak`, server `vps1`, commit field still `HEAD`, created `2026-12-11T16:46:05Z`, updated `2026-12-11T16:49:31Z`. Exact detail GET returned HTTP 200; `started_at=null`, `finished_at=null`. The earlier finished record `xizq5iufichcf15jqrbvkqo6` remains historical only. No exact running container/image SHA or completion is exposed by the current GET response.
- Production GitHub deploy run #142 `48828743347`, job `150137033699`, still reports **IN_PROGRESS** in the Coolify deployment/readiness step; its job logs are not downloadable while active. This appears consistent in time with the new Coolify in-progress request, but exact linkage/commit is not yet proved. No claim of production success, no manual rerun and no cancellation were performed.
- The PR #13 GET-only SNI test at `31.220.96.134` continues to show hostname certificate verification failure; only with `--insecure` do routes give `/health=200`, `/ready=503`, `/v1/sites=401`. The candidate `209.145.49.63` continues to return Coolify default 503 for all three routes. These are diagnostics, not trusted public LIVE proof.
- GitHub docs were written with `[skip ci]` in this and the previous follow-up so these latest note corrections do not enqueue another push CI/deploy. The earlier main note commits without `[skip ci]` have already caused several automatic deploy attempts; see the 11:52 entry above. Runs #136–#141 were cancelled by workflow concurrency, while #142 remains the active automatic run. Treat `g7np...` as an existing in-progress request, not proof of a finished release.

### Remaining exact blockers at 11:55 EST
1. Run #142 must reach terminal state; then read its full log and compare the actual deployment detail's commit to expected CI SHA `894986754fcfd7fb3341bdf76768f70532e977f5`. Coolify currently reports `HEAD`, not that immutable SHA.
2. Coolify operator must confirm public IPv4 for app-assigned vps1 UUID `vciqinvdsxjknbwztsuosthj` (API shows `host.docker.internal`, public IPv4 null), explain vps2 `209.145.49.63`, and establish the active container/image SHA.
3. DNS operator must reconcile current `latte.ns.mochahost.com` / `mocha.ns.mochahost.com` NS results against the earlier `ns1–ns4.mysecurecloudhost.com` result and the SOA MNAME `ns1.mysecurecloudhost.com`. Current direct authoritative A/AAAA/CNAME for `seo.takatak.ca` remains AA NXDOMAIN. Only after confirmed vps1 public IPv4 should owner add an `seo` A record.
4. Coolify/TLS operator must attach correct host routing and a trusted hostname-valid certificate; DB owner must resolve `/ready=503` and prove database/schema readiness. V1 coordinator gates remain outstanding.
- Google Drive is still `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; no Drive note sync. Email remains unsent. No purchase/payment, reset, manual production rerun, DNS/Coolify/DB write, secret-value access, other-app action, approval or sharing of personal data. Gate remains **NOT LIVE**.


## 2026-12-11 11:52 EST — automatic deploy queue follow-up (read-only)

- **Important correction / workflow side effect:** the seven documentation updates made immediately before this checkpoint were committed without `[skip ci]`, so they triggered the repository's configured main-push CI and automatic `workflow_run` production workflow. This was not a manual deploy or rerun. The earlier docs commits now have green CI (runs #140–#146); production deploy runs #136–#141 were cancelled by the workflow concurrency group. Run #141 (`48828677435`, job `150136798799`) did reach the deploy script: it logged `Awaiting Coolify deployment (1/60): queued`, then `(2/60): queued`, and GitHub cancelled the operation at `2026-12-11T16:46:40Z`.
- **Current automatic production run:** run #142 `48828743347`, job `150137033699`, is still **IN_PROGRESS** in `Deploy through Coolify and verify database readiness`, with checkout complete. The run is for the documentation-tip SHA `894986754fcfd7fb3341bdf76768f70532e977f5`. The job log download is not yet available while it is running. This run is an automatic consequence of main CI, not a manual rerun; its terminal result and public probes are not yet known.
- **Fresh Coolify GET-only snapshot:** diagnostic PR #13 run #7 `48829144674`, job `150138469330`, succeeded. App history and global active queue both report a SEOTAKATAK entry UUID `g7np0b9numeht3gzssntsdvz`, status `queued`, commit `HEAD`, server `vps1`, created/updated `2026-12-11T16:46:05Z`. This lines up with run #141's queued polls before its cancellation; do not assume the queued record completed. The older exact record `xizq5iufichcf15jqrbvkqo6` remains `finished` with commit `515694ef2bf24c02407bb4da7121feebf0a069d5`. No actual active container SHA or healthy production runtime was established.
- This queued Coolify request is for SEOTAKATAK only. The global active queue probe also showed other application activity; no other app was changed or cancelled. Do not trigger another production run or reset. Wait for the currently configured run #142's terminal result; then verify the new deployment record, exact immutable SHA and trusted public health/readiness before treating it as a release.

### Current DNS delegation discrepancy (new snapshot)
- The latest diagnostic run #7 discovered the zone NS RRset as `latte.ns.mochahost.com` and `mocha.ns.mochahost.com`; both directly returned authoritative (`AA`) NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME.
- The preceding diagnostic snapshot had instead reported `ns1.mysecurecloudhost.com` through `ns4.mysecurecloudhost.com`. The SOA MNAME in the current responses is still `ns1.mysecurecloudhost.com`, serial `2026121001`. Treat this as a nameserver/delegation inconsistency to reconcile with the DNS account operator, not evidence that the hostname exists. Google Public DNS and Cloudflare still return NXDOMAIN.
- Public apex and Coolify A records remain `takatak.ca A 31.220.96.134` and `coolify.takatak.ca A 209.145.49.63`. No record was edited. The actual public IPv4 for the Coolify app's assigned vps1 remains unconfirmed (API reports `host.docker.internal` and `public_ipv4=null`); operator must reconcile this before creating the SEO record.

### Next owner/operator actions
1. **Coolify operator:** provide actual public IPv4 for assigned server vps1 UUID `vciqinvdsxjknbwztsuosthj`; investigate the still-queued SEOTAKATAK deployment `g7np0b9numeht3gzssntsdvz` and run #142; confirm active container SHA, routing target and `HEAD` vs immutable SHA behavior.
2. **DNS operator:** reconcile why the latest NS RRset is `latte/mocha.ns.mochahost.com` while the SOA MNAME is `ns1.mysecurecloudhost.com` and prior reads exposed an ns1–ns4 set. Confirm the delegated authoritative nameservers and only then add `seo A <confirmed vps1 public IPv4>`, preserving all unrelated records. Do not change DNS without that confirmation.
3. **Coolify/TLS operator:** attach a valid hostname certificate and Traefik route for `seo.takatak.ca` on the confirmed origin; both candidate IPs currently present a generic Traefik certificate. On `31.220.96.134`, diagnostic insecure GETs returned `/health=200`, `/ready=503`, `/v1/sites=401`; only the health JSON matches service status, while readiness is not ready and TLS hostname validation fails. `209.145.49.63` still returns Coolify default 503 for all three routes.
4. **DB owner:** resolve the `/ready=503` database/schema readiness blocker using approved access; no production secrets or DB mutation were used here.

- Google Drive remains `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; no Drive sync. Email remains unsent. No purchase/payment, reset, manual production rerun, DNS/Coolify/DB mutation, personal-data approval/sharing or changes to other applications occurred.
- Release gate remains **NOT LIVE**; do not say `TERMINÉ` until exact SHA, hostname-valid TLS, `/health=200`, `/ready=200` with verified database/schema, anonymous `/v1/sites=401` under trusted TLS, and tenant/V1 coordinator evidence all pass.


## 2026-12-11 11:44 EST — current GitHub / Coolify / DNS / route recheck (read-only)

### GitHub state
- `main` before this documentation checkpoint: `43887a525da6fb0992a701e3cbbc28d7baeaae51` (message `docs: record verified deploy 129 and remaining access gate [skip ci]`). GitHub currently reports main unprotected and no required status checks.
- PR #12 is merged at `4bd243c605f2b8922ec3b60690adc6a25116d20f`. PR #13 remains **OPEN / DRAFT / NOT MERGED**: `https://github.com/takatakca/SEOTAKATAK/pull/13`; it adds only GET/DNS/SNI diagnostics. It was not approved or merged.
- CI #133 (`48673629301`) on PR #12 merge SHA succeeded. PR #13 CI #138 (`48827821140`, head `53b42c4ab827373a9a55b8d4cc1c80efdc84b930`) also succeeded, including normal tests, shell syntax, mocked queue regression, PostgreSQL migration/tenant-isolation tests and Docker build.
- PR #13 read-only diagnostic run #5 `48827821112`, job `150133767982`, completed SUCCESS. The diagnostic reads Coolify deployment metadata, DNS and public SNI endpoints; it does not deploy or change infrastructure.
- Production deployment run #129 `48673797474`, job `149606422263`, remains **COMPLETED / FAILURE** on merge SHA `4bd243c...`: Coolify stayed queued through 60 polls with intermittent 25-second/zero-byte GET timeouts, then the job exited with `Coolify did not complete within verification window`. The later PR #13 completion-triggered deployment run #134 `48827906585` was **SKIPPED** because it was a PR event, not an eligible push to main. No successful production workflow is evidenced.
- Latest diagnostic commits are on PR #13 only; current main is still the SHA above pending the documentation update below. Do not treat diagnostic CI success as production deployment success.

### Exact Coolify assignment and deployment record (GET only)
- Coolify application GET returned HTTP 200 for app UUID `fclefk1pcb8syvkwljmpmkka`, name `seotakatak`, FQDN `https://seo.takatak.ca`, repo `takatakca/SEOTAKATAK`, branch `main`, configured commit source `HEAD`, destination/server id `0`.
- Its destination server object is named `vps1`, server UUID `vciqinvdsxjknbwztsuosthj`, internal IP `host.docker.internal`, and `public_ipv4/public_ipv6=null`. Coolify describes this vps1 record as the server where Coolify itself runs.
- The other server object is `vps2`, UUID `ohcfcjzr1bk4lluxnaxgcjfi`, IP `209.145.49.63`, description `Contabo VPS2 vmi3681142 (US-central)`. Both Coolify server records report `is_reachable=true`; vps1 has one concurrent build and vps2 two.
- Exact deployment GET `/api/v1/deployments/xizq5iufichcf15jqrbvkqo6` returned HTTP 200: status `finished`, commit `515694ef2bf24c02407bb4da7121feebf0a069d5`, app `seotakatak`, server `vps1`, finish time `2026-12-11T01:25:58Z`. This does not prove the current running container SHA or a healthy runtime. Config still points at branch `main` / `HEAD`; the release script correctly insists on exact `EXPECTED_COMMIT_SHA` equality. Do not weaken this gate.

### Authoritative and recursive DNS (fresh diagnostic run #5)
- Zone delegation returned `ns1.mysecurecloudhost.com`, `ns2.mysecurecloudhost.com`, `ns3.mysecurecloudhost.com`, `ns4.mysecurecloudhost.com`. Direct non-recursive queries to all four authoritative servers returned `status=NXDOMAIN` with authoritative `AA` flag for `seo.takatak.ca` A, AAAA and CNAME. Local resolver, Google Public DNS (`8.8.8.8`) and Cloudflare (`1.1.1.1`) also returned NXDOMAIN for the SEO hostname.
- Current public A/AAAA answers on recursive resolvers: `takatak.ca A 31.220.96.134 TTL 600`, `takatak.ca AAAA 2605:a144:2362:1936::1 TTL 600`; `coolify.takatak.ca A 209.145.49.63 TTL 3600`. The zone SOA serial observed is `2026121001`.
- Therefore the `seo` hostname does not currently exist in the published zone. This is stronger than the prior local-resolver-only failure. No DNS modification was made.
- Historic documentation proposed `seo A 209.145.49.63 TTL 3600`, but current Coolify GET metadata identifies `209.145.49.63` as its `vps2` server, while the app is assigned to `vps1`; the vps1 metadata does not expose its public IPv4. Do not carry forward the old target as authoritative. The current apex A `31.220.96.134` is a plausible candidate, but no source directly equates it to the assigned Coolify vps1. Owner/operator must confirm the actual public IPv4 for server UUID `vciqinvdsxjknbwztsuosthj` before any DNS record is added.

### Direct public SNI/HTTPS proof (DNS bypassed, candidate IPs only)
- Diagnostic run #6 `48828143333`, job `150134919787`, completed SUCCESS after reading both candidate IPs. Both IPs accepted TCP/TLS handshakes, but both returned `CN=TRAEFIK DEFAULT CERT` with a random SAN under `.traefik.default`, not `seo.takatak.ca`. Normal certificate-verified GETs to all three paths failed hostname verification (curl error 60 / HTTP 000).
- Candidate `31.220.96.134` (the current apex A): with certificate verification explicitly bypassed for diagnosis only, `/health=200` and safe JSON fields `ok=true, service=seotakatak, status=ok`; `/ready=503`; `/v1/sites=401`. The readiness response was not a JSON object matching the expected readiness schema; database/schema are not proven reachable/verified. The non-verified 401 is useful route evidence only, not trusted public proof.
- Candidate `209.145.49.63` (current `coolify.takatak.ca` A and Coolify's vps2 IP): diagnostic insecure GETs to `/health`, `/ready`, `/v1/sites` all return the default Coolify 503 page. This endpoint is not currently mapped by the Coolify resource metadata as the app's assigned vps1 origin.
- Result: application routes appear to respond behind `31.220.96.134`, but its hostname certificate is wrong and readiness is 503; `209.145.49.63` still serves Coolify default 503 for the SEO hostname. Neither candidate provides 100% LIVE proof. Do not expose/accept a certificate-bypassing probe as release validation.

### Exact blockers and owner/operator next actions
1. **Coolify / infrastructure operator:** confirm the public IPv4 actually assigned to app `fclefk1pcb8syvkwljmpmkka` on server UUID `vciqinvdsxjknbwztsuosthj` (`vps1`; API only exposes `host.docker.internal`, public IPv4 null). In Coolify Instance settings or the provider console, report the external IPv4 and confirm whether it is `31.220.96.134`; explain why vps2 maps to `209.145.49.63`. Also confirm the actual active container/image SHA and reconcile the `HEAD` setting with strict CI SHA pinning. No production configuration was changed.
2. **DNS / zone operator:** once the vps1 public IPv4 is confirmed, inspect/preserve the authoritative MochaHost zone and create only the `seo` A record to that confirmed origin (TTL per owner policy; proposed 3600). Do not alter apex, www, MX, mail or unrelated records. Do not add AAAA without a verified IPv6 origin. No DNS update occurred.
3. **Coolify / TLS operator:** configure the existing app domain/Traefik router for `seo.takatak.ca` on the confirmed origin and issue a hostname-valid trusted certificate; then provide a new trusted SNI test. Current certificate is the generic Traefik default on both IP candidates.
4. **DB owner/coordinator:** investigate why the candidate app path `/ready` returns 503 while `/health` returns ok; confirm existing PostgreSQL/PostgREST connectivity, approved backup/migrations `0001–0005`, and schema readiness. Do not provide or paste credentials/secrets. No DB write/query was performed.
5. **TAKATAK V1 coordinator:** verify/implement the server-side bridge, UI/permissions for `/opportunity-insights`, `/audit/technical`, `/audit/pages`, `/backlinks/verify-observation`, `/backlinks/verify`, and approved per-tenant Merchant OAuth/account mapping. Prior review found these routes not yet integrated; no V1 changes were made.

### Diagnostic PR #13 security boundary
- PR #13 is deliberately left **DRAFT / OPEN / UNMERGED**. Its diagnostic workflow currently responds to `pull_request` and references the protected production environment to perform a read-only Coolify GET. Do not merge or reuse this workflow as-is: before any future merge, move privileged metadata reads to a trusted, explicitly guarded/manual workflow or remove production credentials from pull-request execution. The diagnostics already gathered are recorded above; no approval/merge is required to preserve these results.

### Drive and safety
- Google Drive rechecked: `google-drive=DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`; no Drive tools are available. No Drive note was written or synced. Do not claim otherwise.
- **Release gate: NOT LIVE.** Requirements still outstanding: correct authoritative DNS for the confirmed origin, valid hostname certificate, immutable exact production SHA, trusted HTTPS `/health=200`, `/ready=200` with database reachable/schema verified, anonymous `/v1/sites=401` under valid TLS, and approved DB/V1 coordinator tenant evidence.
- Only GitHub reads/writes to project notes and read-only Coolify GET, DNS queries, direct-SNI HTTPS GET diagnostics were performed. No production deploy, workflow rerun of production, reset, DNS/Coolify/DB mutation, purchase/payment, secret-value inspection/change, action on other applications, email, approval or sharing of personal data occurred. Keep the completion email unsent.



## 2026-12-11 — Reprise Chat, contrôle du déploiement 129

Journal GitHub du job 149606422263 relu directement : checkout 4bd243c605f2b8922ec3b60690adc6a25116d20f, quatre paramètres production présents (jeton masqué), 46 états queued et 14 timeouts sur 60 contrôles, échec à 00:00 UTC. La demande a été acceptée mais son état actuel côté Coolify reste inconnu. Dernier commit retrouvé 515694ef2bf24c02407bb4da7121feebf0a069d5 (documentation skip ci). Drive accessible en lecture dans cette session; sa dernière note confirme le diagnostic. Accès navigateur refusé/non autorisé, aucun accès direct Coolify établi. Prochaine action : inspecter la file existante sur vps1 et le worker bloquant, sans relance ni annulation des autres applications; confirmer IP publique et DNS autoritatif, TLS, SHA, health/ready/401, PostgreSQL, JWT A/B et Google réel. Aucun reset, achat, merge, mutation production ni courriel. NO-GO LIVE.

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

### DNS / TLS verification interpretation
The failed local resolver and direct-resolver probes do not establish the authoritative zone contents. The target IP remains documentary only. Ask the zone operator to inspect the current record first; then verify with independent public resolvers and a browser/hosted runner after propagation. Confirm certificate subject/SAN, issuer and expiry, not just TCP 443. Do not add AAAA without a verified IPv6 origin.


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

### Current address and release update — 2026-12-10

The current Coolify resource `seotakatak` is documented on server `vps1`. Newer TAKATAK V1 deployment/status documentation (main `a6b859b`) and Ocarina's 2026-11-07 release record resolve the VPS labels: VPS1 target = `209.145.49.63`; VPS2/older controller = `31.220.96.134`. Therefore the intended SEO hostname record is `seo.takatak.ca A 209.145.49.63 TTL 3600`. Verify the authoritative zone contains no conflicting A/CNAME before creating it. Do not touch apex/www/MX/mail. **No DNS change was made in this session.**

Current production evidence is not yet successful: deploy #105 `48625055669` completed Coolify but all public probes failed DNS; runs #106 `48660003436` and #107 `48660018742` remained queued for all 35 polls. The latest main SHA is `5f24ddbb56ca362e60c0a59129f2aaba588fca88`; CI #112 `48666336167` was queued and no deploy run returned at checkpoint. Do not claim a running release from these runs.

Next steps remain owner-controlled: fix DNS on existing MochaHost zone only after a no-conflict read; inspect and clear stuck Coolify queue on VPS1; deploy exact green SHA; verify TLS, exact running SHA, `/health=200`, `/ready=200`, anonymous `/v1/sites=401`; then perform V1 two-tenant smoke with fresh authorized JWTs. Existing Coolify PostgreSQL/PostgREST gateway and migrations 0001–0005 need database-owner approval and backup. No production DB migration or secret action was performed.

---

## 2026-12-10 17:42 EST — SEOTAKATAK · PR #5

Check deployment 48660018742 and the Coolify queue before any retry. Verify the authoritative DNS target against the application host. Keep /health, /ready and /v1/* on the HTTPS API origin without a redirect. Require the deployed commit to match the CI commit, the JSON probes to return 200, 200, 401 respectively and the two-tenant smoke to pass. Retain database approval and backup gates.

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

## 2026-12-05 — Dernière confirmation de déploiement

GitHub CI `47593662912` **SUCCESS** pour `399fb103`, qui inclut le nouveau smoke A/B en lecture seule. Déploiement automatique `47593710056` **FAILED** sur `Missing production setting: COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID` et `SEOTAKATAK_HEALTH_URL`, confirmés depuis le journal GitHub. Aucune validation réelle de la base client ni des jetons V1 A/B n'a été exécutée. La compilation ne prouve pas la disponibilité. Ne pas modifier les anciens tickets #1/#2 fermés « not_planned » sans décision de leurs responsables.

## 2026-12-05 — Read-only authenticated tenant A/B production smoke

A new operator-only smoke script (`scripts/verify-live-tenant-isolation.mjs`) is available through `npm run smoke:live-tenants`. It makes **only GET requests**, never creates accounts, tokens, sites, feeds or other data, and is **not enabled in automatic GitHub Actions production deploy**: real authorized tenants are required and short-lived V1 tokens cannot be safely stored as durable CI secrets.

Prerequisites, **after** owner-approved Coolify resource, authorized existing non-billable DB migrations 0001→0005 and confirmed production /ready:
1. The centralized TAKATAK V1 identity authority issues two separate fresh, signed 60-second JWTs with **only** `seo:view` permission, for two distinct real client tenant IDs A and B; use existing permitted test users and one existing SEO site for A. Never generate SEO-client JWTs in this script or paste bearer values into GitHub issues, terminal transcripts or documents.
2. Securely inject `SEOTAKATAK_HEALTH_URL` (exact HTTPS origin without path/port/credentials), `SEO_SMOKE_V1_VIEW_TOKEN_A`, and `SEO_SMOKE_V1_VIEW_TOKEN_B` through an operator-controlled ephemeral environment, then run `npm run smoke:live-tenants`. Tokens need more than 20 seconds left before expiry. No token values are printed. Avoid secrets in shell history.
3. The script validates /health 200, /ready 200, anonymous /v1/sites 401, both client portfolios, owner A GET /v1/sites/{id} 200, client B GET the same site 404, and each separate /v1/workspace/export?collection=sites&offset=0. It rejects private database columns in public site responses and caps every JSON body at 256 KiB while streaming. If A has no existing site, it reports that the fixture is missing rather than falsely claiming tenant isolation.
4. Its only success output is a minimal pass flag/check names and non-sensitive visible row counts. It does **not** prove a certified privacy erasure, complete multi-page export, Google Merchant OAuth or the exact image SHA. The operator must still inspect Coolify's matching deployment SHA and real provider consent separately. Complete the task queue/handoff only after genuine live evidence.

Verified preconditions on resume: GitHub SHA `6b0bbd86` CI success `47590209559` but deploy `47590246035` failed. All four mandatory GitHub production parameters missing: repository environment vars `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`; environment secret `SEOTAKATAK_COOLIFY_API_TOKEN`. No database migration, secret, DNS or Coolify resource was created or changed during this work.

## 2026-12-05 — Vérification de production · Codex pour Taktak

Le script indique tous les noms des paramètres absents en une exécution. Après confirmation du SHA déployé, il exige les réponses JSON attendues à trois requêtes sur la même origine HTTPS : `/health` (200, service seotakatak), `/ready` (200, base joignable et schéma vérifié) et `/v1/sites` sans jeton (401). La validation du portfolio et des données Google exige ensuite une session client autorisée.

## Dernier état Coolify vérifié le 28 octobre 2026

CI `40742192681` du commit `3f81e189` réussie; workflow de déploiement `40742258184` échoué avant la publication réelle: `Missing production setting: COOLIFY_API_URL`. Le nom de la variable GitHub attendue est `SEOTAKATAK_COOLIFY_API_URL` dans l'environnement `production`, injectée par le workflow dans `COOLIFY_API_URL` pendant l'exécution. Les autres paramètres nécessaires sont décrits plus bas. Ne pas activer Coolify sans vérification de l'application existante et du projet PostgreSQL autorisé ; aucune migration réelle autorisée en cette session.

## 2026-10-28 — Merchant diagnostics staging acceptance (new extension)

Separate existing backend endpoints: `/v1/sites/{siteId}/merchant/inspect` (processed products) and `/v1/sites/{siteId}/merchant/diagnostics` (data sources and account issues), **both POST, service-to-service only**. Each requires a 60-second signed V1 JWT containing an account ID bound by an owner-approved merchant connection, `seo:import`, current tenant site and DNS ownership. The request carries an ephemeral server-side V1 OAuth access token (never browser-accessible), `pageSize` 1–50, and optional provider-specific page tokens (`pageToken` for products, `sourcePageToken` / `issuePageToken` for diagnostics). No provider mutations or persistence. A test with mock JSON is not provider authentication evidence. Before release, verify actual Google GET account/product/data-source/issue calls for the merchant-specific consented account, no feed fetch passwords in results, wrong-account and second-tenant denial, and accurate `UNKNOWN` when product status is missing.

As of this session, backend latest full mock CI `40741845323` passed at code `b35d0ddb`. A future docs HEAD requires recheck. Production GitHub deploy still fails without configured Coolify `COOLIFY_API_URL`; no approved live SQL migrations 0001–0005 and no live backend/merchant connection. See issues #1 and #2.

## 2026-10-28 — Merchant API v1 staged release gate

The backend now contains `POST /v1/sites/:siteId/merchant/inspect`, which is **not accessible** to regular V1 JWTs: only `seo:import` with an additional signed `merchant_account_id` bound to a proven-ownership SEO site is eligible. Its `oauthAccessToken` must be retrieved by TAKATAK V1 **server-side** through the merchant's own authorized OAuth connection, not from the browser. Request shape: JSON `{"oauthAccessToken":"<ephemeral-server-token>","pageSize":25,"pageToken":"<optional-google-page-token>"}`. Never print token values in logs, examples or GitHub actions.

Merchant API v1 account GET and products GET only. Google OAuth scope is `https://www.googleapis.com/auth/content`; every account and feed preexisting per `docs/TAKATAK_FIELD_STATE.md` must remain untouched. A verified provider response is not by itself a persistent V1 merchant connection, and FREE_LISTINGS country approval is neither guaranteed appearance nor guaranteed business outcome. Before marking any account `connected`: V1 mapping, owner OAuth, genuine provider account-product diagnostics, tenant A/B isolation, staging smoke, and approval by V1 release coordinator are mandatory.

Latest backend code CI `40740549546` SUCCESS; Coolify `40740617448` FAILURE `Missing production setting: COOLIFY_API_URL`. SQL migrations 0001–0005 still require DB owner approval. Do not release this module or new schema to customer production until those gates are actually satisfied.

## 2026-10-28 — Current verified release block

The latest GitHub code before handoff was `711c64a1337cf265a368c8a3f7173698c6f303a9`, CI `40297914773` successful, Coolify deployment `40297957121` failed; verify current logs and do not claim production live. Migrations `0001` through `0005` require database-owner approval. No Google Merchant Center OAuth/provider live verification was performed. Merchant API v1 (not sunset Content API v2.1) is the only approved new adapter target. Existing field-side Merchant accounts/feeds remain untouched; see `docs/TAKATAK_FIELD_STATE.md` and the original Drive lot note.

# Deployment and verification — SEOTAKATAK

Source of truth: `takatakca/SEOTAKATAK` main. Read `deploy/COOLIFY.md` for the GitHub Action details.

## Prerequisites (currently not all configured)
1. Obtain owner approval to use an **existing or approved non-billable Supabase PostgreSQL** project; take a backup and review `sql/0001_seo_core.sql` then `sql/0002_domain_verification.sql`, then `sql/0003_brief_editorial_review.sql`, then `sql/0004_site_deletion_receipts.sql`, then `sql/0005_shared_rate_limits.sql`, in that order. Do not apply to TAKATAK V1's live database without its release coordinator.
2. In Coolify (Contabo instance only after verifying its active hostname), configure one SEOTAKATAK Dockerfile application pointing to this GitHub repository `main`, Node 22 port 3000, HTTPS/valid TLS. Runtime env: `NODE_ENV=production`, `SEO_SUPABASE_URL`, `SEO_SUPABASE_SERVICE_ROLE_KEY`, `SEOTAKATAK_SIGNING_KEY` (random >=32 bytes; same shared secret in V1). Never put secrets in Git.
3. In SEOTAKATAK GitHub **Settings → Environments → production**, variable `SEOTAKATAK_COOLIFY_API_URL` (trusted Coolify HTTPS origin), variable `SEOTAKATAK_COOLIFY_APP_UUID`, variable `SEOTAKATAK_HEALTH_URL` (service HTTPS origin), secret `SEOTAKATAK_COOLIFY_API_TOKEN` (least-privilege API token).
4. In TAKATAK V1 runtime configure `SEOTAKATAK_API_URL` (service HTTPS origin) and matching `SEOTAKATAK_SIGNING_KEY`. GSC imports additionally require verified domain-linked Google service account access.

## Release / smoke
- Push to SEOTAKATAK main → SEOTAKATAK CI → only green CI triggers `.github/workflows/deploy.yml`. Coolify must not simultaneously auto-deploy before this gate.
- Script posts to Coolify /api/v1/deploy, polls exact deployment until success and checks `/ready` for `{ok:true,status:"ready",database:"reachable"}`. A missing variable or failed probe marks the deployment failed, **not skipped success**.
- `curl -fsS https://<approved-service-host>/health` should return ok/service.
- `curl -fsS https://<approved-service-host>/ready` must prove DB reads, not just TCP up.
- Unauthorized `GET /v1/sites` must respond **401**; with signed scoped V1 token, authorized current workspace should see only its records; second workspace must see **no** first-workspace rows.
- In TAKATAK V1 `/dashboard/seo/portfolio`, add site for a permitted client, ensure isolation, link a *verified* Search Console domain, perform one real import and validate values.
- Verify exact running release SHA through your container/image metadata and Coolify deployment record. The CI-gated deployment script now rejects a Coolify deployment whose reported \`commit\` differs from the exact verified GitHub Actions SHA. Confirm the container is healthy and cross-tenant tests pass as well; API metadata alone does not prove application behavior.

## Latest known deployment failure
CI for previous backend revisions passed. Coolify deployment job for SHA `9488b43e` failed on **missing production setting COOLIFY_API_URL**; subsequent jobs also cannot launch without administrator configuration. No actual service deployment or database migration has been verified. Do not invent hostnames, secret values or availability.

## Rollback
Use Coolify's previously verified image/commit if available; never roll back DB blindly. Protect database with a backup and migration approval. Verify /ready, API permissions and TAKATAK V1 bridge after rollback.

### Immutable-release SHA guard

The workflow supplies `EXPECTED_COMMIT_SHA` from its successful CI run to `scripts/deploy-coolify.sh`. The script checks Coolify `GET /api/v1/deployments/{deployment_uuid}` and requires the returned `commit` field to equal that exact SHA before considering the release successful. Missing or different metadata fails closed. API contract: https://coolify.io/docs/api/endpoints/deployments/get-deployment-by-uuid.

### DNS verification acceptance test (after database approval)

For a domain you control, register it under the authorized TAKATAK client workspace and start a DNS challenge in `/dashboard/seo/portfolio/{siteId}`. Publish the exact TXT host/value in your DNS provider. Before propagation, `/verification/check` must fail without recording proof. After TXT propagation, the API should return `verified:true` with `verifiedAt`, redact `verification_token` in `GET /v1/sites` and deny all challenge mutations to users without `seo:manage`. A second TAKATAK workspace must receive 404 for the first workspace site. The initial database (0001) alone is insufficient for these new endpoints; missing columns are an operator-visible 503, never silently treated as verification.

### New readiness and quota acceptance

The SEO application's `/ready` now requires both migrations 0001 and 0002 and all four data tables. Apply these only after documented owner/DB-coordinator approval. Before enabling public traffic, verify a missing column produces HTTP 503, while the fully migrated database produces HTTP 200 with `{ok:true,status:"ready",database:"reachable",schema:"verified"}`. Confirm real client A and client B remain isolated and repeated authenticated requests return HTTP 429 with Retry-After; configure shared edge limits separately for multi-instance deployments.

### Controlled deletion smoke on an approved staging workspace

After migration approval and a **live** SEO service deploy, create a disposable domain/site under staging tenant A and add a draft, a prospect and a query import. First confirm a viewer's `DELETE` returns 403, another tenant's manager gets 404, and a wrong domain or unchecked acknowledgment returns 400. With the correct typed hostname and independent acknowledgment, verify a manager's `DELETE` returns `{ok:true,deleted:true}`; subsequent reads show no site and no child SEO records. Confirm that the central TAKATAK client account still exists. Do not perform this destructive smoke on a customer's production website.

### Readiness probe concurrency acceptance

The backend now collapses many simultaneous `GET /ready` calls to one set of four PostgREST schema requests. It caches ready for 10 seconds and unavailable for 5 seconds, per running instance. After migrations are applied, confirm a valid /ready response and that an intentionally unreachable PostgREST host causes 503 (and recovers after the short failure TTL). This is load-shedding, not a distributed rate limiter.

### Migration 0003 and editorial review smoke (owner-approved staging only)

Review and apply `sql/0003_brief_editorial_review.sql` strictly after 0001 and 0002. Back up the database before changes; validate that existing draft records satisfy the new constraints. A 200 /ready now requires `reviewed_at`, `reviewed_by` and `review_note` columns on `seo_briefs`. Create an original draft in a disposable client workspace; a manager can approve it or reject it with at least 10 characters of explanation, and only one decision can succeed because the PostgREST PATCH contains `status=eq.draft`. A second decision must return 409. A read-only client or manager of another workspace cannot review the draft. Confirm a draft becomes a reviewed editorial plan, **never a published CMS article**, and that list responses do not leak the reviewer profile ID.

### Tested SQL migration chain (GitHub CI)

The non-production `scripts/test-sql.sh` boots `postgres:16-alpine` on the GitHub runner and provisions the standard Supabase-specific `anon`/`authenticated` roles **inside this disposable container only**. CI then executes migrations `0001`, `0002`, `0003` and a transactional `tests/sql/schema-smoke.sql` to validate foreign keys, review constraints and SEO-site deletion cascading. This test passed as part of `38842836948`. It does not provision/alter the owner database, and cannot substitute for real migrated PostgREST `/ready`, RLS, auth and two-client smoke checks.

### Private SEO JSON export acceptance (approved staging only)

On a disposable client A site with at least one content draft, prospective backlink and Search Console import, verify `GET /v1/sites/{id}/export` yields a `format:seotakatak-site-snapshot` JSON object, no `verification_token`, `verification_issued_at`, `reviewed_by` or service secret fields, and `coverage.guaranteedComplete:false`. A signed client B token must get 404; an import-only token must get 403. Via V1 `/dashboard/seo/portfolio/{siteId}`, download the `snapshot.json` attachment, with `Cache-Control: private, no-store` and no browser-visible backend signing secret. Records are bounded at 200 per collection and are NOT a complete account backup. No production customer records were exported in CI.

### Paginated workspace export smoke (approved staging only)

With approved database migrations, create two distinct clients A/B with sites, briefs, prospects and opportunities. Request `GET /v1/workspace/export?collection=sites&offset=0` under a signed client A view token; data must contain only A records, `pageSize=200`, `hasMore` and `nextOffset`. Repeat independently for the other three collections, changing `offset` until `hasMore=false`. Client B must never receive A records. Unknown collections, malformed offsets and import-only scopes must fail; exported JSON must omit verification-token and reviewer-ID fields. V1 `/dashboard/seo/exports` must require the active client and `view_reports`, offer per-page private/no-store attachment downloads, and show the nontransactional warning. This validation is **not completed on live production**.

### Database privilege smoke checks

Isolated SQL CI asserts that every SEO table has PostgreSQL row-level security enabled and that temporary `anon`/`authenticated` roles cannot directly SELECT/INSERT/UPDATE SEO data. These assertions pass on a disposable PostgreSQL 16 schema; they **do not prove permissions of the owner-approved real Supabase project**. After approval and migration 0001→0002→0003, repeat `pg_class.relrowsecurity` and `has_table_privilege` checks against live deployment under authorized DB admin, then run real client A/B negative tests. Do not share service-role credentials in logs.

### SQL migration 0004 + deletion receipt verification (approved staging only)

After the DB owner approves and applies 0001→0002→0003, review/backup then apply 0004. The container CI applies all four SQL files and checks privileged function EXECUTE grants, tenant isolation, invalid-domain negative attempts, same-transaction receipt+delete, child-row counts and no duplicate receipt. The production `/ready` now requires the fifth SEO table (`seo_site_deletion_receipts`), so a pre-0004 DB intentionally fails readiness. On disposable staging data, test that a manager deletion returns an operational receipt identifier, counts match child SEO rows, subsequent site reads return 404, duplicate deletes do not create receipts, another client's manager cannot see receipts, and read-only users receive 403 at `GET /v1/workspace/deletion-receipts`. Also inspect real SQL RPC grants and verify anon/authenticated cannot execute it; keep the authenticated actor only in restricted DB rows. Never perform destructive acceptance testing against a customer's production site. V1 draft PR #196 displays the manager's own receipts after authorization, but must not be merged/deployed by this agent.

### Operational diagnostics acceptance (after approved Coolify rollout)

Request `GET /health`, `GET /ready` and a signed tenant API operation; each should emit a distinct `X-Request-ID` UUID. Inspect Coolify logs to ensure there are corresponding `http_request` JSON records containing only `routeGroup`, `method`, `status`, `durationMs` and the request ID. No JWT, raw URL/Google query, customer identifier, request body or IP address should be logged. Unexpected handler failures should result in 503 `service_unavailable` without stack traces in client responses. Tests validate the logger in CI, but central monitoring and alert routing require separate approved infrastructure. Existing SEO production deployment is still **not verified**.

### PostgREST memory guard acceptance

CI regression tests now prove oversized UTF-8 JSON responses and endless upstream streams are stopped/cancelled after a hard 1 MiB boundary, with normal bounded JSON responses unaffected. In approved staging, monitor container memory and error response when the database/API returns an unexpectedly large collection; prefer paginated routes for complete exports, as ordinary collection reads remain capped at 200 rows. Normal site/opportunity/prospect/brief reads request only public SELECT fields; DNS verification uses privileged site-specific fields separately. These tests are not proof of a running SEO production deployment.

### Migration 0005: shared cross-instance rate limits (owner-approved deployment only)

After approved migrations 0001→0004, back up and review `sql/0005_shared_rate_limits.sql` before applying it to the existing authorized database. The schema adds a tenant/hashed-subject/bucket quota row and a `service_role`-only SECURITY INVOKER RPC; all browser roles are denied. The API `/ready` now checks six tables and correctly fails on an unmigrated schema. Disposable CI executes all five migrations and verifies restricted RPC grants, 8-per-minute import quota, separate tenants/subjects, and exactly 8 admits/12 rejects under **20 simultaneous PostgreSQL sessions**. On approved staging, verify one signed V1 import identity reaches 429 after 8 attempts within a minute even with two running SEO replicas; Retry-After must be positive, and a DB quota outage must give 503. A 60-second window should recover after expiry. Confirm that the quota table retains no plain profile IDs. Stale hashed quota counters require an owner-approved cleanup and retention policy before mass client rollout; local in-process limits alone are insufficient. No live migration or active replicas were exercised in this session.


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


## 2026-12-11 13:00 EST — Continued read-only release-gate checkpoint

- GitHub default branch is currently `main` at `fe3992de68e6eed32b559b8ca07d166a86727d8e` (commit time 2026-12-11T17:47:55Z / 12:47:55 EST). The latest commit message is `docs: record 12:44 read-only release gate checkpoint [skip ci]`; GitHub commit metadata shows it changes only `WORKLOG.md`. No push-event workflow runs are attached to this exact SHA (GitHub commit-workflow-runs query returned none), consistent with the skip-CI marker.
- PR #12 remains merged (merge commit `4bd243c605f2b8922ec3b60690adc6a25116d20f`). PR #13 remains OPEN / DRAFT / UNMERGED. Current PR #13 head is `e535b4e7ea00076eca9a579815330f5357255bae`; its recorded base SHA is `43887a525da6fb0992a701e3cbbc28d7baeaae51`, behind current main. Its CI #151 (`48832923640`) and public DNS/SNI probe #11 (`48832923642`) both completed SUCCESS for diagnostic/code checks only. No merge or branch update was made.
- Most recent listed deployment workflow is #147 (`48832995189`), COMPLETED / SKIPPED, on old SHA `e2160c2200d6410bdade49d02626c3e781ede1da`. The last actual production deployment remains #142 (`48828743347`), COMPLETED / FAILURE (job `150137033699`); no production deployment is active and no rerun was initiated.
- Re-read public probe #11 job log `150151876615` (successful run at 2026-12-11T17:08:41Z). All four .ca parent nameservers queried directly — `any.ca-servers.ca`, `c.ca-servers.ca`, `d.ca-servers.ca`, `j.ca-servers.ca` — return parent delegation `latte.ns.mochahost.com` + `mocha.ns.mochahost.com`. The recursively visible child-zone SOA/NS data still advertises MySecureCloudHost (`ns1–ns4.mysecurecloudhost.com`); the actually parent-delegated MochaHost servers answer authoritative AA NXDOMAIN for `seo.takatak.ca` A, AAAA and CNAME. Recursive 8.8.8.8 and 1.1.1.1 probes also show NXDOMAIN. Root records remain A `31.220.96.134` and AAAA `2605:a144:2362:1936::1`.
- Probe #11 SNI results: both candidate IPs present `CN=TRAEFIK DEFAULT CERT`, and verified HTTPS to `seo.takatak.ca` returns HTTP 000. Diagnostic-only requests with certificate verification disabled: `31.220.96.134` gives /health 200, /ready 503, /v1/sites 401; `209.145.49.63` serves Coolify default 503 for all three paths. These results do not satisfy the trusted-TLS or readiness gate.
- PR #13's current workflow remains public-only: no production environment, Coolify token, repository secrets, production variables or authenticated production calls; it is diagnostic and remains a draft. Do not merge it as a deployment trigger.
- Repository governance remains open: branch metadata for `main` says `protected=false`, protection disabled, required-status enforcement off, and no required contexts/checks. Repository administrator must configure and verify appropriate branch protection/ruleset requiring CI checks. No protection change was made.
- Exact owner/operator actions: (1) DNS owner selects intended authoritative DNS provider and reconciles parent .ca delegation with the child-zone NS set; preserve unrelated records, then publish `seo` only after the infrastructure operator confirms the actual public IPv4 of app-assigned `vps1` (do not assume the apex IP is vps1). (2) Coolify/infrastructure operator confirms the public IPv4 and role of vps1/vps2, actual running image SHA, hostname routing and trusted certificate for `seo.takatak.ca`. (3) DB owner investigates /ready 503 and verifies approved Postgres/PostgREST connectivity/schema/migrations/backups. (4) V1 coordinator completes required route/bridge/permission, two-tenant JWT isolation, backlink verification and Merchant OAuth mapping evidence. (5) Repository administrator enables and verifies required branch protection/status checks for main.
- Google Drive was rechecked via plugin discovery: status `DISABLED_BY_ADMIN`, installation policy `NOT_AVAILABLE`, `installed=false`; no Drive tools are exposed. No Drive update or synchronization is claimed. No email sent, no purchase/payment, no DNS/Coolify/database mutation, no production rerun, no secret values inspected, and no personal data approved or shared. Release gate remains **NOT LIVE**.


## 2026-12-11 13:26 EST — Continued GitHub and LIVE gate recheck

- Re-read repository metadata, main commit, branch metadata, PR #12/#13, latest 30 Actions runs, workflow definitions and production job log. Current main remains `edf1695bd4713907a53baf38b2a5a41d155b1d6a`, a docs-only WORKLOG commit with `[skip ci]`. No push-event workflow run is attached to this SHA. CI #151 and public DNS/SNI probe #11 remain the latest successful PR diagnostic runs; their head is `e535b4e7ea00076eca9a579815330f5357255bae`, while PR #13's recorded base is stale (`43887a525da6fb0992a701e3cbbc28d7baeaae51)). PR #13 remains open/draft/unmerged. PR #12 remains merged.
- Latest production workflow remains #147 (`48832995189`) SKIPPED on older SHA `e2160c2200d6410bdade49d02626c3e781ede1da`; last actual deployment remains #142 (`48828743347`) FAILURE, job `150137033699`. Its log confirms Coolify polling reached in_progress, then the post-deploy command could not resolve `seo.takatak.ca` and failed with `The production origin failed its health, database readiness or anonymous-access check.` No production run is active. No rerun was initiated.
- Read-only branch metadata still reports `main.protected=false`, protection disabled, status-check enforcement off, and no required checks/contexts. This integration cannot change the protection rule; repository administrator must configure and verify a `main` ruleset/branch protection requiring the actual CI checks.
- Latest successful public evidence remains PR probe #11 (`48832923642`, job `150151876615`): all four .ca parent authorities still delegate to MochaHost `latte.ns.mochahost.com` + `mocha.ns.mochahost.com`; the child zone advertises MySecureCloudHost `ns1–ns4.mysecurecloudhost.com`; both actually delegated servers answer authoritative AA NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME; Google and Cloudflare recursive probes also returned NXDOMAIN. SNI checks show `CN=TRAEFIK DEFAULT CERT` on both candidate IPs, verified HTTPS HTTP 000; insecure-only 31.220 candidate results are /health 200, /ready 503, /v1/sites 401, while 209.145 serves Coolify default 503.
- Additional independent checks from this execution container could not produce a new public result: local hostname lookup fails; DNS-over-HTTPS and direct candidate HTTPS TCP connections were blocked/unavailable from this container (curl HTTP 000). This is an environment/network restriction, not proof about public resolver or origin state. The successful GitHub-hosted probe #11 remains the latest valid external diagnostic. A web fetch of the same direct endpoints was also inaccessible. No new public success is claimed.
- Historical GitHub issue #1 is currently CLOSED (last updated 2026-12-11T00:10:37Z), although its body and latest comments document the unresolved live deployment/DNS blockers. Its closed state must not be interpreted as LIVE acceptance. No issue-state change was made; the current owner action queue remains in these release-gate notes.
- Exact owner/operator next actions remain: (1) DNS owner chooses the intended authoritative provider and aligns .ca parent delegation with child-zone NS; preserve apex/www/MX and all unrelated records; only add `seo` after infrastructure confirms the actual public IP of app-assigned vps1. (2) Coolify operator confirms vps1/vps2 public IP roles, running image SHA, domain routing and trusted TLS certificate. (3) DB owner resolves /ready 503 and verifies approved Postgres/PostgREST/schema/migrations/backups. (4) V1 coordinator completes required routes/permissions, JWT tenant A/B isolation and Merchant OAuth mapping. (5) Repository administrator enables and verifies required CI branch protection. Do not guess server IP, write DNS, alter Coolify/DB, merge PR #13 or retry production before those gates are resolved.
- Google Drive remains `DISABLED_BY_ADMIN`, installation policy `NOT_AVAILABLE`, `installed=false`; no Drive tools available and no Drive sync claimed. No email, purchase/payment, production rerun, DNS/Coolify/database mutation, secret inspection, or personal-data approval/sharing. Release remains **NOT LIVE**.

## 2026-12-13 21:06 EST — vérification de release après fonctionnalité CSV

- Code de PR #14 `e826d815c74025b49e68591e4ba8b74268614f78` validé par CI #159 `49196502896`, job `151343642774`: 119/119 Node tests, shell syntax, release qualification mock, Coolify queue regression, PostgreSQL jetable/isolation et Docker build SUCCESS.
- Le workflow de production main #156 `49196548366` est SKIPPED sur main `62cd1921`; aucun déploiement ou redémarrage. PR #14 demeure OPEN/DRAFT/UNMERGED; son workflow `workflow_dispatch` exact-SHA reste sur la branche draft. Main conserve son déclencheur `workflow_run` sur push CI main.
- Main `protected=false`; aucune règle/check requis vérifié.

### Dernière preuve publique
Probe PR #13 `48832923642`, attempt 6, job `151267885161`, horodaté 17:32 EST le 13 décembre: A/AAAA/CNAME NXDOMAIN, SOA `2026121001`, parent .ca MochaHost vs NS enfant MySecureCloudHost; certificats Traefik par défaut sur les deux IP candidates; HTTPS strict HTTP 000; diagnostic insecure-only 503 sur /health, /ready, /v1/sites. Ce succès est celui du job diagnostic, pas de la production. L'accès web indépendant actuel aux endpoints/DNS est inaccessible; pas une nouvelle preuve NXDOMAIN. Aucun SHA public ni service SEO routé sain.

### GO interdit avant
1. DNS owner aligne autorité parent/enfant et ajoute seo uniquement vers IPv4 vps1 confirmée, en préservant apex/www/MX/TXT/DKIM.
2. Coolify operator confirme IP vps1, image/SHA, route et certificat de confiance pour seo.takatak.ca.
3. DB owner confirme cible existante PostgreSQL/PostgREST, sauvegardes, migrations 0001–0005, service-role reads et quota permissions; diagnostic catalog-only d'abord.
4. V1 coordinator prouve URL/key runtime, tenant A/B et GSC/Merchant OAuth réels.
5. Repo admin protège main et exige CI; release operator approuve le SHA exact.

Recette finale: SHA approuvé = SHA servi; TLS strict; /health 200, /ready 200 avec schéma/DB vérifiés, /v1/sites anonyme 401; migrations et quota vérifiés; deux tenants isolés et providers réels. Ne pas utiliser curl -k comme preuve.

Aucun merge, dispatch/deploy, DNS/Coolify/DB/V1 write, secret, email, achat, paiement, reset ou déconnexion. `inntime.ca` intact.


## 2026-12-13 22:54 EST — Phase 2 successor verification (ChatGPT)

- Re-read repository rules and current main/PR/Actions. Main is 62cd1921195890aa6a043354e07a89620d213c77; branch protection is disabled (protected=false, required checks off). PR #14 remains OPEN/DRAFT/UNMERGED on agent/seotakatak-finalization-20261211, head df9695a4a383581629b15d53a6de9f9a7c3988de, based on current main. No merge or deployment authorization is recorded in the PR body.
- Latest Actions snapshot: CI run 49206773357 passed on earlier PR commit a904b2010bd717b9e3a251b90e20f3cb70c88720; later CI run 49207475548 failed on aa7049bb88b1f217b08b92f019277f4cbb615a7b at PostgreSQL migration/tenant isolation step (npm check, shell syntax, release-gate mock and Coolify queue regression passed; PostgREST integration and Docker were skipped). The current PR head df9695a4a383581629b15d53a6de9f9a7c3988de has no status checks yet (commit status pending, zero statuses); do not transfer the prior green result to this head.
- Public LIVE: this execution environment could not resolve seo.takatak.ca (curl: could not resolve host); /health, /ready and /v1/sites therefore remain unverified here. Last valid GitHub-hosted external diagnostic remains probe #11: authoritative NXDOMAIN, parent/child NS mismatch and default Traefik certificate; insecure candidate-origin observations were /health 200, /ready 503, anonymous /v1/sites 401. No trusted public TLS or served release SHA proven. Release verdict remains NO-GO / NOT LIVE.
- Competitor check (public product documentation/research): Ahrefs Site Audit provides broad crawl functionality, JavaScript rendering and ongoing/always-on recrawl capabilities; Semrush offers domain overview, organic keyword/traffic/backlink research and keyword-gap analysis; SE Ranking bundles organic/paid competitor research, ranking pages and backlinks. SEOTAKATAK's branch direction (tenant-scoped technical audit, bounded static HTTPS collector, evidence provenance, CSV export, optional history/lease design) is differentiated for controlled, multi-tenant agency delivery, but is not yet equivalent to JS-rendered full-site crawling, large-scale continuous crawl, or mature competitor keyword/backlink datasets. Third-party traffic/keyword figures are estimates and must be caveated. No signup, purchase or provider account created. Sources reviewed: https://ahrefs.com/site-audit ; https://help.ahrefs.com/en/articles/10957674-how-always-on-audit-works ; https://www.semrush.com/blog/competitor-analysis-tools/ ; https://www.socialinsider.io/blog/competitor-analysis-tools/ .
- Remaining owner/operator gates (do not guess or mutate): (1) DNS owner confirms authoritative DNS provider and reconciles .ca parent delegation with child-zone NS; infra operator confirms actual vps1 public IPv4 before publishing seo A record. Preserve apex/www/MX/TXT/DKIM. (2) Coolify operator verifies app UUID fclefk1pcb8syvkwljmpmkka, assigned server/IP, running image SHA, domain routing, auto-deploy exclusion/queue and rollback; trusted certificate must validate. (3) DB owner approves existing PostgreSQL/PostgREST target, backup/restore and migrations 0001–0005; optional 0006/history remains separately gated and disabled. Verify /ready live DB read and catalog-only checks only after approval. (4) TAKATAK V1 coordinator verifies deployed bridge/runtime URL and signing key, fresh short-lived tenant A/B tokens, isolation smoke, real GSC and Merchant OAuth mapping/read evidence. (5) repo admin enables required main CI protection; release operator explicitly authorizes exact SHA and deployment.
- Safe work in this pass: read-only verification and competitor research only. No DNS/Coolify/DB/V1 mutation, secret access, migration, real crawl, scheduler activation, dispatch/rerun, merge, email, external send, purchase, payment, reset or disconnect. inntime.ca and Délices d'Aden untouched.
- Exact next actions: operator supplies authoritative DNS/confirmed vps1 IP and Coolify access/evidence; DB owner confirms approved DB + backup/migration status; V1 coordinator supplies approved live tenant fixtures and confirms bridge deployment; repository admin configures protection. Then rerun exact-head CI, public DNS/TLS/health/readiness/anonymous checks, and approved tenant/provider smoke. Until every gate passes, retain NOT LIVE.

— ChatGPT / Phase 2 successor


## 2026-12-13 — Phase 3 successor verification and CI repair

- Re-read AGENTS.md, AGENT_HANDOFF.md, PROJECT_STATUS.md, TASK_QUEUE.md, DECISIONS.md, DEPLOYMENT.md and WORKLOG.md before changes; also reread the current Drive living handoff. Scope remained SEOTAKATAK only.
- Verified main remains `62cd1921195890aa6a043354e07a89620d213c77`; PR #14 remains OPEN / DRAFT / UNMERGED on `agent/seotakatak-finalization-20261211`; PR #13 remains OPEN / DRAFT / public DNS/TLS diagnostics only. No merge, deploy, dispatch, main mutation or infrastructure mutation was made.
- New head `b224a97ab4328a04b472354a899d07a400101e36`: `sql/0006_audit_history.sql` now grants only SELECT/INSERT/UPDATE on `seo_api_rate_buckets` to `service_role`, required because the quota RPC is SECURITY INVOKER; no DELETE grant. `scripts/check-audit-worker-catalog.sql` now verifies that least-privilege grant and checks snapshot expiry/size/page constraints using PostgreSQL-normalized catalog expressions rather than a brittle literal BETWEEN rendering.
- The previous PR CI #175 (`49208764489`, SHA `4548f1e010120ad56939c7d0132a9eebaba47293`) failed at the disposable PostgreSQL step: `constraints:snapshot_expiry_size_and_page_bounds` and `quota:rate_bucket_rls_and_service_access`. The intermediate migration-only commit CI #176 (`49209545754`) also failed before the checker correction. Latest exact-head CI #177 (`49209563745`, job `151385827946`, SHA `b224a97ab4328a04b472354a899d07a400101e36`) is COMPLETED / SUCCESS: npm check, shell syntax, 24 release-gate mock cases, Coolify queue regression, PostgreSQL migrations/tenant isolation/catalog checks, disposable PostgREST HTTP integration and Docker build all passed. This is branch CI only, not production proof.
- Production main workflow #172 (`49208811382`) is SKIPPED for main SHA; no production deploy was initiated. Main remains unchanged.
- Public LIVE: fresh web GET attempts to `https://seo.takatak.ca/health`, `/ready`, and `/v1/sites` were inaccessible from this surface. This yields no HTTP/TLS/DNS status and is not proof of NXDOMAIN or success. Last external authoritative GitHub-hosted DNS/SNI evidence remains PR #13 probe #11 (`48832923642`): parent .ca delegation to MochaHost latte/mocha conflicts with child MySecureCloudHost NS, authoritative NXDOMAIN for seo host, default Traefik certificates, and candidate readiness 503. No positive public route or served SHA is certified; 0/3 production routes positively verified.
- Direct competitor benchmark refreshed from official sources: Ahrefs Site Audit advertises 180+ SEO/AEO issues, JavaScript rendering and always-on crawling; Semrush Site Audit advertises 140+ technical/on-page checks, optional JS rendering, scheduled daily/weekly recrawls and up to 20,000 pages per audit on Pro/Guru (100,000 Business). SEOTAKATAK's branch differentiators are signed tenant scoping, DNS proof, SSRF-safe bounded static collection, robots fail-closed, lease/provenance controls and CSV export. Material gaps remain: no JS rendering, no comparable full-site/index throughput, no active scheduler, no live GSC reads and no real Merchant OAuth proof. No parity claim, account signup or purchase. Sources: https://ahrefs.com/site-audit ; https://www.semrush.com/knowledge-base/en/articles/18623983-site-audit ; https://www.semrush.com/knowledge-base/en/articles/18179391-configuring-site-audit .
- Owner blockers / exact next actions: (1) DNS owner selects intended authority, reconciles parent/child NS while preserving apex/www/MX/TXT/DKIM, and confirms actual vps1 public IPv4 before publishing seo A. (2) Coolify operator confirms app/server, public IP, running image SHA, route, trusted TLS, queue/Auto Deploy and rollback. (3) DB owner confirms existing approved PostgreSQL/PostgREST target and backup/restore; verifies 0001–0005 and separately approves optional 0006; only then runs the catalog-only check read-only on that exact target and resolves /ready=200. (4) TAKATAK V1 coordinator verifies signed bridge/scopes, real tenant A/B isolation, real Search Console reads and per-merchant Merchant API v1 OAuth/account mapping. (5) Repository admin enables and verifies main protection/required CI; main currently reports protected=false. Release operator reviews PR #14 and explicitly authorizes exact SHA before any merge/dispatch/deploy.
- GO requires trusted DNS/TLS, exact deployed SHA, /health=200, /ready=200 with DB/schema, anonymous /v1/sites=401, real tenant A/B isolation, real provider authorization and enforced release governance. CI alone is not LIVE.
- No email, external send, purchase, payment, secret access, reset, disconnect, DNS/Coolify/DB/V1 mutation, production migration, live crawl, scheduler activation, merge or production deploy. Existing customer/provider data and other projects untouched.
- Verdict: CI-verified technical branch; production NO-GO / NOT LIVE / NOT 100% complete. Continue from PR #14 head b224a97; do not repeat completed crawler/worker/catalog implementation.


## 2026-12-13 HNE — ChatGPT — revalidation complémentaire / continuité

- GitHub vérifié : PR #14 reste OPEN / DRAFT / UNMERGED, base main 62cd1921195890aa6a043354e07a89620d213c77. La tête constatée au début de cette passe était b6432055ba8fe8f2c3d44d12000ec357bb112ac0; ce commit documentaire [skip ci] ne modifie que WORKLOG.md et n'a pas de run CI/status associé. Main demeure inchangée et `protected=false`. Ne pas attribuer la CI du code à une tête documentaire.
- Dernière CI de code vérifiée : run #177, 49209563745 / job 151385827946, SUCCESS sur b224a97ab4328a04b472354a899d07a400101e36. Les tests Node, les migrations/isolation PostgreSQL et l'intégration PostgREST jetables, ainsi que Docker CI, sont verts. Ce n'est pas une preuve de base réelle, de déploiement ou de LIVE.
- Trois ouvertures HTTPS strictes de `/health`, `/ready` et `/v1/sites` ont été tentées depuis cette surface mais restent inaccessibles; aucun code HTTP/TLS/DNS/SHA n'a été reçu. Ce n'est ni une nouvelle preuve NXDOMAIN ni une preuve de succès. La dernière preuve externe autoritative reste le probe PR #13 #11 (run 48832923642) : désaccord entre délégation .ca et NS enfant, NXDOMAIN antérieur, certificats Traefik par défaut. 0/3 routes LIVE positivement certifiées.
- Base : aucune cible PostgreSQL/PostgREST SEO existante explicitement approuvée, connexion opérateur lecture seule ou preuve de backup/restore identifiée. Les cinq projets Supabase inventoriés ne désignent pas la base SEO; ne pas utiliser une DB d'un autre produit ni en créer une. 0/49 contrôles catalogue production exécutés (NON TESTÉS, pas 49 échecs); migrations 0001–0005 non vérifiées sur une cible réelle; 0006 reste soumise à approbation distincte. Aucun SQL exécuté.
- Concurrent direct : le benchmark Ahrefs Site Audit / Semrush est documenté dans `docs/COMPETITIVE_GAP_AHREFS_2026-12-06.md`. La branche conserve ses différenciateurs déjà livrés : tenant signé, preuve DNS, collecte HTTPS statique bornée anti-SSRF, robots fail-closed, provenance/baux et export CSV. Écarts assumés : rendu JavaScript/crawl complet à grande échelle, scheduler LIVE, bases mots-clés/backlinks matures, lectures GSC réelles et OAuth Merchant API v1 réel. Aucune parité revendiquée; aucun élargissement du produit ni dépendance payante ajoutée.
- Prochaine action propriétaire : Matt/DB owner identifie par nom non secret la base PostgreSQL/PostgREST existante liée à l'app Coolify SEOTAKATAK, confirme backup/restore et statut 0001–0005, puis autorise explicitement le diagnostic catalogue en lecture seule; 0006 doit être approuvée séparément. En parallèle, DNS owner confirme l'autorité parent/enfant et l'IPv4 publique réelle de vps1 avant tout A record; opérateur Coolify confirme image/SHA, routage, TLS, Auto Deploy et rollback; V1 coordinator prouve A/B, GSC et Merchant OAuth; admin GitHub protège main et exige CI; release operator autorise le SHA exact.
- Aucun code, SQL, migration, secret, workflow rerun/dispatch, DNS/Coolify/DB/V1 mutation, merge, déploiement, crawl réel, scheduler, achat, paiement, email ou envoi externe effectué. PR #13 reste diagnostic-only. Release : NO-GO / NOT LIVE / non finalisée à 100 %.

— ChatGPT / GPT-6.2

## 2026-12-14 — Production release verification

- Main remains \`62cd1921195890aa6a043354e07a89620d213c77\`, branch protection disabled. PR #14 head \`3630fb87063fcd38410f7455071bc57e0fdd1d4d\` is OPEN/DRAFT/UNMERGED, 54 ahead / 0 behind. No release authorization or merge recorded.
- PR CI #179 (\`49218025283\`) SUCCESS on exact PR head: 149/149 Node tests, shell syntax, release qualification mocks, Coolify queue regression, disposable PostgreSQL migrations/tenant isolation, disposable PostgREST HTTP integration and Docker build. CI only.
- Latest production workflow #176 (\`49218091979\`) SKIPPED. No production deploy was started by this pass.
- Strict public HTTPS opens for \`/health\`, \`/ready\`, \`/v1/sites\` are inaccessible from this execution surface. 0/3 routes are positively certified; no new HTTP/TLS/DNS/SHA evidence. Last authoritative DNS/SNI evidence is historical PR #13 probe #11 (\`48832923642\`), not a fresh result.
- No production Coolify session, running image SHA, approved production DB, backup/restore, real migrations, DNS change or tenant/provider smoke was obtained. Browser connector could not access the originating browser context.
- Release remains NO-GO until DNS authority/vps1 IP, hostname routing decision, trusted TLS, Coolify running SHA/rollback/Auto Deploy, approved existing DB and migrations, V1 tenant/provider bridge, real A/B and GSC/Merchant checks, and required main protection/explicit exact-SHA approval are all evidenced.

## 2026-12-14 00:26 EST — production release recheck

- Main `62cd1921195890aa6a043354e07a89620d213c77` remains unprotected (`protected=false`). PR #14 documentation HEAD `223a9ecc9ac4fd52a8647b0ea7840c722acf56dd`; last code candidate `3630fb87063fcd38410f7455071bc57e0fdd1d4d`; OPEN/DRAFT/UNMERGED.
- Exact-head CI #180 / `49218726571` SUCCESS. Production workflow #177 / `49218783730` SKIPPED. No deployment was started or proven.
- Fresh strict opens: `https://seo.takatak.ca/health`, `/ready`, `/v1/sites`, and `https://takatak.ca/seo` inaccessible. No HTTP code, DNS answer, TLS certificate or served SHA. 0/3 API routes certified; marketing route unverified. This is not a fresh NXDOMAIN result.
- Historical last authoritative public diagnostic: PR #13 probe #11 / `48832923642` (13 Dec), parent/child DNS delegation mismatch, authoritative NXDOMAIN and default Traefik certificate. Historical only.
- Production database readiness is unverified; 0/49 catalog checks executed against a real approved target. No Coolify live image SHA, trusted TLS, backup/restore or real migration state verified.
- GO remains blocked until DNS/vps1, hostname decision, Coolify route/TLS/SHA/rollback, approved DB/migrations/runtime grants, V1 tenant/provider evidence, protected main and explicit exact-SHA release authorization all pass.

## 2026-12-14 00:42 EST — deployment verification

- Repository main remains `62cd1921195890aa6a043354e07a89620d213c77`; main reports `protected=false`.
- PR #14 branch code SHA `766b5a7259b93654dcbdd7a00d9d7b40bd2076de` passed exact PR CI #184 / run `49221371953`, job `151423536249`. CI includes disposable core 0001–0005 backup/restore, 14 core catalog flags, 49 optional worker catalog flags, non-superuser deletion fixture, tenant isolation, PostgREST and Docker. This does not deploy.
- Production workflow #181 / run `49221442006` completed SKIPPED on main. No deployment was made or verified; no running image SHA was obtained.
- Latest Drive public probe at 00:40:13 EST: five strict HTTPS GETs for SEO API, Coolify health and commercial SEO page all failed at name resolution (curl exit 6 / HTTP 000). This does not prove authoritative NXDOMAIN or any server HTTP status. Last authoritative DNS/SNI result remains historical run `48832923642`.
- Before any release: resolve API-origin vs commercial-redirect decision; confirm authoritative DNS and actual vps1 public IPv4; operator verifies existing Coolify app `fclefk1pcb8syvkwljmpmkka`, route, trusted TLS, Auto Deploy exclusion/queue, running image SHA and rollback; DB owner approves existing PostgreSQL/PostgREST target, independent backup/restore, migrations 0001–0005 and runtime permissions (0006 separate); V1 coordinator proves bridge scopes, tenant A/B and real GSC/Merchant OAuth; repository admin enables main protection; release owner authorizes exact SHA.
- Do not infer readiness from Docker health, green CI, historical Coolify Running status or closed issues. Required live acceptance remains trusted HTTPS /health=200, /ready=200 with DB/schema, anonymous /v1/sites=401 and exact served SHA.


## 2026-12-14 — Fresh Google Public DNS / public-route recheck (read-only)

- New live fetch (TTL preference 0) of Google Public DNS JSON returned `Status: 3` (NXDOMAIN) for `seo.takatak.ca` A, AAAA and CNAME. The authority section returned the `takatak.ca` SOA with serial `2026121001` (TTL 1307/1800). A separate `takatak.ca` NS query returned `ns1–ns4.mysecurecloudhost.com`, through the `mocha.ns.mochahost.com` resolver path. This is a fresh recursive DoH result, not a direct query to the `.ca` parent delegation; the historical PR #13 probe #11 remains the detailed parent/child delegation evidence. Sources: https://dns.google/resolve?name=seo.takatak.ca&type=A ; https://dns.google/resolve?name=seo.takatak.ca&type=AAAA ; https://dns.google/resolve?name=seo.takatak.ca&type=CNAME ; https://dns.google/resolve?name=takatak.ca&type=NS .
- The same fetch surface returned `target_http_error` HTTP 503 for `https://takatak.ca/seo`; its fetch of `/health`, `/ready` and `/v1/sites` on `seo.takatak.ca` returned `invalid_url`. Treat the 503 as a fetch-surface observation, not proof of which origin/intermediary generated it. Other execution surfaces in adjacent checkpoints could not resolve the hostname. No successful API HTTP response, trusted TLS certificate or served SHA was obtained; 0/3 API routes remain LIVE-certified.
- GitHub release state remains: main `62cd1921195890aa6a043354e07a89620d213c77`, `protected=false`; PR #14 OPEN/DRAFT/UNMERGED, documentation HEAD `3b6aed4a179739c50dcbdcef9aafec64b6e4cbfc`; latest code SHA `766b5a7259b93654dcbdd7a00d9d7b40bd2076de`, CI #184 / `49221371953` SUCCESS on that code SHA; production workflow #181 / `49221442006` SKIPPED. Do not transfer CI status to the later docs-only HEAD.
- Production database checks remain core `0/14` and optional worker `0/49` executed = NOT TESTED, not failures. No approved production PostgreSQL/PostgREST target, Coolify running image SHA, trusted TLS, backup/restore, effective runtime grants or production migration evidence was obtained. Optional 0006 remains separately gated.
- No DNS, routing, Coolify, DB or V1 mutation; no merge, dispatch/rerun, deploy, live crawl/scheduler, secret access, email, purchase/payment, reset, disconnect or external send. Owner gates and next actions are unchanged. Verdict: NO-GO / NOT LIVE.

## 2026-12-14 06:19 EST — Bounded static JSON-LD evidence (PR #14 draft)

Independent, offline/source-only sub-scope completed on the existing PR #14 branch; no new branch or PR. Commit `e56115f002996c9867f0b2bfecad092f8caaf5d0` changes only the static collector, page-set response, their tests and crawler-readiness documentation.

- Static HTML collector now inspects only top-level `script[type=application/ld+json]` blocks; it does not execute scripts or fetch additional resources.
- Bounds: at most 16 JSON-LD scripts, 65,536 aggregate UTF-8 bytes, 2,048 JSON nodes, depth 16 and 32 unique types per page.
- Only bounded schema.org type IRIs and simple type tokens are exposed; schema.org URLs are normalized to type names. Raw JSON-LD is not returned or persisted.
- Page summaries now distinguish `structuredDataTypes: []` (bounded scan found no recognized types), a populated array (recognized types observed), and `null` (unknown, unsupported, over-budget or non-200 content). Malformed or unsupported JSON-LD fails to unknown rather than generating a false “no structured data” finding. JSON-LD inside inert templates is ignored.
- Added synthetic fixture regressions for nested @graph/@type, schema.org URL normalization, malformed/over-budget input and inert template markup, plus page-summary tri-state tests.
- Local isolated parser harness: 7/7 checks passed (nested types, empty input, malformed JSON, unsupported external type, byte limit, script-count limit, type-count limit). This is not a substitute for repository CI.
- GitHub Actions exact-head lookup for `e56115f002996c9867f0b2bfecad092f8caaf5d0` returned 0 workflow runs, 0 check-runs and 0 status contexts. Therefore repository CI is **NOT VERIFIED** for this commit; no green result is claimed. No workflow dispatch or rerun was attempted.
- PR #14 remains OPEN/DRAFT/UNMERGED and non-mergeable against main. No merge, rebase, retarget, deployment, live crawl, scheduler activation, DNS/Coolify/database/V1 mutation or production migration.

This is an independent static-analysis improvement only. It does not resolve the production blockers: Matt's DNS authority/vps1 IPv4 decision; API-origin versus global-301 decision; read-only Coolify context; approved PostgreSQL target/backup/migration evidence; V1 CSV bridge and real tenant A/B/GSC/Merchant acceptance; main branch protection and exact-SHA release authorization. Keep release NO-GO / NOT LIVE.
