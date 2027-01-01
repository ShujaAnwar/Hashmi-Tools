'use strict';

const fs = require('fs');
const path = require('path');
const { getAllPseoPaths } = require('./pseoRoutes');

const SITE_URL = 'https://www.hashmitools.com';
const ROOT_DIR = path.join(__dirname, '..');

const HUB_SLUGS = new Set([
  'ai.html', 'developer.html', 'finance.html', 'health.html',
  'image-tools.html', 'islamic.html', 'pakistan.html', 'pdf.html', 'productivity.html',
]);

function generateSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];

  const add = (locPath, priority = '0.7', changefreq = 'weekly') => {
    urls.push({ loc: `${SITE_URL}${locPath}`, lastmod: today, changefreq, priority });
  };

  // Core pages
  add('/', '1.0', 'daily');
  ['trending.html', 'blog.html', 'learn-science.html', 'about.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html', 'sitemap.html'].forEach(f => {
    if (fs.existsSync(path.join(ROOT_DIR, f))) {
      add(`/${f}`, f === 'trending.html' || f === 'blog.html' ? '0.8' : '0.4', 'monthly');
    }
  });

  // Category hubs & tools (exclude redirect duplicate compress-pdf.html)
  const toolsDir = path.join(ROOT_DIR, 'tools');
  if (fs.existsSync(toolsDir)) {
    fs.readdirSync(toolsDir)
      .filter(f => f.endsWith('.html') && f !== 'compress-pdf.html')
      .sort()
      .forEach(f => {
        const isHub = HUB_SLUGS.has(f);
        add(`/tools/${f}`, isHub ? '0.8' : '0.9', 'weekly');
      });
  }

  // Blog posts
  const blogDir = path.join(ROOT_DIR, 'blog');
  if (fs.existsSync(blogDir)) {
    fs.readdirSync(blogDir)
      .filter(f => f.endsWith('.html'))
      .sort()
      .forEach(f => add(`/blog/${f}`, '0.7', 'monthly'));
  }

  // Software pages
  const swDir = path.join(ROOT_DIR, 'software');
  if (fs.existsSync(swDir)) {
    fs.readdirSync(swDir)
      .filter(f => f.endsWith('.html'))
      .sort()
      .forEach(f => add(`/software/${f}`, '0.6', 'monthly'));
  }

  // Programmatic SEO sub-pages
  getAllPseoPaths().forEach(p => add(p, '0.8', 'daily'));

  const entries = urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

module.exports = { generateSitemapXml };
