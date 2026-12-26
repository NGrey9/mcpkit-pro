# Changelog

All notable changes to **MCPKit Pro** (commercial starter kit releases and public documentation site) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-26

### Added — Enterprise OAuth 2.1, Read-Only SQL Analytics, IDE CLI & Live Benchmarks (`mcpkit-pro-v1.1.0.zip`)
- **OAuth 2.1 Protected Resource Metadata (`RFC 9728`) & Native JWT Verification (`src/security/oauth21.ts` — 0 external runtime deps, pure `node:crypto`):**
  - Added MCP `2025-11-25` discovery endpoints `GET /.well-known/oauth-protected-resource` (and path-scoped `/.well-known/oauth-protected-resource/mcp`) on `StreamableHttpTransport`.
  - Automatic `WWW-Authenticate: Bearer resource_metadata="..."` response header on `401 Unauthorized` and `error="insufficient_scope"` on `403 Forbidden`, with CRLF/header-injection sanitization.
  - Pure `node:crypto` `OAuth21JwtVerifier` supporting `HS256` (`timingSafeEqual`) and `RS256` (`crypto.verify` over local/static JWKS maps), enforcing `iss`, `aud`, `exp`, `nbf`, `scope`/`scp`, rejecting `alg: "none"` and symmetric/asymmetric key-confusion attacks (`6/6` adversarial vectors blocked), plus `CompositeAuthenticator` for dual OAuth 2.1 + API-key auth.
- **Production Reference Server #2 — Enterprise Read-Only SQLite Analytics (`examples/sql-analytics-mcp/`):**
  - Built on native `node:sqlite` locked with `PRAGMA query_only = ON` and `PRAGMA trusted_schema = OFF`.
  - Strict parameterized `SELECT` allowlist parser blocking `10/10` write/DDL/PRAGMA/injection vectors (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `ATTACH`, `ALTER`, `PRAGMA`, stacked `;`, `sqlite_master`, and comma-join unlisted tables), with bounded `maxRows` truncation, `timeoutMs` execution cutoff, integer-cent revenue aggregation (`aggregate_revenue`), and automatic 3-layer PII redaction (email, Luhn CC, MOD-97 IBAN, API key, SSN).
- **Zero-Secret IDE Client Config Generator (`src/cli/init-client-config.ts` / `mcpkit-init-client`):**
  - 1-command CLI emitting ready-to-paste configs for **Claude Desktop**, **Cursor (`.cursor/mcp.json`)**, **VS Code (`.vscode/mcp.json`)**, and **Windsurf** (`stdio` and Streamable HTTP) using `${env:...}` placeholders with zero hardcoded secrets.
- **Live Security + Streamable HTTP Latency Benchmark (`scripts/bench-security.mjs` / `npm run bench:security`):**
  - Measures live end-to-end Streamable HTTP latency & throughput over the full security pipeline (`RS256` JWT + RBAC + Read-Only SQLite + 3-Layer Redactor + WAL SHA-256 Audit): **`p50 0.79 ms` · `p95 1.46 ms` · `p99 1.94 ms`**, **`1,161.6 req/s` sequential**, **`1,167.7 req/s` concurrent** (`c=8`), with `540` post-burst WAL audit entries verified intact.
  - Verifies the full adversarial matrix on every run (`15/15` SSRF + `6/6` OAuth 2.1 JWT + `10/10` SQL injection/write blocks + 3-layer Redactor + SQLite WAL tamper detection).
- **Verified Customer Archive Checksum (`v1.1.0`):**
  - `mcpkit-pro-v1.1.0.zip` — `125,267 bytes` (`44` deterministic POSIX entries, `19/19 PASS` automated tests, `0` external runtime dependencies)
  - SHA-256: `529b09d8f53581258a9527b73be5ac017b0bba17b5068d7b99622644e95f5e6b`

### Changed — Public Commercial Documentation Site (`NGrey9/mcpkit-pro`)
- Updated `docs/index.html`, `docs/refund.html`, `README.md`, `SECURITY.md`, `LICENSE`, and `tests/verify-site.test.mjs` with `v1.1.0` architecture modules, measured latency/throughput benchmarks, expanded adversarial defense matrix, and verified `v1.1.0` SHA-256 manifest.
- Activated live self-serve **Polar.sh** USD checkout links on `#cta-solo` (`$79`) and `#cta-agency` (`$199`) with instant **License Key** + `mcpkit-pro-v1.1.0.zip` (`125,267 B`) & `.sha256` (`88 B`) delivery, and added Strict CSP (`connect-src 'none'`) across all four `docs/*.html` pages.

---

## [1.0.0] - 2026-12-26

### Added — Commercial Starter Kit (`mcpkit-pro-v1.0.0.zip`)
- **Zero-Runtime-Dependency Core (`dependencies: {}`, Node.js 24 TypeScript):**
  - Full Model Context Protocol (`2025-11-25`) JSON-RPC 2.0 router (`initialize`, `ping`, `tools/list`, `tools/call`, `resources/list`, `resources/read`, `prompts/list`, `prompts/get`) with strict JSON Schema validation.
  - **Dual Transport Layer:** `stdio` transport supporting both `NDJSON` and `Content-Length` framing with zero-zombie graceful shutdown (`SIGTERM`/`SIGINT`/EOF), plus Streamable HTTP + SSE transport with tenant-bound `Mcp-Session-Id` and DNS-rebinding `Origin` guard.
  - **Multi-Tenant Auth, RBAC & Rate Limiting:** Constant-time `crypto.timingSafeEqual` over SHA-256 API key digests (Bearer & `X-API-Key`), key revocation/expiry, wildcard per-tool RBAC scopes (`crm:read`, `crm:*`, `*`), and bounded-memory token-bucket rate limiter (`429` + `Retry-After`).
  - **3-Layer Zero-Leak Output Redactor:** Recursive scrubbing of sensitive keys, nested URL-encoded query/fragment secrets, JWTs, Bearer/Basic auth, PEM private keys, DB URLs, API tokens, Luhn-validated credit cards, MOD-97 validated IBANs, SSNs, and circular JS object references.
  - **Hardened Outbound SSRF Guard:** Verified blocking of **15/15** adversarial vectors (`127.0.0.1`, `10/8`, `172.16/12`, `192.168/16`, `169.254.169.254`, `100.64/10`, `0.0.0.0`, `::1`, `::ffff:127.0.0.1`, `fc00::1`, `fe80::1`, NAT64 `64:ff9b::127.0.0.1`, 6to4 `2002:7f00:0001::1`, `file:///`, URL credentials) plus DNS rebinding, `redirect: 'error'`, and body-size caps.
  - **SQLite WAL Audit Ledger & Idempotency:** Native `node:sqlite` (`journal_mode=wal`, `synchronous=FULL`) append-only SHA-256 hash chain with `verifyChain()` SQL tamper detection and persistent `Idempotency-Key` deduplication (`-32009` conflict code).
  - **Polar.sh License Gate & SARIF 2.1.0 CI Schema Diff:** Fail-closed online Polar.sh validation (TTL cache) + offline Ed25519 air-gapped license envelopes, paired with a CLI breaking-change detector over `tools/list` emitting SARIF 2.1.0.
  - **Reference Server & DevOps Assets:** Acme CRM reference server (`examples/acme-crm-mcp/`), multi-stage non-root Node.js 24 `Dockerfile`, GitHub Actions CI workflow, deterministic ZIP packager, and `12/12 PASS` automated unit + adversarial + live `stdio`/HTTP E2E suite.
- **Verified Customer Archive Checksum:**
  - `mcpkit-pro-v1.0.0.zip` — `85,675 bytes` (`35` deterministic POSIX entries)
  - SHA-256: `99c042f30a23885a216667659114dd8490ecbf28ce8d55c941b3598ec3ab27c8`

### Added — Public Commercial Documentation & Legal Portal (`NGrey9/mcpkit-pro`)
- Zero-CDN, zero-tracker, zero-XSS static GitHub Pages landing site (`docs/index.html`, `docs/styles.css`, `docs/favicon.svg`, `docs/.nojekyll`) featuring the Architecture Blueprint, Security Benchmark Matrix, Release SHA-256 Manifest, transparent Solo (`$79`) / Agency Unlimited (`$199`) licensing cards (`#cta-solo`, `#cta-agency`), and Changelog.
- Complete Legal Center (`docs/privacy.html`, `docs/terms.html`, `docs/refund.html`) detailing zero telemetry, Polar.sh Merchant of Record terms, and the 14-day technical refund guarantee.
- Commercial EULA & Documentation Notice (`LICENSE`), Coordinated Vulnerability Disclosure policy (`SECURITY.md`), and zero-dependency verification suite (`tests/verify-site.test.mjs`).
