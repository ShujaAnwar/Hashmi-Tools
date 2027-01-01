'use strict';

/**
 * Reusable SEO metadata & JSON-LD schema builder for HashmiTools.com
 * Used by programmatic routes and sitemap/metadata automation.
 */

const SITE_URL = 'https://www.hashmitools.com';
const SITE_NAME = 'HashmiTools';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
const CURRENT_YEAR = new Date().getFullYear();
const FISCAL_YEAR = `${CURRENT_YEAR - 1}-${String(CURRENT_YEAR).slice(-2)}`;
const TODAY_ISO = new Date().toISOString().slice(0, 10);

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildMetaTags({ title, description, canonicalUrl, ogImage = DEFAULT_OG_IMAGE, robots = 'index, follow' }) {
  const t = escHtml(title);
  const d = escHtml(description);
  const u = escHtml(canonicalUrl);
  const img = escHtml(ogImage);
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<meta name="robots" content="${escHtml(robots)}" />`,
    `<link rel="canonical" href="${u}" />`,
    `<link rel="alternate" hreflang="en" href="${u}" />`,
    `<link rel="alternate" hreflang="x-default" href="${u}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${u}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<meta name="twitter:site" content="@HashmiTools" />`,
  ].join('\n  ');
}

function buildToolSchemaGraph({
  name,
  description,
  url,
  applicationCategory = 'UtilitiesApplication',
  featureList = [],
  breadcrumb = [],
  faqs = [],
}) {
  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name,
      description,
      url,
      applicationCategory,
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      ...(featureList.length ? { featureList } : {}),
      provider: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    },
  ];

  if (breadcrumb.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumb.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: b.item.startsWith('http') ? b.item : `${SITE_URL}${b.item}`,
      })),
    });
  }

  if (faqs.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  return graph;
}

module.exports = { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, CURRENT_YEAR, FISCAL_YEAR, TODAY_ISO, escHtml, buildMetaTags, buildToolSchemaGraph };
