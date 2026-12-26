# MCPKit Pro `v1.0.0` — Commercial MCP Server Starter Kit Documentation

**Ship production-hardened Model Context Protocol (`2025-11-25`) servers on Node.js 24 TypeScript in hours instead of 3–5 weeks — with zero external runtime dependencies (`dependencies: {}`).**

- **Commercial Landing Page & Technical Due Diligence Site:** [https://ngrey9.github.io/mcpkit-pro/](https://ngrey9.github.io/mcpkit-pro/)
- **Publisher / Studio:** **VeriStack Studio (`ngrey9-studio`)** — [https://ngrey9.github.io/veristack-studio/](https://ngrey9.github.io/veristack-studio/)
- **Direct Contact & Licensing:** [nguyennhanqng123@gmail.com](mailto:nguyennhanqng123@gmail.com) · [Contact Form](https://ngrey9.github.io/veristack-studio/#contact)
- **Licensing:** **$79 USD** Solo License · **$199 USD** Agency Unlimited License (one-time commercial license, perpetual deployment rights)

> **Commercial Distribution Notice:** This public repository (`NGrey9/mcpkit-pro`) hosts the commercial landing page, architecture blueprint, adversarial security benchmark matrix, release SHA-256 verification manifest, legal center (`docs/{privacy,terms,refund}.html`), and changelog so CTOs, security reviewers, and AI agencies can audit engineering quality before purchasing. The paid TypeScript source code (`src/`, `examples/`, `test/`) is **not** published in this repository and is delivered exclusively via the deterministic customer archive **`mcpkit-pro-v1.0.0.zip`** upon purchase.

---

## Verified Release Artifact & SHA-256 Integrity Manifest (`v1.0.0`)

Every licensed download ships as a reproducible ZIP archive paired with its `.sha256` checksum file so procurement and AppSec teams can verify archive integrity offline before extraction:

| Field | Verified Value |
| :--- | :--- |
| **Release Archive** | `mcpkit-pro-v1.0.0.zip` |
| **Deterministic Size** | `85,675 bytes` (`35` POSIX entries) |
| **SHA-256 Digest** | `99c042f30a23885a216667659114dd8490ecbf28ce8d55c941b3598ec3ab27c8` |
| **Runtime Dependencies** | `0` (`"dependencies": {}` — Node.js `>= 24.0.0` built-ins only) |
| **Automated Verification** | `12/12 PASS` (`npm run typecheck`, `npm run build`, live `stdio` subprocess E2E, live Streamable HTTP/SSE E2E, SARIF 2.1.0 CLI) |

Verify your downloaded release archive locally:

```bash
# Linux / macOS
sha256sum -c mcpkit-pro-v1.0.0.zip.sha256
```

```powershell
# Windows PowerShell
(Get-FileHash .\mcpkit-pro-v1.0.0.zip -Algorithm SHA256).Hash.ToLower()
# Expected: 99c042f30a23885a216667659114dd8490ecbf28ce8d55c941b3598ec3ab27c8
```

---

## Six Production Security & Reliability Modules (Included in Licensed Archive)

Prototype MCP servers routinely stall during enterprise security reviews. MCPKit Pro ships all six core primitives pre-wired in strict TypeScript inside `mcpkit-pro-v1.0.0.zip`:

| # | Pillar | Archive Module(s) | Production Guarantee |
| :---: | :--- | :--- | :--- |
| **1** | **Dual Transport (`stdio` + Streamable HTTP/SSE)** | `src/transport/stdio.ts`, `src/transport/streamable-http.ts` | Dual `NDJSON` + `Content-Length` stdio framing, Streamable HTTP + SSE with tenant-bound `Mcp-Session-Id`, DNS-rebinding `Origin` guard, and zero-zombie graceful shutdown (`SIGTERM`/`SIGINT`/EOF) |
| **2** | **Scoped Multi-Tenant Auth & Rate Limiting** | `src/security/auth-ratelimit.ts` | Constant-time `crypto.timingSafeEqual` over SHA-256 API key digests (Bearer & `X-API-Key`), key revocation/expiry, wildcard per-tool RBAC scopes (`crm:read`, `crm:*`, `*`), and bounded-memory token-bucket rate limiter (`429` + `Retry-After`) |
| **3** | **3-Layer Zero-Leak Output Redactor** | `src/security/redactor.ts` | Recursively scrubs sensitive keys, nested URL-encoded query/fragment secrets, JWTs, Bearer/Basic headers, PEM private keys, database URLs, provider API keys, **Luhn-validated credit cards**, **MOD-97 validated IBANs**, SSNs, and circular references before tool/resource/prompt output reaches the LLM |
| **4** | **Hardened Outbound SSRF Guard** | `src/security/ssrf.ts` | Blocks `0.0.0.0/8`, `10/8`, `100.64/10`, `127/8`, `169.254/16`, `172.16/12`, `192.168/16`, `::1`, `::ffff:0:0/96`, `fc00::/7`, `fe80::/10`, NAT64 (`64:ff9b::/96`), 6to4 (`2002::/16`), `file:///`, embedded URL credentials, multi-record DNS rebinding, redirects (`redirect: 'error'`), and oversized responses |
| **5** | **Idempotency & Tamper-Evident SQLite WAL Ledger** | `src/audit/wal-ledger.ts` | Built on Node.js 24 native `node:sqlite` (`PRAGMA journal_mode = WAL`, `synchronous = FULL`), append-only SHA-256 hash-chained audit ledger (`verifyChain()`), and persistent `Idempotency-Key` deduplication + payload conflict detection (`-32009`) |
| **6** | **Polar.sh License Gate & SARIF 2.1.0 CI Diff** | `src/billing/polar-license.ts`, `src/cli/schema-diff.ts` | Fail-closed online Polar.sh license validation (Org ID `dec0b75b-9869-4367-b52f-c90953d40fde`, TTL cache) plus offline Ed25519 air-gapped license envelopes; automated `tools/list` breaking-change CLI emitting **SARIF 2.1.0** for GitHub Code Scanning |

---

## Architecture Blueprint

```text
Client (Claude Desktop / Cursor / VS Code / Enterprise Agent)
   │
   ├── stdio (NDJSON + Content-Length framing, zero-zombie shutdown)
   └── Streamable HTTP + SSE (/mcp, Mcp-Session-Id tenant binding, Origin guard)
             │
             ▼
   ApiKeyAuthenticator (SHA-256 digest + crypto.timingSafeEqual)
             │
             ▼
   McpRouter (MCP 2025-11-25 JSON-RPC 2.0)
     ├─ PolarLicenseGate        (Online TTL cache + Ed25519 air-gapped offline, fail-closed)
     ├─ TokenBucketRateLimiter  (Per-tenant/key quotas, 429 Retry-After)
     ├─ RBAC Scope & Strict JSON Schema Validator
     ├─ Idempotency-Key Store   (Persistent replay / -32009 payload conflict)
     ├─ Tool / Resource / Prompt Handler (+ SsrfGuard on outbound HTTP)
     ├─ ZeroLeakRedactor        (3-layer recursive scrub before LLM receives output)
     └─ WalAuditLedger          (node:sqlite WAL + SHA-256 hash chain + verifyChain())
```

Also included inside `mcpkit-pro-v1.0.0.zip`:
- **Acme CRM Reference MCP Server (`examples/acme-crm-mcp/`):** 3 working tools (`search_records` with live redaction, `create_ticket` with persistent idempotency, `fetch_webhook_doc` protected by `SsrfGuard`), 2 resources, and 1 prompt.
- **Hardened Multi-Stage `Dockerfile`:** Non-root Node.js 24 container build.
- **GitHub Actions CI Workflow (`.github/workflows/ci.yml`):** Typecheck, full test suite, and SARIF 2.1.0 schema-diff gate.
- **Deterministic Packager (`scripts/package-kit.mjs`):** Byte-identical ZIP + SHA-256 generator.

---

## Verified Security Benchmark Matrix

Independent adversarial verification executed against `mcpkit-pro-v1.0.0` on Node.js `v24.11.1`:

| Audit Category | Verified Scope & Attack Vectors | Outcome |
| :--- | :--- | :--- |
| **SSRF Egress Guard** | `127.0.0.1`, `10/8`, `172.16/12`, `192.168/16`, `169.254.169.254`, `100.64/10`, `0.0.0.0`, `::1`, `::ffff:127.0.0.1`, `fc00::1`, `fe80::1`, NAT64 `64:ff9b::127.0.0.1`, 6to4 `2002:7f00:0001::1`, `file:///`, URL embedded credentials + `redirect: 'error'` | **15 / 15 BLOCKED** |
| **3-Layer Zero-Leak Redactor** | Runtime-concatenated secrets, nested URL-encoded `access_token`, JWTs, Bearer/Basic auth, PEM keys, DB URLs, Luhn credit cards, MOD-97 IBANs, SSNs, and circular object references | **PASS (0 leaks)** |
| **SQLite WAL Hash Chain** | Verified `journal_mode=wal`; direct SQL `UPDATE` mutation on persisted ledger row detected immediately by `verifyChain()` (`ok=false`, `brokenAtSeq=1`) | **PASS (tamper caught)** |
| **Auth, RBAC, Quotas & Licensing** | Constant-time SHA-256 API key validation, wildcard RBAC enforcement, token-bucket `429 Retry-After`, Polar.sh fail-closed offline behavior, Ed25519 signed envelopes | **PASS (fail-closed)** |
| **End-to-End & Schema Diff CLI** | `npm run typecheck`, `npm run build`, `npm test` (live `stdio` subprocess E2E + live Streamable HTTP/SSE E2E), `acme-crm-mcp --dump-tools` → `schema-diff.js --format sarif --fail-on error` | **12 / 12 PASS · EXIT 0** |

---

## Commercial Licensing

| Tier | Price | Entitlement | How to Purchase |
| :--- | :---: | :--- | :--- |
| **Solo License** (`MCPKIT-`) | **$79 USD** one-time | 1 individual developer · unlimited personal projects + 1 commercial production product · full source ZIP + SHA-256 | [Request Solo Checkout](https://ngrey9.github.io/veristack-studio/#contact) · [Direct Email](mailto:nguyennhanqng123@gmail.com?subject=MCPKit%20Pro%20Solo%20License%20(%2479)%20Purchase%20Request) |
| **Agency Unlimited** (`MCPKIT-AGENCY-`) | **$199 USD** one-time | Unlimited developers in one company/agency · unlimited commercial products & client VPC deployments · offline Ed25519 helper + priority email support | [Request Agency Unlimited](https://ngrey9.github.io/veristack-studio/#contact) · [Direct Email](mailto:nguyennhanqng123@gmail.com?subject=MCPKit%20Pro%20Agency%20Unlimited%20(%24199)%20Purchase%20Request) |

Self-serve Polar.sh Merchant of Record checkout links for VeriStack Studio (`ngrey9-studio`) are being finalized; until live checkout buttons are wired, use the contact link or direct email above for immediate invoice/payment link provisioning and instant release delivery. Covered by our **14-day technical refund guarantee** ([docs/refund.html](./docs/refund.html)).

---

## Transparency: AI-Assisted Engineering & Independent Verification

In line with modern enterprise software assurance expectations, VeriStack Studio discloses how MCPKit Pro is engineered and verified:

- **Human Architecture & Accountability:** MCPKit Pro is designed, maintained, and commercially supported by **Nguyen Thanh Nhan (`NGrey9`, VeriStack Studio)**.
- **AI-Assisted Development:** AI coding assistants were used to accelerate TypeScript scaffolding, adversarial edge-case generation, and documentation drafting.
- **Deterministic Offline Verification:** Every claim on this site — zero runtime dependencies, `15/15` SSRF vector blocking, 3-layer recursive redaction, SQLite WAL SHA-256 tamper detection, live `stdio` + Streamable HTTP/SSE E2E tests (`12/12 PASS`), SARIF 2.1.0 schema-diff output, and reproducible SHA-256 archive packaging — is verified by deterministic automated tests prior to release.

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
