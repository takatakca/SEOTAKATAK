## 2026-12-20 — Reprise du diagnostic DNS/TLS

Vérifier les contrôles GitHub du candidat #13. Garder la branche en brouillon tant que le `push` sur `main` déclencherait une livraison sans fenêtre autorisée. Après une évolution DNS ou cible documentée, reprendre un diagnostic public autorisé et vérifier TLS, disponibilité et SHA.

## 2026-12-11 12:46 EST — Drive sync restored

Drive handoff read, appended and read back successfully; GitHub handoff commit 521154ce3356e9b9fbdd59332091747b590e405b records synchronization. Latest production #142 remains failed at public gate despite Coolify finished record; public probe #11 shows NXDOMAIN, parent/child NS mismatch, default TLS cert and readiness 503. Owner next: confirm vps1 IP, align DNS, trusted TLS, PostgreSQL readiness, V1 tenant/OAuth proof. No production mutation, email, reset, purchase, logout or merge. NOT LIVE.

## 2026-12-11 12:44 EST — Exact blocked owner actions

### DNS owner/operator — blocking public hostname
1. Choose which DNS provider is intended to serve the authoritative zone.
2. Make .ca parent delegation and child apex NS agree. Current parent delegation is latte.ns.mochahost.com + mocha.ns.mochahost.com; both servers answer apex NS with ns1–ns4.mysecurecloudhost.com.
3. Preserve unrelated records. Only after infrastructure confirms vps1's actual public IPv4, publish seo.takatak.ca to that confirmed origin. Do not presume 31.220.96.134 is vps1.
4. Re-run authoritative and recursive A/AAAA/CNAME checks and require non-NXDOMAIN answers.

### Coolify/infrastructure owner — blocking trusted origin
1. Confirm the public IPv4 for app-assigned vps1 (vciqinvdsxjknbwztsuosthj) and explain vps2 / 209.145.49.63.
2. Confirm the deployed container/image SHA and that the hostname routes to the intended app.
3. Issue a certificate trusted for seo.takatak.ca; verify normal TLS to health/readiness and anonymous routes after DNS is corrected.

### Database owner / V1 coordinator
- Resolve /ready=503 via approved Postgres/PostgREST, schema, migration and backup checks.
- Complete V1 bridge/permissions, opportunity insights, technical/page audits, backlink verification, JWT two-tenant isolation and Merchant OAuth mapping.

### Repository administrator
- Blocker: GitHub reports main.protected=false, required status check enforcement off, no required contexts.
- Next action: enable and verify a suitable main ruleset/branch protection requiring CI tests; current integration receives 403 for the protection endpoint, so no settings changed.

### Latest verified state
- Main at start of checkpoint d8cf09cdc9d8b0d4ce29759e8d0536ce30619850; PR #12 merged; PR #13 open/draft/unmerged. CI #151 and public probe #11 successful; deploy #142 failed; production workflow #147 skipped.
- Public DNS/TLS still fails as described in the release gate. Local container could not resolve/connect; not treated as external proof.
- Google Drive DISABLED_BY_ADMIN / NOT_AVAILABLE, no sync. No email, purchases, manual deploy retry, DNS/Coolify/DB mutation, or personal-data approval/sharing.

### Repository administrator — branch governance
- **Blocker:** GitHub reports `main.protected=false`, required status-check enforcement off, no required CI contexts.
- **Next action:** repository administrator enables an appropriate `main` branch ruleset/branch protection, requires CI test checks, restricts direct/force pushes according to team policy, then re-reads and confirms the effective protection. Current integration receives 403 for the protection endpoint; no changes made here.

## 2026-12-11 — Recheck status; external owner actions remain blocking

### DNS owner
- Choose the intended authoritative DNS service and make .ca parent delegation `latte/mocha.ns.mochahost.com` consistent with the active zone apex NS `ns1–ns4.mysecurecloudhost.com`. Preserve unrelated records.
- Once infrastructure confirms the actual public IPv4 of app-assigned vps1, add `seo.takatak.ca` A to that verified address. Do not assume `31.220.96.134` is vps1.
- Both delegated authorities currently give authoritative NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME.

### Coolify/infrastructure owner
- Confirm public IP of vps1 (`vciqinvdsxjknbwztsuosthj`), explain vps2 / `209.145.49.63`, confirm running image SHA and hostname route, and issue a trusted `seo.takatak.ca` certificate.
- Wait for DNS and route/certificate inputs to be repaired before authorizing another production deployment.

### Database owner / V1 coordinator
- Resolve `/ready=503` on candidate `31.220.96.134`, and verify approved Postgres/PostgREST connectivity, schema, migrations and backup state.
- Complete V1 bridge/permissions, `/opportunity-insights`, audit routes, backlink verification, JWT two-tenant isolation and Merchant OAuth mapping.

### Latest verified checks
- PR #13 head `e535b4e7ea00076eca9a579815330f5357255bae`; CI #151 and public DNS/SNI probe #11 passed. PR remains draft/open/unmerged and has no production credentials in its PR workflow.
- Main at recheck start `bd96a09c1db7890ae7e2807f49358a44a11ae6ba`; PR #12 merged; production #142 failure; latest main deploy workflow #147 skipped. Gate remains NOT LIVE.
- Google Drive `DISABLED_BY_ADMIN / NOT_AVAILABLE`; no sync. No email, purchase/payment, production retry, DNS/Coolify/DB mutation or personal-data approval/sharing.

## 2026-12-11 — Owner actions from latest public proof (#11)

### BLOCKED — DNS owner/operator
- Reconcile the actual delegation: .ca parent delegates to `latte.ns.mochahost.com` and `mocha.ns.mochahost.com`; direct NS answers on both delegated servers list child apex `ns1`, `ns2`, `ns3`, `ns4.mysecurecloudhost.com`.
- Choose the intended DNS provider and align the registrar parent NS with the active zone's apex NS; preserve all unrelated records.
- After infrastructure confirms vps1's actual public IPv4, add the intended `seo.takatak.ca` A record to that confirmed IP. Do not assume the apex IP is vps1.

### BLOCKED — Coolify/infrastructure owner
- Confirm actual public IP for app-assigned `vps1` (`vciqinvdsxjknbwztsuosthj`); explain `vps2` / `209.145.49.63`.
- Confirm live image/container SHA and route mapping; issue valid hostname certificate for `seo.takatak.ca`.
- Do not trigger a deploy until DNS, route, certificate and readiness inputs are repaired.

### BLOCKED — DB owner and V1 coordinator
- Investigate `/ready=503` on candidate `31.220.96.134`; verify Postgres/PostgREST, schema, migrations and backups through approved channels.
- Verify V1 bridge/permissions, `/opportunity-insights`, audit endpoints, backlink verification routes, JWT two-tenant isolation, and Merchant OAuth mapping.

### Verified state
- PR #13 head `e535b4e7ea00076eca9a579815330f5357255bae` remains draft/open/unmerged. Credentialed production access was removed from its PR workflow; the public DNS/SNI probe and CI both pass (#11 / #151).
- Main remains `e2160c2200d6410bdade49d02626c3e781ede1da`; deploy #142 failed; latest main workflow #146 skipped. Release gate remains **NOT LIVE**.
- Drive remains unavailable (`DISABLED_BY_ADMIN / NOT_AVAILABLE`); no sync claimed. No email/purchase/production rerun or DNS/Coolify/DB change made.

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

### Next actions by authority
1. Agent/non-owner: inspect run #113 after completion; verify exact deployed SHA and public HTTPS probes; update this queue with the result. No retry while #113 is active.
2. Owner/operator: inspect the authoritative MochaHost zone for the existing `seo` A/CNAME and confirm the VPS1 public IP; make only the intended change after preserving all other records.
3. Owner/Coolify operator: inspect the existing SEOTAKATAK resource/queue on VPS1; verify the deploy for the exact tested SHA.
4. Database coordinator: approve existing Coolify PostgreSQL/PostgREST gateway, backup, and ordered migrations 0001–0005; then run the read-only two-tenant V1 JWT smoke.
5. TAKATAK V1 coordinator: review bridge allowlist/UI changes for the new endpoints and per-tenant Merchant integration.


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

- [x] Merge PR #5 into main: `5f24ddbb56ca362e60c0a59129f2aaba588fca88`.
- [x] Resolve the VPS naming inversion from newer V1/Ocarina release evidence: current VPS1 target `209.145.49.63`; older VPS2/controller `31.220.96.134`.
- [x] Record exact deploy evidence for #105–#107 and latest CI #112 queue state.
- [ ] **OWNER / DNS:** check no conflicting `seo` A/CNAME, then create `seo.takatak.ca A 209.145.49.63 TTL 3600` only; preserve MX/mail/apex/www.
- [ ] **OWNER / Coolify:** inspect current app queue on VPS1 and obtain successful exact-SHA deployment; no stuck queued builds.
- [ ] **AGENT after owner steps:** verify TLS, exact running SHA, `/health=200`, `/ready=200`, anonymous `/v1/sites=401`.
- [ ] **DB owner:** confirm existing Coolify PostgreSQL + compatible private PostgREST gateway, backup, approve/apply migrations 0001–0005 in order.
- [ ] **V1 coordinator:** issue two fresh read-only `seo:view` JWTs for distinct real tenants; run `npm run smoke:live-tenants` with an existing tenant-A site.
- [ ] **V1 coordinator:** expose and permission-test reports/audits/backlinks; authorize Merchant OAuth/account mapping only per existing merchant.
- [ ] Sync Drive living note once its connector is available; no Drive access/update occurred in this checkpoint.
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

- [x] Resolve the stale PR #5 code against db1dfb55 and rerun tenant tests locally.
- [ ] Read PR CI and deployment logs, confirm host address, DNS and TLS, then verify the serving revision, readiness and anonymous denial.
- [ ] Verify two authorized V1 workspaces and have the V1 coordinator connect reports, audits, backlink checks and trusted Merchant account bindings. Test actual Google reads with approved accounts only.

## 2026-12-09 18:50 EST — Claude (Opus 5.5)

- [x] Réglages GitHub `production` présents ; Coolify a déployé 9a41e2b (déploiement 48369023911, commit exact vérifié par le script).
- [x] Application Coolify `seotakatak` : Running / Healthy (HEALTHCHECK /health interne), serveur vps1, domaine https://seo.takatak.ca.
- [ ] **PROPRIÉTAIRE :** confirmer l'IP publique de vps1 (31.220.96.134 ou 209.145.49.63, notes contradictoires), puis poser `seo` A `<IP>` dans la zone takatak.ca (MochaHost).
- [ ] **AGENT :** après DNS, relancer le déploiement et vérifier /health 200, /ready 200, /v1/sites 401, certificat TLS ; puis smoke A/B.

## 2026-12-08 16:15 EST — Claude (Opus 5.5)

- [x] Cause des 4 déploiements échoués du 8 déc. 14 h 45–14 h 47 identifiée dans les journaux : 4 réglages `production` absents (voir `docs/AGENT_HANDOFF.md`). Aucun défaut de code.
- [ ] **PROPRIÉTAIRE :** créer/désigner l'application Coolify SEOTAKATAK + domaine HTTPS ; renseigner `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` (variables) et `SEOTAKATAK_COOLIFY_API_TOKEN` (secret) dans l'environnement GitHub `production`.
- [ ] **PROPRIÉTAIRE :** base PostgreSQL existante approuvée et migrations 0001→0005 autorisées.
- [ ] **AGENT :** relancer le déploiement, vérifier SHA servi, /health, /ready, 401 anonyme, puis smoke A/B avec JWT V1 frais.

## 2026-12-06 — MODE FINALISATION / Taktak

Baseline main `dcff0b04f177ec18b004eb9887909364784cc785`, PR #4 merged, CI `47653572660` success. No push-event deployment run returned for that SHA; last documented deployment failed before Coolify. Browser access again failed: originating browser context required. Drive living handoff reviewed. No owner secrets, database migrations, purchases or external sends. Coolify PostgreSQL only; preserve V1 identity. Semrush public comparison (https://www.semrush.com/features/site-audit/): technical crawl, internal links, indexability, AI crawler and performance checks exceed verified SEO backend coverage. Independent incremental improvement: `GET /v1/sites/:siteId/opportunity-insights` computes weighted CTR and bounded low-CTR candidates from existing tenant-scoped stored Search Console rows; no network, no paid dependency, no fabricated metrics. Source files `src/opportunity-insights.mjs`, `src/app.mjs`, `tests/opportunity-insights.test.mjs`; code commits fbe86faf, 3c406bce, e12f1f87. CI for new branch not yet verified; not LIVE. Do not claim crawler/audit parity. Existing V1 audit must be reviewed before duplicating. Next: CI, authorized Coolify PostgreSQL/gateway and four production settings, migrations 0001–0005 approval, deployed SHA and real V1 A/B and Google evidence. Existing accounts and feeds untouched. — Taktak

## 2026-12-05 — Addendum GPT-6

- [x] Validate current main `6b0bbd86` and PR #3 (merged), PR V1 #196 (merged), full CI `47590209559` succeeded; inspect deployed run `47590246035` and its four missing environment inputs.
- [x] Implement an isolated read-only two-tenant production smoke script using genuine `seo:view` JWTs issued by TAKATAK V1; automated mocked CI for HTTPS, schema contract, 401/404, tenant portfolio/export isolation, secret protection and oversized responses. Commits `a56e7eba`, `aee0b9e8`.
- [ ] Once Coolify/database and V1 permissions are authorized, execute the read-only live smoke with two **fresh real V1-issued** JWTs and an existing site of tenant A; record exact deployed SHA and outcome. Mock CI alone does not meet this item.
- [ ] Re-evaluate actual Merchant OAuth work without treating closed/not-planned issue #2 as completed. No account is connected merely because backend Merchant code exists.
- [ ] Keep old issues #1/#2 closed as per their recorded status unless their owners elect to reopen them; track unresolved infra and OAuth dependencies in handoff.

## 2026-12-05 — Vérification de production · Codex pour Taktak

- [x] Vérifier la baseline et le parcours anonyme, corriger le contrôle des réponses PostgREST et du déploiement.
- [ ] Valider la ressource Coolify et la base destinées à SEOTAKATAK. Après le déploiement, relever le SHA, les trois réponses HTTP et une preuve de lecture et d’export du bon espace dans le portfolio.

# SEOTAKATAK executable task queue

- [x] Reconcile current GitHub main/CI/PR state with Oct26 Drive field notes; keep pre-existing Merchant accounts and feeds untouched.
- [x] Implement and test read-only Google Merchant API v1 account/products AND existing data-source/account-issue inspection with signed merchant ID, DNS/tenant checks, sanitized private fields and truthful empty-page/unknown status handling; mock-only CI, no real Google account connected.
- [ ] Add approved TAKATAK V1 merchant-specific OAuth/account mapping and signed bridge on coordinator-reviewed feature branch (tracked in SEOTAKATAK issue #2); V1 issues `merchant_account_id` only from verified mapped account; perform actual read-only Google Merchant API call in staging and store connection evidence separately.
- [ ] Connect existing Merchant Center brand accounts and feeds through owner-authorized OAuth + real successful API call; never recreate accounts or assume production data.
- [ ] Review separate local Free Listings engine artifact and master catalogue when it is actually available in the connected workspace; do not reproduce its algorithms from a summary.


Order by security and operational dependencies. Do not duplicate completed work.

- [x] Baseline Node.js backend, tenant-isolated REST API and schema.
- [x] Differentiate `seo:import` from `seo:manage`; bind import action to verified TAKATAK V1 Search Console source (PR #182).
- [x] Add bounded, honest SEO summary and safe CSV export.
- [x] Add per-process, per-tenant/request-type API quotas and Retry-After responses; tests pass.
- [x] Strengthen /ready to validate four tables and migration 0002 verification columns without leaking data.
- [x] Correct JSON request-size guard to count raw bytes, including multibyte input.
- [x] Implement manager-only dual-confirmation deletion of one tenant's SEO website and cascade records; verified via API and HTTP tests.
- [x] Add tenant-scoped single-site JSON snapshot with sensitive field allowlists and truthful partial-result labels; V1 authenticated download route.
- [x] Add tenant-scoped paginated workspace SEO data export, one collection at a time, with signed access, safe SQL selects and continuation metadata; V1 dashboard download UI.
- [x] Add atomic operational SEO-site deletion receipts (SQL 0004) with tenant-scoped manager-only receipt listing and V1 UI PR; do not claim legal compliance.
- [ ] Add owner-approved retention/subject-access policy, backup-erasure lifecycle and independently verifiable regulatory receipts across TAKATAK products; operational SEO receipts are not a certified system-wide erasure.
- [x] Prevent public /ready request amplification with bounded per-store success/failure probe caching and concurrent-call coalescing.
- [x] Add atomic PostgreSQL shared cross-instance quota for signed tenant/profile read/write/import, with concurrent CI and restricted RPC grants (SQL 0005).
- [ ] Add separate approved edge-level controls, owner-approved operational counter retention/purge policy, and real multi-replica load smoke.
- [x] Build server-validated DNS TXT ownership proof, short-lived challenge, secret redaction, anti-rotation guard and tests.
- [x] Add real PostgreSQL 16 CI migration execution with 0001→0002→0003, FK/review/cascade assertions, RLS enabled, and anon/authenticated privilege-denial checks.
- [ ] Owner approves/applies `sql/0002_domain_verification.sql` after `0001` in the authorized project, and live-verifies TXT challenge through V1.
- [x] Confirm backend code CI run 38793391043 passed; fixed initial regression test expectations.
- [x] Harden PostgREST reads with a streaming 1 MiB UTF-8 byte cap and cancel oversized responses before memory accumulation.
- [x] Minimize normal SEO site/evidence SELECT columns so private database fields are never fetched for listing.
- [x] Confirm TAKATAK V1 PR #196 full CI: SHA 179b61d4 passed run 38885867932, PR ready for coordinator review.
- [x] Confirm TAKATAK V1 PR #182 full CI: SHA ad8a2ffb succeeded (38844695036), PR merged 2026-10-16.
- [x] Confirm latest V1 PR #196 deletion-receipts full CI; designated V1 coordinator must still review/merge.
- [x] TAKATAK V1 PR #182 merged by its coordinator on 2026-10-16; SEO-specific live integration remains unverified.
- [ ] Coordinator reviews/merges new TAKATAK V1 PR #196 only after full CI; coordinator alone handles V1 production release.
- [ ] Owner approves a **non-billable / already-owned** Supabase project and schema migration. Verify DB roles/grants, tenant FKs, RLS, real PostgREST reads/writes, and negative tests.
- [ ] Owner/admin configures SEOTAKATAK Coolify app and GitHub production environment values documented in `docs/DEPLOYMENT.md`; automated deployment then runs.
- [ ] Verify running /health and /ready, actual database connectivity and signed V1 service integration for separate client workspaces.
- [ ] Add reliable official backlink verification with evidence snapshots, quality review and broken-link alerts.
- [ ] Add per-client scheduled Search Console imports (quota, deduplication, rate limits, audit receipts, verified-domain mapping).
- [x] Add one-time manager-controlled editorial approval or rejection of unpublished content briefs with reviewer attribution and no auto-publishing.
- [ ] Obtain database owner approval for `sql/0003_brief_editorial_review.sql` after 0001+0002; verify schema and real review transition.
- [ ] Add multilingual original content creation, explicit CMS connection and separate verified-domain publishing consent (not part of editorial approval).
- [ ] Add evidence-based AI answer citation observation through approved provider/API; no synthetic positions presented as observed.
- [x] Apply explicit API field allowlists and privacy-minimized HTTP request IDs, logs and controlled 503 error boundaries.
- [ ] Add approved central log aggregation/metrics/alerts, distributed rate controls, client usage entitlements, legal retention/backup erase flow, performance/load tests and optional automation service.
- [ ] Verify actual deployed git SHA; document rollback rehearsal and owner sign-off.

Run locally: `npm run check` (Node 22), `docker build -t seotakatak:ci .` and `bash -n scripts/deploy-coolify.sh`.

- [ ] Database owner reviews and approves `sql/0004_site_deletion_receipts.sql` after 0001→0003, including restricted service-role RPC grants and protected receipt retention.

- [ ] DB owner approves and applies `sql/0005_shared_rate_limits.sql` after 0001–0004, verifies RPC roles and real 429/Retry-After behavior across running Coolify replicas.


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

## 2026-12-14 02:38 EST — SEOTAKATAK continuation recheck (ChatGPT)

### GitHub state and exact CI scope
- Re-read repository, main commit, all open PRs, latest 30 workflow runs, branch protection and rulesets. Main remains 62cd1921195890aa6a043354e07a89620d213c77 (last commit 2026-12-13T07:09:48Z; docs-only WORKLOG.md + docs/AGENT_HANDOFF.md, message contains [skip ci]). Main did not move during this pass.
- PR #12 is merged. PR #13 remains OPEN/DRAFT/UNMERGED, head 337382b917f9ed8f88bc3e121aa23688a4b8a660; it contains a docs-only probe-trigger note, but no workflow run/check was produced for that new head. Do not call it a fresh DNS/SNI probe.
- PR #14 remains OPEN/DRAFT/UNMERGED, head ff401870d15dad487783c3e98f0274d76298f501, base main 62cd1921. Its last code checkpoint 766b5a7259b93654dcbdd7a00d9d7b40bd2076de passed CI #184 / run 49221371953 (job 151423536249): 149/149 Node tests, 24 release-gate mocks, shell checks, disposable PostgreSQL migrations/tenant checks and backup/restore rehearsal, disposable PostgREST tenant A/B + anonymous denial, and Docker build. CI is branch-only; no production DB was tested.
- PR #15 remains OPEN/DRAFT/UNMERGED and stacked on the PR #14 branch. Latest head 303a61f1fa00756c13b2b7b2a6ec0cbfc6b9941c is a docs-only [skip ci] commit adding docs/V1_BRIDGE_ACCEPTANCE.md. Its code checkpoint b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d passed CI #185 / run 49230975468 (job 151454589000): 153/153 Node tests, release mocks, disposable PostgreSQL/PostgREST tenant isolation and anonymous denial, Docker build. No run exists for the docs-only head; code CI remains applicable to the code checkpoint.
- PR #16 remains OPEN/DRAFT/UNMERGED and stacked on PR #15's earlier head 566562133a024e57f5f7ad0b04ea4c9d3bff2604. Its current head d9a4f5df07f358d6dec819672dbba17101e8dea1 passed exact-head CI #187 / run 49236502824, job 151472534648, all steps success. It adds bounded, exact skip-path evidence for robots-disallowed and HTTP 200 non-HTML pages, preserves old snapshot compatibility and rejects malformed/duplicate/cross-observed paths. It does not change scheduling, migrations, V1, main or production.
- Both stacked integration bases need reconciliation before any future merge: PR #15 base SHA 402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f is behind current PR #14 head ff401870; PR #16 base SHA 566562133a024e57f5f7ad0b04ea4c9d3bff2604 is behind current PR #15 head 303a61f. No rebase or merge was performed.

### Production workflow and governance
- Latest main production workflow #184 / ID 49236583818 completed SKIPPED on main SHA 62cd192; #183 / 49236357587 and #182 / 49231047312 are also skipped. These are production workflow records, distinct from PR CI #184 / 49221371953.
- Main .github/workflows/deploy.yml still uses automatic workflow_run after successful push CI on main, with the production environment and cancel-in-progress true. The explicit, exact-SHA workflow_dispatch release gate exists only in draft PR #14 and is not active on main. Do not dispatch, merge or deploy under this checkpoint.
- Branch metadata still reports protected=false, protection disabled, required status-check enforcement off and no required checks. Repository rulesets?includes_parents=true returned an empty array. The branch-protection GET returned 403: Resource not accessible by integration. Repository administrator must configure and verify a main ruleset with required CI contexts; no governance change was made.
- The last actual production deployment remains run #142 / 48828743347, terminal FAILURE after Coolify finished SHA 894986754fcfd7fb3341bdf76768f70532e977f5; its public origin gate could not resolve seo.takatak.ca and ended with The production origin failed its health, database readiness or anonymous-access check. No new successful production deployment or served SHA is established.

### Public DNS/TLS/LIVE evidence
- The latest documented fresh recursive DNS check in the PR #14 working notes (Dec 14, TTL preference 0) records Google Public DNS Status 3 / NXDOMAIN for seo.takatak.ca A, AAAA and CNAME, SOA serial 2026121001, and child apex NS ns1–ns4.mysecurecloudhost.com via the mocha resolver path. This is recursive DoH evidence, not a direct query to the .ca parent authorities.
- The last detailed direct authoritative and SNI probe remains PR #13 run #11 / 48832923642, job 150151876615 (Dec 11): all four .ca parent servers delegated to MochaHost latte.ns.mochahost.com + mocha.ns.mochahost.com; both delegated servers advertised child NS ns1–ns4.mysecurecloudhost.com and answered authoritative AA NXDOMAIN for the SEO host A/AAAA/CNAME. Both candidate IPs returned CN=TRAEFIK DEFAULT CERT; verified TLS was HTTP 000. Insecure diagnostics only: 31.220.96.134 returned /health 200, /ready 503, anonymous /v1/sites 401; 209.145.49.63 returned the Coolify default 503 for all three routes. These SNI/application results are historical, not a new live response.
- In this pass, web retrieval of the Google DNS JSON endpoints and seo.takatak.ca/health, /ready, /v1/sites returned tool-level URL not accessible / Internal Error. This is not DNS or HTTP evidence. No fresh authoritative parent probe or trusted TLS/API response was obtained. Current API certification remains 0/3.

### Independent V1 bridge acceptance work (documentation only)
- PR #15's docs-only commit 303a61f adds docs/V1_BRIDGE_ACCEPTANCE.md. It records the existing backend GET route /v1/sites/{siteId}/audit/history/{snapshotId}/export and identifies that V1's current generic bridge helper is JSON-only and its strict allowlist omits the new route.
- The V1 coordinator's next exact action is a dedicated server-only raw-CSV bridge/route, not reuse of the JSON helper: V1 client_scoped session with both view_dashboard and view_reports; confirm selected-workspace site membership; issue short-lived backend JWT with only seo:view; no fabricated merchant account claim; strict GET/no query/no redirect; stream-enforce 2 MB cap; preserve CSV bytes with safe attachment/private no-store/nosniff headers; add V1 route tests and negative A/B cross-tenant 404 tests. Existing backend CSV implementation/tests are already in PR #15; do not duplicate them. No V1 code or real token/session was changed or used.

### Exact owner/operator blockers and next actions
1. Owner / DNS administrator: decide the intended authoritative DNS provider; reconcile .ca parent delegation and child-zone NS. Preserve apex, www, MX, TXT, DKIM and unrelated records. Privately confirm the actual public IPv4 of the app-assigned vps1 before any SEO A record is written. Do not infer it from either candidate IP.
2. Owner / architecture coordinator: decide whether seo.takatak.ca is the API origin or a commercial global 301 to takatak.ca/seo. Current API release checks and V1 bridge reject redirects; no routing change until this decision is explicit.
3. Coolify operator: confirm app UUID fclefk1pcb8syvkwljmpmkka, actual vps1/vps2 public IP roles, running container/image SHA, hostname route, trusted TLS, external Auto Deploy exclusion, queue and rollback evidence. Before any eventual PR #14 workflow merge, verify external Coolify Auto Deploy cannot bypass its manual exact-SHA gate.
4. Database owner: identify the already-existing approved PostgreSQL/PostgREST target (no new paid service); provide independent backup/restore proof, migrations 0001–0005 state and effective service-role runtime permissions; resolve /ready. Optional migration 0006 requires separate approval and backup. Production core 0/14 and worker 0/49 catalog checks remain NOT TESTED, not failures.
5. TAKATAK V1 coordinator: implement the dedicated raw CSV bridge contract in docs/V1_BRIDGE_ACCEPTANCE.md, confirm the actual allowlist/method/permission mapping, then prove real signed tenant A/B isolation and authorized Search Console + Merchant OAuth/account mapping using existing approved test workspaces only.
6. Repository administrator / release operator: configure and verify main branch protection/required CI checks; reconcile stacked PR #15 onto current PR #14 and PR #16 onto current PR #15 only through normal review; explicitly authorize one exact SHA before any release.
- Google Drive remains DISABLED_BY_ADMIN, installation_policy NOT_AVAILABLE, installed=false; no Drive tools are available. No Drive write/readback or synchronization is claimed.
- No email, purchase/payment/order, secret-value access, DNS/Coolify/DB/V1 mutation, production SQL/migration/GRANT, merge, dispatch/rerun/deploy, real token/session use, scheduler activation, reset or disconnect occurred. Verdict: NO-GO / NOT LIVE / not 100%.


## 2026-12-14 03:20 EST — Queue verification cycle 1


- Repo checkpoint: `main=cc5a1751d93d166edc22555eb4eff62dfd79985b` (docs-only commit `[skip ci]`); current `main.protected=false`, protection disabled, required-check enforcement `off`, no required checks. The branch-protection endpoint was previously 403 for this integration; no governance mutation attempted.
- PR #14: OPEN/DRAFT/UNMERGED, head `ff401870d15dad487783c3e98f0274d76298f501`, base `main@62cd1921195890aa6a043354e07a89620d213c77`, mergeable=false; current branch comparison is 76 ahead / 7 behind latest main. No exact-head PR CI run returned for this head.
- PR #15: OPEN/DRAFT/UNMERGED, head `f53e4232efd43dd0c1777c74d577b567245fe68f`, base PR #14 at `402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f`, mergeable=true. Tested code checkpoint `b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d` passed CI #185 / `49230975468`; comparison from that tested checkpoint to the current head shows 22 commits and documentation-only changes (no source/test path changes). Do not report the untested documentation HEAD as a new exact-head CI run.
- PR #16: OPEN/DRAFT/UNMERGED, head `f814eb0ff64e965a61c5b9f922bbef962af83e12`, base PR #15 at older `566562133a024e57f5f7ad0b04ea4c9d3bff2604`, mergeable=true. Exact-head CI #189 / `49240699841` completed SUCCESS at 03:04:57 EST; all 10 substantive job steps passed: `npm run check`, shell syntax, release/queue regressions, disposable PostgreSQL tenant checks, disposable PostgREST integration, Docker build. PR #16 note records 156/156 Node tests and measurement-state round-trip. No production DB was tested.
- PR stack is not ready for integration: #15 still targets an earlier #14 base; #16 still targets an earlier #15 base. No rebase, merge, branch retarget, or production action was performed.
- Latest main deploy workflow records #185 / `49240592718` and #186 / `49240781605` are COMPLETED / SKIPPED on `main=cc5a1751d93d166edc22555eb4eff62dfd79985b`; they are not deployments. Latest actual production deployment still documented is #142 / `48828743347`, terminal FAILURE at the public-origin gate. No running release SHA is proved.
- Public web attempts in this pass for Google DNS A/AAAA and `seo.takatak.ca/health`, `/ready`, `/v1/sites` all returned the tool-level result `URL is not accessible via this tool`. This is not an authoritative DNS/HTTP/TLS response and is not evidence of either recovery or a fresh outage. Latest recorded resolver evidence remains historical recursive NXDOMAIN; detailed direct authoritative/SNI evidence remains PR #13 probe #11 (Dec 11): parent/child NS mismatch, authoritative NXDOMAIN, default Traefik certificate; diagnostic-only `/ready=503` on candidate 31.220.96.134. Do not infer current public state from inaccessible opens.
- Google Drive plugin discovery returned exact status `DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`. No Drive read/write tools are available; no synchronization/readback is claimed.
- No DNS/Coolify/database/V1 production mutation, secret access, deploy/rerun/dispatch, merge, live crawl/scheduler activation, email, purchase/payment/order, reset, sign-out or disconnect occurred. Release remains **NO-GO / NOT LIVE / not 100%**.


Queue (do not execute without the indicated owner/authority):
1. Repository admin: protect `main` with required CI contexts; re-read protection/ruleset after setting it.
2. PR maintainers: reconcile #15 onto current #14 and #16 onto current #15 using reviewed, non-destructive branch updates; do not merge any draft.
3. DNS owner + infrastructure owner: select authoritative provider, reconcile parent and child NS, privately confirm vps1's actual public IPv4, then separately authorize record/certificate/routing work. Preserve unrelated DNS records.
4. Database owner: resolve production `/ready` only against the existing approved database; provide backup/restore and migration/runtime-permission evidence. Optional migration 0006 remains separately gated.
5. V1 coordinator: implement dedicated raw-CSV bridge/allowlist and signed tenant A/B proof using approved test workspaces; do not reuse JSON-only helper.
6. Product owner/coordinator: decide and authorize JS-rendered auditing and any continuous scheduler before implementation/activation.
7. Google Drive: blocked by `DISABLED_BY_ADMIN / NOT_AVAILABLE`; do not claim sync until policy changes.

## 2026-12-14 — Successor verification cycle 2: PR ancestry and release workflow

Cycle 2 completed: exact PR heads, branch ancestry, workflow filters and main protection were rechecked after cycle 1. No code or infrastructure mutation was authorized. This is a documentation-only checkpoint ([skip ci]).

- Main at cycle start: 50fdc4fa73a5e795d712418dc366ac04093a6baf; cycle 1 note commit was read back successfully in all six continuity files. Its push-event workflow query returned no runs, consistent with [skip ci].
- PR #14: OPEN/DRAFT/UNMERGED, mergeable=false, HEAD ff401870d15dad487783c3e98f0274d76298f501, base main SHA 62cd1921195890aa6a043354e07a89620d213c77. Compare against current main: 76 commits ahead / 8 behind. Current exact-head workflow query returns no CI run.
- PR #15: OPEN/DRAFT/UNMERGED, HEAD f53e4232efd43dd0c1777c74d577b567245fe68f, base PR #14 old SHA 402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f, mergeable=true. No exact-head CI run. Tested code checkpoint b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d passed CI #185 / run 49230975468; delta to current head is 22 commits and contains only documentation files (including V1 handoff/approval records), no source/test changes. This is not a new exact-head CI result.
- PR #16: OPEN/DRAFT/UNMERGED, HEAD f814eb0ff64e965a61c5b9f922bbef962af83e12, base PR #15 older SHA 566562133a024e57f5f7ad0b04ea4c9d3bff2604, mergeable=true. Exact-head CI #189 / run 49240699841 remains completed SUCCESS; no later run on that exact SHA. It is the only current PR head with an exact passing CI.
- Main protection: protected=false, protection disabled, required-status enforcement off, no contexts/checks; rulesets?includes_parents=true returned an empty array. No protection write attempted; this integration previously returned 403 for the branch-protection endpoint. Admin action: configure required CI protection for main and verify by reading it back.
- Main deploy workflow only starts after completed successful CI where the original event is a push to main. Latest deploy #185 / 49240592718 and #186 / 49240781605 are completed/skipped on older main SHA cc5a1751d93d166edc22555eb4eff62dfd79985b. The documentation checkpoint uses [skip ci], so it does not trigger that production workflow. Last actual production deployment remains #142 / 48828743347 FAILURE; no served SHA is proved.
- Integration decision: do not rebase, retarget or merge stacked drafts without review. PR #15 needs reviewed reconciliation onto the then-current PR #14 head; PR #16 onto the then-current PR #15 head; final rebased heads need fresh CI.
- Release remains NO-GO / NOT LIVE. Current public opens did not yield DNS/HTTP/TLS evidence (tool-level inaccessible result); probe #11 is historical. Google Drive exact blocker remains DISABLED_BY_ADMIN / NOT_AVAILABLE, installed=false; no sync/readback possible. No email, purchase/payment/order, reset, secret access, DNS/Coolify/DB/V1 mutation, merge, rebase, dispatch, rerun or deployment.

Next independent check: inspect the diagnostic-only PR #13 workflow scope and visible public-probe history without launching any production workflow; record whether a newer public probe exists.


## 2026-12-14 02:34 EST — Successor verification cycle 3: fresh public DNS/SNI probe

Cycle 3 adds the newest independently observed public probe attempt. Source is the existing PR #13 diagnostic-only workflow; this is a re-run of workflow run #11 (ID 48832923642), attempt 9, not a new release run. The job is read-only: workflow trigger is pull_request only, permissions are contents:read, and steps perform DNS queries plus OpenSSL/curl GET checks. No production credentials/environment, DNS writes, Coolify API calls, or deployment action are present in that workflow. Job 151471896965 completed SUCCESS at 2026-12-14T07:34:12Z (02:34 EST), on PR #13 head e535b4e7ea00076eca9a579815330f5357255bae. A successful probe is only a successful measurement; its measured results are negative.

### Fresh public DNS evidence — 2026-12-14T07:34Z
- Public resolvers 8.8.8.8 and 1.1.1.1 each returned NXDOMAIN for seo.takatak.ca A, AAAA and CNAME. Direct queries to both parent-delegated authorities latte.ns.mochahost.com and mocha.ns.mochahost.com also returned authoritative NXDOMAIN for those SEO-host records. The zone SOA serial remains 2026121001.
- All four .ca parent authorities queried by this run (any.ca-servers.ca, c.ca-servers.ca, d.ca-servers.ca, j.ca-servers.ca) returned the parent NS delegation latte.ns.mochahost.com and mocha.ns.mochahost.com. Both delegated child-zone authorities returned apex NS records ns1.mysecurecloudhost.com, ns2.mysecurecloudhost.com, ns3.mysecurecloudhost.com, ns4.mysecurecloudhost.com. Parent/child delegation mismatch is freshly confirmed.
- The same public probe read apex takatak.ca A=31.220.96.134 and AAAA=2605:a144:2362:1936::1; coolify.takatak.ca A=209.145.49.63. These are DNS records only and do not prove either address is the app-assigned vps1 public IP.

### Fresh SNI/origin evidence — 2026-12-14T07:34Z
- Candidate 31.220.96.134 presented subject/issuer CN=TRAEFIK DEFAULT CERT. Strict verified-TLS GETs to /health, /ready and /v1/sites each returned HTTP 000. Only with certificate verification disabled for diagnostics, all three returned HTTP 503 and matched the generic Coolify default 503 page.
- Candidate 209.145.49.63 also presented CN=TRAEFIK DEFAULT CERT. Strict verified-TLS GETs to /health, /ready and /v1/sites each returned HTTP 000; insecure diagnostic GETs to all three returned the generic Coolify default 503 page (HTTP 503).
- This is newer and supersedes the prior historical candidate result in which 31.220.96.134 returned application-specific /health=200, /ready=503 and /v1/sites=401 with TLS verification disabled. Do not keep repeating that older app response as current state. Current probe shows the candidate routing serving generic 503 pages and no trusted certificate.
- The current public API certification remains 0/3. No app-served SHA, no successful trusted HTTPS route and no database readiness proof are established. At present /ready's 503 is a generic proxy/default page, not verified evidence of an application-layer DB-only failure.

### Workflow/deployment cross-check
- Run #11 attempt 9 completed SUCCESS as a public-only diagnostic, not a production deployment. Latest main deployment record still #186 / 49240781605, COMPLETED / SKIPPED on old main SHA cc5a1751d93d166edc22555eb4eff62dfd79985b. The current main documentation checkpoints carry [skip ci] and do not trigger the main-push deploy workflow. Last actual production deployment still documented is #142 / 48828743347, terminal FAILURE; no new deployment or served SHA is proved.
- Main at cycle start was 5d925b1fb8c842ff9ea28a5382d1a83335961e67. Main remains unprotected with enforcement off and no required checks; no protection write attempted. PRs #14/#15/#16 remain open drafts and stacked; keep integration/review gates unchanged.

### Exact independent next actions and ownership
1. DNS owner: select intended authority and reconcile .ca parent NS with child apex NS. Preserve all unrelated apex/www/MX/TXT/DKIM records; do not publish an SEO A record until infrastructure owner privately confirms the actual vps1 public IPv4.
2. Coolify/infrastructure owner: confirm actual public IP and server assignment for vps1 and vps2, deployed image SHA, host/domain routing, trusted certificate for seo.takatak.ca and external Auto Deploy exclusion. Current root/coolify DNS A records are not adequate proof of vps1 mapping.
3. Architecture owner: decide whether seo.takatak.ca is to host API routes or be a global 301 to takatak.ca/seo; no redirect/routing change without that decision.
4. Database owner: after the route reaches the intended application on trusted TLS, retest /ready against the existing approved database; today's generic proxy 503 cannot certify PostgreSQL readiness either way.
5. V1 coordinator: complete the separately documented raw CSV bridge, allowlist/permission contract, signed tenant A/B and approved Search Console/Merchant OAuth evidence; do not duplicate that owned work here.
6. Repository administrator: configure and verify main required CI protection. PR maintainers: review/reconcile stacked bases #15→current #14 and #16→current #15 with fresh CI on final heads; do not merge drafts here.
7. Product owner/coordinator: explicitly approve JS-rendered audit scope and continuous scheduler before any implementation/activation.
8. Google Drive: exact blocker remains DISABLED_BY_ADMIN / installation_policy=NOT_AVAILABLE / installed=false; no Drive sync or readback possible in this session.

No DNS/Coolify/database/V1 production mutation, secret inspection, new production deployment/dispatch/rerun, PR merge/rebase/retarget, scheduler activation, email, purchase/payment/order, reset, logout or disconnect. Gate remains **NO-GO / NOT LIVE / not 100%**.

## 2026-12-14 04:53 EST — SEO successor continuation

Scope: continue the independent SEOTAKATAK SEO engine/API project without duplicating completed work. This is a documentation-only checkpoint; no application code, tests, branches, PR heads, CI runs, production configuration or external services were changed in this pass.

Repository and PR state re-read:
- Main: `bfceffd49404c5c574b280c809a861bd7e0dbff1` (documentation-only checkpoint from 03:27 EST; branch protection remains disabled, required status checks are off).
- PR #13: OPEN/DRAFT/UNMERGED, read-only public DNS/SNI diagnostic workflow only.
- PR #14: OPEN/DRAFT/UNMERGED, head `ff401870d15dad487783c3e98f0274d76298f501`; exact-head CI/status absent. Last code checkpoint `766b5a7259b93654dcbdd7a00d9d7b40bd2076de`, CI #184 / run 49221371953 SUCCESS; the later current head is not certified by that earlier run. Compare main→PR14: 76 ahead / 10 behind, diverged; GitHub reports non-mergeable/dirty.
- PR #15: OPEN/DRAFT/UNMERGED, head `f53e4232efd43dd0c1777c74d577b567245fe68f`; exact-head CI/status absent. Last code checkpoint `b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d`, CI #185 / run 49230975468 SUCCESS (153/153 Node tests plus disposable PostgreSQL/PostgREST tenant checks and Docker build). Current PR15 is based on the older PR14 branch SHA `402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f`; compare PR14→PR15: 34 ahead / 2 behind, diverged.
- PR #16: OPEN/DRAFT/UNMERGED, head `f814eb0ff64e965a61c5b9f922bbef962af83e12`, based on older PR15 SHA `566562133a024e57f5f7ad0b04ea4c9d3bff2604`. Compare current PR15→PR16: 7 ahead / 21 behind, diverged. GitHub PR metadata says mergeable, but the commit comparison shows the stack is not aligned; do not rebase, retarget or merge automatically.
- PR #16 exact-head CI #189 / run 49240699841 COMPLETED/SUCCESS: 156/156 Node tests; disposable PostgreSQL catalog 14/14; disposable PostgREST signed tenant A/B isolation and anonymous denial; Docker build PASS. The two P1 audit-quality gaps (per-URL skip reasons and per-check measured/unknown states) are already implemented and verified. Do not duplicate this work.
- Combined commit-status contexts were empty for the current PR14/15/16 heads; only PR16 has the exact-head workflow run above. Earlier code-checkpoint successes must not be transferred to later docs-only heads.

Latest bounded public verification:
- At 04:53 EST, direct web reads of `https://seo.takatak.ca/health`, `/ready`, `/v1/sites` and `https://takatak.ca/seo` were inaccessible at the retrieval-tool layer. No new HTTP status, DNS answer, TLS certificate, response body or served SHA was obtained. This is inconclusive and is not a new 503/NXDOMAIN measurement.
- Latest usable external diagnostic remains PR #13 public probe #11, run 48832923642 (attempt 9, 03:47 EST): recursive and authoritative NXDOMAIN for seo A/AAAA/CNAME; .ca parent delegation uses MochaHost nameservers while the child apex advertises MySecureCloudHost nameservers; both candidate IPs presented the Traefik default certificate; strict TLS failed (HTTP 000), and insecure diagnostics returned the generic Coolify default 503 page. No application route or served SHA was established. SEO API certification remains 0/3.
- The latest SEOTAKATAK Drive handoff was read successfully in this session (document 1P5GAckYDjLu3jZD7-RxhyW80i1II1CmglYBv7KcvZNw; its prior entry is 03:47–03:48 EST). This corrects older GitHub notes claiming Drive was unavailable in the current session.

Exact blockers and next safe actions:
1. DNS owner: choose the intended authoritative provider and reconcile .ca parent delegation with child-zone NS. Preserve apex, www, MX, TXT, DKIM and unrelated records. Do not publish an SEO A record until infrastructure privately confirms the actual public IPv4 assigned to the SEO app's vps1.
2. Infrastructure/Coolify owner: provide an existing read-only session to confirm vps1/vps2 mapping, app UUID, actual running image SHA, hostname routing, trusted TLS, deployment queue, rollback and external Auto Deploy exclusion.
3. Architecture owner: decide whether `seo.takatak.ca` is the API origin or a global 301 to `takatak.ca/seo`; no routing change without that decision.
4. Database owner: identify the already-approved PostgreSQL/PostgREST target and provide backup/restore evidence; authorize read-only verification of migrations 0001–0005 and runtime grants. No production SQL, migration or GRANT is authorized. Migration 0006 remains separately approval-gated.
5. TAKATAK V1 coordinator: separately approve and complete the raw-CSV bridge contract, real signed tenant A/B isolation and authorized Search Console/Merchant OAuth evidence. Backend CSV code is already present in PR #15; do not duplicate it or alter V1 without coordinator approval.
6. Repository administrator/PR maintainers: enable required main branch protection and reconcile the stacked PR bases #15→current #14 and #16→current #15 through normal review, then obtain fresh CI on final heads. No automatic rebase, retarget or merge.
7. Product owner/coordinator: explicitly approve JavaScript-rendered auditing and continuous scheduler scope before implementation or activation.

Disposition: NO-GO / NOT LIVE / not 100%. The remaining feature work is owner/coordinator-gated; no safe unblocked implementation was identified after confirming PR16's two P1s are complete and the V1 bridge is already separately owned. Do not treat the Coolify 503 as a reason to stop source work in general, but do not bypass the explicit DNS, infrastructure, database, V1 or product approvals. No DNS/Coolify/database/V1 mutation, secret inspection, merge/rebase/retarget, production deployment/dispatch/rerun, live crawl/scheduler activation, email/external send, purchase/payment, reset, logout or disconnect was performed.


## 2026-12-14 08:08 EST — SEO next actions (owner-gated)

1. DNS owner: reconcile parent/child NS and confirm actual vps1 public IP before any SEO A record.
2. Coolify operator: verify vps1/vps2, app UUID, served image SHA, host routing, trusted TLS, external Auto Deploy exclusion and `SOURCE_COMMIT` build arg.
3. DB owner: identify approved PostgreSQL/PostgREST target, backup/restore and authorize read-only core catalog checks; migration 0006/retention remain separately gated.
4. Product/architecture owner: decide API-origin versus redirect and approve JS-rendered audit plus continuous scheduler scope.
5. V1 coordinator: finish PR #619 review and prove signed tenant A/B and Search Console/Merchant mapping.
6. GitHub admin: enable required CI protection for main (currently false; protection API 403).

Do not duplicate PR #15 CSV, PR #16 skip/measurement evidence or PR #17 static JSON-LD integration. No production mutation or deployment until exact owner gates pass. Full checkpoint: [2026-12-14-0808-seotakatak-successor.md](docs/checkpoints/2026-12-14-0808-seotakatak-successor.md).


## 2026-12-14 08:18 EST — SEO post-sync follow-up

- Keep PR #17 in Draft. Its exact-head CI remains green, but it is now 2 ahead / 1 behind main after the docs-only canonical checkpoint; reconcile base only through normal review/owner direction. No rebase or merge performed.
- Continue to require DNS/vps1, Coolify/TLS/SOURCE_COMMIT, approved DB/backup, V1 tenant/OAuth, main branch protection and product approval for JS rendering/scheduler before release.
- Do not repeat PR #15 CSV, PR #16 skip/measurement or PR #17 JSON-LD work.


## 2026-12-14 08:22 EST — SEO handoff queue

- Preserve PR #17 Draft; it is 2 ahead / 3 behind main after documentation-only checkpoints. Reconcile only through normal owner review; no rebase/merge now.
- Obtain DNS delegation/vps1 confirmation, Coolify host/TLS/SOURCE_COMMIT proof, approved DB/backup and production catalog access, API-vs-redirect decision, V1 coordinator acceptance, main CI protection and product approval for JS audit/scheduler.
- Do not duplicate completed CSV, skip-reason, per-rule measurement or static JSON-LD work.

## 2026-12-14 08:37 EST — next owner actions
1. DNS owner: choose authority, reconcile parent/child NS and confirm actual SEO app IPv4.
2. Architecture owner: choose API origin vs global redirect to takatak.ca/seo.
3. Coolify owner: read-only app/routing/TLS/image confirmation and SOURCE_COMMIT build availability.
4. DB owner: identify approved PostgreSQL/PostgREST, backup/restore, authorize catalog and migrations.
5. V1 coordinator: raw-CSV and real signed tenant A/B + Search Console/Merchant acceptance.
6. GitHub admin: main protection/required CI; coordinate diverged PR review.
7. Product owner: approve JS audit and scheduler scope.
Do not duplicate PR15 CSV, PR16 skip/measurement evidence or PR17 static JSON-LD. No release action until these gates pass. [Checkpoint](checkpoints/2026-12-14-0837-seotakatak-live-recheck.md).


# SEOTAKATAK — 2026-12-14 08:55 EST — candidate qualification continuation

## Current baseline
- Latest main before this checkpoint: da05f63ec9cb68250f64fe0b9f52ee0750338bcd.
- Previous PR #17 candidate HEAD: e2dff17e300a3b0920f8fa8cb6356f38f75534e1; PR #17 remains Draft and unmerged.
- Main's four commits after 4c233d8301272a8fa4faf44645158a1789cfecc2 are documentation-only; exact changed files are retained from main. Candidate code changes do not overlap any main code changes.
- The candidate branch is re-based onto latest main using a single-parent commit. This updates only the PR branch; it does not merge the PR into main and does not deploy.

## New independent code-quality correction
- Static JSON-LD type collection now requires namespace provenance. Absolute schema.org type IRIs are accepted directly; bare types, prefixes and aliases require an inline schema.org context, @vocab, prefix or term mapping.
- Unknown remote contexts are not fetched and cannot silently classify arbitrary terms as schema.org. Context inheritance is scoped to each nested JSON-LD node. Explicit @prefix:false is respected. Foreign ports and ambiguous contexts fail closed to unknown.
- Local isolated Node parser harness: 10/10 cases PASS, covering schema context, inline vocab/prefix/alias, unknown remote context, absolute IRI, foreign ports, nested scope and standard context URL.
- This is not the full project CI. Exact-head GitHub Actions for the new HEAD is pending; the prior 163/163 CI #191 applies only to bda86ae887848d656a991765c588906458b2bedb.

## Fresh public evidence
- PR #13 diagnostic run 48832923642, attempt 14, job 151688276873, completed 2026-12-14 13:40:51Z (08:40:51 EST).
- seo.takatak.ca A/AAAA/CNAME returns NXDOMAIN via local and public resolvers; both parent-delegated authorities (latte/mocha.ns.mochahost.com) return NXDOMAIN for the API hostname. Parent .ca delegation remains MochaHost while child apex NS remains ns1–ns4.mysecurecloudhost.com; SOA serial 2026121001.
- Candidate IPs 31.220.96.134 and 209.145.49.63 both present TRAEFIK DEFAULT CERT with only randomized *.traefik.default SANs. Strict HTTPS /health, /ready and /v1/sites = HTTP 000 on both; explicitly insecure diagnostic GETs = generic Coolify HTTP 503 on all six routes. No SEO app SHA, route, trusted TLS or DB readiness proven.
- Separate main checkpoint 08:37 EST records takatak.ca/seo fetch-level HTTP 503. This is not API readiness.

## Remaining blockers
1. DNS owner chooses authoritative provider and reconciles parent/child NS; privately confirms actual SEO app IPv4 before any SEO A record.
2. Architecture owner decides API origin versus redirect to takatak.ca/seo.
3. Coolify owner provides read-only access to app/server mapping, image SHA, route, trusted TLS, external Auto Deploy exclusion and build-time SOURCE_COMMIT setting.
4. DB owner identifies approved PostgreSQL/PostgREST, backup/restore and read-only migration/grant proof; no production SQL or migration.
5. V1 coordinator accepts raw CSV bridge, real signed tenant A/B, Search Console/Merchant OAuth.
6. Repository admin enables main protection; candidate stays Draft.
7. Product owner approves JavaScript-rendered audits and scheduler before implementation/activation.

NO-GO / NOT LIVE. No merge, deployment, purchase, payment, email/external send, reset, logout, DNS/Coolify/DB/V1 production mutation, live crawl or scheduler. inntime.ca untouched.
