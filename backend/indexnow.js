'use strict';

const fs = require('fs');
const path = require('path');
const { generateSitemapXml } = require('./sitemapGenerator');

const HOST = 'www.hashmitools.com';
const SITE_URL = `https://${HOST}`;
const DEFAULT_INDEXNOW_KEY = '7f3c9d2e8a1b4f6e9c0d2a5b8e1f4c7d';

function getIndexNowKey() {
  return process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY;
}

function getAllSitemapUrls() {
  const xml = generateSitemapXml();
  const matches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)];
  return matches.map(m => m[1].trim()).filter(u => u.startsWith(SITE_URL));
}

/**
 * Ping IndexNow (Bing, Yandex, Seznam, Naver, and participating AI engines)
 * Strictly submits canonical URLs generated from our own sitemap (no arbitrary URLs).
 */
async function submitIndexNow(subsetPaths = null) {
  const key = getIndexNowKey();
  const allUrls = getAllSitemapUrls();
  let urlList = allUrls;

  if (Array.isArray(subsetPaths) && subsetPaths.length) {
    const allowed = new Set(allUrls);
    urlList = subsetPaths
      .map(p => (p.startsWith('http') ? p : `${SITE_URL}${p.startsWith('/') ? p : '/' + p}`))
      .filter(u => allowed.has(u));
  }

  if (!urlList.length) {
    return { ok: false, status: 400, message: 'No valid canonical URLs to submit.' };
  }

  const payload = {
    host: HOST,
    key,
    keyLocation: `${SITE_URL}/${key}.txt`,
    urlList: urlList.slice(0, 10000),
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  return {
    ok: res.ok,
    status: res.status,
    submitted: payload.urlList.length,
    keyLocation: payload.keyLocation,
  };
}

if (require.main === module) {
  submitIndexNow()
    .then(r => {
      console.log('IndexNow submission result:', r);
      process.exit(r.ok ? 0 : 1);
    })
    .catch(err => {
      console.error('IndexNow submission error:', err.message);
      process.exit(1);
    });
}

module.exports = { getIndexNowKey, getAllSitemapUrls, submitIndexNow };
