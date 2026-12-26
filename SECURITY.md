# Security Policy

## Supported Versions

Security fixes and advisories are actively maintained for the current `1.x` commercial release line of **MCPKit Pro** and this public documentation portal:

| Version | Supported |
| :--- | :---: |
| `1.1.x` | Yes |
| `1.0.x` | Security fixes via `1.1.x` |
| `< 1.0.0` | No |

## Reporting a Vulnerability

Please **do not** disclose security vulnerabilities publicly in GitHub Issues, Discussions, or Pull Requests before coordinated triage is complete.

Report vulnerabilities privately using either channel:

1. **GitHub Private Vulnerability Reporting (Preferred):**
   [https://github.com/NGrey9/mcpkit-pro/security/advisories/new](https://github.com/NGrey9/mcpkit-pro/security/advisories/new)
2. **Direct Maintainer Security Email:**
   `nguyennhanqng123@gmail.com` (subject prefix: `[MCPKit Pro Security]`)

Please include:
- Affected component (`transport`, `oauth21`, `auth-ratelimit`, `redactor`, `ssrf`, `sql-analytics-mcp`, `wal-ledger`, `polar-license`, `init-client-config`, `schema-diff`, or `docs/`) and MCPKit Pro version (`v1.1.0`).
- Concrete reproduction steps, minimal proof-of-concept request/payload, and observed vs. expected behavior.
- Potential security impact (e.g., SSRF filter bypass, secret/PII redaction bypass, RBAC scope escape, constant-time auth regression, WAL hash-chain tamper evasion, license gate bypass, or static site XSS).

## Response & Remediation SLA

VeriStack Studio follows coordinated vulnerability disclosure practices aligned with OpenSSF recommendations:

- **Initial Acknowledgement:** Within **48 hours** of report receipt.
- **Triage & Severity Classification:** Within **5 business days**, including confirmation of reproducibility and remediation target.
- **Critical / Actively Exploited Issues:** Prioritized for emergency patch archive release and customer advisory within **24–72 hours**.
- **Standard Coordinated Disclosure Window:** **90 calendar days** from initial report, or earlier upon mutual agreement once a patched release ZIP and regression test are delivered to licensed customers.
- **Credit:** Reporters are credited in `CHANGELOG.md` and GitHub Security Advisories unless anonymity is requested.

## Security Architecture & Operational Boundaries

MCPKit Pro `v1.1.0` enforces the following tested invariants across both the licensed TypeScript starter kit and this static documentation site:

- **Zero External Runtime Supply Chain (`dependencies: {}`):** All routing, framing, cryptography, OAuth 2.1 JWT verification, DNS/IP validation, and SQLite WAL persistence use Node.js 24 built-in modules (`node:http`, `node:crypto`, `node:sqlite`, `node:dns/promises`, `node:net`).
- **OAuth 2.1 RFC 9728 & JWT Verification (`src/security/oauth21.ts`):** Serves `/.well-known/oauth-protected-resource` and RFC 9728 `WWW-Authenticate` challenges on HTTP `401`/`403`; verifies `HS256` (`timingSafeEqual`) and `RS256` (`crypto.verify` over local JWKS maps) with strict `iss`, `aud`, `exp`, `nbf`, `scope` enforcement, rejecting `alg: "none"`, symmetric/asymmetric key-confusion attacks, and `kty=oct` JWK smuggling (`6/6` adversarial vectors blocked).
- **Read-Only SQLite Analytics Guard (`examples/sql-analytics-mcp/`):** Enforces `PRAGMA query_only = ON` and `PRAGMA trusted_schema = OFF`, validates single parameterized `SELECT` queries against an explicit table allowlist (`10/10` write/DDL/PRAGMA/stacked/system-table/comma-join attacks blocked), enforces row & execution-time caps, and passes all output through the 3-layer PII redactor.
- **Outbound SSRF Guard (`src/security/ssrf.ts`):** Verified against 15/15 bypass vectors including IPv4 private/loopback/CGNAT/link-local/metadata ranges (`127.0.0.1`, `10/8`, `172.16/12`, `192.168/16`, `169.254.169.254`, `100.64/10`, `0.0.0.0`), IPv6 loopback/ULA/link-local/IPv4-mapped (`::1`, `::ffff:127.0.0.1`, `fc00::1`, `fe80::1`), NAT64 (`64:ff9b::127.0.0.1`), 6to4 (`2002:7f00:0001::1`), non-HTTP schemes (`file:///`), embedded URL credentials, multi-record DNS rebinding, and HTTP `3xx` redirects (`redirect: 'error'`). For defense-in-depth in high-assurance production VPCs, operators should also restrict egress at the network firewall or egress proxy layer to eliminate time-of-check/time-of-use (TOCTOU) DNS rebinding between DNS lookup and socket connect.
- **3-Layer Zero-Leak Output Redactor (`src/security/redactor.ts`):** Recursively redacts sensitive field names, nested URL-encoded tokens/credentials, JWTs, Bearer/Basic headers, PEM private keys, database connection strings, Luhn-valid credit cards, MOD-97 IBANs, and SSNs while handling circular references safely before tool outputs enter LLM context.
- **Tamper-Evident WAL Audit Ledger (`src/audit/wal-ledger.ts`):** Uses native `node:sqlite` in WAL mode (`synchronous = FULL`) with an append-only SHA-256 hash chain (`verifyChain()`) and persistent `Idempotency-Key` conflict detection (`-32009`).
- **Authentication, RBAC & Licensing (`src/security/auth-ratelimit.ts`, `src/billing/polar-license.ts`):** Verifies SHA-256 API key digests via `crypto.timingSafeEqual`, enforces per-tool wildcard RBAC scopes and bounded token-bucket quotas (`429 Retry-After`), and implements fail-closed Polar.sh online validation plus Ed25519 air-gapped offline envelopes.
- **Static Documentation Site (`docs/`):** Zero external CDNs, zero trackers, zero cookies, zero `innerHTML` or JavaScript sinks, and zero inline `on*=`/`style=` attributes.
