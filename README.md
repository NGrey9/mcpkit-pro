# MCPKit Pro `v1.1.0` — Commercial MCP Server Starter Kit Documentation

**Ship production-hardened Model Context Protocol (`2025-11-25`) servers on Node.js 24 TypeScript in hours instead of 3–5 weeks — with zero external runtime dependencies (`dependencies: {}`).**

- **Commercial Landing Page & Technical Due Diligence Site:** [https://ngrey9.github.io/mcpkit-pro/](https://ngrey9.github.io/mcpkit-pro/)
- **Publisher / Studio:** **VeriStack Studio (`ngrey9-studio`)** — [https://ngrey9.github.io/veristack-studio/](https://ngrey9.github.io/veristack-studio/)
- **Live Polar.sh USD Checkout (Instant License Key + `mcpkit-pro-v1.1.0.zip` & `.sha256`):**
  - **Solo License (`$79 USD` one-time):** [https://buy.polar.sh/polar_cl_0mHchsCblpdbS93PtJCSiXGApQB9sij3iiEE23Hc6Et](https://buy.polar.sh/polar_cl_0mHchsCblpdbS93PtJCSiXGApQB9sij3iiEE23Hc6Et)
  - **Agency Unlimited (`$199 USD` one-time):** [https://buy.polar.sh/polar_cl_xk6mV8sTK3shHiafTZmJAnRYEUAjFXegHNi6H2O7gVL](https://buy.polar.sh/polar_cl_xk6mV8sTK3shHiafTZmJAnRYEUAjFXegHNi6H2O7gVL)
- **Direct Contact & Enterprise PO/Invoices:** [nguyennhanqng123@gmail.com](mailto:nguyennhanqng123@gmail.com) · [Contact Form](https://ngrey9.github.io/veristack-studio/#contact)

> **Commercial Distribution Notice:** This public repository (`NGrey9/mcpkit-pro`) hosts the commercial landing page, architecture blueprint, adversarial security & latency benchmark matrix, release SHA-256 verification manifest, legal center (`docs/{privacy,terms,refund}.html`), and changelog so CTOs, security reviewers, and AI agencies can audit engineering quality before purchasing. The paid TypeScript source code (`src/`, `examples/`, `test/`, `scripts/`) is **not** published in this repository and is delivered exclusively via the deterministic customer archive **`mcpkit-pro-v1.1.0.zip`** upon purchase.

---

## Verified Release Artifact & SHA-256 Integrity Manifest (`v1.1.0`)

Every licensed download ships as a reproducible ZIP archive paired with its `.sha256` checksum file so procurement and AppSec teams can verify archive integrity offline before extraction:

| Field | Verified Value |
| :--- | :--- |
| **Release Archive** | `mcpkit-pro-v1.1.0.zip` |
| **Deterministic Size** | `125,267 bytes` (`44` POSIX entries) |
| **SHA-256 Digest** | `529b09d8f53581258a9527b73be5ac017b0bba17b5068d7b99622644e95f5e6b` |
| **Runtime Dependencies** | `0` (`"dependencies": {}` — Node.js `>= 24.0.0` built-ins only) |
| **Automated Verification** | `19/19 PASS` (`npm run typecheck`, `npm run build`, live `stdio` subprocess E2E for both reference servers, live Streamable HTTP/SSE + RFC 9728 E2E, IDE config CLI, SARIF 2.1.0 CLI) |
| **Live HTTP Benchmark** | `p50 0.79 ms` · `p95 1.46 ms` · `p99 1.94 ms` · `1,167.7 req/s` concurrent (RS256 JWT + RBAC + Read-Only SQLite + 3-Layer Redactor + WAL Audit) |

Verify your downloaded release archive locally:

```bash
# Linux / macOS
sha256sum -c mcpkit-pro-v1.1.0.zip.sha256
```

```powershell
# Windows PowerShell
(Get-FileHash .\mcpkit-pro-v1.1.0.zip -Algorithm SHA256).Hash.ToLower()
# Expected: 529b09d8f53581258a9527b73be5ac017b0bba17b5068d7b99622644e95f5e6b
```

---

## Eight Production Security, Analytics & Developer Modules (Included in Licensed Archive)

Prototype MCP servers routinely stall during enterprise security reviews. MCPKit Pro `v1.1.0` ships all eight core primitives and two complete reference servers pre-wired in strict TypeScript inside `mcpkit-pro-v1.1.0.zip`:

| # | Pillar | Archive Module(s) | Production Guarantee |
| :---: | :--- | :--- | :--- |
| **1** | **Dual Transport (`stdio` + Streamable HTTP/SSE)** | `src/transport/stdio.ts`, `src/transport/streamable-http.ts` | Dual `NDJSON` + `Content-Length` stdio framing, Streamable HTTP + SSE with tenant-bound `Mcp-Session-Id`, DNS-rebinding `Origin` guard, and zero-zombie graceful shutdown (`SIGTERM`/`SIGINT`/EOF) |
| **2** | **OAuth 2.1 Protected Resource (`RFC 9728`) & JWT** | `src/security/oauth21.ts` | MCP `2025-11-25` `/.well-known/oauth-protected-resource` discovery + `WWW-Authenticate: Bearer resource_metadata="..."` on `401` (`insufficient_scope` on `403`); pure `node:crypto` `HS256` & `RS256` verification over static/local JWKS maps enforcing `iss`, `aud`, `exp`, `nbf`, `scope`, blocking `alg: "none"` & symmetric/asymmetric key confusion, plus `CompositeAuthenticator` |
| **3** | **Scoped Multi-Tenant Auth & Rate Limiting** | `src/security/auth-ratelimit.ts` | Constant-time `crypto.timingSafeEqual` over SHA-256 API key digests (Bearer & `X-API-Key`), key revocation/expiry, wildcard per-tool RBAC scopes (`crm:read`, `sql:query`, `*`), and bounded-memory token-bucket rate limiter (`429` + `Retry-After`) |
| **4** | **3-Layer Zero-Leak Output Redactor** | `src/security/redactor.ts` | Recursively scrubs sensitive keys, nested URL-encoded query/fragment secrets, JWTs, Bearer/Basic headers, PEM private keys, database URLs, provider API keys, **Luhn-validated credit cards**, **MOD-97 validated IBANs**, SSNs, emails, and circular references before tool/resource/prompt output reaches the LLM |
| **5** | **Hardened Outbound SSRF Guard** | `src/security/ssrf.ts` | Blocks `15/15` vectors (`0.0.0.0/8`, `10/8`, `100.64/10`, `127/8`, `169.254/16`, `172.16/12`, `192.168/16`, `::1`, `::ffff:0:0/96`, `fc00::/7`, `fe80::/10`, NAT64 `64:ff9b::/96`, 6to4 `2002::/16`, `file:///`, embedded URL credentials) plus multi-record DNS rebinding, redirects (`redirect: 'error'`), and oversized responses |
| **6** | **Idempotency & Tamper-Evident SQLite WAL Ledger** | `src/audit/wal-ledger.ts` | Built on Node.js 24 native `node:sqlite` (`PRAGMA journal_mode = WAL`, `synchronous = FULL`), append-only SHA-256 hash-chained audit ledger (`verifyChain()`), and persistent `Idempotency-Key` deduplication + payload conflict detection (`-32009`) |
| **7** | **Polar.sh License Gate & SARIF 2.1.0 CI Diff** | `src/billing/polar-license.ts`, `src/cli/schema-diff.ts` | Fail-closed online Polar.sh license validation (Org ID `dec0b75b-9869-4367-b52f-c90953d40fde`, TTL cache) plus offline Ed25519 air-gapped license envelopes; automated `tools/list` breaking-change CLI emitting **SARIF 2.1.0** for GitHub Code Scanning |
| **8** | **IDE Client Config Generator & Live Security Benchmark** | `src/cli/init-client-config.ts`, `scripts/bench-security.mjs` | 1-command zero-secret config generator for **Claude Desktop**, **Cursor (`.cursor/mcp.json`)**, **VS Code (`.vscode/mcp.json`)**, and **Windsurf** using `${env:...}` placeholders, plus live `npm run bench:security` latency + adversarial verification harness |

---

## Architecture Blueprint

```text
Client (Claude Desktop / Cursor / VS Code / Windsurf / Enterprise Agent)
   │
   ├── stdio (NDJSON + Content-Length framing, zero-zombie shutdown)
   └── Streamable HTTP + SSE (/mcp, /.well-known/oauth-protected-resource, Origin guard)
             │
             ▼
   CompositeAuthenticator: OAuth21JwtVerifier (RS256/HS256 JWKS) | ApiKeyAuthenticator (SHA-256)
             │ (401 -> WWW-Authenticate: Bearer resource_metadata="...")
             ▼
   McpRouter (MCP 2025-11-25 JSON-RPC 2.0)
     ├─ PolarLicenseGate        (Online TTL cache + Ed25519 air-gapped offline, fail-closed)
     ├─ TokenBucketRateLimiter  (Per-tenant/key quotas, 429 Retry-After)
     ├─ RBAC Scope & Strict JSON Schema Validator (403 -> insufficient_scope)
     ├─ Idempotency-Key Store   (Persistent replay / -32009 payload conflict)
     ├─ Tool / Resource / Prompt Handler (+ SsrfGuard / Read-Only SQLite PRAGMA query_only)
     ├─ ZeroLeakRedactor        (3-layer recursive PII & secret scrub before LLM receives output)
     └─ WalAuditLedger          (node:sqlite WAL + SHA-256 hash chain + verifyChain())
```

Also included inside `mcpkit-pro-v1.1.0.zip`:
- **Reference Server #1 — Acme CRM (`examples/acme-crm-mcp/`):** 3 working tools (`search_records` with live redaction, `create_ticket` with persistent idempotency, `fetch_webhook_doc` protected by `SsrfGuard`), 2 resources, and 1 prompt.
- **Reference Server #2 — Enterprise Read-Only SQLite Analytics (`examples/sql-analytics-mcp/`):** `PRAGMA query_only = ON`, strict parameterized `SELECT` allowlist blocking `10/10` write/DDL/PRAGMA/stacked/system-table/comma-join attacks, bounded `maxRows` & `timeoutMs` execution budgets, integer-cent revenue aggregation, and automatic 3-layer PII scrubbing (email, credit card, IBAN, SSN, API keys).
- **Hardened Multi-Stage `Dockerfile`:** Non-root Node.js 24 container build.
- **GitHub Actions CI Workflow (`.github/workflows/ci.yml`):** Typecheck, full test suite, live security benchmark, and dual SARIF 2.1.0 schema-diff gates.
- **Deterministic Packager (`scripts/package-kit.mjs`):** Byte-identical ZIP + SHA-256 generator.

---

## Verified Security & Latency Benchmark Matrix (`v1.1.0`)

Independent adversarial and live HTTP performance verification executed via `npm run bench:security` and `npm test` against `mcpkit-pro-v1.1.0` on Node.js `v24.11.1` (`win32/x64`):

| Audit Category | Verified Scope & Attack Vectors | Outcome |
| :--- | :--- | :--- |
| **Outbound SSRF Guard** | `127.0.0.1`, `10/8`, `172.16/12`, `192.168/16`, `169.254.169.254`, `100.64/10`, `0.0.0.0`, `::1`, `::ffff:127.0.0.1`, `fc00::1`, `fe80::1`, NAT64 `64:ff9b::127.0.0.1`, 6to4 `2002:7f00:0001::1`, `file:///`, URL credentials + `redirect: 'error'` | **15 / 15 BLOCKED** |
| **OAuth 2.1 RFC 9728 & JWT** | `alg: "none"`, HS256/RSA key-confusion attack, wrong `aud`, wrong `iss`, expired `exp`, future `nbf`, plus live `/.well-known/oauth-protected-resource` and `401 WWW-Authenticate: Bearer resource_metadata="..."` | **6 / 6 BLOCKED · RFC 9728 PASS** |
| **SQL Analytics Read-Only Guard** | `PRAGMA query_only = ON`; blocks `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ATTACH`, `ALTER`, `PRAGMA`, stacked `;`, `sqlite_master`, and comma-join unlisted table + enforces row/time limits & automatic PII redaction | **10 / 10 BLOCKED · 0 LEAKS** |
| **3-Layer Zero-Leak Redactor** | Runtime-concatenated secrets, nested URL-encoded `access_token`, JWTs, Bearer/Basic auth, PEM keys, DB URLs, Luhn credit cards, MOD-97 IBANs, SSNs, emails, and circular object references | **PASS (0 leaks)** |
| **SQLite WAL Hash Chain** | Verified `journal_mode=wal`; direct SQL `UPDATE` mutation on persisted ledger row detected immediately by `verifyChain()` (`ok=false`, `brokenAtSeq=1`) | **PASS (tamper caught)** |
| **Live Streamable HTTP Latency** | Full pipeline (`RS256` JWT + RBAC + Read-Only SQLite + 3-Layer Redactor + WAL SHA-256 Audit): `200` sequential reqs + `320` concurrent reqs (`c=8`), `540` WAL entries verified intact | **`p50 0.79 ms` · `p95 1.46 ms` · `p99 1.94 ms` · `1,167.7 req/s`** |
| **End-to-End, IDE CLI & SARIF** | `npm run typecheck`, `npm run build`, `npm test` (`19/19 PASS`), `mcpkit-init-client` (4 IDEs, `${env:...}`), dual `schema-diff.js --format sarif`, and clean extracted ZIP `npm ci && npm test` | **19 / 19 PASS · EXIT 0** |

---

## Commercial Licensing

| Tier | Price | Entitlement | Instant Polar.sh Checkout |
| :--- | :---: | :--- | :--- |
| **Solo License** (`MCPKIT-`) | **$79 USD** one-time | 1 individual developer · unlimited personal projects + 1 commercial production product · instant License Key + `mcpkit-pro-v1.1.0.zip` (`125,267 B`) & `.sha256` (`88 B`) | [Buy Solo — $79 USD via Polar.sh](https://buy.polar.sh/polar_cl_0mHchsCblpdbS93PtJCSiXGApQB9sij3iiEE23Hc6Et) · [PO / Email](mailto:nguyennhanqng123@gmail.com?subject=MCPKit%20Pro%20Solo%20License%20(%2479)%20Invoice%20Request) |
| **Agency Unlimited** (`MCPKIT-AGENCY-`) | **$199 USD** one-time | Unlimited developers in one company/agency · unlimited commercial products & client VPC deployments · instant Agency License Key + `mcpkit-pro-v1.1.0.zip` & `.sha256` + offline Ed25519 helper + priority email support | [Buy Agency Unlimited — $199 USD via Polar.sh](https://buy.polar.sh/polar_cl_xk6mV8sTK3shHiafTZmJAnRYEUAjFXegHNi6H2O7gVL) · [PO / Email](mailto:nguyennhanqng123@gmail.com?subject=MCPKit%20Pro%20Agency%20Unlimited%20(%24199)%20Invoice%20Request) |

Both tiers process live USD payments via **Polar.sh** (Merchant of Record for VeriStack Studio `ngrey9-studio`) with automatic global VAT/GST tax invoices and instant delivery of your commercial **License Key** plus **`mcpkit-pro-v1.1.0.zip`** (`125,267 bytes`) and **`mcpkit-pro-v1.1.0.zip.sha256`** (`88 bytes`). Covered by our **14-day technical refund guarantee** ([docs/refund.html](./docs/refund.html)).

---

## Transparency: AI-Assisted Engineering & Independent Verification

In line with modern enterprise software assurance expectations, VeriStack Studio discloses how MCPKit Pro is engineered and verified:

- **Human Architecture & Accountability:** MCPKit Pro is designed, maintained, and commercially supported by **Nguyen Thanh Nhan (`NGrey9`, VeriStack Studio)**.
- **AI-Assisted Development:** AI coding assistants were used to accelerate TypeScript scaffolding, adversarial edge-case generation, and documentation drafting.
- **Deterministic Offline Verification:** Every claim on this site — zero runtime dependencies, `15/15` SSRF vector blocking, `6/6` OAuth 2.1 JWT attack rejections + RFC 9728 discovery, `10/10` SQLite read-only write/injection blocks, 3-layer recursive redaction, SQLite WAL SHA-256 tamper detection, measured HTTP `p50`/`p95`/`p99` latency (`0.79`/`1.46`/`1.94` ms) & `1,167.7 req/s` throughput, live `stdio` + Streamable HTTP/SSE E2E tests (`19/19 PASS`), SARIF 2.1.0 schema-diff output, and reproducible SHA-256 archive packaging — is verified by deterministic automated tests prior to release.

---

## Local Documentation Site Verification

Requires Node.js `>= 20` (tested on Node.js `v24.11.1`, zero `npm install` dependencies required):

```bash
node --test tests/verify-site.test.mjs
```

---

## Documentation, Governance & Legal

- **Commercial Landing Page:** [https://ngrey9.github.io/mcpkit-pro/](https://ngrey9.github.io/mcpkit-pro/)
- **Security Policy:** [SECURITY.md](./SECURITY.md)
- **Changelog:** [CHANGELOG.md](./CHANGELOG.md)
- **Commercial License & Docs Notice:** [LICENSE](./LICENSE)
- **Legal Center:** [Privacy Policy](./docs/privacy.html) · [Terms & Commercial License](./docs/terms.html) · [Refund Policy](./docs/refund.html)
- **Studio Portal:** [VeriStack Studio (`ngrey9-studio`)](https://ngrey9.github.io/veristack-studio/)
