import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');

const HTML_FILES = ['index.html', 'privacy.html', 'terms.html', 'refund.html'];
const ALL_DOCS_FILES = [...HTML_FILES, 'styles.css', 'favicon.svg'];
const EXPECTED_RELEASE_SHA256 =
  '529b09d8f53581258a9527b73be5ac017b0bba17b5068d7b99622644e95f5e6b';
const EXPECTED_STRICT_CSP =
  "default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none';";
const EXPECTED_SOLO_CHECKOUT_URL =
  'https://buy.polar.sh/polar_cl_0mHchsCblpdbS93PtJCSiXGApQB9sij3iiEE23Hc6Et';
const EXPECTED_AGENCY_CHECKOUT_URL =
  'https://buy.polar.sh/polar_cl_xk6mV8sTK3shHiafTZmJAnRYEUAjFXegHNi6H2O7gVL';
const ALLOWED_POLAR_CHECKOUT_URLS = new Set([
  EXPECTED_SOLO_CHECKOUT_URL,
  EXPECTED_AGENCY_CHECKOUT_URL,
]);

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

function walkRepo(dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  for (const entry of entries) {
    if (entry.name === '.git') {
      continue;
    }
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).split(path.sep).join('/');
    if (entry.isDirectory()) {
      results.push({ type: 'dir', rel, full });
      walkRepo(full, results);
    } else if (entry.isFile()) {
      results.push({ type: 'file', rel, full });
    }
  }
  return results;
}

/**
 * Strict stack-based HTML validator (zero external dependencies).
 */
function inspectHtmlDocument(html, fileLabel) {
  assert.match(html, /^<!doctype html>/i, `${fileLabel}: missing <!doctype html>`);
  assert.match(html, /<html\b[^>]*\blang="en"/i, `${fileLabel}: missing <html lang="en">`);
  assert.match(html, /<meta\b[^>]*charset="utf-8"/i, `${fileLabel}: missing UTF-8 charset meta`);
  assert.match(html, /<meta\b[^>]*name="viewport"/i, `${fileLabel}: missing viewport meta`);
  assert.match(html, /<meta\b[^>]*name="description"/i, `${fileLabel}: missing description meta`);
  assert.match(html, /<title>[^<]+<\/title>/i, `${fileLabel}: missing <title>`);

  const cspMatch = html.match(
    /<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*content="([^"]+)"/i,
  );
  assert.ok(cspMatch, `${fileLabel}: missing Content-Security-Policy meta tag`);
  assert.equal(
    cspMatch[1],
    EXPECTED_STRICT_CSP,
    `${fileLabel}: Strict CSP mismatch (expected connect-src 'none')`,
  );

  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '<script></script>')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '<style></style>');

  const stack = [];
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^<>]*?)?\/?>/g;
  let match;
  while ((match = tagRegex.exec(cleaned)) !== null) {
    const full = match[0];
    const tag = match[1].toLowerCase();
    if (VOID_TAGS.has(tag) || full.endsWith('/>')) {
      continue;
    }
    if (full.startsWith('</')) {
      assert.ok(stack.length > 0, `${fileLabel}: unexpected closing tag </${tag}>`);
      const popped = stack.pop();
      assert.equal(
        popped,
        tag,
        `${fileLabel}: mismatched closing tag </${tag}>, expected </${popped}>`,
      );
    } else {
      stack.push(tag);
    }
  }
  assert.deepEqual(
    stack,
    [],
    `${fileLabel}: unclosed HTML tags remaining: ${stack.join(', ')}`,
  );

  const h1Matches = cleaned.match(/<h1\b/gi) || [];
  assert.equal(
    h1Matches.length,
    1,
    `${fileLabel}: expected exactly one <h1>, found ${h1Matches.length}`,
  );

  const ids = new Set();
  const idRegex = /\bid="([^"]+)"/g;
  while ((match = idRegex.exec(cleaned)) !== null) {
    const id = match[1];
    assert.ok(!ids.has(id), `${fileLabel}: duplicate id="${id}"`);
    ids.add(id);
  }

  const refs = [];
  const refRegex = /\b(href|src)="([^"]+)"/g;
  while ((match = refRegex.exec(cleaned)) !== null) {
    refs.push({ attr: match[1], value: match[2] });
  }

  return { ids, refs, cleaned };
}

test('Commercial IP protection: zero paid source code, zero ZIPs, zero build artifacts exposed', () => {
  const entries = walkRepo(ROOT);
  const forbiddenDirs = new Set([
    'src',
    'examples',
    'dist',
    'build',
    'scripts',
    'node_modules',
    'test',
  ]);
  const forbiddenNames = new Set([
    'Dockerfile',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    ['POLAR_', 'PRODUCT_', 'SETUP.md'].join(''),
  ]);
  const forbiddenExts = [
    '.zip',
    '.sha256',
    '.ts',
    '.sqlite',
    '.sqlite-wal',
    '.sqlite-shm',
    '.db',
    '.tar.gz',
  ];

  for (const entry of entries) {
    const base = path.posix.basename(entry.rel);
    if (entry.type === 'dir') {
      assert.ok(
        !forbiddenDirs.has(base),
        `Forbidden paid/build directory leaked in public repo: ${entry.rel}`,
      );
    } else {
      assert.ok(
        !forbiddenNames.has(base),
        `Forbidden commercial/internal file leaked in public repo: ${entry.rel}`,
      );
      const lower = base.toLowerCase();
      for (const ext of forbiddenExts) {
        assert.ok(
          !lower.endsWith(ext),
          `Forbidden artifact extension (${ext}) leaked in public repo: ${entry.rel}`,
        );
      }
    }
  }

  for (const requiredRel of [
    'README.md',
    'SECURITY.md',
    'CHANGELOG.md',
    'LICENSE',
    '.gitignore',
    'docs/.nojekyll',
    'docs/favicon.svg',
    'docs/styles.css',
    'docs/index.html',
    'docs/privacy.html',
    'docs/terms.html',
    'docs/refund.html',
    'tests/verify-site.test.mjs',
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, requiredRel)), `Missing required file: ${requiredRel}`);
  }

  const nojekyllSize = fs.statSync(path.join(DOCS_DIR, '.nojekyll')).size;
  assert.equal(nojekyllSize, 0, 'docs/.nojekyll must be an empty 0-byte marker file');

  const svg = fs.readFileSync(path.join(DOCS_DIR, 'favicon.svg'), 'utf8').trim();
  assert.match(svg, /^<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, 'docs/favicon.svg missing xmlns');
  assert.match(svg, /<\/svg>$/, 'docs/favicon.svg missing closing </svg>');
  assert.doesNotMatch(svg, /<script\b/i, 'docs/favicon.svg must not contain <script>');
  assert.doesNotMatch(svg, /\bon[a-z]+\s*=/i, 'docs/favicon.svg must not contain inline event handlers');
});

test('All 4 HTML pages enforce Strict CSP, balanced tags, subpath-safe ./ URLs, and verified live Polar.sh checkout CTAs', () => {
  const parsedByFile = new Map();

  for (const file of HTML_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    parsedByFile.set(file, inspectHtmlDocument(content, `docs/${file}`));
  }

  const allowedExternalHosts = new Set(['ngrey9.github.io', 'buy.polar.sh']);

  for (const [file, { ids, refs }] of parsedByFile.entries()) {
    let relativeLocalCount = 0;

    for (const { attr, value } of refs) {
      assert.ok(!value.startsWith('http://'), `docs/${file}: insecure http:// link ${value}`);
      assert.ok(!value.startsWith('javascript:'), `docs/${file}: forbidden javascript: link ${value}`);
      assert.ok(
        !value.startsWith('/'),
        `docs/${file}: root-absolute path breaks GitHub Pages subpath (/mcpkit-pro/): ${attr}="${value}"`,
      );

      if (value.startsWith('mailto:')) {
        assert.match(
          value,
          /^mailto:nguyennhanqng123@gmail\.com(\?.*)?$/,
          `docs/${file}: unexpected mailto address ${value}`,
        );
        continue;
      }

      if (value.startsWith('https://')) {
        const parsed = new URL(value);
        assert.ok(
          allowedExternalHosts.has(parsed.hostname),
          `docs/${file}: unexpected external host in ${attr}="${value}"`,
        );
        if (parsed.hostname === 'buy.polar.sh') {
          assert.ok(
            ALLOWED_POLAR_CHECKOUT_URLS.has(value),
            `docs/${file}: unauthorized Polar checkout URL ${value}`,
          );
          assert.equal(file, 'index.html', `docs/${file}: Polar checkout links belong only on docs/index.html`);
          continue;
        }
        assert.ok(
          parsed.pathname.startsWith('/veristack-studio/'),
          `docs/${file}: external link must target live VeriStack Studio portal: ${value}`,
        );
        continue;
      }

      if (value.startsWith('#')) {
        const anchor = value.slice(1);
        assert.ok(ids.has(anchor), `docs/${file}: broken in-page anchor ${value}`);
        continue;
      }

      assert.ok(
        value.startsWith('./'),
        `docs/${file}: local asset/page link must use explicit ./ relative prefix: ${attr}="${value}"`,
      );
      relativeLocalCount += 1;

      const [targetWithDot, hash] = value.split('#');
      const targetRel = targetWithDot.slice(2);
      const targetPath = path.join(DOCS_DIR, targetRel);
      assert.ok(fs.existsSync(targetPath), `docs/${file}: broken local ${attr}="${value}"`);
      if (hash && parsedByFile.has(targetRel)) {
        assert.ok(
          parsedByFile.get(targetRel).ids.has(hash),
          `docs/${file}: broken cross-page anchor ${value}`,
        );
      }
    }

    assert.ok(relativeLocalCount >= 4, `docs/${file}: expected ./ relative asset & legal links`);
  }

  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  const soloCtaMatch = indexHtml.match(/<a\b[^>]*\bid="cta-solo"[^>]*>/i);
  const agencyCtaMatch = indexHtml.match(/<a\b[^>]*\bid="cta-agency"[^>]*>/i);
  assert.ok(soloCtaMatch, 'docs/index.html missing id="cta-solo" primary CTA');
  assert.ok(agencyCtaMatch, 'docs/index.html missing id="cta-agency" primary CTA');
  assert.ok(
    soloCtaMatch[0].includes(`href="${EXPECTED_SOLO_CHECKOUT_URL}"`),
    `docs/index.html #cta-solo must point to live Polar.sh Solo checkout ${EXPECTED_SOLO_CHECKOUT_URL}`,
  );
  assert.ok(
    agencyCtaMatch[0].includes(`href="${EXPECTED_AGENCY_CHECKOUT_URL}"`),
    `docs/index.html #cta-agency must point to live Polar.sh Agency checkout ${EXPECTED_AGENCY_CHECKOUT_URL}`,
  );

  const indexPolarLinks = [...indexHtml.matchAll(/https:\/\/buy\.polar\.sh\/[^\s"'<>)]+/g)].map((m) => m[0]);
  assert.equal(indexPolarLinks.length, 2, `Expected exactly 2 Polar.sh checkout links on docs/index.html, found ${indexPolarLinks.length}`);
  assert.deepEqual(
    new Set(indexPolarLinks),
    ALLOWED_POLAR_CHECKOUT_URLS,
    'docs/index.html Polar.sh checkout links must match exact live Solo + Agency URLs',
  );
});

test('Zero external CDNs, zero trackers, zero XSS sinks, zero inline on*=/style=', () => {
  const forbiddenCdnOrTracker = [
    /fonts\.googleapis\.com/i,
    /fonts\.gstatic\.com/i,
    /cdnjs\.cloudflare\.com/i,
    /cdn\.jsdelivr\.net/i,
    /unpkg\.com/i,
    /googletagmanager\.com/i,
    /google-analytics\.com/i,
    /connect\.facebook\.net/i,
    /hotjar\.com/i,
    /plausible\.io/i,
    /mixpanel\.com/i,
    /segment\.com/i,
  ];

  const forbiddenXssSinks = [
    new RegExp(['\\binner', 'HTML\\b'].join(''), 'i'),
    new RegExp(['\\bouter', 'HTML\\b'].join(''), 'i'),
    new RegExp(['\\binsert', 'AdjacentHTML\\s*\\('].join(''), 'i'),
    new RegExp(['\\bdocument\\.', 'write\\s*\\('].join(''), 'i'),
    new RegExp(['\\bev', 'al\\s*\\('].join('')),
    new RegExp(['\\bnew\\s+Func', 'tion\\s*\\('].join('')),
  ];

  for (const file of ALL_DOCS_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    for (const pattern of forbiddenCdnOrTracker) {
      assert.doesNotMatch(content, pattern, `docs/${file}: external CDN/tracker matched ${pattern}`);
    }
    for (const sink of forbiddenXssSinks) {
      assert.doesNotMatch(content, sink, `docs/${file}: forbidden XSS sink matched ${sink}`);
    }
  }

  const css = fs.readFileSync(path.join(DOCS_DIR, 'styles.css'), 'utf8');
  assert.doesNotMatch(css, /url\(\s*['"]?https?:/i, 'docs/styles.css must not load external URLs');
  assert.doesNotMatch(css, /@import\s+/i, 'docs/styles.css must not use @import');

  for (const file of HTML_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    assert.doesNotMatch(content, /\bon[a-z]+\s*=/i, `docs/${file}: forbidden inline event handler`);
    assert.doesNotMatch(content, /\bstyle\s*=/i, `docs/${file}: forbidden inline style attribute`);
    assert.doesNotMatch(content, /<script\b/i, `docs/${file}: unexpected <script> tag in zero-JS static page`);
    assert.doesNotMatch(content, /<link\b[^>]*href="https?:/i, `docs/${file}: external stylesheet/font forbidden`);
  }
});

test('Zero placeholders, zero fake testimonials, zero internal paths, only allowlisted Polar URLs, zero GH013 secrets', () => {
  const forbiddenPatterns = [
    // Internal workstation paths & project folder leaks
    new RegExp(['Make', 'Money', 'v2'].join(''), 'i'),
    new RegExp(['C:', '\\\\', 'Users'].join(''), 'i'),
    new RegExp(['C:', '/', 'Users'].join(''), 'i'),
    new RegExp(['tracks', '/', 'mcp-saas-starter-kit'].join(''), 'i'),
    new RegExp(['POLAR_', 'PRODUCT_', 'SETUP'].join(''), 'i'),
    // Placeholders
    new RegExp(['YO', 'UR_'].join('')),
    new RegExp(['\\[INS', 'ERT'].join(''), 'i'),
    new RegExp(['\\bTO', 'DO\\b'].join('')),
    new RegExp(['\\bTB', 'D\\b'].join('')),
    new RegExp(['\\bFIX', 'ME\\b'].join('')),
    new RegExp(['Lorem ', 'ipsum'].join(''), 'i'),
    new RegExp(['example', '\\.com'].join(''), 'i'),
    new RegExp(['REPLACE', '_ME'].join(''), 'i'),
    // Fake testimonials
    new RegExp(['50\\+\\s*happy\\s*', 'clients'].join(''), 'i'),
    new RegExp(['trusted\\s+by\\s+for', 'tune\\s+500'].join(''), 'i'),
    new RegExp(['as\\s+seen\\s+in\\s+for', 'bes'].join(''), 'i'),
    new RegExp(['client\\s+testi', 'monials'].join(''), 'i'),
    // GH013 secret token signatures
    new RegExp(['\\bgh', 'p_[A-Za-z0-9]{20,}'].join('')),
    new RegExp(['\\bgithub_', 'pat_[A-Za-z0-9_]{20,}'].join('')),
    new RegExp(['\\bsk_', 'live_[A-Za-z0-9]{16,}'].join('')),
    new RegExp(['\\bpolar_', 'oat_[A-Za-z0-9_]{16,}'].join('')),
    new RegExp(['\\bAK', 'IA[0-9A-Z]{16}\\b'].join('')),
    new RegExp(['-----BEGIN\\s+(?:RSA|EC|OPENSSH|DSA)\\s+PRIVATE\\s+KEY-----'].join('')),
  ];

  const entries = walkRepo(ROOT).filter((e) => e.type === 'file');
  for (const { rel, full } of entries) {
    const content = fs.readFileSync(full, 'utf8');
    for (const pattern of forbiddenPatterns) {
      assert.doesNotMatch(content, pattern, `${rel}: forbidden leak/placeholder/secret matched ${pattern}`);
    }
    const polarUrls = [...content.matchAll(/https?:\/\/buy\.polar\.sh\/[^\s"'<>)\]`]+/gi)].map((m) => m[0]);
    for (const url of polarUrls) {
      assert.ok(
        ALLOWED_POLAR_CHECKOUT_URLS.has(url),
        `${rel}: unauthorized Polar.sh checkout URL ${url}`,
      );
    }
  }
});

test('Release SHA-256 checksum, security benchmarks, licensing tiers, AI disclosure & legal notices match across docs', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const changelog = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
  const security = fs.readFileSync(path.join(ROOT, 'SECURITY.md'), 'utf8');
  const license = fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  const privacyHtml = fs.readFileSync(path.join(DOCS_DIR, 'privacy.html'), 'utf8');
  const termsHtml = fs.readFileSync(path.join(DOCS_DIR, 'terms.html'), 'utf8');
  const refundHtml = fs.readFileSync(path.join(DOCS_DIR, 'refund.html'), 'utf8');

  for (const [label, text] of [
    ['README.md', readme],
    ['CHANGELOG.md', changelog],
    ['docs/index.html', indexHtml],
  ]) {
    assert.ok(
      text.includes(EXPECTED_RELEASE_SHA256),
      `${label}: missing published release SHA-256 ${EXPECTED_RELEASE_SHA256}`,
    );
    assert.ok(text.includes('125,267'), `${label}: missing verified release archive byte size 125,267`);
    assert.ok(text.includes('15/15') || text.includes('15 / 15'), `${label}: missing 15/15 SSRF benchmark`);
    assert.ok(text.includes('RFC 9728'), `${label}: missing OAuth 2.1 RFC 9728 documentation`);
    assert.ok(text.includes('query_only'), `${label}: missing SQLite read-only analytics guard documentation`);
    assert.ok(text.includes('0.79 ms'), `${label}: missing measured HTTP p50 latency benchmark`);
    assert.ok(text.includes('SARIF 2.1.0'), `${label}: missing SARIF 2.1.0 benchmark`);
    assert.ok(text.includes('WAL'), `${label}: missing SQLite WAL audit ledger benchmark`);
  }

  assert.ok(readme.includes('AI-Assisted'), 'README.md: missing transparent AI-Assisted disclosure');
  assert.ok(readme.includes('$79') && readme.includes('$199'), 'README.md: missing $79 / $199 pricing tiers');
  assert.ok(
    readme.includes(EXPECTED_SOLO_CHECKOUT_URL) && readme.includes(EXPECTED_AGENCY_CHECKOUT_URL),
    'README.md: missing live Polar.sh Solo & Agency checkout URLs',
  );
  assert.ok(indexHtml.includes('$79') && indexHtml.includes('$199'), 'docs/index.html: missing $79 / $199 pricing tiers');
  assert.ok(
    indexHtml.includes('mcpkit-pro-v1.1.0.zip.sha256') && indexHtml.includes('License Key'),
    'docs/index.html: missing instant License Key + .sha256 delivery notice',
  );
  assert.ok(security.includes('nguyennhanqng123@gmail.com'), 'SECURITY.md: missing security contact email');
  assert.ok(license.includes('COMMERCIAL STARTER KIT EULA'), 'LICENSE: missing Commercial EULA notice');
  assert.ok(license.includes('VeriStack Studio'), 'LICENSE: missing VeriStack Studio ownership notice');

  for (const [label, html] of [
    ['privacy.html', privacyHtml],
    ['terms.html', termsHtml],
    ['refund.html', refundHtml],
  ]) {
    assert.ok(html.includes('VeriStack Studio (ngrey9-studio)'), `docs/${label}: missing studio identity`);
    assert.ok(html.includes('nguyennhanqng123@gmail.com'), `docs/${label}: missing real contact email`);
    assert.ok(html.includes('Polar.sh'), `docs/${label}: missing Polar.sh Merchant of Record notice`);
  }
  assert.ok(refundHtml.includes('14 calendar days'), 'docs/refund.html: missing 14 calendar days refund policy');
});
