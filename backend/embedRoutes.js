'use strict';

const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://www.hashmitools.com';
const TOOLS_DIR = path.join(__dirname, '..', 'tools');

const EMBED_TOOLS = {
  'zakat-calculator':   { file: 'zakat-calculator.html',   name: 'Zakat Calculator',         height: 760 },
  'pakistan-tax':       { file: 'pakistan-tax.html',       name: 'Pakistan Tax Calculator',  height: 780 },
  'emi-calculator':     { file: 'emi-calculator.html',     name: 'EMI Calculator',           height: 760 },
  'bmi-calculator':     { file: 'bmi-calculator.html',     name: 'BMI Calculator',           height: 680 },
  'currency-converter': { file: 'currency-converter.html', name: 'Currency Converter',       height: 640 },
  'prayer-times':       { file: 'prayer-times.html',       name: 'Prayer Times Calculator',  height: 720 },
};

function rebaseEmbedHtml(html) {
  let out = html
    .replace(/(\b(?:href|src|action)=["'])\.\.\//gi, '$1/')
    .replace(/(url\(["']?)\.\.\//gi, '$1/');
  out = out.replace(/(\bhref=["'])([a-z0-9_-]+\.html(?:#[^"']*)?)(["'])/gi, '$1/tools/$2$3');
  return out;
}

function registerEmbedRoutes(app) {
  const cache = {};
  const readTool = (file) => {
    if (!cache[file]) {
      cache[file] = fs.readFileSync(path.join(TOOLS_DIR, file), 'utf8');
    }
    return cache[file];
  };

  app.get('/embed/:slug', (req, res, next) => {
    const slug = String(req.params.slug || '').toLowerCase();
    const cfg = EMBED_TOOLS[slug];
    if (!cfg) return next();

    let html = rebaseEmbedHtml(readTool(cfg.file));

    // Prevent indexing of embed routes so they never compete with canonical tool pages
    if (/<meta\s+name=["']robots["']/i.test(html)) {
      html = html.replace(/(<meta\s+name=["']robots["']\s+content=")[^"]*(")/i, '$1noindex, follow$2');
    } else {
      html = html.replace('</head>', '  <meta name="robots" content="noindex, follow" />\n</head>');
    }

    // Remove AdSense scripts, embed modal script itself, header/navbar, footer, cookie banner, scroll-top, GEO article
    html = html
      .replace(/<script\b[^>]*adsbygoogle\.js[^>]*>[\s\S]*?<\/script>\s*/gi, '')
      .replace(/<script\b[^>]*embed-modal\.js[^>]*>[\s\S]*?<\/script>\s*/gi, '')
      .replace(/<header\b[\s\S]*?<\/header>/gi, '')
      .replace(/<footer\b[\s\S]*?<\/footer>/gi, '')
      .replace(/<section\b[^>]*class=["'][^"']*ht-geo-section[^"']*["'][^>]*>[\s\S]*?<\/section>/gi, '')
      .replace(/<div\b[^>]*class=["'][^"']*cookie-banner[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '')
      .replace(/<button\b[^>]*id=["']scrollTop["'][^>]*>[\s\S]*?<\/button>/gi, '');

    // Add distraction-free embed styles
    const embedStyle = `
  <style id="ht-embed-style">
    body { padding-top: 12px !important; margin: 0 !important; }
    .tool-page-wrapper { padding-top: 12px !important; padding-bottom: 12px !important; min-height: auto !important; }
    .breadcrumb, .ht-breadcrumb, .tool-hero, .page-hero, .related-tools-section, .faq-section, .sidebar-ad, .ad-slot { display: none !important; }
    .ht-embed-attribution {
      max-width: 960px; margin: 12px auto 16px; padding: 8px 16px;
      font-size: 12px; text-align: right; color: var(--text-secondary, #475569);
      font-family: Inter, system-ui, sans-serif;
    }
    .ht-embed-attribution a { color: #4f46e5; font-weight: 600; text-decoration: underline; }
    [data-theme="dark"] .ht-embed-attribution a { color: #a5b4fc; }
  </style>`;

    html = html.replace('</head>', `${embedStyle}\n</head>`);

    const attribution = `\n  <p class="ht-embed-attribution">Powered by <a href="${SITE_URL}/tools/${cfg.file}" target="_blank" rel="noopener">HashmiTools</a></p>\n`;
    html = html.replace('</body>', `${attribution}</body>`);

    // Allow external websites to iframe the widget
    res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Security-Policy', 'frame-ancestors *');
    res.setHeader('Content-Type', 'text/html; charset=UTF-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(html);
  });
}

module.exports = { registerEmbedRoutes, EMBED_TOOLS };
