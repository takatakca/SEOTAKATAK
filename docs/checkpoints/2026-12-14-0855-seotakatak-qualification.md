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
