import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE_URL = 'https://www.contextmuse.com';

const failures = [];
const warnings = [];

function check(cond, msg) {
  if (!cond) failures.push(msg);
}

// 1. Parse robots.txt Disallow rules
const robotsTxt = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
const disallowedPaths = robotsTxt
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => /^Disallow:/i.test(l))
  .map((l) => l.replace(/^Disallow:\s*/i, '').trim())
  .filter(Boolean);

// 2. Parse sitemap.xml and verify every URL resolves, is indexable, and has healthy metadata
const sitemapXml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());

check(sitemapUrls.length >= 25, `sitemap.xml has too few URLs (${sitemapUrls.length})`);
check(sitemapUrls.includes(`${BASE_URL}/blueprints/`), 'sitemap.xml is missing /blueprints/');
check(sitemapUrls.includes(`${BASE_URL}/prompt-pack/`), 'sitemap.xml is missing /prompt-pack/');

const seenTitles = new Map();

for (const url of sitemapUrls) {
  check(url.startsWith(BASE_URL), `Non-canonical origin in sitemap.xml: ${url}`);
  const relPath = url.replace(BASE_URL, '');

  // Check robots.txt doesn't block a sitemap URL
  for (const dis of disallowedPaths) {
    if (relPath === dis || (dis.endsWith('/') && relPath.startsWith(dis))) {
      failures.push(`Sitemap URL ${relPath} is blocked by robots.txt Disallow: ${dis}`);
    }
  }

  // Resolve to file on disk
  const localFile =
    relPath === '/'
      ? path.join(ROOT, 'index.html')
      : path.join(ROOT, relPath.replace(/^\/+/, ''), 'index.html');

  if (!fs.existsSync(localFile)) {
    failures.push(`Sitemap URL ${url} missing local HTML file: ${path.relative(ROOT, localFile)}`);
    continue;
  }

  const html = fs.readFileSync(localFile, 'utf8');

  // Indexability check
  const robotsMatch =
    html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']robots["']/i);
  if (robotsMatch && /noindex/i.test(robotsMatch[1])) {
    failures.push(`Sitemap URL ${url} has meta robots="${robotsMatch[1]}"`);
  }

  // Canonical check
  const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  if (!canonMatch) {
    failures.push(`Sitemap URL ${url} is missing <link rel="canonical">`);
  } else if (canonMatch[1] !== url) {
    failures.push(`Canonical mismatch on ${url}: found ${canonMatch[1]}`);
  }

  // Title check
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';
  const decodedTitle = rawTitle.replace(/&amp;/g, '&');

  if (!decodedTitle) {
    failures.push(`Missing <title> on ${url}`);
  } else {
    if (decodedTitle.length < 25) {
      failures.push(`Title too short (${decodedTitle.length}ch) on ${url}: "${decodedTitle}"`);
    }
    if (decodedTitle.length > 75) {
      warnings.push(`Title slightly long (${decodedTitle.length}ch) on ${url}: "${decodedTitle}"`);
    }
    if (seenTitles.has(decodedTitle)) {
      failures.push(`Duplicate <title> "${decodedTitle}" on ${url} and ${seenTitles.get(decodedTitle)}`);
    } else {
      seenTitles.set(decodedTitle, url);
    }
  }

  // Meta description check
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
  if (!descMatch || descMatch[1].trim().length < 40) {
    warnings.push(`Short or missing meta description on ${url}`);
  }
}

// 3. Guard against deprecated customer-wanted Lone Wolf screenshots re-entering public pages
const DEPRECATED_ASSETS = [
  '/assets/images/lonewolf-cover.webp',
  '/assets/images/lonewolf-screenshot.webp',
  '/assets/images/lonewolf-commercial-spread.webp',
];
const PUBLIC_HTML_CHECKS = [
  'src/components/home/FeaturedProof.jsx',
  'work/lone-wolf-dumpsters/index.html',
  'services/quote-lead-systems/index.html',
  'systems/client-builds/index.html',
  'proof-of-work/index.html',
  'contact/success/index.html',
];
for (const relFile of PUBLIC_HTML_CHECKS) {
  const full = path.join(ROOT, relFile);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, 'utf8');
  for (const bad of DEPRECATED_ASSETS) {
    if (content.includes(bad)) {
      failures.push(`Deprecated visual asset ${bad} found in ${relFile}`);
    }
  }
}

// 4. Verify core SPA route titles are <= 62 characters
const CORE_SPA_FILES = [
  'index.html',
  'work/index.html',
  'build/index.html',
  'blueprints/index.html',
  'lab/index.html',
  'lab/design-intelligence/index.html',
  'method/index.html',
  'prompt-pack/index.html',
  'about/index.html',
  'services/quote-lead-systems/index.html',
  'work/lone-wolf-dumpsters/index.html',
];
for (const relFile of CORE_SPA_FILES) {
  const html = fs.readFileSync(path.join(ROOT, relFile), 'utf8');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').replace(/&amp;/g, '&').trim() : '';
  if (title.length < 30 || title.length > 62) {
    failures.push(`Core route ${relFile} title length out of 30–62ch SEO band (${title.length}ch): "${title}"`);
  }
}

// 5. Verify key capture assets exist on disk
const REQUIRED_CAPTURES = [
  'assets/captures/wolfridge-live.jpg',
  'assets/captures/blueprints/showcase-cover.png',
  'assets/captures/blueprints/docs-pack/doc-01-proposal-sow.png',
];
for (const asset of REQUIRED_CAPTURES) {
  check(fs.existsSync(path.join(ROOT, asset)), `Required visual capture missing: ${asset}`);
}

console.log(`[verify-seo-health] Checked ${sitemapUrls.length} sitemap URLs and ${CORE_SPA_FILES.length} core SEO routes.`);
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
if (failures.length > 0) {
  console.error(`\nFAILURES (${failures.length}):`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log('✓ All SEO, indexability, title-length, and visual asset health checks passed.');
