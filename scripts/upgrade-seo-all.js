'use strict';

/**
 * One-time / idempotent Technical SEO upgrade across all /tools/*.html files:
 * - Updates stale "Zakat Calculator 2024" visible heading to 2027
 * - Adds HowTo JSON-LD schema to tools/pdf-split.html and tools/pdf.html
 * - Adds honest "HashmiTools vs. Traditional Online Tools" comparison table inside <article class="ht-geo-article">
 * - Adds complete semantic ht-geo-section (Steps, How It Works, Comparison Table, FAQs, Related Links) to the 18 files missing it
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TOOLS_DIR = path.join(ROOT, 'tools');
const SITE_URL = 'https://www.hashmitools.com';

// Tools that genuinely use server processing or third-party live APIs (for honest comparison copy)
const SERVER_OR_API_TOOLS = new Set([
  'shorts-maker.html',
  'link-shortener.html',
  'ai-hashtag.html',
  'youtube-seo.html',
  'plan-your-future.html',
  'cv-builder.html',
  'seo-audit.html',
]);

const HUB_RELATED = {
  'islamic.html': [
    ['zakat-calculator.html', 'Zakat Calculator'],
    ['prayer-times.html', 'Prayer Times'],
    ['inheritance-calculator.html', 'Inheritance Calculator'],
    ['hijri-converter.html', 'Hijri Date Converter'],
  ],
  'finance.html': [
    ['pakistan-tax.html', 'Pakistan Tax Calculator'],
    ['emi-calculator.html', 'EMI Calculator'],
    ['sip-calculator.html', 'SIP Calculator'],
    ['compound-interest.html', 'Compound Interest'],
  ],
  'pdf.html': [
    ['pdf-merge.html', 'Merge PDF Online'],
    ['pdf-split.html', 'Split PDF Pages'],
    ['pdf-compress.html', 'Compress PDF'],
    ['jpg-to-pdf.html', 'JPG to PDF Converter'],
  ],
  'image-tools.html': [
    ['image-compressor.html', 'Image Compressor'],
    ['image-editor.html', 'Image Editor'],
    ['background-remover.html', 'Background Remover'],
    ['hex-rgb.html', 'HEX to RGB Converter'],
  ],
  'developer.html': [
    ['json-formatter.html', 'JSON Formatter'],
    ['base64.html', 'Base64 Encoder'],
    ['url-encoder.html', 'URL Encoder'],
    ['password-generator.html', 'Password Generator'],
  ],
  'health.html': [
    ['bmi-calculator.html', 'BMI Calculator'],
    ['calorie-calculator.html', 'Calorie Calculator'],
    ['weight-loss-planner.html', 'Weight Loss Planner'],
    ['water-calculator.html', 'Water Intake Calculator'],
  ],
  'pakistan.html': [
    ['pakistan-tax.html', 'FBR Tax Calculator'],
    ['zakat-calculator.html', 'Zakat Calculator'],
    ['prayer-times.html', 'Prayer Times'],
    ['currency-converter.html', 'Currency Converter'],
  ],
  'ai.html': [
    ['shorts-maker.html', 'AI Shorts Maker'],
    ['ai-hashtag.html', 'AI Hashtag Generator'],
    ['youtube-seo.html', 'YouTube SEO Tool'],
    ['background-remover.html', 'Background Remover'],
  ],
  'productivity.html': [
    ['cv-builder.html', 'CV / Resume Builder'],
    ['typing-test.html', 'Typing Speed Test'],
    ['qr-generator.html', 'QR Code Generator'],
    ['plan-your-future.html', 'Plan Your Future'],
  ],
};

const TOOL_METADATA_OVERRIDES = {
  'calorie-calculator.html': {
    name: 'Calorie Calculator (TDEE)',
    howItWorks: 'Uses the Mifflin–St Jeor equation to estimate Basal Metabolic Rate (BMR), then multiplies by your activity factor to compute daily maintenance, fat-loss, and muscle-gain calorie targets plus macro grams.',
    related: [['bmi-calculator.html', 'BMI Calculator'], ['weight-loss-planner.html', 'Weight Loss Planner'], ['ideal-weight.html', 'Ideal Weight Calculator'], ['water-calculator.html', 'Water Intake Calculator']],
  },
  'inheritance-calculator.html': {
    name: 'Islamic Inheritance (Faraid) Calculator',
    howItWorks: 'Calculates Quranic fixed shares (Fard), Hajb blocking rules, Umariyyatayn, Takmila, Awl (proportional reduction), and exact-fraction Radd (return) according to Hanafi Faraid jurisprudence after subtracting debts, funeral costs, and valid bequests (up to 1/3).',
    related: [['zakat-calculator.html', 'Zakat Calculator'], ['qurbani-calculator.html', 'Qurbani Calculator'], ['prayer-times.html', 'Prayer Times'], ['hijri-converter.html', 'Hijri Date Converter']],
  },
  'qurbani-calculator.html': {
    name: 'Qurbani Shares & Cost Calculator',
    howItWorks: 'Divides total livestock, butcher, and preparation costs evenly across valid Qurbani shares (1 share for goat/sheep, up to 7 shares per cow/camel multiplied by number of animals) and splits meat into traditional thirds (family, relatives, poor).',
    related: [['zakat-calculator.html', 'Zakat Calculator'], ['hijri-converter.html', 'Hijri Date Converter'], ['prayer-times.html', 'Prayer Times'], ['inheritance-calculator.html', 'Inheritance Calculator']],
  },
  'medical-toolkit.html': {
    name: 'Medical Toolkit & Clinical Calculators',
    howItWorks: 'Implements standard reference equations including weight-based pediatric dosing, IV drip rate ((Volume × Drop Factor) ÷ Minutes), Mosteller BSA, Devine Ideal Body Weight, Glasgow Coma Scale (GCS), and APGAR scoring for educational use.',
    related: [['bmi-calculator.html', 'BMI Calculator'], ['calorie-calculator.html', 'Calorie Calculator'], ['water-calculator.html', 'Water Intake Calculator'], ['ideal-weight.html', 'Ideal Weight Calculator']],
  },
  'cv-builder.html': {
    name: 'ATS CV & Resume Builder',
    howItWorks: 'Formats your experience, skills, and education into clean single-column ATS-friendly HTML layouts ready for instant print-to-PDF export with optional AI bullet-point drafting.',
    related: [['typing-test.html', 'Typing Speed Test'], ['pdf-compress.html', 'Compress Resume PDF'], ['plan-your-future.html', 'Career Planner'], ['productivity.html', 'Productivity Tools']],
  },
  'typing-test.html': {
    name: 'Typing Speed Test (WPM)',
    howItWorks: 'Tracks elapsed time and exact character accuracy in real time, computing net Words Per Minute using the international standard formula: (Correct Characters ÷ 5) ÷ Elapsed Minutes.',
    related: [['cv-builder.html', 'CV Builder'], ['iq-test.html', 'IQ Test'], ['computer-doctor.html', 'Computer Doctor'], ['productivity.html', 'Productivity Tools']],
  },
  'iq-test.html': {
    name: 'Free IQ Practice Test',
    howItWorks: 'Scores logical, numerical, verbal, and spatial pattern-recognition questions locally in your browser with instant explanations and a practice score summary.',
    related: [['typing-test.html', 'Typing Speed Test'], ['age-calculator.html', 'Age Calculator'], ['plan-your-future.html', 'Plan Your Future'], ['productivity.html', 'Productivity Tools']],
  },
  'computer-doctor.html': {
    name: 'Computer Doctor Troubleshooting Guide',
    howItWorks: 'Walks through structured diagnostic decision trees for Windows, macOS, network, and mobile performance issues directly in your browser.',
    related: [['password-generator.html', 'Password Generator'], ['seo-audit.html', 'SEO Audit Tool'], ['typing-test.html', 'Typing Speed Test'], ['developer.html', 'Developer Tools']],
  },
  'link-shortener.html': {
    name: 'Free URL Shortener',
    howItWorks: 'Validates your destination link and creates a shortened alias via supported public shortening APIs with instant copy and optional QR code generation.',
    related: [['qr-generator.html', 'QR Code Generator'], ['url-encoder.html', 'URL Encoder'], ['seo-audit.html', 'SEO Audit Tool'], ['developer.html', 'Developer Tools']],
  },
  'youtube-seo.html': {
    name: 'YouTube SEO Title & Tag Generator',
    howItWorks: 'Generates keyword-focused YouTube titles, descriptions, hashtags, and tag ideas tailored to your video topic to improve search and suggested-video discovery.',
    related: [['ai-hashtag.html', 'AI Hashtag Generator'], ['shorts-maker.html', 'AI Shorts Maker'], ['seo-audit.html', 'SEO Audit Tool'], ['ai.html', 'AI Tools Hub']],
  },
  'plan-umrah.html': {
    name: 'Free Umrah Trip Planner',
    howItWorks: 'Builds a day-by-day Makkah and Madinah Umrah itinerary, packing checklist, and budget summary locally in your browser based on travel dates and group size.',
    related: [['prayer-times.html', 'Prayer Times'], ['hijri-converter.html', 'Hijri Date Converter'], ['currency-converter.html', 'Currency Converter'], ['zakat-calculator.html', 'Zakat Calculator']],
  },
  'plan-your-future.html': {
    name: 'Life & Career Roadmap Planner',
    howItWorks: 'Organizes your personal, financial, and career milestones into an actionable step-by-step plan directly inside your browser.',
    related: [['cv-builder.html', 'CV Builder'], ['sip-calculator.html', 'SIP Calculator'], ['compound-interest.html', 'Compound Interest'], ['productivity.html', 'Productivity Tools']],
  },
};

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildComparisonTable(file, toolName) {
  const isApiOrServer = SERVER_OR_API_TOOLS.has(file);
  const privacyCell = file === 'shorts-maker.html'
    ? 'Auto-deleted after 1 hr'
    : (isApiOrServer ? 'Minimal API request only' : '100% browser-local (zero uploads)');
  const speedCell = isApiOrServer ? 'Fast direct workflow' : 'Instant (no server queue)';

  return `
      <div class="ht-comparison-wrap" style="margin:1.5rem 0;overflow-x:auto;">
        <h2 style="font-size:1.25rem;font-weight:700;margin:0 0 0.6rem;">HashmiTools vs. Traditional Online Tools</h2>
        <table class="ht-comparison-table" style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid var(--border-color,rgba(148,163,184,0.3));">
          <thead>
            <tr style="background:rgba(99,102,241,0.12);">
              <th style="padding:10px 12px;text-align:left;border:1px solid var(--border-color,rgba(148,163,184,0.28));">Feature</th>
              <th style="padding:10px 12px;text-align:left;border:1px solid var(--border-color,rgba(148,163,184,0.28));">HashmiTools (${escHtml(toolName)})</th>
              <th style="padding:10px 12px;text-align:left;border:1px solid var(--border-color,rgba(148,163,184,0.28));">Typical Ad-Heavy / Paid Sites</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Cost &amp; Limits</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">100% Free, Unlimited</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Paywalls or daily caps</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Account Signup</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">Not Required</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Mandatory login / email</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Privacy &amp; Data Handling</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">${privacyCell}</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Permanent cloud uploads</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Processing Speed</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">${speedCell}</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Upload queues &amp; throttling</td>
            </tr>
            <tr>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Watermarks</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">None (Clean Outputs)</td>
              <td style="padding:9px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Branded watermarks</td>
            </tr>
          </tbody>
        </table>
      </div>`;
}

function buildFullGeoSection(file, toolName, desc, howItWorks, related) {
  const isApiOrServer = SERVER_OR_API_TOOLS.has(file);
  const privacyText = isApiOrServer
    ? `${toolName} requires no account or signup. Only the minimal request needed to generate your result is processed — never sold or stored permanently.`
    : `${toolName} runs 100% locally inside your browser using JavaScript. Your inputs, numbers, text, and files are never uploaded to HashmiTools servers and require zero signup.`;

  const faqs = [
    { q: `Is ${toolName} completely free to use?`, a: `Yes. ${toolName} on HashmiTools is 100% free with no hidden subscriptions, watermarks, or daily limits.` },
    { q: `Do I need to create an account for ${toolName}?`, a: `No signup or email registration is required. Open the page and use it immediately on desktop or mobile.` },
    { q: `Is my data private when using ${toolName}?`, a: privacyText },
  ];

  const faqHtml = faqs.map(f => `
      <details style="border:1px solid var(--border-color,rgba(148,163,184,0.28));border-radius:10px;padding:12px 16px;margin-bottom:10px;">
        <summary style="cursor:pointer;font-weight:600;">${escHtml(f.q)}</summary>
        <p style="margin:8px 0 0;color:var(--text-secondary,#475569);font-size:0.94rem;line-height:1.6;">${escHtml(f.a)}</p>
      </details>`).join('');

  const relHtml = related.map(([href, label]) => `
      <a href="/tools/${href}" style="display:flex;align-items:center;justify-content:space-between;padding:11px 14px;border:1px solid var(--border-color,rgba(148,163,184,0.3));border-radius:10px;text-decoration:none;color:var(--text-primary,#1e293b);font-weight:600;font-size:0.88rem;">
        <span>${escHtml(label)}</span><span aria-hidden="true" style="color:var(--accent-primary,#4f46e5);">→</span>
      </a>`).join('');

  return `
  <section class="ht-geo-section" aria-label="Guide, Formula, Comparison, and FAQs" style="max-width:960px;margin:2.5rem auto;padding:0 1.25rem;">
    <article class="ht-geo-article" style="background:var(--bg-card,rgba(255,255,255,0.04));border:1px solid var(--border-color,rgba(148,163,184,0.28));border-radius:16px;padding:1.75rem;line-height:1.7;color:var(--text-primary,#1e293b);">
      <h2 style="font-size:1.35rem;font-weight:700;margin:0 0 0.75rem;">How to Use ${escHtml(toolName)}</h2>
      <ol style="margin:0 0 1.4rem 1.25rem;padding:0;color:var(--text-secondary,#475569);">
        <li style="margin-bottom:0.35rem;"><strong>Enter</strong> your values, upload a file, or select an option in the tool above.</li>
        <li style="margin-bottom:0.35rem;"><strong>Adjust</strong> settings, units, or filters to match your exact requirement.</li>
        <li style="margin-bottom:0.35rem;"><strong>Review</strong> your instant result generated directly inside the page.</li>
        <li><strong>Copy or download</strong> the clean, watermark-free output immediately.</li>
      </ol>
      <h2 style="font-size:1.25rem;font-weight:700;margin:1.25rem 0 0.5rem;">Methodology / How It Works</h2>
      <p style="margin:0 0 1.25rem;color:var(--text-secondary,#475569);">${escHtml(howItWorks || desc)}</p>
      ${buildComparisonTable(file, toolName)}
      <h2 style="font-size:1.25rem;font-weight:700;margin:1.25rem 0 0.75rem;">Frequently Asked Questions</h2>
      <div>${faqHtml}</div>
      <h2 style="font-size:1.25rem;font-weight:700;margin:1.5rem 0 0.75rem;">Related Next-Step Tools</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">${relHtml}</div>
    </article>
  </section>
`;
}

function buildHowToJsonLd(toolName, desc, url) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to Use ${toolName}`,
    description: desc,
    url,
    totalTime: 'PT1M',
    step: [
      { '@type': 'HowToStep', position: 1, name: 'Open & enter details', text: `Enter your inputs or choose a file inside ${toolName}.` },
      { '@type': 'HowToStep', position: 2, name: 'Customize options', text: 'Adjust any optional settings, formats, or page ranges.' },
      { '@type': 'HowToStep', position: 3, name: 'Review instant output', text: 'Check the generated result displayed directly on screen.' },
      { '@type': 'HowToStep', position: 4, name: 'Copy or download', text: 'Save or copy your clean, watermark-free output immediately.' },
    ],
  };
  return `  <script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n  </script>\n`;
}

function main() {
  const files = fs.readdirSync(TOOLS_DIR)
    .filter(f => f.endsWith('.html') && f !== 'compress-pdf.html')
    .sort();

  let updatedTables = 0, addedGeo = 0, addedHowTo = 0, fixedYear = 0;

  for (const file of files) {
    const filePath = path.join(TOOLS_DIR, file);
    let html = fs.readFileSync(filePath, 'utf8');
    const orig = html;

    // 1. Fix stale "Zakat Calculator 2024" visible heading
    if (file === 'zakat-calculator.html') {
      const next = html
        .replace('<h1>Zakat Calculator 2024</h1>', '<h1>Zakat Calculator 2027</h1>')
        .replace('How to Use Zakat Calculator 2024', 'How to Use Zakat Calculator 2027')
        .replace('Zakat Calculator 2024 runs 100%', 'Zakat Calculator 2027 runs 100%');
      if (next !== html) { html = next; fixedYear++; }
    }

    const titleRaw = (/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] || file).replace(/\|.*$/, '').replace(/&amp;/g, '&').trim();
    const desc = (/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i.exec(html)?.[1] || '').replace(/&amp;/g, '&').trim();
    const meta = TOOL_METADATA_OVERRIDES[file];
    const toolName = meta?.name || titleRaw.replace(/\s*[–—-]\s*.*$/, '').trim() || file.replace('.html', '');

    // 2. Add missing HowTo schema on pdf-split.html and pdf.html
    if (!/"HowTo"/.test(html)) {
      const canon = /<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i.exec(html)?.[1] || `${SITE_URL}/tools/${file}`;
      const howToBlock = buildHowToJsonLd(toolName, desc, canon);
      html = html.replace('</head>', `${howToBlock}</head>`);
      addedHowTo++;
    }

    // 3. Add comparison table inside existing ht-geo-section OR inject full ht-geo-section if missing
    if (!/ht-comparison-table/i.test(html)) {
      if (/class="ht-geo-article"/.test(html)) {
        const tableHtml = buildComparisonTable(file, toolName);
        if (/<h2[^>]*>\s*Frequently Asked Questions\s*<\/h2>/i.test(html)) {
          html = html.replace(/(<h2[^>]*>\s*Frequently Asked Questions\s*<\/h2>)/i, `${tableHtml}\n      $1`);
        } else {
          html = html.replace(/(<\/article>)/i, `${tableHtml}\n    $1`);
        }
        updatedTables++;
      } else {
        const related = meta?.related || HUB_RELATED[file] || [
          ['zakat-calculator.html', 'Zakat Calculator'],
          ['pdf-compress.html', 'PDF Compressor'],
          ['image-compressor.html', 'Image Compressor'],
          ['json-formatter.html', 'JSON Formatter'],
        ];
        const geoSection = buildFullGeoSection(file, toolName, desc, meta?.howItWorks || desc, related);
        if (/<footer\b/i.test(html)) {
          html = html.replace(/<footer\b/i, `${geoSection}\n  <footer`);
        } else {
          html = html.replace(/<\/body>/i, `${geoSection}\n</body>`);
        }
        addedGeo++;
        updatedTables++;
      }
    }

    if (html !== orig) {
      fs.writeFileSync(filePath, html, 'utf8');
    }
  }

  console.log(`SEO upgrade complete across ${files.length} files: fixedYear=${fixedYear}, addedHowTo=${addedHowTo}, addedGeo=${addedGeo}, addedComparisonTables=${updatedTables}`);
}

main();
