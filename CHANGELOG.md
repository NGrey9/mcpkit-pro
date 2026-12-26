# Changelog

All notable changes to **MCPKit Pro** (commercial starter kit releases and public documentation site) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
