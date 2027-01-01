'use strict';

const fs = require('fs');
const path = require('path');
const { registerPseoRoutes, PRAYER_CITIES, CURRENCY_PAIRS, INTENT_PAGES } = require('../backend/pseoRoutes');
const { generateSitemapXml } = require('../backend/sitemapGenerator');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://www.hashmitools.com';

const PUBLIC_FILES = [
  'index.html',
  'about.html',
  'blog.html',
  'contact.html',
  'disclaimer.html',
  'learn-science.html',
  'privacy.html',
  'sitemap.html',
  'terms.html',
  'trending.html',
  'ads.txt',
  'robots.txt',
  'sitemap.xml',
  'sitemap-images.xml',
  'rss.xml',
  'llms.txt',
  'llms-full.txt',
  'manifest.json',
  'site.webmanifest',
  '7f3c9d2e8a1b4f6e9c0d2a5b8e1f4c7d.txt',
  'favicon.ico',
  'favicon.png',
  'favicon.svg',
  'apple-touch-icon.png',
  'og-image.png',
];

const PUBLIC_DIRS = [
  '.well-known',
  'assets',
  'blog',
  'css',
  'images',
  'js',
  'software',
  'tools',
];

function copyDirRecursive(src, dest, skipNames = new Set()) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (skipNames.has(entry.name)) continue;
    if (entry.name.startsWith('.') && entry.name !== '.well-known') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function stripTags(str) {
  return String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function decodeBasicEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function generateLlmsFullTxt() {
  const lines = [
    '# HashmiTools — Complete Tool & Page Directory (llms-full.txt)',
    '',
    `> HashmiTools (${SITE_URL}) is a free online toolkit offering 50+ calculators, converters, PDF/image editors, developer utilities, Islamic tools, and Pakistan-specific tax/finance tools. Most tools run directly in the user's browser with zero signup and zero server uploads.`,
    '',
    '## Core Pages',
    `- [Homepage](${SITE_URL}/): Browse all free online tools across 9 categories.`,
    `- [Trending Tools](${SITE_URL}/trending.html): Most-used calculators and utilities.`,
    `- [Blog & Guides](${SITE_URL}/blog.html): Practical guides on Zakat, FBR taxes, EMI, freelancing, and dev tools.`,
    `- [Learn Science](${SITE_URL}/learn-science.html): Interactive browser simulations.`,
    `- [XML Sitemap](${SITE_URL}/sitemap.xml): Full canonical URL index.`,
    '',
    '## All Tools & Category Hubs',
  ];

  const toolsDir = path.join(ROOT, 'tools');
  const toolFiles = fs.readdirSync(toolsDir)
    .filter(f => f.endsWith('.html') && f !== 'compress-pdf.html')
    .sort();

  for (const file of toolFiles) {
    const html = fs.readFileSync(path.join(toolsDir, file), 'utf8');
    const title = decodeBasicEntities(stripTags(/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] || file));
    const desc = decodeBasicEntities(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i.exec(html)?.[1] || '');
    const canon = /<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i.exec(html)?.[1] || `${SITE_URL}/tools/${file}`;
    lines.push(`- [${title}](${canon}): ${desc}`);
  }

  lines.push('', '## Programmatic Prayer Times City Pages');
  for (const [slug, info] of Object.entries(PRAYER_CITIES)) {
    lines.push(`- [Prayer Times in ${info.city}, ${info.country}](${SITE_URL}/prayer-times/${slug}): Daily Fajr, Dhuhr, Asr, Maghrib, Isha timings (${info.lat.toFixed(4)}°, ${info.lng.toFixed(4)}°), Qibla ${info.qibla}, method: ${info.method}.`);
  }

  lines.push('', '## Programmatic Currency Converter Pair Pages');
  for (const [slug, info] of Object.entries(CURRENCY_PAIRS)) {
    lines.push(`- [${info.from} to ${info.to} Converter](${SITE_URL}/currency-converter/${slug}): Convert ${info.fromName} to ${info.toName} — ${info.note}`);
  }

  lines.push('', '## Task-Specific PDF & Image Intent Pages');
  for (const [slug, cfg] of Object.entries(INTENT_PAGES)) {
    lines.push(`- [${cfg.h1}](${SITE_URL}/${slug}): ${cfg.description}`);
  }

  const blogDir = path.join(ROOT, 'blog');
  if (fs.existsSync(blogDir)) {
    lines.push('', '## Blog Articles');
    for (const file of fs.readdirSync(blogDir).filter(f => f.endsWith('.html')).sort()) {
      const html = fs.readFileSync(path.join(blogDir, file), 'utf8');
      const title = decodeBasicEntities(stripTags(/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] || file));
      const desc = decodeBasicEntities(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i.exec(html)?.[1] || '');
      lines.push(`- [${title}](${SITE_URL}/blog/${file}): ${desc}`);
    }
  }

  lines.push('', '## Policies & Information');
  for (const p of ['about.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html', 'sitemap.html']) {
    lines.push(`- [${p.replace('.html', '')}](${SITE_URL}/${p})`);
  }

  return lines.join('\n') + '\n';
}

function prerenderPseoToDist() {
  const routes = [];
  const fakeApp = {
    get(pattern, handler) {
      routes.push({ pattern, handler });
    },
  };
  registerPseoRoutes(fakeApp);

  const renderRoute = (urlPath) => {
    for (const { pattern, handler } of routes) {
      let params = null;
      if (pattern === '/prayer-times/:city' && urlPath.startsWith('/prayer-times/')) {
        params = { city: urlPath.slice('/prayer-times/'.length) };
      } else if (pattern === '/currency-converter/:pair' && urlPath.startsWith('/currency-converter/')) {
        params = { pair: urlPath.slice('/currency-converter/'.length) };
      } else if (pattern === urlPath) {
        params = {};
      }
      if (!params) continue;

      let sentHtml = null;
      const req = { params, path: urlPath };
      const res = {
        setHeader() {},
        send(body) { sentHtml = body; },
      };
      handler(req, res, () => {});
      if (sentHtml) return sentHtml;
    }
    return null;
  };

  const allPaths = [
    ...Object.keys(PRAYER_CITIES).map(slug => `/prayer-times/${slug}`),
    ...Object.keys(CURRENCY_PAIRS).map(slug => `/currency-converter/${slug}`),
    ...Object.keys(INTENT_PAGES).map(slug => `/${slug}`),
  ];

  let count = 0;
  for (const urlPath of allPaths) {
    const html = renderRoute(urlPath);
    if (!html) {
      throw new Error(`Failed to pre-render pSEO route: ${urlPath}`);
    }
    const outDir = path.join(DIST, urlPath.replace(/^\//, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
    count++;
  }
  return count;
}

function main() {
  // 1. Regenerate sitemap.xml & llms-full.txt at root so Express & git stay in sync
  const sitemapXml = generateSitemapXml();
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

  const llmsFull = generateLlmsFullTxt();
  fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), llmsFull, 'utf8');

  // 2. Clean & rebuild dist/
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  // 3. Copy root public files
  for (const file of PUBLIC_FILES) {
    const src = path.join(ROOT, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(DIST, file));
    }
  }

  // 4. Copy public directories (exclude duplicate redirect file tools/compress-pdf.html)
  for (const dir of PUBLIC_DIRS) {
    const src = path.join(ROOT, dir);
    const dest = path.join(DIST, dir);
    const skip = dir === 'tools' ? new Set(['compress-pdf.html']) : new Set();
    copyDirRecursive(src, dest, skip);
  }

  // 5. Pre-render all pSEO sub-pages as real static HTML files
  const pseoCount = prerenderPseoToDist();

  // 5b. Inline critical CSS into dist/index.html (zero render-blocking CSS, zero CLS)
  const distIndexPath = path.join(DIST, 'index.html');
  const styleMinPath = path.join(ROOT, 'css', 'style.min.css');
  const mobileMinPath = path.join(ROOT, 'assets', 'css', 'mobile.min.css');
  if (fs.existsSync(distIndexPath) && fs.existsSync(styleMinPath) && fs.existsSync(mobileMinPath)) {
    let idxHtml = fs.readFileSync(distIndexPath, 'utf8');
    const styleMin = fs.readFileSync(styleMinPath, 'utf8');
    const mobileMin = fs.readFileSync(mobileMinPath, 'utf8');
    const inlinedStyle = `<style id="ht-inlined-css">${styleMin}\n${mobileMin}</style>`;
    idxHtml = idxHtml
      .replace(/<link\s+rel=["']stylesheet["']\s+href=["']css\/style\.min\.css["']\s*\/?>/i, inlinedStyle)
      .replace(/<link\s+rel=["']stylesheet["']\s+href=["']assets\/css\/mobile\.min\.css["']\s*\/?>\s*/i, '');
    fs.writeFileSync(distIndexPath, idxHtml, 'utf8');
  }

  // 6. Sanity check critical output files
  for (const reqFile of ['index.html', 'sitemap.xml', 'robots.txt', 'ads.txt', 'llms.txt', 'llms-full.txt', 'tools/zakat-calculator.html']) {
    if (!fs.existsSync(path.join(DIST, reqFile))) {
      throw new Error(`Missing required dist file: ${reqFile}`);
    }
  }

  const distTools = fs.readdirSync(path.join(DIST, 'tools')).filter(f => f.endsWith('.html')).length;
  console.log(`Built dist/ successfully: ${distTools} tool/hub pages, ${pseoCount} pre-rendered pSEO pages, sitemap.xml, and llms-full.txt`);
}

main();
