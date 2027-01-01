'use strict';

/**
 * reliabilityRoutes.js — Server-side API routes for HashmiTools.com
 *
 * Routes:
 *   POST /api/ai/generate    — Server-side Gemini (gemini-helium) proxy for AI tools
 *   GET  /api/prayer-times   — Aladhan API with offline adhan npm math fallback
 *   GET  /api/rates          — FX rates (open.er-api.com -> fawazahmed0 CDN) with 1h cache
 *   GET  /api/metals         — Gold/Silver spot prices (gold-api.com) + FX with 1h cache
 *   POST /api/shorten        — Server-side URL shortener (TinyURL -> is.gd -> clck.ru)
 *   GET  /api/seo-audit      — Safe server-side HTML fetcher for SEO Audit Tool
 */

const dns = require('dns').promises;
const net = require('net');
const rateLimit = require('express-rate-limit');
const { Coordinates, CalculationMethod, PrayerTimes, Madhab } = require('adhan');
const { generateWithGemini } = require('./geminiClient');

// ─── In-memory caches ─────────────────────────────────────────────────────────
let ratesCache = { data: null, expiresAt: 0 };
let metalsCache = { data: null, expiresAt: 0 };
const ONE_HOUR_MS = 60 * 60 * 1000;

// ─── Security helpers: block non-http(s) and private/loopback/metadata IPs ────
function isPrivateIp(ip) {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // Multicast / reserved
    return false;
  }
  if (net.isIPv6(ip)) {
    const low = ip.toLowerCase();
    if (low === '::1' || low === '::') return true;
    if (low.startsWith('fc') || low.startsWith('fd') || low.startsWith('fe80')) return true;
    if (low.startsWith('::ffff:')) {
      return isPrivateIp(low.slice(7));
    }
    return false;
  }
  return true;
}

async function validatePublicUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    throw Object.assign(new Error('Invalid URL format. Include https:// or http://'), { statusCode: 400 });
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw Object.assign(new Error('Only http:// and https:// URLs are allowed.'), { statusCode: 400 });
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw Object.assign(new Error('Local or internal URLs are not allowed.'), { statusCode: 400 });
  }
  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw Object.assign(new Error('Private or reserved IP addresses are not allowed.'), { statusCode: 400 });
    }
    return parsed;
  }
  let records;
  try {
    records = await dns.lookup(hostname, { all: true });
  } catch {
    throw Object.assign(new Error('Could not resolve domain hostname.'), { statusCode: 400 });
  }
  if (!records.length || records.some(r => isPrivateIp(r.address))) {
    throw Object.assign(new Error('Target host resolves to a restricted network address.'), { statusCode: 400 });
  }
  return parsed;
}

function getAdhanParams(methodCode) {
  switch (Number(methodCode)) {
    case 1: return CalculationMethod.Karachi();
    case 2: return CalculationMethod.NorthAmerica();
    case 3: return CalculationMethod.MuslimWorldLeague();
    case 4: return CalculationMethod.UmmAlQura();
    case 5: return CalculationMethod.Egyptian();
    case 7: return CalculationMethod.Tehran();
    case 13: return CalculationMethod.Turkey();
    case 16: return CalculationMethod.Dubai();
    default: return CalculationMethod.Karachi();
  }
}

function formatHHMM(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timeZone || 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const h = parts.find(p => p.type === 'hour')?.value || '00';
    const m = parts.find(p => p.type === 'minute')?.value || '00';
    return `${h === '24' ? '00' : h}:${m}`;
  } catch {
    return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`;
  }
}

function registerReliabilityRoutes(app) {
  const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit reached. Please wait a minute and try again.' },
  });

  const utilityLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please slow down.' },
  });

  // ── 1. Server-side Gemini AI Endpoint ──────────────────────────────────────
  app.post('/api/ai/generate', aiLimiter, async (req, res) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const systemInstruction = typeof req.body?.systemInstruction === 'string' ? req.body.systemInstruction.trim() : '';
    const json = Boolean(req.body?.json);

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }
    if (prompt.length > 16000) {
      return res.status(400).json({ error: 'Prompt is too long (max 16,000 characters).' });
    }

    try {
      const text = await generateWithGemini({ prompt, systemInstruction, json });
      res.json({ text, model: 'gemini-helium' });
    } catch (err) {
      const status = err.statusCode || err.status || 502;
      let message = err.message || 'AI generation failed.';
      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
        message = 'AI quota reached (429). Please wait or check billing in Settings > Secrets.';
      } else if (status === 403 || status === 401 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)) {
        message = 'Gemini API key error. Please verify GEMINI_API_KEY in Settings > Secrets.';
      }
      res.status(status >= 400 && status < 600 ? status : 502).json({ error: message });
    }
  });

  // ── 2. Prayer Times (Aladhan API + offline adhan npm math fallback) ────────
  app.get('/api/prayer-times', utilityLimiter, async (req, res) => {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const method = parseInt(req.query.method, 10) || 1;
    const school = parseInt(req.query.school, 10) === 0 ? 0 : 1; // 1=Hanafi, 0=Shafi
    const tz = typeof req.query.tz === 'string' && req.query.tz.length < 64 ? req.query.tz : 'Asia/Karachi';

    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
    }

    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();

    // Primary: Aladhan API
    try {
      const apiUrl = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${lat}&longitude=${lng}&method=${method}&school=${school}`;
      const r = await fetch(apiUrl, { signal: AbortSignal.timeout(6000) });
      if (r.ok) {
        const data = await r.json();
        if (data?.code === 200 && data?.data?.timings) {
          return res.json({
            timings: data.data.timings,
            timezone: data.data.meta?.timezone || tz,
            source: 'aladhan',
          });
        }
      }
    } catch {
      // Fall through to offline adhan calculation
    }

    // Fallback: Offline mathematical calculation via `adhan` package
    try {
      const coords = new Coordinates(lat, lng);
      const params = getAdhanParams(method);
      params.madhab = school === 1 ? Madhab.Hanafi : Madhab.Shafi;
      const pt = new PrayerTimes(coords, now, params);
      return res.json({
        timings: {
          Fajr: formatHHMM(pt.fajr, tz),
          Sunrise: formatHHMM(pt.sunrise, tz),
          Dhuhr: formatHHMM(pt.dhuhr, tz),
          Asr: formatHHMM(pt.asr, tz),
          Maghrib: formatHHMM(pt.maghrib, tz),
          Isha: formatHHMM(pt.isha, tz),
        },
        timezone: tz,
        source: 'adhan-offline',
      });
    } catch (err) {
      return res.status(500).json({ error: 'Could not compute prayer times: ' + err.message });
    }
  });

  // ── 3. Currency FX Rates (open.er-api.com -> fawazahmed0 CDN) ──────────────
  app.get('/api/rates', utilityLimiter, async (req, res) => {
    if (ratesCache.data && Date.now() < ratesCache.expiresAt) {
      return res.json({ ...ratesCache.data, cached: true });
    }

    // Try open.er-api.com first
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(6000) });
      if (r.ok) {
        const data = await r.json();
        if (data?.result === 'success' && data?.rates) {
          const payload = { rates: data.rates, updatedAt: data.time_last_update_utc || new Date().toISOString(), source: 'open.er-api.com' };
          ratesCache = { data: payload, expiresAt: Date.now() + ONE_HOUR_MS };
          return res.json(payload);
        }
      }
    } catch {}

    // Fallback: fawazahmed0 open CDN currency API
    try {
      const r = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json', { signal: AbortSignal.timeout(6000) });
      if (r.ok) {
        const data = await r.json();
        if (data?.usd) {
          const rates = {};
          for (const [k, v] of Object.entries(data.usd)) rates[k.toUpperCase()] = v;
          const payload = { rates, updatedAt: data.date || new Date().toISOString(), source: 'fawazahmed0-cdn' };
          ratesCache = { data: payload, expiresAt: Date.now() + ONE_HOUR_MS };
          return res.json(payload);
        }
      }
    } catch {}

    if (ratesCache.data) return res.json({ ...ratesCache.data, stale: true });
    return res.status(502).json({ error: 'Live exchange rate providers are temporarily unreachable.' });
  });

  // ── 4. Live Gold & Silver Spot Prices (gold-api.com) ───────────────────────
  app.get('/api/metals', utilityLimiter, async (req, res) => {
    if (metalsCache.data && Date.now() < metalsCache.expiresAt) {
      return res.json({ ...metalsCache.data, cached: true });
    }
    try {
      const [goldRes, silverRes, fxRes] = await Promise.all([
        fetch('https://api.gold-api.com/price/XAU', { signal: AbortSignal.timeout(6000) }),
        fetch('https://api.gold-api.com/price/XAG', { signal: AbortSignal.timeout(6000) }).catch(() => null),
        fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(6000) }).catch(() => null),
      ]);
      if (!goldRes.ok) throw new Error('Gold API HTTP ' + goldRes.status);
      const gold = await goldRes.json();
      const silver = silverRes && silverRes.ok ? await silverRes.json() : null;
      const fx = fxRes && fxRes.ok ? await fxRes.json() : null;
      const payload = {
        goldUsdPerOz: parseFloat(gold.price) || null,
        silverUsdPerOz: silver ? (parseFloat(silver.price) || null) : null,
        rates: fx?.rates || null,
        updatedAt: new Date().toISOString(),
        source: 'gold-api.com',
      };
      if (!payload.goldUsdPerOz) throw new Error('Invalid gold spot price.');
      metalsCache = { data: payload, expiresAt: Date.now() + ONE_HOUR_MS };
      return res.json(payload);
    } catch (err) {
      if (metalsCache.data) return res.json({ ...metalsCache.data, stale: true });
      return res.status(502).json({ error: err.message || 'Metal price feed unavailable.' });
    }
  });

  // ── 5. Server-side URL Shortener (TinyURL -> is.gd -> clck.ru) ─────────────
  app.post('/api/shorten', utilityLimiter, async (req, res) => {
    let parsed;
    try {
      parsed = await validatePublicUrl(req.body?.url);
    } catch (err) {
      return res.status(err.statusCode || 400).json({ error: err.message });
    }
    const target = parsed.toString();

    // 1. TinyURL
    try {
      const r = await fetch('https://tinyurl.com/api-create.php?url=' + encodeURIComponent(target), { signal: AbortSignal.timeout(7000) });
      if (r.ok) {
        const s = (await r.text()).trim();
        if (/^https:\/\/tinyurl\.com\/\S+$/.test(s)) {
          return res.json({ shortUrl: s, provider: 'TinyURL' });
        }
      }
    } catch {}

    // 2. is.gd (works server-side with zero CORS issues!)
    try {
      const r = await fetch('https://is.gd/create.php?format=simple&url=' + encodeURIComponent(target), { signal: AbortSignal.timeout(7000) });
      if (r.ok) {
        const s = (await r.text()).trim();
        if (/^https:\/\/is\.gd\/\S+$/.test(s)) {
          return res.json({ shortUrl: s, provider: 'is.gd' });
        }
      }
    } catch {}

    // 3. clck.ru
    try {
      const r = await fetch('https://clck.ru/--?url=' + encodeURIComponent(target), { signal: AbortSignal.timeout(7000) });
      if (r.ok) {
        const s = (await r.text()).trim();
        if (/^https:\/\/clck\.ru\/\S+$/.test(s)) {
          return res.json({ shortUrl: s, provider: 'clck.ru' });
        }
      }
    } catch {}

    return res.status(502).json({ error: 'All shortening providers (TinyURL, is.gd, clck.ru) are currently unreachable.' });
  });

  // ── 6. Safe Server-side SEO Audit Fetch Proxy ──────────────────────────────
  app.get('/api/seo-audit', utilityLimiter, async (req, res) => {
    let currentUrl;
    try {
      currentUrl = (await validatePublicUrl(req.query.url)).toString();
    } catch (err) {
      return res.status(err.statusCode || 400).json({ error: err.message });
    }

    const MAX_REDIRECTS = 3;
    const MAX_BYTES = 2 * 1024 * 1024; // 2 MB cap

    try {
      for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        const r = await fetch(currentUrl, {
          redirect: 'manual',
          signal: AbortSignal.timeout(9000),
          headers: {
            'User-Agent': 'HashmiToolsSEOAudit/1.0 (+https://www.hashmitools.com)',
            'Accept': 'text/html,application/xhtml+xml',
          },
        });

        if (r.status >= 300 && r.status < 400) {
          const loc = r.headers.get('location');
          if (!loc || hop === MAX_REDIRECTS) {
            return res.status(502).json({ error: 'Too many redirects or invalid redirect target.' });
          }
          const next = new URL(loc, currentUrl).toString();
          currentUrl = (await validatePublicUrl(next)).toString();
          continue;
        }

        if (!r.ok) {
          return res.status(502).json({ error: `Target site returned HTTP ${r.status}.` });
        }

        const ct = String(r.headers.get('content-type') || '');
        if (ct && !/text\/html|application\/xhtml\+xml|text\/plain/i.test(ct)) {
          return res.status(400).json({ error: 'Target URL does not return an HTML page.' });
        }

        const rawBuf = Buffer.from(await r.arrayBuffer());
        const html = rawBuf.subarray(0, MAX_BYTES).toString('utf8');
        return res.json({ html, status: r.status, finalUrl: currentUrl });
      }
    } catch (err) {
      return res.status(err.statusCode || 502).json({ error: err.message || 'Could not fetch the target page.' });
    }
  });
}

module.exports = { registerReliabilityRoutes };
