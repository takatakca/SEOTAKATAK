## 2026-12-13 22:39 EST — catalog-only verification for optional audit worker (PR #14 draft)

- Resumed from Drive's latest handoff: PR #14 head `44b6c937dc439a36ccd32a13d9ba9eabb9f5a82a`, CI #171 `49204693214` SUCCESS; main `62cd1921195890aa6a043354e07a89620d213c77` unchanged and `protected=false`. PR #14 remains OPEN/DRAFT/UNMERGED; PR #13 remains public DNS/SNI diagnostics only.
- Implemented `scripts/check-audit-worker-catalog.sql`: strictly catalog-only and READ ONLY. It checks optional migration 0006's 3 tables, active-snapshot view, DNS-proof columns, RLS, security_invoker view option, five indexes, seven RPC signatures, SECURITY INVOKER + empty search_path, expected service_role grants, and denial of browser-role access. It reads no application rows, invokes no RPC, inspects no secret and performs no writes.
- Added the catalog check to `scripts/test-sql.sh` inside the existing disposable PostgreSQL 16 CI migration sequence, wrapped in a read-only transaction. This verifies the exact schema and effective grants in CI only; it is not a production DB inspection or approval to apply 0006.
- Exact commits: `a8a7f4c7bc6caa955c263529314a93e2dde16f5d` (new SQL diagnostic) and `a904b2010bd717b9e3a251b90e20f3cb70c88720` (CI invocation). Latest PR head is `a904b2010bd717b9e3a251b90e20f3cb70c88720`. CI run #173 `49206773357`, job `151376879475`, COMPLETED/SUCCESS; npm check, shell syntax, release-gate mocks, Coolify queue regression, migrations/tenant isolation, catalog-only checks, disposable PostgREST HTTP integration and Docker build all SUCCESS.
- Public LIVE recheck: direct web GET to `https://seo.takatak.ca/health` and `/ready` was inaccessible; DNS-over-HTTPS endpoint also inaccessible from this web surface. This is NOT fresh NXDOMAIN proof and does not replace the last external GitHub-hosted authoritative probe #11 (run `48832923642`, job `151348783702`), which recorded NXDOMAIN, parent/child NS mismatch and default Traefik certificates. No successful public response or served SHA observed; 0/3 production routes certified.
- Direct competitor benchmark: Ahrefs Site Audit currently advertises 180+ SEO/AEO checks, JavaScript rendering, crawl-history and always-on 24/7 recrawling, with daily issue/page history and priority recrawl. SEOTAKATAK's branch now has bounded static HTTPS collection, strict robots/DNS/IP/host allowlists, durable lease controls, provenance, optional history, CSV exports and read-only catalog checks. It does NOT have rendered JS, full-site coverage, Ahrefs-scale crawl throughput/index, always-on execution, or real GSC/Merchant OAuth proof. Official sources: https://ahrefs.com/site-audit and https://help.ahrefs.com/en/articles/10957674-how-always-on-audit-works . No signup or purchase.
- REMAINING / OWNER GATES: (1) DNS owner confirms authoritative provider and actual vps1 public IPv4; reconcile parent/child NS while preserving apex/www/MX/TXT/DKIM; only then publish seo A. (2) Coolify operator confirms app/server UUID, actual image SHA, route, TLS, queue/Auto Deploy and rollback. (3) DB owner approves exact existing PostgreSQL/PostgREST target, backup/restore and migration 0001–0005; separately approve 0006, then run catalog check read-only on that approved target and verify readiness before enabling history. (4) V1 coordinator verifies real tenant A/B bridge and nine smoke controls; real per-merchant GSC/Merchant OAuth and provider reads remain unverified. (5) Repository admin protects main and requires CI. No merge, deploy, dispatch, DNS/Coolify/DB/V1 mutation, production migration, crawl, scheduler activation, email, external send, purchase, payment, secret inspection, reset or disconnect. Supabase paid project forbidden; free/existing approved only. inntime.ca and Délices d'Aden untouched.
- VERDICT: technical branch work and CI pass; production remains NO-GO / NOT LIVE. Do not mark complete based on CI or closed historical issues.

## 2026-12-13 — approved static crawler and worker (PR #14 draft)

Resumed d23a6eb0 CI #164 127/127. Collector dde6991e CI #165 SUCCESS. Worker 4c0ba00b CI #166 Node passed, disposable SQL failed due malformed declaration from replacement-string expansion; Docker skipped. Current correction restores complete 0006 SQL header, with fresh TXT digest, dedicated atomic SQL independent capture, scoped purge and synthetic tests. See [collector readiness](AUDIT_CRAWLER_READINESS.md). Recheck exact current-head CI. No runtime scheduler/worker activation, real crawl, production migration, merge or deploy. Public GET 22:06:47 HNE failed DNS resolution for all 3 SEO endpoints; web also inaccessible. Main held. Next independent priority: disabled-by-default operator runner, global/tenant caps and cleanup, disposable PostgREST integration. Owner infrastructure and V1/Google gates unchanged. NOT LIVE.

## 2026-12-13 — persistent audit history / schedule readiness (PR #14 draft)

Baseline `757147354ce0f37d0738afea5a43cc8b5f6bd9e6`, CI #162 SUCCESS 121/121, main `62cd1921` untouched. New additive optional migration 0006, signed opt-in history API and database lease contract; no actual scheduler or crawler. See [audit history readiness](AUDIT_HISTORY_READINESS.md). Recheck exact current-head CI on PR #14; no LIVE claim. Public HTTPS attempts at 21:52 HNE failed DNS resolution; last externally verified authoritative probe at 21:23 HNE remains negative. DB-owner approval, retention/physical cleanup policy, approved staging role and V1 proof required; DNS/vps1, Coolify, TLS, production DB and Google provider gates unchanged. Next independent priority: bounded SSRF-safe observation collector and lease-aware worker on synthetic fixtures, no activation. No main change, merge, deploy, production migration, purchase or email.

## 2026-12-13 20:21 EST — CI #156 confirmation

PR #14 docs commit `7f91e49f068de49cc1ee3e39f4cffbddb379db5a` passed CI #156 (`49191053326`). The competitor analysis was refined; no code or production configuration changed. PR #14 remains a draft and **NOT LIVE** remains the project status.

## 2026-12-13 20:06 EST — PR #14 docs CI follow-up

PR #14 docs commit `9a69a3221df0a4edf56f2b9cbb49990f4f8d3e4f` passed CI #155 (`49190739832`, job `151325022336)): `npm run check`, shell syntax, mock release qualification, Coolify queue regression, PostgreSQL migration/tenant isolation and Docker build all succeeded. PR remains draft/unmerged; this is not a production deployment. **NOT LIVE** remains the status: public DNS NXDOMAIN, default Traefik certificates, insecure diagnostic 503, no confirmed production DB or V1/Google live smoke.

## 2026-12-13 20:06 EST — current verification

**NOT LIVE.** Current main is `62cd1921195890aa6a043354e07a89620d213c77`, unprotected (`protected=false`). PR #13 and PR #14 remain open drafts and unmerged. PR #14's latest pre-note CI #154 passed 118/118 Node tests, 24 release-gate simulations, disposable PostgreSQL/PostgREST checks and Docker build; its new manual release workflow is not merged. PR #13's latest public probe #11 attempt 6 succeeded as a diagnostic job but again found DNS NXDOMAIN, default Traefik certificates and generic 503 responses on both candidate IPs.

The current public hostname is not usable: A/AAAA/CNAME are NXDOMAIN; both candidate origins fail strict TLS with the Traefik default certificate; insecure diagnostic GETs return Coolify's default 503 for /health, /ready and /v1/sites. Vercel reports the apex domain externally managed and misconfigured; no SEOTAKATAK Vercel project exists.

Supabase inventory shows five active projects and no SEOTAKATAK production project. The intended existing Coolify PostgreSQL target, running image SHA and vps1 public IP are not verified. The V1 server bridge exists on main d807861, but runtime URL/signing-key configuration and real tenant A/B calls are unverified; Merchant OAuth mapping is not connected to the SEO Merchant endpoints.

Remaining gates are owner/operator-controlled: DNS authority and vps1 IP; Coolify route/image/TLS; approved database migration/readiness and quota grants; V1 runtime bridge, tenant A/B, Search Console and Merchant OAuth. No new project, migration, grant, secret access, DNS change, deployment or email was performed.

## 2026-12-13 03:38 EST — Draft #14 verification — ChatGPT / Codex

NOT LIVE. On disposable PostgreSQL 16.16 and PostgREST 16.8, a service role with only table reads can pass readiness and still fail an authenticated GET at quota accounting. The public DNS failure prevents testing that hypothesis on the actual service.

## 2026-12-13 02:37 EST — PR #14 draft — ChatGPT / Codex

NOT LIVE. Google and Cloudflare returned NXDOMAIN for seo.takatak.ca A, AAAA and CNAME at 02:33 EST, serial 2026121001. No trusted response from the service. takatak.ca and www returned the same HTTP 503 page on ten checks, without a revision. V1 main d807861a is a separate, read-only incident. The existing [Ahrefs comparison](COMPETITIVE_GAP_AHREFS_2026-12-06.md) remains applicable.

## 2026-12-11 12:46 EST — Drive sync restored

Drive handoff read, appended and read back successfully; GitHub handoff commit 521154ce3356e9b9fbdd59332091747b590e405b records synchronization. Latest production #142 remains failed at public gate despite Coolify finished record; public probe #11 shows NXDOMAIN, parent/child NS mismatch, default TLS cert and readiness 503. Owner next: confirm vps1 IP, align DNS, trusted TLS, PostgreSQL readiness, V1 tenant/OAuth proof. No production mutation, email, reset, purchase, logout or merge. NOT LIVE.

## 2026-12-11 12:44 EST — Current continuation state

- Main at start of recheck: d8cf09cdc9d8b0d4ce29759e8d0536ce30619850; PR #12 merged; PR #13 open/draft/unmerged at e535b4e7ea00076eca9a579815330f5357255bae.
- CI #151 and public DNS/SNI probe #11 remain successful. Production run #142 remains failure; main deploy workflow #147 remains skipped. No production retry or manual rerun.
- PR #13 workflow remains credential-free: no production environment, Coolify token, GitHub secrets, production variables or authenticated calls.
- Latest public probe #11 remains negative for LIVE: parent .ca delegation is MochaHost latte/mocha, while the child apex NS records returned by both are MySecureCloudHost ns1–ns4. Both authorities return authoritative NXDOMAIN for seo.takatak.ca A/AAAA/CNAME; Google and Cloudflare also return NXDOMAIN.
- Both candidate IPs present default Traefik certificates. In insecure diagnostic mode, 31.220.96.134 has health 200, readiness 503 and anonymous sites 401; 209.145.49.63 serves the Coolify default 503 page. Neither is verified as a trusted public LIVE route.
- Local attempt could not resolve the hostname and could not connect directly to either candidate IP; this environment limitation is not authoritative public evidence.
- Exact blockers: DNS owner aligns parent and child NS sets then creates seo record after vps1 IP confirmation; Coolify owner confirms server IP, live image, hostname route and trusted certificate; DB owner resolves readiness 503; V1 coordinator proves routes, tenant isolation and OAuth; repository admin enables required main branch protection.
- Main currently unprotected; required checks disabled. Current integration cannot access branch-protection endpoint (403).
- Drive remains DISABLED_BY_ADMIN / NOT_AVAILABLE; no tools exposed and no sync claimed. No email, purchase, infrastructure/database write, production rerun, secret access or personal-data approval/sharing. Gate remains NOT LIVE.

## Additional release-governance blocker

- `main` currently reports `protected=false`; required status-check enforcement is off and no required contexts are configured.
- Repository admin must enable a suitable ruleset/branch protection and require the CI checks before release. The current integration received 403 on the protection endpoint, so no rule was changed.

## 2026-12-11 — Continued read-only state recheck

- Main at recheck start: `bd96a09c1db7890ae7e2807f49358a44a11ae6ba`; PR #12 merged; PR #13 remains draft/open/unmerged at `e535b4e7ea00076eca9a579815330f5357255bae`.
- CI #151 (`48832923640`) and public probe #11 (`48832923642`) remain successful. Latest production deploy remains #142 (`48828743347`) failure; main workflow #147 (`48832995189`) skipped. No production workflow was manually rerun.
- PR #13 remains credential-free for `pull_request`: no protected production environment, Coolify token, secrets or production variables.
- Latest public evidence remains DNS NXDOMAIN and parent/child NS mismatch: .ca parent delegates to `latte/mocha.ns.mochahost.com`; both delegated authorities answer apex NS with `ns1–ns4.mysecurecloudhost.com`, and authoritative NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME. Google/Cloudflare also NXDOMAIN.
- Both public candidate IPs continue to serve default Traefik certificates. Candidate `31.220.96.134` gives insecure-only health 200, readiness 503 and anonymous 401; candidate `209.145.49.63` gives Coolify default 503 on all three paths. No trusted public LIVE origin is proved.
- Local container verification also could not resolve the hostname and could not complete outbound HTTPS probes; this does not supersede the successful public runner probe #11.
- Gate remains **NOT LIVE**. Owner actions: align parent/child DNS NS; confirm vps1 public IP before adding seo record; correct Coolify routing and TLS; resolve DB readiness; finish V1 routes/tenant/OAuth proof. Drive remains `DISABLED_BY_ADMIN / NOT_AVAILABLE`; no sync claimed. No email, purchase, DNS/Coolify/DB write, production retry, or personal data sharing.

## 2026-12-11 — Verified recheck after public probe #11

- `main`: `e2160c2200d6410bdade49d02626c3e781ede1da` (unchanged). PR #12 merged. PR #13 open/draft/unmerged, head `e535b4e7ea00076eca9a579815330f5357255bae`.
- PR #13 security hardening: removed the `production` environment and all Coolify secrets/production variables from its `pull_request` workflow. Public-only diagnostics remain. CI #151 (`48832923640`) and DNS/SNI probe #11 (`48832923642`) succeeded.
- **NOT LIVE.** Production deploy #142 (`48828743347`) is failure; run #146 (`48832648619`) skipped; no new production deploy or rerun.
- Latest DNS proof (#11): all four .ca parent servers delegate `takatak.ca` to `latte.ns.mochahost.com` / `mocha.ns.mochahost.com`; direct apex NS answers from those two servers list `ns1–ns4.mysecurecloudhost.com`. Parent/child delegation mismatch confirmed. Both delegated authorities return authoritative NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME; Google and Cloudflare resolvers also return NXDOMAIN.
- Latest SNI proof (#11): both `31.220.96.134` and `209.145.49.63` serve `TRAEFIK DEFAULT CERT`, not a trusted certificate for `seo.takatak.ca`; verified TLS HTTP result is 000. In insecure diagnostic mode, the first candidate yields health 200, readiness 503, anonymous `/v1/sites` 401; the second candidate serves Coolify default 503 for all three paths.
- Owner next steps: (1) DNS owner chooses intended DNS provider and aligns parent/child NS, then creates `seo` record only after vps1 public IP is confirmed; (2) Coolify operator confirms vps1 public IP, domain routing, image SHA and trusted hostname certificate; (3) DB owner resolves readiness 503; (4) V1 coordinator completes route/tenant/OAuth proof.
- Google Drive: `DISABLED_BY_ADMIN / NOT_AVAILABLE` previously confirmed; no Drive tools exposed in this session and no sync claimed. No email, purchases, DNS/Coolify/DB writes, production reruns, secret inspection, or personal-data approval/sharing.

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

## 2026-12-13 21:06 EST — statut finalisation

**NOT LIVE / NON FINALISÉ.** Main `62cd1921195890aa6a043354e07a89620d213c77`, `protected=false`. PR #14 ouverte/brouillon/non fusionnée, tête `e826d815c74025b49e68591e4ba8b74268614f78`, base main exacte. CI #159 run `49196502896` SUCCESS, 119/119 tests et toutes les étapes CI/Docker/PostgreSQL jetable SUCCESS. Déploiement #156 `49196548366` SKIPPED; aucun deploy production.

Fonctionnalité ajoutée uniquement dans PR #14: `POST /v1/sites/:siteId/audit/pages/export`, CSV tenant-scoped, JWT `seo:manage`, site DNS-vérifié, provenance/couverture/horodatage et états de comparaison sans fausse déclaration de réparation. Fichiers: `src/audit-page-set.mjs`, `src/app.mjs`, deux tests et README. Ahrefs Site Audit est le concurrent direct; comparaison de crawls et export groupé ZIP/CSV observés sur sa page officielle. Aucun crawler, historique ou stockage ajouté.

Dernière preuve publique valide: probe PR #13 `48832923642`, job `151267885161` (17:32 EST): NXDOMAIN A/AAAA/CNAME, parent/child NS incohérents, Traefik default cert, HTTPS strict 000, diagnostic 503. Pas de SHA production, route saine, TLS valide, readiness DB ou tenant/provider smoke démontré. L'accès web indépendant actuel est inaccessible et ne constitue pas une nouvelle preuve DNS.

Blocages: DNS/registrar et IP vps1 attestée; opérateur Coolify (IP/image/SHA/route/TLS); propriétaire PostgreSQL/PostgREST (migrations 0001–0005, sauvegardes, quota grants); coordinateur V1 (runtime URL/signing key, tenant A/B, GSC et Merchant OAuth); admin dépôt (protection main/CI et décision release). Voir AGENT_HANDOFF et DEPLOYMENT pour l'ordre et la recette GO.

Aucune fusion, dispatch/deploy, mutation DNS/Coolify/DB/V1, secret, email, paiement, reset ou déconnexion. `inntime.ca` intact.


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

## 2026-12-14 — Current SEOTAKATAK status

- **Code candidate:** PR #14 branch \`3630fb87063fcd38410f7455071bc57e0fdd1d4d\`, CI #179 / run \`49218025283\` SUCCESS, 149/149 Node tests and all shell/release-mock/Coolify-queue/disposable-PostgreSQL/disposable-PostgREST/Docker checks green.
- **Change in this pass:** single-page technical audit now analyzes content/AEO only for HTTP 200. Non-200 responses retain status/HTTPS evidence only; 3xx is informational, 4xx/5xx error; AEO observation coverage is not_observed/null when content was not observed. Validation of supplied inputs remains active.
- **Git governance:** main \`62cd1921195890aa6a043354e07a89620d213c77\`, \`protected=false\`; PR #14 OPEN/DRAFT/UNMERGED, base main, 54 ahead/0 behind, mergeable=true. No merge.
- **Production:** NO-GO / NOT LIVE. Production run #176 (\`49218091979\`) SKIPPED. Strict public opens for /health, /ready and /v1/sites inaccessible; 0/3 routes certified and no new HTTP/TLS/DNS/served-SHA evidence. No Coolify or real database access.
- **Unresolved release gates:** DNS authority and actual vps1 IP; hostname/API-vs-301 architecture decision; Coolify route/TLS/Auto Deploy/running SHA/rollback; approved existing DB + backup/restore + migrations 0001–0005 and runtime permissions (0006 separate); V1 bridge route/permission and Merchant account mapping; tenant A/B and real GSC/Merchant reads; main branch protection and exact-SHA release authorization.
- The green CI result is not a live deployment or production acceptance.

## 2026-12-14 00:26 EST — current status

- **Verdict : NO-GO / NOT LIVE / non finalisé à 100 %.**
- Main `62cd1921195890aa6a043354e07a89620d213c77`, `protected=false`. PR #14 OPEN/DRAFT/UNMERGED; documentation HEAD `223a9ecc9ac4fd52a8647b0ea7840c722acf56dd`, code candidate `3630fb87063fcd38410f7455071bc57e0fdd1d4d`.
- Exact-head CI #180 / `49218726571` SUCCESS (149/149 Node tests; shell, mocks, Coolify queue regression, disposable PostgreSQL/PostgREST, Docker). Production workflow #177 / `49218783730` SKIPPED. No production deploy proof.
- Fresh HTTPS opens for /health, /ready, /v1/sites and /seo were inaccessible from this execution surface; no HTTP/DNS/TLS/served-SHA data obtained. 0/3 API routes positively certified; marketing page unverified. This is inconclusive, not fresh NXDOMAIN.
- Last authoritative public DNS/SNI result remains historical PR #13 probe #11 / run `48832923642`: parent/child delegation mismatch, authoritative NXDOMAIN for seo hostname, default Traefik certificate.
- Remaining gates: DNS authority + confirmed vps1 IPv4; API-origin vs commercial-301 decision; Coolify route/trusted TLS/running SHA/Auto Deploy/rollback; approved existing PostgreSQL/PostgREST target + backup/restore + migrations 0001–0005 and runtime grants (0006 separate); V1 route/method/permission mapping, signed tenant A/B and real GSC/Merchant reads; main protection and exact-SHA release authorization.
- 0/49 production DB catalog checks executed (NOT TESTED). No operational approval appeared; no merge/deploy/dispatch/rerun or infrastructure/data mutation.

## 2026-12-14 00:42 EST — current verified status

**Verdict: NO-GO / NOT LIVE / not 100% finalized.**

- Repository `takatakca/SEOTAKATAK`; `main` = `62cd1921195890aa6a043354e07a89620d213c77`, `protected=false`.
- PR #14 OPEN / DRAFT / UNMERGED; branch `agent/seotakatak-finalization-20261211`; latest code SHA `766b5a7259b93654dcbdd7a00d9d7b40bd2076de`. PR #13 remains diagnostic-only OPEN/DRAFT. No merge.
- Latest exact code CI #184 / `49221371953`, job `151423536249`, SUCCESS. Node 149/149, release mocks 24/24, PostgreSQL migration/tenant isolation, core 0001–0005 disposable backup/restore, core catalog 14/14, worker catalog 49/49, non-superuser deletion RPC fixture, history/lease/fleet controls, disposable PostgREST signed A/B + anonymous denial and Docker all passed. This is disposable CI only.
- Latest production workflow #181 / `49221442006` = SKIPPED. No production deploy or served SHA.
- Latest Drive public probe (00:40:13 EST): five strict HTTPS endpoints failed DNS resolution (curl exit 6, HTTP 000). Web and Google DoH were inaccessible. This is not a fresh authoritative NXDOMAIN result. Historical authoritative probe #11 / `48832923642` remains the last external DNS/SNI evidence. 0/3 API routes certified LIVE.
- Production DB is unverified: no approved target/backup proof; 0/14 core and 0/49 worker catalog checks against production are NOT TESTED. No real migrations or runtime grants verified.
- Ahrefs Site Audit remains the direct benchmark: official page advertises 180+ SEO/AEO checks, JS rendering and Always-on 24/7 recrawling/history. SEOTAKATAK's tenant-bound evidence collection and provenance are differentiated, but JS/full-site scale, live scheduler, broad keyword/backlink datasets and real GSC/Merchant reads remain gaps. No parity claim.
- Owner gates: hostname/API-vs-commercial-301 decision; authoritative DNS and confirmed vps1 IP; read-only Coolify route/TLS/image/rollback evidence; approved existing PostgreSQL/PostgREST target plus independent backup/restore and 0001–0005/runtime grants (0006 separate); V1 route/method/permission mapping and real tenant A/B/GSC/Merchant evidence; main protection; exact-SHA release authorization.
- No email, external send, purchase/payment, reset, secret inspection, DNS/Coolify/DB/V1 mutation, real migration, crawl, scheduler activation, merge or deploy. Closed issues #1/#2 do not satisfy the release gate.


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

## 2026-12-14 — Free backlink authority baseline (Ahrefs)

- Ahrefs free Domain Rating endpoint returned: `takatak.ca=34`, `www.takatak.ca=34`, `seo.takatak.ca=0`; competitor reference points: `ahrefs.com=91`, `semrush.com=92`, `seranking.com=86`. API response reported 0 units consumed. DR is a logarithmic backlink-profile strength metric, not a backlink count, traffic estimate or editorial-quality score.
- Search engine query `site:takatak.ca/seo` surfaced the public SEO page (search snapshot says crawled last month); it labels Site Audit, Core Web Vitals and 15 free tools as live; portfolio/Search Console opportunities as Early access; Backlinks as Planned; AI citation measurement as requiring a connected data source. This is a historical search snapshot, not a fresh origin read. Source: https://takatak.ca/seo .
- A separate `site:seo.takatak.ca` search returned no results. This is not proof of DNS failure or definitive non-indexation. Current public direct opens of SEO API routes remain inaccessible at the web-tool layer; no new HTTP/TLS/DNS evidence.
- No unit-bearing Ahrefs referring-domain/backlink inventory endpoint was called. The documented referring-domain endpoint has a minimum 50-unit cost and requires Lite+; no API units were spent on it. No paid backlink product, link package, outreach or purchase.
- Safe recommendation: preserve the no-bought-links policy. Prioritize earned local/editorial citations (Québec/Montréal business and industry associations, relevant partner/vendor directories, local media and genuine customer/partner case studies). Do not claim backlinks verified until source pages are independently fetched and the backlink verification route is deployed and tested.
- This research does not change the release gate: backend remains NO-GO / NOT LIVE; DR does not certify API health, indexation, ranking or live deployment.
