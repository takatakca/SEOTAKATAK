# SEOTAKATAK — public DNS/TLS/origin and V1 route coverage checkpoint

**Checked:** 2026-12-14  
**Latest read-only probe:** run [48832923642](https://github.com/takatakca/SEOTAKATAK/actions/runs/48832923642), attempt 15, job [151693405694](https://github.com/takatakca/SEOTAKATAK/actions/runs/48832923642/job/151693405694), completed SUCCESS at 2026-12-14T13:48:29Z.  
**SEO main:** `da05f63ec9cb68250f64fe0b9f52ee0750338bcd`.  
**Status:** **NO-GO / NOT LIVE**. This note is diagnostic evidence, not an attestation of a release.

## 1. Exact current public DNS evidence

The diagnostic workflow is pull_request-only, `permissions: contents: read`, with public DNS lookups and direct TLS/SNI GET requests only. It does not attach a production environment, consume secrets, change DNS, mutate Coolify/database, or deploy.

At 12:44:06–12:44:09 UTC:
- Local resolver `127.0.0.53`, Google Public DNS `8.8.8.8`, and Cloudflare `1.1.1.1` all returned `NXDOMAIN` for `seo.takatak.ca` A, AAAA and CNAME.
- All four queried .ca parent authorities (`any.ca-servers.ca`, `c.ca-servers.ca`, `d.ca-servers.ca`, `j.ca-servers.ca`) returned the same parent delegation: `latte.ns.mochahost.com` and `mocha.ns.mochahost.com`.
- Both delegated child authorities, queried directly, report the zone NS set `ns1.mysecurecloudhost.com`, `ns2.mysecurecloudhost.com`, `ns3.mysecurecloudhost.com`, `ns4.mysecurecloudhost.com`. Their SOA MNAME remains `ns1.mysecurecloudhost.com`; serial remains `2026121001`.
- Both delegated authorities `latte.ns.mochahost.com` and `mocha.ns.mochahost.com` directly return authoritative `NXDOMAIN` for `seo.takatak.ca` A, AAAA and CNAME.

**Finding:** the parent/child delegation is inconsistent, and the requested SEO hostname does not exist in the authoritative zone. This is not just a stale recursive-cache observation.

The same check observed:
- `takatak.ca A 31.220.96.134`
- `takatak.ca AAAA 2605:a144:2362:1936::1`
- `coolify.takatak.ca A 209.145.49.63`

These are public apex/Coolify DNS answers only. They do **not** prove which IP is the intended public IP of the SEO app's Coolify host (vps1); do not simply copy one into `seo A`.

## 2. TLS and origin route evidence — two candidate IPs

Direct SNI used host `seo.takatak.ca` and candidates `31.220.96.134` and `209.145.49.63`.

| Candidate | Certificate identity | Strict HTTPS GETs | Insecure diagnostic GETs |
|---|---|---|---|
| `31.220.96.134` | subject/issuer `CN=TRAEFIK DEFAULT CERT`; SAN only a generated `.traefik.default` name; validity 2026-12-13T22:32:25Z–2027-12-13T22:32:25Z | `/health`, `/ready`, `/v1/sites` = HTTP 000 | all three = 503, generic Coolify default page, not JSON |
| `209.145.49.63` | subject/issuer `CN=TRAEFIK DEFAULT CERT`; SAN only a different generated `.traefik.default` name; validity 2026-12-14T12:17:55Z–2027-12-14T12:17:55Z | `/health`, `/ready`, `/v1/sites` = HTTP 000 | all three = 503, generic Coolify default page, not JSON |

**Interpretation:** the TLS handshake succeeds, but hostname verification fails; the strict clients correctly return HTTP 000. The bypassed diagnostic GETs reach the generic Coolify 503 page. They do not reach the SEO application. Thus the actual SEO `/health`, `/ready` and `/v1/sites` application responses are **not obtained**.

## 3. Latest GitHub backend state

| Item | Exact state on 2026-12-14 | What it does / release meaning |
|---|---|---|
| SEO main | `4c233d8301272a8fa4faf44645158a1789cfecc2` | Latest branch head seen in this pass. |
| PR #13 | OPEN / DRAFT; head `230894f407f4c6f876cbd001129098d3c3f2fa09`; base `43887a525da6fb0992a701e3cbbc28d7baeaae51`; mergeable=false | Public-only DNS/SNI diagnostic branch; stale base; do not merge it as a release. |
| PR #14 | OPEN / DRAFT; head `cf087a56d2a4883bef9238b30caf327ece9c1b5e`; base `62cd1921195890aa6a043354e07a89620d213c77`; mergeable=false | Release qualification/JWT hardening; latest head is not certified live. |
| PR #15 | OPEN / DRAFT; head `f53e4232efd43dd0c1777c74d577b567245fe68f`; base `402b6ffd3834cf00bf8729d431fb7ab0fc0a3b6f`; mergeable=false | Stored audit-snapshot CSV export. This exact head has no PR CI run in the lookup. Earlier run #185 passed for a different head `b9a9a42e6ef0c0396b7090cc95d64bbb4fcd600d`; do not transfer that CI result. PR #15 is stacked on an older PR #14 base and requires safe resynchronization before review. |
| PR #16 | OPEN / DRAFT; head `f814eb0ff64e965a61c5b9f922bbef962af83e12`; base `566562133a024e57f5f7ad0b04ea4c9d3bff2604`; mergeable=true | Exact CI run #189 / `49240699841` succeeded for this head; it remains a stacked draft, not a release. |
| Production deploy #188 | run `49280251831`, main SHA `4c233d8301272a8fa4faf44645158a1789cfecc2`, conclusion **SKIPPED** | No production deployment proof. |

The backend CSV/history feature and optional migration 0006 remain on draft branches. The `SEO_AUDIT_HISTORY_ENABLED` flag defaults false. Nothing in this pass applied a migration or enabled history.

## 4. TAKATAK V1 bridge implementation status

V1 PR [#619](https://github.com/takatakca/takatak-v1/pull/619) is OPEN / DRAFT, branch `feat/seotakatak-snapshot-csv-bridge-20261214`, exact head `71891a45f8d4ffae039f26fb0f92a201abd0998a`, based on V1 main `d807861abd15748d081d37f6f33cae568382ae65`. Its full V1 CI run `49288550238` is IN_PROGRESS at this checkpoint; no exact-head pass is claimed. It adds a read-only tenant-scoped snapshot list and private CSV download, exact path validation, current selected workspace membership check, `view_dashboard` + `view_reports`, redirects refused, `text/csv` validation, no-store, 7-second deadline and 2,000,000-byte streaming bound. It does not crawl, create snapshots, change retention or write data.

### Backend endpoint inventory and V1 bridge coverage

| Backend endpoint family | Scope / purpose | V1 state |
|---|---|---|
| `GET /health`, `GET /ready` | Public liveness/readiness; readiness checks DB/config/schema. | Infrastructure gate only; not a customer dashboard proxy. Neither app response reached over trusted HTTPS. |
| `GET/POST /v1/sites`, `GET /v1/sites/:siteId`, `DELETE /v1/sites/:siteId` | Tenant portfolio, create/read and confirmed single-site deletion. | Existing V1 portfolio bridge/UI. |
| `GET /verification`, `POST /verification/start`, `POST /verification/check` under a site | DNS TXT ownership proof. | Existing manager-only V1 UI/actions. This challenge does not repair the API hostname A/NS/TLS. |
| `GET /summary`, `GET /opportunities`, `GET /opportunities.csv` | Sampled metrics, opportunity rows, keyword CSV. | Existing V1 bridge and routes. |
| `POST /opportunities/import` | Search Console ingestion; separate signed `seo:import`. | Existing server-side V1 importer tied to a same-workspace verified property. |
| `GET/POST /prospects`, `PATCH /prospects/:id/status` | Editorial prospect tracking. | Existing V1 bridge and UI; not independent earned-backlink proof. |
| `GET/POST /briefs`, `PATCH /briefs/:id/review` | Draft content briefs and one-time human review. | Existing V1 bridge/UI; approval is not CMS publication. |
| `GET /workspace/export`, `GET /workspace/deletion-receipts`, `GET /sites/:siteId/export` | Tenant exports and operational deletion receipts. | Existing V1 JSON bridge/routes. |
| `GET /opportunity-insights` | Sampled weighted-CTR insights. | Backend route exists; no V1 bridge/UI yet. |
| `POST /audit/technical`, `POST /audit/pages`, `POST /audit/pages/export` | Technical/page audit observations and CSV findings; DNS proof + `seo:manage`. | Backend routes exist; no V1 bridge/UI yet. Caller-supplied pages are not independent crawl proof. |
| `POST /backlinks/verify-observation`, `POST /backlinks/verify` | Observation checks or bounded independent source URL fetch; DNS proof + `seo:manage`. | Backend routes exist; no V1 bridge/UI yet. |
| `POST /merchant/inspect`, `POST /merchant/diagnostics` | Merchant API read checks, dedicated `seo:import` scope and server-side OAuth binding. | Backend routes exist; V1 merchant-account mapping/OAuth is not connected. |
| `GET/POST /audit/policy`, `GET/POST /audit/history`, `GET /audit/history/:snapshotId` | Optional retention consent/policy, manual capture/list and detail/comparison. | PR #619 adds a list reader only. Policy writes, capture and detail/comparison remain unbridged. |
| `GET /audit/history/:snapshotId/export` | Export an existing stored active snapshot CSV. | PR #619 adds a dedicated V1 reader/download path, draft only; backend PR #15 is also draft. |

## 5. Exact remaining release gates

1. **DNS authority / owner:** identify the intended authoritative provider and reconcile the .ca parent delegation with the child-zone NS set without disturbing apex, www, MX, SPF, DKIM or other records. The authoritative source for writes is not established by the current probe.
2. **Infrastructure operator:** identify the actual public IPv4 assigned to the SEO app on the intended Coolify server (vps1), not by inference from apex or `coolify.takatak.ca`; bind `seo.takatak.ca` to the correct Coolify application/router.
3. **TLS / origin:** issue and verify a trusted hostname-matching certificate; ensure Traefik routes the host to the SEO container and not the generic fallback.
4. **Application / database:** obtain trusted HTTPS `/health=200`, `/ready=200`, and anonymous `/v1/sites=401`. `/ready` must prove the approved Postgres/PostgREST schema and migrations 0001–0005. No current app readiness response exists.
5. **Optional history:** separately approve and apply migration 0006 only after independent backup/restore and retention-policy approval; only then may `SEO_AUDIT_HISTORY_ENABLED` be enabled. Scheduler/crawl cadence is not configured and must not be activated implicitly.
6. **Backend code:** safely resynchronize PR #15 onto the current PR #14 branch, preserve overlapping `src/audit-page-set.mjs` changes, rerun exact-head CI, get coordinator review and a separately authorized deployment. PR #15 currently has no CI run for its exact HEAD.
7. **V1 code:** finish exact-head CI for #619; obtain coordinator review; release V1 and backend in compatible order. Then verify exact served SHAs and tenant-A success / tenant-B denial / anonymous denial / CSV type and size limits using approved test identities.
8. **Remaining functionality:** the route families listed above as unbridged still need scoped V1 integration and acceptance before claiming complete product integration. Merchant diagnostics require owner-controlled merchant OAuth/account binding.

## 6. Workspace and action limits

- In this session, Plugin Management reports Google Drive `DISABLED_BY_ADMIN / NOT_AVAILABLE / installed=false`, no Drive action is available in the tool list, and the Library SEO search returned no matching Drive file. I therefore could not read or write the Drive note from this session. A separate PR #14 comment `7697195025` at 2026-12-14T11:26:29Z reports that another pass appended to and read back the Drive journal; that is evidence of work in another session, not proof of current availability here. Preserve that distinction and do not claim the Drive mirror is globally untouched or currently synchronized without a fresh accessible readback.
- The global agent board `foodhubca#105` rejected a claim comment with HTTP 403 because commenting is disabled after 2,500 comments. The failure is recorded; no posted comment is claimed.
- No DNS, Coolify, PostgreSQL, migration, production app, secret, customer account, payment, purchase, email, reset or sign-out action was performed.

**Disposition:** continue only branch/PR work and read-only probes. Current production remains **NO-GO / NOT LIVE**.


## 7. Public product-positioning cross-check (not infrastructure evidence)

A current web-search result for `https://takatak.ca/seo` was crawled last month and says:
- Site audit, speed/Core Web Vitals and 15 free tools are labeled Live.
- The owned-site portfolio, Search Console opportunities and exports are labeled Early access.
- Backlinks are Planned; AI citation/ranking and related features require a connected data source.
- The public `/free-tools` listing separately distinguishes free/local tools from provider-backed checks requiring a verified data connection.

This is a dated search-index snapshot, not a fresh browser/origin response and not proof of today's execution. Direct opens of `/seo`, `seo.takatak.ca/health` and `seo.takatak.ca/ready` were inaccessible at the web retrieval layer; that tool-level failure is not itself an HTTP status. These marketing labels are consistent with leaving portfolio/export/history and provider-backed routes as early-access or connection-gated until real signed tenant and server proofs exist. The GitHub-hosted DNS/SNI probe remains the only current origin-level evidence in this checkpoint.


## 5. Latest continuation refresh — 2026-12-14 13:58 UTC

This section supersedes the earlier current-state table above wherever current SHAs, probe attempt, PR states or workflow IDs differ.

- Latest public probe is run 48832923642, attempt 15, job 151693405694, SUCCESS. Fresh log observations at 13:48:24–13:48:27 UTC repeat NXDOMAIN for `seo.takatak.ca` on local/Google/Cloudflare resolvers and authoritative NXDOMAIN on both currently delegated MochaHost servers. All four .ca parents continue delegating to latte/mocha; the child's NS set served by those authorities remains ns1–ns4.mysecurecloudhost.com (serial 2026121001).
- Both candidates still serve `CN=TRAEFIK DEFAULT CERT`; strict HTTPS /health, /ready and /v1/sites = HTTP 000; insecure diagnostic = generic Coolify HTTP 503. The app itself is not reached and its /ready remains uncertified.
- Backend main is now `da05f63ec9cb68250f64fe0b9f52ee0750338bcd`, docs-only [skip ci]. Deploy #189 / run 49303169513 is SKIPPED; no production action occurred.
- New PR #17 is open/draft/unmerged, head `0b09472c3e85ce727d8e1f533854bba479358958`, base main `da05f63ec9cb68250f64fe0b9f52ee0750338bcd`. Exact CI run 49303071200 SUCCESS, 11 substantive check steps including tenant isolation/PostgREST/Docker image verification. Code CI is not production deployment.
- PR #14 head `c56b96062531f755ba588d785eb7262688bd4237` and PR #15 head `f7a06953ce855bb2f7e0106ed8b2902f96faaf2b` have no exact-head pull_request runs. PR #16 head `f814eb0ff64e965a61c5b9f922bbef962af83e12` retains exact-head CI success #49240699841.
- V1 main advanced to `56572deb9a49ba5e8f80492d37b7fb07d383f3af`; PR #619 remains draft/unmerged at `8ab15de469b250bd05ab8256e4a355184bfd3498`, base `d807861abd15748d081d37f6f33cae568382ae65`, CI #49289635447 SUCCESS (147/147). A source-aware base synchronization is required before review.
- Google Drive is currently not installed and `DISABLED_BY_ADMIN / NOT_AVAILABLE`; no Drive sync was possible in this session. Prior separate-session Drive journal activity is reported but not independently verified here.
- Gate: **NO-GO / NOT LIVE**. Outstanding owner prerequisites are DNS authority reconciliation and confirmed vps1 IP, Coolify routing + trusted TLS, real /health and /ready, DB readiness, intended public origin decision, PR review + V1 base synchronization, Search Console/Merchant OAuth and tenant-isolation proof, then optional migration approval. No DNS/Coolify/DB writes, migration, merge, deployment, email or purchase was done.


## 2026-12-14 17:48 UTC — access/tool boundary and diagnostic PR branch state

- PR #13 remains OPEN / DRAFT / UNMERGED. After these documentation updates its branch head is `b9aeacc5db437e191c2a76fc9094188180f33434`; its base SHA is `43887a525da6fb0992a701e3cbbc28d7baeaae51`, behind current backend main `da05f63ec9cb68250f64fe0b9f52ee0750338bcd`. It remains a public-only diagnostic PR, not a deployable product release.
- A connected-browser retry failed because this session lacks the originating browser context. Plugin discovery found no Coolify integration and no suitable DNS-hosting integration. No authenticated Coolify/DNS console is available here.
- These access limits do not alter the latest public evidence: DNS NXDOMAIN/NS mismatch and invalid default TLS remain independently verified by probe attempt 15. No production write was attempted.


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


## 2026-12-14 22:51 UTC — fresh DNS/TLS attempt 16 and Coolify public-readiness attempt 7

### 1. Re-read before work
- Read current GitHub project notes first: `WORKLOG.md`, `docs/checkpoints/2026-12-14-1244-public-dns-tls-and-route-coverage.md`, `docs/LIVE_RELEASE_GATE.md`, `docs/PROJECT_STATUS.md`, `docs/AGENT_HANDOFF.md`, and `docs/DEPLOYMENT.md` on branch `agent/seotakatak-coolify-deployment-detail-readonly-20261211`.
- Searched the Library for `SEOTAKATAK`, `seo.takatak.ca`, and the TAKATAK SEO deployment notes (including a second search page). A general `takatak-ca-live-audit` note exists, but no dedicated SEO deployment note was found. Library search is not a Google Drive read.
- Google Drive exact state rechecked: plugin search returns `status=DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`; permission lookup says `status=not_installed`. No Drive tool is exposed in this session. **No Drive update/read-back is claimed.**

### 2. Fresh SEO DNS/TLS/API probe — attempt 16
- Existing public-only diagnostic [run 48832923642](https://github.com/takatakca/SEOTAKATAK/actions/runs/48832923642), **attempt 16**, job [152091843052](https://github.com/takatakca/SEOTAKATAK/actions/runs/48832923642/job/152091843052), completed SUCCESS at 2026-12-14T22:48:47Z (17:48 EST). The job remains public DNS, SNI/certificate inspection and HTTPS GET only; no secrets, writes, environment attachment or deployment.
- Local, Google Public DNS (8.8.8.8) and Cloudflare (1.1.1.1) still return NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME.
- Current recursive zone NS answer is `ns1`, `ns2`, `ns3`, `ns4.mysecurecloudhost.com`. The four queried .ca parent authorities still return delegation to `latte.ns.mochahost.com` and `mocha.ns.mochahost.com`. Direct queries to the MySecureCloudHost child authorities report the `ns1–ns4.mysecurecloudhost.com` child NS set (SOA serial `2026121001`) and authoritative NXDOMAIN for `seo.takatak.ca` A/AAAA/CNAME. **Parent/child NS mismatch remains unresolved.**
- Both candidate SNI endpoints still present `CN=TRAEFIK DEFAULT CERT` and generated SAN names ending `.traefik.default`. Strict certificate-validated HTTPS GETs to `/health`, `/ready`, and `/v1/sites` remain HTTP 000.
- Important new diagnostic distinction when TLS verification was explicitly bypassed with the job's `--insecure` option:
  - Candidate `31.220.96.134`: `/health` = HTTP 200, JSON safe fields `ok=true`, `service=seotakatak`, `status=ok` (`database=null`, `schema=null`); `/ready` = HTTP 503, not the generic Coolify fallback page (the safe fields printed by the probe are null, so the cause is not identified); `/v1/sites` = HTTP 401, indicating an unauthenticated protected response. This is an application-like response obtained only by manually forcing the candidate IP and bypassing invalid TLS. It is **not** trusted public-domain production proof.
  - Candidate `209.145.49.63`: `/health`, `/ready`, and `/v1/sites` all return the generic Coolify default page HTTP 503 in the insecure-only diagnostic.
- Interpretation: there is now a stronger indication that `31.220.96.134` hosts the SEO service response when manually forced, but DNS still does not resolve the hostname, TLS identity is wrong, and readiness returns 503. Do not publish this IP as an A record or treat the endpoint as live without owner-confirmed host mapping and trusted TLS.

### 3. Fresh public Coolify/lab GET recheck — attempt 7
- The read-only script `scripts/ops/lab-public-readiness.mjs` was reviewed before re-run. It restricts HTTP probes to four literal HTTPS URLs and uses GET only: TAKATAK readiness, Coolify root, Coolify health and Coolify login. It does not request a login, read credentials or mutate state.
- V1 public readiness run [49279064887](https://github.com/takatakca/takatak-v1/actions/runs/49279064887), **attempt 7**, job [152092888665](https://github.com/takatakca/takatak-v1/actions/runs/49279064887/job/152092888665), completed FAILURE at 2026-12-14T22:50:33Z (17:50 EST). The failure is the separate `lab.takatak.ca` runtime, not the TAKATAK marketing `/seo` page:
  - `takatak.ca/api/health/ready` = HTTP 200.
  - `coolify.takatak.ca` has valid, hostname-authorized TLS; public root GET = HTTP 401, `/api/v1/health` = HTTP 200, `/login` = HTTP 200.
  - `lab.takatak.ca` resolves to `31.220.96.134`, has valid TLS, but `/` and `/health` return the same 3492-byte generic Coolify fallback HTTP 503; `/api/models` is also HTTP 503. That is why this lab readiness job fails.
- This proves the **public Coolify health endpoint is responding**, but not an authenticated read-only console session or deployment record. The connected-browser retry still returns exactly: `Browser access requires the originating browser context. Open ChatGPT in the browser with the connected extension and try again.` Plugin discovery finds no Coolify integration. No authenticated Coolify UI/API access was available; no credentials or secrets were inspected.
- The paired browser job is marked SUCCESS, but this attempt re-ran only the lab-readiness job; do not claim the 34-page smoke test was re-run in attempt 7.

### 4. Public marketing page
- Fresh web retrieval of [https://takatak.ca/seo](https://takatak.ca/seo) is readable and marked “SEO TAKATAK · Early access”. It says 15 free tools and site audit/Core Web Vitals are live; portfolio, Search Console opportunities, exports and reviewed content briefs are Early access; backlinks are Planned. This is marketing-page content and is distinct from the blocked API hostname.
- Prior browser attempt 6 of V1 run 49279064887 remains the latest 34-view smoke evidence (34/34 FR/EN views HTTP 200, including `/seo`). Attempt 7 did not rerun the browser job.

### 5. GitHub PRs, exact heads and workflow checks
- Backend main remains `da05f63ec9cb68250f64fe0b9f52ee0750338bcd`, documentation-only `[skip ci]`; exact main push workflow lookup returns zero runs. SEO production deploy #189 / [49303169513](https://github.com/takatakca/SEOTAKATAK/actions/runs/49303169513) remains SKIPPED.
- PR #13: OPEN / DRAFT / UNMERGED, head `39a79f1c751c5a70e595d6ee956134a4c685c59f`, based on old main `43887a525da6fb0992a701e3cbbc28d7baeaae51`; compare with current main = 45 ahead / 104 behind, dirty. No exact-current-head PR CI run. Its latest public probe attempt 16 reused the existing read-only workflow run, whose recorded workflow SHA is `e535b4e7ea00076eca9a579815330f5357255bae`; it is a fresh network observation, not exact-head CI certification for PR #13.
- PR #14: OPEN / DRAFT / UNMERGED, head `c56b96062531f755ba588d785eb7262688bd4237`; compare with current main = 80 ahead / 15 behind, dirty; no exact-head CI.
- PR #15: OPEN / DRAFT / UNMERGED, head `f7a06953ce855bb2f7e0106ed8b2902f96faaf2b`; compared with current PR #14 head = 35 ahead / 6 behind, dirty; no exact-head CI.
- PR #16: OPEN / DRAFT / UNMERGED, head `f814eb0ff64e965a61c5b9f922bbef962af83e12`; compared with current PR #15 head = 7 ahead / 22 behind. Exact-head CI #189 / [49240699841](https://github.com/takatakca/SEOTAKATAK/actions/runs/49240699841) SUCCESS, but its base is stale.
- PR #17: OPEN / DRAFT / UNMERGED, head `0b09472c3e85ce727d8e1f533854bba479358958`, current main base exact `da05f63...`, clean/1 ahead/0 behind. Exact-head CI #192 / [49303071200](https://github.com/takatakca/SEOTAKATAK/actions/runs/49303071200) SUCCESS.
- V1 main is `5caadd1befa9e590c96dc219c5f72dbeebdb10a5`; exact main CI #2310 / [49352069110](https://github.com/takatakca/takatak-v1/actions/runs/49352069110) SUCCESS.
- V1 PR #619: OPEN / DRAFT / UNMERGED, head `8ab15de469b250bd05ab8256e4a355184bfd3498`, based on old V1 main `d807861abd15748d081d37f6f33cae568382ae65`; comparison with current V1 main = 17 ahead / 6 behind, dirty. Exact-head CI [49289635447](https://github.com/takatakca/takatak-v1/actions/runs/49289635447) SUCCESS (147/147 steps). Base sync still required.
- Latest V1 workflows on docs SHA `5caadd1...`: Coolify production deploy #1577 / [49385568160](https://github.com/takatakca/takatak-v1/actions/runs/49385568160) SKIPPED; staging #1890 / [49385584721](https://github.com/takatakca/tatak-v1/actions/runs/49385584721) SKIPPED; production artifact validation #1818 / [49385568334](https://github.com/takatakca/tatak-v1/actions/runs/49385568334) SKIPPED. This is not a deployment.
- Last code-SHA V1 production attempt remains #1555 / [49315837063](https://github.com/takatakca/tatak-v1/actions/runs/49315837063), FAILURE because the Coolify deploy webhook returned HTTP 502 on all three retries. Its candidate artifact validation #1796 succeeded and staging #1868 succeeded, but production was not deployed successfully.
- No PR was merged, no deploy or migration was triggered manually, and no DNS/Coolify/DB configuration or secret was changed/read.

### 6. Exact blockers (current wording)
- **DNS:** “All four .ca parent authorities delegate `takatak.ca` to `latte.ns.mochahost.com` and `mocha.ns.mochahost.com`, while the child zone publishes `ns1–ns4.mysecurecloudhost.com`; `seo.takatak.ca` remains authoritative NXDOMAIN for A/AAAA/CNAME.”
- **Trusted SEO route:** “Both candidate IPs present `CN=TRAEFIK DEFAULT CERT` with a generated `.traefik.default` SAN; strict HTTPS GETs to `/health`, `/ready`, and `/v1/sites` return HTTP 000.”
- **Readiness:** “When the likely candidate `31.220.96.134` is manually forced and certificate validation is bypassed for diagnosis only, `/health` returns HTTP 200 for `service=seotakatak`, `/v1/sites` returns HTTP 401, but `/ready` returns HTTP 503; the exact readiness failure reason was not emitted by the safe-field probe.”
- **Coolify access:** “Public HTTPS Coolify root returns HTTP 401, `/api/v1/health` returns HTTP 200, and `/login` returns HTTP 200 with valid TLS; no authenticated read-only console session is available in this session. Browser error: `Browser access requires the originating browser context. Open ChatGPT in the browser with the connected extension and try again.` No Coolify plugin is available.”
- **Google Drive:** “Google Drive is `DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`; permission status is `not_installed`. No Google Drive actions are available; no Drive sync is claimed.”
- **Release governance:** backend PRs #13–#17 and V1 PR #619 remain draft. Stacked branches require source-aware synchronization/review. No owner approval to change DNS, merge, deploy, migrate or inspect secrets was supplied in this pass.

### 7. No-change record
No DNS record, nameserver, Coolify setting, credential/secret, database, migration, PR merge, production deployment, email, external message, purchase, payment, reset or sign-out action was performed. Only public GET diagnostics, safe workflow reruns, GitHub note edits and read-only metadata retrieval occurred.


## 2026-12-14 22:54 UTC — post-note branch-head reconciliation

- The six documentation-file commits in this pass advanced the diagnostic branch to exact HEAD `e38fa1913818fa32ebf814c6b3ecaa096561e25d`. PR #13 now points to that exact head, remains OPEN / DRAFT / UNMERGED / mergeable=false, and still targets an old base `43887a525da6fb0992a701e3cbbc28d7baeaae51`.
- Exact comparison current backend main `da05f63ec9cb68250f64fe0b9f52ee0750338bcd` → diagnostic branch HEAD `e38fa191...`: **51 ahead / 104 behind / DIVERGED**. No exact-head CI was triggered for the documentation SHA. Do not merge/rebase this diagnostic branch as a release.
- The latest backend Actions list remains deploy #189 SKIPPED and PR #17 CI #192 SUCCESS; no later backend production deployment is listed.
- Latest V1 Actions on main `5caadd1befa9e590c96dc219c5f72dbeebdb10a5` remain production #1577 SKIPPED, staging #1890 SKIPPED and artifact verification #1818 SKIPPED. Main CI #2310 succeeded. No later V1 deploy for this exact main SHA was listed in the current Actions page.
- All six note updates were read back; their latest blobs contain the attempt-16 DNS/API and attempt-7 Coolify results plus Drive-disabled status. Google Drive itself remains inaccessible; no Drive sync claimed.
