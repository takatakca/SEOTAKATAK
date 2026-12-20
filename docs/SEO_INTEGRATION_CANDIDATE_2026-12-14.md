# Isolated SEO integration candidate — 2026-12-14

Review and CI only; not a release, not a merge of any existing branch. Main and existing PR heads are unchanged by this candidate. Based on main 4c233d8301272a8fa4faf44645158a1789cfecc2 and the complete runtime/test/workflow snapshot of PR #16 f814eb0ff64e965a61c5b9f922bbef962af83e12 (CI #189 passed separately). Integrates the new static JSON-LD code and tests from PR #14 code commit e56115f002996c9867f0b2bfecad092f8caaf5d0 (current PR #14 cf087a56d2a4883bef9238b30caf327ece9c1b5e), without reverting PR #15 snapshot export or PR #16 skip/measurement metadata. JSON-LD type normalization is context-aware: absolute schema.org IRIs are accepted, while bare terms, prefixes and aliases require an inline schema.org mapping; unknown remote contexts are not fetched or trusted. Added stored evidence consistency checks, compatibility fixtures and disposable PostgREST round-trip coverage. All previous main documentation is preserved; only noncolliding readiness/acceptance documents from the original stack are included. Original branch documentation and comments remain authoritative historical records; this file does not transfer CI to the new candidate.

No JavaScript rendering, live crawler, scheduler, migration, real provider or V1 activation, DNS or Coolify change. Candidate CI uses disposable fixtures only. Candidate deploy workflow is explicit dispatch restricted to main, not a branch PR. Existing main workflow must skip any PR CI completion. Production remains NO-GO until verified DNS, trusted TLS, approved DB/backup/restore, exact served SHA, anonymous 401, ready DB, real V1 tenant/provider acceptance, protected main and explicit release authorization.

Links:
- https://github.com/takatakca/SEOTAKATAK/pull/14
- https://github.com/takatakca/SEOTAKATAK/pull/15
- https://github.com/takatakca/SEOTAKATAK/pull/16
- https://github.com/takatakca/SEOTAKATAK/actions/runs/49240699841


## 2026-12-14 — Candidate #17 image revision qualification

Previous integrated checkpoint ad52a86afd45b52ff42583496275bfa4c3aa9c97 passed CI #190. This increment binds public release evidence to a validated image-baked revision marker, checks runtime agreement, and adds isolated Docker HTTP smoke tests. Coolify owner must enable SOURCE_COMMIT during build on the actual assigned application; no operator setting was changed. No production action, merge or publication authorized. Check the exact new candidate SHA and CI before drawing conclusions; see the PR and Drive journal. Infrastructure, DB and V1 acceptance gates remain unresolved.


## 2026-12-14 08:44 EST — JSON-LD namespace provenance hardening
The static JSON-LD parser previously accepted any bare @type token as a schema.org type even when the document supplied no schema.org context or supplied an unrelated remote context. This could overstate structured-data coverage. New code scopes @context inheritance to each JSON-LD node, accepts absolute schema.org IRIs directly, and accepts bare terms / compact prefixes / aliases only when an inline schema.org context, @vocab, prefix or term mapping proves the namespace. Unknown remote contexts are never fetched and clear inherited schema vocabulary; unsupported or ambiguous mappings make coverage unknown. Foreign ports are rejected. Tests cover inline vocab/prefix/term mappings, the standard schema.org context URL, unknown remote context, absolute IRIs, invalid ports and nested context scope. This is static bounded parsing only; no JS execution, remote context fetch, live crawl, scheduler, database or V1 work.


Context hardening follow-up: explicit inline `@prefix:false` is honored; a schema.org namespace root is not treated as a compact-IRI prefix when JSON-LD explicitly disables prefix semantics. Regression fixture added.


Re-based onto main da05f63ec9cb68250f64fe0b9f52ee0750338bcd for current review. Static JSON-LD context-provenance correction is in the candidate; local harness 10/10 PASS. Exact-head CI pending.
