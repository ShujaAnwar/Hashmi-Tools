'use strict';

const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://www.hashmitools.com';
const TOOLS_DIR = path.join(__dirname, '..', 'tools');

const PRAYER_CITIES = {
  karachi:    { city: 'Karachi',    country: 'Pakistan',       cc: 'PK', lat: 24.8607, lng: 67.0011, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '267.6° W' },
  lahore:     { city: 'Lahore',     country: 'Pakistan',       cc: 'PK', lat: 31.5497, lng: 74.3436, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '260.3° W' },
  islamabad:  { city: 'Islamabad',  country: 'Pakistan',       cc: 'PK', lat: 33.6844, lng: 73.0479, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '256.2° W' },
  rawalpindi: { city: 'Rawalpindi', country: 'Pakistan',       cc: 'PK', lat: 33.5651, lng: 73.0169, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '256.4° W' },
  faisalabad: { city: 'Faisalabad', country: 'Pakistan',       cc: 'PK', lat: 31.4504, lng: 73.1350, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '260.8° W' },
  multan:     { city: 'Multan',     country: 'Pakistan',       cc: 'PK', lat: 30.1575, lng: 71.5249, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '262.9° W' },
  peshawar:   { city: 'Peshawar',   country: 'Pakistan',       cc: 'PK', lat: 34.0151, lng: 71.5249, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '254.9° W' },
  quetta:     { city: 'Quetta',     country: 'Pakistan',       cc: 'PK', lat: 30.1798, lng: 66.9750, tz: 'Asia/Karachi (PKT)', method: 'University of Islamic Sciences, Karachi (Hanafi)', qibla: '260.8° W' },
  dubai:      { city: 'Dubai',      country: 'UAE',            cc: 'AE', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai (GST)',   method: 'Dubai / Umm al-Qura method',                      qibla: '258.2° W' },
  riyadh:     { city: 'Riyadh',     country: 'Saudi Arabia',   cc: 'SA', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh (AST)',  method: 'Umm al-Qura University, Makkah',                  qibla: '243.9° SW' },
  makkah:     { city: 'Makkah',     country: 'Saudi Arabia',   cc: 'SA', lat: 21.3891, lng: 39.8579, tz: 'Asia/Riyadh (AST)',  method: 'Umm al-Qura University, Makkah',                  qibla: 'Kaaba (Center)' },
  madinah:    { city: 'Madinah',    country: 'Saudi Arabia',   cc: 'SA', lat: 24.5247, lng: 39.5692, tz: 'Asia/Riyadh (AST)',  method: 'Umm al-Qura University, Makkah',                  qibla: '177.2° S' },
  london:     { city: 'London',     country: 'United Kingdom', cc: 'GB', lat: 51.5074, lng: -0.1278, tz: 'Europe/London',      method: 'Muslim World League / ISNA selectable',           qibla: '118.9° ESE' },
  toronto:    { city: 'Toronto',    country: 'Canada',         cc: 'CA', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto',   method: 'ISNA (North America)',                            qibla: '54.5° NE' },
  'new-york': { city: 'New York',   country: 'United States',  cc: 'US', lat: 40.7128, lng: -74.0060, tz: 'America/New_York',  method: 'ISNA (North America)',                            qibla: '58.5° ENE' },
};

const CURRENCY_PAIRS = {
  'usd-to-pkr': { from: 'USD', to: 'PKR', fromName: 'US Dollar',        toName: 'Pakistani Rupee', note: 'widely used by freelancers, IT exporters, and overseas remitters in Pakistan.' },
  'sar-to-pkr': { from: 'SAR', to: 'PKR', fromName: 'Saudi Riyal',      toName: 'Pakistani Rupee', note: 'essential for Pakistani expatriates in Saudi Arabia and Umrah/Hajj travelers.' },
  'aed-to-pkr': { from: 'AED', to: 'PKR', fromName: 'UAE Dirham',       toName: 'Pakistani Rupee', note: 'frequently checked for Dubai and Abu Dhabi remittances to Pakistan.' },
  'gbp-to-pkr': { from: 'GBP', to: 'PKR', fromName: 'British Pound',    toName: 'Pakistani Rupee', note: 'popular for UK–Pakistan family remittances, tuition, and business invoices.' },
  'eur-to-pkr': { from: 'EUR', to: 'PKR', fromName: 'Euro',             toName: 'Pakistani Rupee', note: 'ideal for European freelance contracts, imports, and travel budgets.' },
  'cad-to-pkr': { from: 'CAD', to: 'PKR', fromName: 'Canadian Dollar',  toName: 'Pakistani Rupee', note: 'handy for overseas Pakistanis in Canada sending funds home.' },
  'aud-to-pkr': { from: 'AUD', to: 'PKR', fromName: 'Australian Dollar', toName: 'Pakistani Rupee', note: 'used by students and families transferring funds between Australia and Pakistan.' },
  'qar-to-pkr': { from: 'QAR', to: 'PKR', fromName: 'Qatari Riyal',     toName: 'Pakistani Rupee', note: 'commonly tracked by workers in Qatar planning monthly PKR transfers.' },
  'inr-to-pkr': { from: 'INR', to: 'PKR', fromName: 'Indian Rupee',     toName: 'Pakistani Rupee', note: 'useful for quick regional price and cross-border currency comparisons.' },
  'usd-to-inr': { from: 'USD', to: 'INR', fromName: 'US Dollar',        toName: 'Indian Rupee',    note: 'frequently used by remote workers, students, and e-commerce sellers.' },
  'usd-to-aed': { from: 'USD', to: 'AED', fromName: 'US Dollar',        toName: 'UAE Dirham',      note: 'commonly used for Gulf trade and travel expense planning.' },
  'usd-to-sar': { from: 'USD', to: 'SAR', fromName: 'US Dollar',        toName: 'Saudi Riyal',     note: 'useful for Hajj/Umrah budgets and Gulf commercial settlements.' },
};

const INTENT_PAGES = {
  'compress-pdf-under-100kb': {
    sourceFile: 'pdf-compress.html',
    title: 'Compress PDF Under 100KB Free Online | HashmiTools',
    description: 'Shrink PDF files under 100KB right in your browser for job portals, visas, and government forms. Free, private, and zero server uploads.',
    h1: 'Compress PDF Under 100KB',
    category: { name: 'PDF Tools', url: '/tools/pdf.html' },
    intro: 'Many scholarship, visa, and government application portals enforce a strict 100KB upload limit. Upload your document above, choose higher compression, and check the live output size before downloading.',
    tips: [
      'Choose a higher compression setting if your PDF contains scanned pages or embedded photos.',
      'For text-heavy resumes and letters, medium compression usually hits under 100KB cleanly while keeping text sharp.',
      'If a multi-page scan still exceeds 100KB, split only the required pages first using our PDF Splitter.',
    ],
    faqs: [
      { q: 'How can I compress a PDF under 100KB without losing readability?', a: 'Upload your PDF, pick strong compression, and inspect the resulting size. Text stays readable while large embedded images are downscaled.' },
      { q: 'Are my PDF files uploaded to a server?', a: 'No. Compression happens entirely in your browser using client-side JavaScript so private documents stay on your device.' },
      { q: 'Does this add any watermark?', a: 'No. Your compressed PDF is completely clean and watermark-free.' },
    ],
    related: [
      { href: '/compress-pdf-under-200kb', label: 'Compress PDF Under 200KB' },
      { href: '/tools/pdf-split.html', label: 'Split PDF Pages' },
      { href: '/tools/pdf-merge.html', label: 'Merge PDF Files' },
      { href: '/jpg-to-pdf-for-cnic', label: 'JPG to PDF for CNIC' },
    ],
  },
  'compress-pdf-under-200kb': {
    sourceFile: 'pdf-compress.html',
    title: 'Compress PDF Under 200KB Free Online | HashmiTools',
    description: 'Reduce PDF file size under 200KB directly in your browser for CVs, academic forms, and online submissions. 100% free with zero uploads.',
    h1: 'Compress PDF Under 200KB',
    category: { name: 'PDF Tools', url: '/tools/pdf.html' },
    intro: 'A 200KB PDF target balances crisp readability with fast portal uploads—ideal for resumes, university transcripts, and bank letters. Drop your PDF above to shrink it locally.',
    tips: [
      'Medium compression typically achieves under 200KB on 1–3 page documents with crisp typography.',
      'Preview the final file size before clicking download.',
      'Combine with PDF Merge or Split if you need a single submission packet.',
    ],
    faqs: [
      { q: 'Is 200KB enough for a resume or certificate?', a: 'Yes. Most 1–2 page resumes and single-page certificates remain sharp under 200KB.' },
      { q: 'Is the PDF compressor free and unlimited?', a: 'Yes. There are no signups, daily caps, or watermarks.' },
      { q: 'Does compression work on mobile phones?', a: 'Yes. It runs smoothly on Android, iOS, Windows, and Mac browsers.' },
    ],
    related: [
      { href: '/compress-pdf-under-100kb', label: 'Compress PDF Under 100KB' },
      { href: '/compress-pdf-under-500kb', label: 'Compress PDF Under 500KB' },
      { href: '/tools/cv-builder.html', label: 'ATS CV Builder' },
      { href: '/tools/pdf-editor.html', label: 'PDF Editor' },
    ],
  },
  'compress-pdf-under-500kb': {
    sourceFile: 'pdf-compress.html',
    title: 'Compress PDF Under 500KB Free Online | HashmiTools',
    description: 'Shrink large PDFs under 500KB with clear quality for email attachments, portfolios, and visa documents. Free, private, browser-based.',
    h1: 'Compress PDF Under 500KB',
    category: { name: 'PDF Tools', url: '/tools/pdf.html' },
    intro: '500KB is the most common limit for multi-page contracts, visa packs, and email attachments. Compress your PDF right in your browser without sacrificing clarity.',
    tips: [
      'Light or balanced compression preserves diagrams and scanned stamps while reducing bloat.',
      'Compare original vs compressed file size instantly after processing.',
      'If combining several documents, compress each PDF before merging them.',
    ],
    faqs: [
      { q: 'Can I shrink a 5MB scanned PDF under 500KB?', a: 'Usually yes—switching to stronger compression significantly shrinks large scanned images while keeping text readable.' },
      { q: 'Is my data kept private?', a: 'Yes. Files are processed locally inside your browser and are never sent to our servers.' },
      { q: 'Are there any fees or logins?', a: 'No. Every PDF tool on HashmiTools is 100% free with no account required.' },
    ],
    related: [
      { href: '/compress-pdf-under-200kb', label: 'Compress PDF Under 200KB' },
      { href: '/tools/pdf-merge.html', label: 'Merge PDF Files' },
      { href: '/tools/pdf-editor.html', label: 'PDF Editor' },
      { href: '/tools/image-compressor.html', label: 'Image Compressor' },
    ],
  },
  'jpg-to-pdf-for-cnic': {
    sourceFile: 'jpg-to-pdf.html',
    title: 'JPG to PDF for CNIC – Front & Back | HashmiTools',
    description: 'Combine CNIC front and back photos into one clean PDF right in your browser. Zero uploads, private, instant, and watermark-free.',
    h1: 'JPG to PDF Converter for CNIC',
    category: { name: 'PDF Tools', url: '/tools/pdf.html' },
    intro: 'Need to submit both front and back sides of your CNIC as a single PDF for a bank, university, or government portal? Upload both photos above to merge them locally—your ID photos never leave your device.',
    tips: [
      'Upload the CNIC front image first, then the back image so they appear in logical order.',
      'Take clear photos in bright even light and crop extra background before converting.',
      'If the resulting PDF exceeds portal limits, run it through our Compress PDF Under 100KB tool next.',
    ],
    faqs: [
      { q: 'Is it safe to convert my CNIC photos to PDF here?', a: 'Yes. Conversion uses browser-native Canvas and PDF generation—your CNIC images are never uploaded to any server.' },
      { q: 'Can I put front and back on one PDF?', a: 'Yes. Select both JPG or PNG files together and export them as a single PDF document.' },
      { q: 'What if the portal asks for a PDF smaller than 200KB?', a: 'Download the PDF and shrink it immediately with our PDF Compressor under 100KB or 200KB.' },
    ],
    related: [
      { href: '/compress-pdf-under-100kb', label: 'Compress PDF Under 100KB' },
      { href: '/jpg-to-pdf-for-passport', label: 'JPG to PDF for Passport' },
      { href: '/tools/image-editor.html', label: 'Crop CNIC Photo' },
      { href: '/tools/image-compressor.html', label: 'Compress Photo First' },
    ],
  },
  'jpg-to-pdf-for-passport': {
    sourceFile: 'jpg-to-pdf.html',
    title: 'JPG to PDF for Passport Scans Free | HashmiTools',
    description: 'Convert passport bio-page and visa stamp photos into a single clean PDF in your browser. 100% private, zero uploads, no watermark.',
    h1: 'JPG to PDF Converter for Passport',
    category: { name: 'PDF Tools', url: '/tools/pdf.html' },
    intro: 'Create a clean, submission-ready PDF from passport scans or mobile photos directly in your browser. Zero server uploads ensure sensitive travel documents remain completely private.',
    tips: [
      'Include the bio-data page first followed by any required visa or endorsement pages.',
      'Ensure all corners and the MRZ (bottom machine-readable lines) are clearly visible and uncropped.',
      'Use PDF Compressor afterward if the embassy portal sets a KB or MB size limit.',
    ],
    faqs: [
      { q: 'Are my passport images uploaded anywhere?', a: 'Never. Everything runs 100% locally in your web browser.' },
      { q: 'Which image formats are supported?', a: 'You can convert JPG, JPEG, and PNG passport photos into a single PDF.' },
      { q: 'Can I reorder pages before saving?', a: 'Yes—select your images in the order you want them to appear in the exported PDF.' },
    ],
    related: [
      { href: '/jpg-to-pdf-for-cnic', label: 'JPG to PDF for CNIC' },
      { href: '/compress-pdf-under-200kb', label: 'Compress PDF Under 200KB' },
      { href: '/tools/pdf-merge.html', label: 'Merge PDF Documents' },
      { href: '/tools/image-editor.html', label: 'Crop & Rotate Image' },
    ],
  },
  'compress-image-under-50kb': {
    sourceFile: 'image-compressor.html',
    title: 'Compress Image Under 50KB – JPG/PNG | HashmiTools',
    description: 'Reduce passport photos, signatures, and JPG/PNG images under 50KB right in your browser. Free, instant, and zero server uploads.',
    h1: 'Compress Image Under 50KB',
    category: { name: 'Image Tools', url: '/tools/image-tools.html' },
    intro: 'Online exam, passport, and government portals frequently cap photo and signature uploads at 50KB. Upload your image above and lower the quality slider until the live size counter drops below 50KB.',
    tips: [
      'Export as JPG or WebP instead of PNG when compressing photographs to hit under 50KB easily.',
      'Gradually reduce the quality slider between 55% and 75% to keep faces and signatures clear.',
      'Resize overly large camera photos before compressing for the best visual quality at 50KB.',
    ],
    faqs: [
      { q: 'How do I shrink a photo below 50KB?', a: 'Upload your JPG/PNG/WebP image, adjust the quality slider downward, and watch the live compressed file size until it is under 50KB.' },
      { q: 'Does image compression happen on a server?', a: 'No. Everything uses the browser HTML5 Canvas API locally so personal photos never leave your device.' },
      { q: 'Can I convert the compressed image to PDF?', a: 'Yes. Open our JPG to PDF Converter right after downloading.' },
    ],
    related: [
      { href: '/jpg-to-pdf-for-cnic', label: 'JPG to PDF for CNIC' },
      { href: '/tools/image-editor.html', label: 'Resize & Crop Image' },
      { href: '/tools/background-remover.html', label: 'Background Remover' },
      { href: '/compress-pdf-under-100kb', label: 'Compress PDF Under 100KB' },
    ],
  },
  'jpg-to-pdf-for-cnic-and-documents': {
    sourceFile: 'jpg-to-pdf.html',
    title: 'JPG to PDF for CNIC & Documents | HashmiTools',
    description: 'Merge CNIC front/back, degrees, and scanned documents into one clean PDF in your browser. 100% free, private, zero uploads, no watermark.',
    h1: 'JPG to PDF for CNIC & Official Documents',
    category: { name: 'PDF Tools', url: '/tools/pdf.html' },
    intro: 'Combine CNIC front and back photos, academic certificates, utility bills, or receipts into one neatly ordered PDF document right in your browser without uploading sensitive IDs anywhere.',
    tips: [
      'Order pages logically: cover letter or ID front first, followed by back side and supporting documents.',
      'Crop excess shadows or desk backgrounds before converting for clean A4 printing.',
      'Run the exported PDF through our Compress PDF Under 200KB tool if the portal has a strict upload cap.',
    ],
    faqs: [
      { q: 'Are my CNIC or official document scans uploaded to a server?', a: 'Never. Conversion happens 100% locally in your browser using client-side JavaScript.' },
      { q: 'Can I combine multiple JPG and PNG files into one PDF?', a: 'Yes. Select all required images together and export a single multi-page PDF instantly.' },
      { q: 'Will HashmiTools add a watermark to my document PDF?', a: 'No. Every exported PDF is completely watermark-free and ready for official submission.' },
    ],
    related: [
      { href: '/compress-pdf-under-100kb', label: 'Compress PDF Under 100KB' },
      { href: '/compress-pdf-under-200kb', label: 'Compress PDF Under 200KB' },
      { href: '/resize-image-for-passport-and-visa', label: 'Resize Photo for Visa' },
      { href: '/tools/pdf-merge.html', label: 'Merge Existing PDFs' },
    ],
  },
  'resize-image-for-passport-and-visa': {
    sourceFile: 'image-editor.html',
    title: 'Resize Image for Passport & Visa | HashmiTools',
    description: 'Crop and resize photos to passport, Schengen, US, UK, or CNIC dimensions right in your browser. 100% free, private, zero server uploads.',
    h1: 'Resize Image for Passport & Visa Photos',
    category: { name: 'Image Tools', url: '/tools/image-tools.html' },
    intro: 'Quickly crop, rotate, and resize ID photos to standard passport or visa dimensions directly in your browser. Your personal photos never leave your device.',
    tips: [
      'Standard US visa square photos use 2×2 inches (600×600 px minimum at 300 DPI).',
      'UK, Pakistan, and Schengen passport photos typically use 35×45 mm (portrait aspect ratio).',
      'After resizing, use Compress Image Under 50KB if your application portal limits upload file size.',
    ],
    faqs: [
      { q: 'Are my passport or visa photos uploaded to any server?', a: 'No. All cropping, resizing, and exporting run 100% inside your browser using HTML5 Canvas.' },
      { q: 'What dimensions should I use for passport and visa photos?', a: 'Use 2×2 in (1:1 ratio) for US visas and 35×45 mm (7:9 portrait ratio) for UK, Schengen, and Pakistani passport portals.' },
      { q: 'How can I make my resized photo under 50KB?', a: 'Export as JPG, then run it through our free Compress Image Under 50KB tool.' },
    ],
    related: [
      { href: '/compress-image-under-50kb', label: 'Compress Image Under 50KB' },
      { href: '/tools/background-remover.html', label: 'Remove Photo Background' },
      { href: '/jpg-to-pdf-for-passport', label: 'JPG to PDF for Passport' },
      { href: '/jpg-to-pdf-for-cnic-and-documents', label: 'JPG to PDF for CNIC' },
    ],
  },
};

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rebaseToolHtml(html) {
  // Rewrite ../ asset and root links to root-absolute paths
  let out = html
    .replace(/(\b(?:href|src|action)=["'])\.\.\//gi, '$1/')
    .replace(/(url\(["']?)\.\.\//gi, '$1/');

  // Rewrite sibling relative *.html links (e.g., href="pdf-merge.html") -> href="/tools/pdf-merge.html"
  out = out.replace(/(\bhref=["'])([a-z0-9_-]+\.html(?:#[^"']*)?)(["'])/gi, '$1/tools/$2$3');
  return out;
}

function replaceMetaAndSchema(html, opts) {
  const { title, description, canonicalUrl, h1, breadcrumb, faqs, appName, appCategory, featureList } = opts;
  const escTitle = escHtml(title);
  const escDesc = escHtml(description);

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escTitle}</title>`)
    .replace(/(<meta\s+name=["']description["']\s+content=")[^"]*(")/i, `$1${escDesc}$2`)
    .replace(/(<link\s+rel=["']canonical["']\s+href=")[^"]*(")/i, `$1${canonicalUrl}$2`)
    .replace(/(<meta\s+property=["']og:title["']\s+content=")[^"]*(")/i, `$1${escTitle}$2`)
    .replace(/(<meta\s+property=["']og:description["']\s+content=")[^"]*(")/i, `$1${escDesc}$2`)
    .replace(/(<meta\s+property=["']og:url["']\s+content=")[^"]*(")/i, `$1${canonicalUrl}$2`)
    .replace(/(<meta\s+name=["']twitter:title["']\s+content=")[^"]*(")/i, `$1${escTitle}$2`)
    .replace(/(<meta\s+name=["']twitter:description["']\s+content=")[^"]*(")/i, `$1${escDesc}$2`)
    .replace(/(<link\s+rel=["']alternate["']\s+hreflang=["']en["']\s+href=")[^"]*(")/i, `$1${canonicalUrl}$2`)
    .replace(/(<link\s+rel=["']alternate["']\s+hreflang=["']x-default["']\s+href=")[^"]*(")/i, `$1${canonicalUrl}$2`);

  // Replace first visible <h1> content cleanly
  let h1Replaced = false;
  out = out.replace(/(<h1\b[^>]*>)([\s\S]*?)(<\/h1>)/i, (full, open, _inner, close) => {
    h1Replaced = true;
    return `${open}${escHtml(h1)}${close}`;
  });
  if (!h1Replaced) {
    out = out.replace(/<body\b[^>]*>/i, m => `${m}\n<h1 style="text-align:center;margin:1rem 0;">${escHtml(h1)}</h1>`);
  }

  // Replace existing JSON-LD blocks with clean pSEO-specific WebApplication + FAQPage + BreadcrumbList
  out = out.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: appName,
      description,
      url: canonicalUrl,
      applicationCategory: appCategory,
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList,
      provider: { '@type': 'Organization', name: 'HashmiTools', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumb.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: b.item.startsWith('http') ? b.item : `${SITE_URL}${b.item}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to Use ${appName}`,
      description,
      url: canonicalUrl,
      totalTime: 'PT1M',
      step: [
        { '@type': 'HowToStep', position: 1, name: 'Open tool', text: `Load ${appName} with pre-configured defaults.` },
        { '@type': 'HowToStep', position: 2, name: 'Enter details', text: 'Enter your values or select your files directly on screen.' },
        { '@type': 'HowToStep', position: 3, name: 'Review result', text: 'Get your instant calculation or processed output.' },
      ],
    },
  ];

  out = out.replace('</head>', `  <script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n  </script>\n</head>`);
  return out;
}

function buildPseoGeoSection({ heading, intro, infoItems, faqs, related, relatedHeading }) {
  const infoHtml = infoItems && infoItems.length
    ? `<ul style="margin:0 0 1.25rem 1.2rem;padding:0;color:var(--text-secondary,#475569);">${infoItems.map(i => `<li style="margin-bottom:0.35rem;">${escHtml(i)}</li>`).join('')}</ul>`
    : '';
  const faqHtml = faqs.map(f => `
      <details style="border:1px solid var(--border-color,rgba(148,163,184,0.28));border-radius:10px;padding:12px 16px;margin-bottom:10px;">
        <summary style="cursor:pointer;font-weight:600;color:var(--text-primary,#1e293b);">${escHtml(f.q)}</summary>
        <p style="margin:8px 0 0;color:var(--text-secondary,#475569);font-size:0.94rem;line-height:1.6;">${escHtml(f.a)}</p>
      </details>`).join('');
  const relHtml = related.map(r => `
      <a href="${r.href}" style="display:flex;align-items:center;justify-content:space-between;padding:11px 14px;border:1px solid var(--border-color,rgba(148,163,184,0.3));border-radius:10px;text-decoration:none;color:var(--text-primary,#1e293b);font-weight:600;font-size:0.88rem;">
        <span>${escHtml(r.label)}</span><span aria-hidden="true" style="color:var(--accent-primary,#4f46e5);">→</span>
      </a>`).join('');

  return `
  <section class="ht-pseo-section" aria-label="${escHtml(heading)}" style="max-width:960px;margin:2rem auto;padding:0 1.25rem;">
    <article style="background:var(--bg-card,rgba(255,255,255,0.04));border:1px solid var(--border-color,rgba(148,163,184,0.28));border-radius:16px;padding:1.75rem;line-height:1.7;">
      <h2 style="font-size:1.35rem;font-weight:700;margin:0 0 0.6rem;color:var(--text-primary,#1e293b);">${escHtml(heading)}</h2>
      <p style="margin:0 0 1rem;color:var(--text-secondary,#475569);">${escHtml(intro)}</p>
      ${infoHtml}
      <div class="ht-comparison-wrap" style="margin:1.25rem 0;overflow-x:auto;">
        <h2 style="font-size:1.2rem;font-weight:700;margin:0 0 0.5rem;color:var(--text-primary,#1e293b);">HashmiTools vs. Traditional Online Tools</h2>
        <table class="ht-comparison-table" style="width:100%;border-collapse:collapse;font-size:0.88rem;border:1px solid var(--border-color,rgba(148,163,184,0.3));">
          <thead>
            <tr style="background:rgba(99,102,241,0.12);">
              <th style="padding:8px 12px;text-align:left;border:1px solid var(--border-color,rgba(148,163,184,0.28));">Feature</th>
              <th style="padding:8px 12px;text-align:left;border:1px solid var(--border-color,rgba(148,163,184,0.28));">HashmiTools</th>
              <th style="padding:8px 12px;text-align:left;border:1px solid var(--border-color,rgba(148,163,184,0.28));">Typical Sites</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Price &amp; Signup</td>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">100% Free, No Account</td>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Paywalls / Login Required</td>
            </tr>
            <tr>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Privacy</td>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">Browser-Based, No Storage</td>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Server Uploads</td>
            </tr>
            <tr>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));font-weight:600;">Watermarks &amp; Speed</td>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));color:#10b981;font-weight:600;">None · Instant Results</td>
              <td style="padding:8px 12px;border:1px solid var(--border-color,rgba(148,163,184,0.22));">Watermarks &amp; Queues</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2 style="font-size:1.2rem;font-weight:700;margin:1.25rem 0 0.6rem;color:var(--text-primary,#1e293b);">Frequently Asked Questions</h2>
      <div>${faqHtml}</div>
      <h2 style="font-size:1.2rem;font-weight:700;margin:1.5rem 0 0.7rem;color:var(--text-primary,#1e293b);">${escHtml(relatedHeading)}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">${relHtml}</div>
    </article>
  </section>
`;
}

function getAllPseoPaths() {
  return [
    ...Object.keys(PRAYER_CITIES).map(slug => `/prayer-times/${slug}`),
    ...Object.keys(CURRENCY_PAIRS).map(slug => `/currency-converter/${slug}`),
    ...Object.keys(INTENT_PAGES).map(slug => `/${slug}`),
  ];
}

function registerPseoRoutes(app) {
  // Cache base templates in memory after first read
  const cache = {};
  const readTool = (file) => {
    if (!cache[file]) {
      cache[file] = fs.readFileSync(path.join(TOOLS_DIR, file), 'utf8');
    }
    return cache[file];
  };

  // 1. Prayer Times City Routes
  app.get('/prayer-times/:city', (req, res, next) => {
    const slug = String(req.params.city || '').toLowerCase();
    const info = PRAYER_CITIES[slug];
    if (!info) return next();

    const canonicalUrl = `${SITE_URL}/prayer-times/${slug}`;
    const title = `Prayer Times in ${info.city} Today – Namaz | HashmiTools`;
    const description = `Accurate daily Fajr, Dhuhr, Asr, Maghrib, and Isha prayer times in ${info.city}, ${info.country} with Qibla direction (${info.qibla}). Free & instant.`;

    const faqs = [
      { q: `What calculation method is used for ${info.city} prayer times?`, a: `Timings use geographic coordinates (${info.lat.toFixed(4)}°N, ${info.lng.toFixed(4)}°E) with the ${info.method} convention.` },
      { q: `What is the Qibla direction from ${info.city}?`, a: `The Qibla bearing from ${info.city} is approximately ${info.qibla}.` },
      { q: `Are Hanafi and Shafi Asr times supported for ${info.city}?`, a: `Yes. Use the juristic school toggle above to switch between Hanafi and Shafi Asr timings.` },
    ];

    const nearby = Object.entries(PRAYER_CITIES)
      .filter(([k]) => k !== slug)
      .slice(0, 6)
      .map(([k, v]) => ({ href: `/prayer-times/${k}`, label: `${v.city} Prayer Times` }));

    let html = rebaseToolHtml(readTool('prayer-times.html'));
    html = replaceMetaAndSchema(html, {
      title: title.length <= 60 ? title : `Prayer Times in ${info.city} Today | HashmiTools`,
      description: description.slice(0, 155),
      canonicalUrl,
      h1: `Prayer Times in ${info.city}, ${info.country}`,
      breadcrumb: [
        { name: 'Home', item: '/' },
        { name: 'Islamic Tools', item: '/tools/islamic.html' },
        { name: 'Prayer Times', item: '/tools/prayer-times.html' },
        { name: info.city, item: `/prayer-times/${slug}` },
      ],
      faqs,
      appName: `${info.city} Prayer Times`,
      appCategory: 'LifestyleApplication',
      featureList: [`Daily Namaz timings for ${info.city}`, `Qibla direction (${info.qibla})`, 'Hanafi & Shafi Asr options', 'Zero signup required'],
    });

    const citySection = buildPseoGeoSection({
      heading: `About Prayer Times in ${info.city}`,
      intro: `Local Islamic prayer timings for ${info.city}, ${info.country} calculated directly from coordinates ${info.lat.toFixed(4)}°, ${info.lng.toFixed(4)}° (${info.tz}).`,
      infoItems: [
        `Calculation method: ${info.method}`,
        `Approximate Qibla bearing: ${info.qibla}`,
        'Use the GPS button above if you are traveling outside the city center.',
      ],
      faqs,
      related: nearby,
      relatedHeading: 'Other Popular Cities',
    });

    const preselectScript = `
  <script>
  document.addEventListener('DOMContentLoaded', function() {
    try {
      if (typeof CITIES === 'object') {
        if (!CITIES.CA) CITIES.CA = [['Toronto', 43.6532, -79.3832]];
      }
      var cs = document.getElementById('countrySelect');
      var ct = document.getElementById('citySelect');
      if (cs && Array.from(cs.options).some(function(o){return o.value === ${JSON.stringify(info.cc)};})) {
        cs.value = ${JSON.stringify(info.cc)};
        if (typeof updateCities === 'function') updateCities();
      }
      if (ct) {
        var target = ${JSON.stringify(info.city)};
        var found = Array.from(ct.options).some(function(o){ return o.value === target; });
        if (!found) {
          var opt = document.createElement('option');
          opt.value = target;
          opt.textContent = target;
          opt.setAttribute('data-lat', String(${info.lat}));
          opt.setAttribute('data-lng', String(${info.lng}));
          ct.appendChild(opt);
        }
        ct.value = target;
        if (typeof loadPrayerTimes === 'function') loadPrayerTimes();
        if (typeof calcQibla === 'function') calcQibla(${info.lat}, ${info.lng});
      }
    } catch (e) {}
  });
  </script>`;

    html = html.includes('<footer')
      ? html.replace(/<footer\b/i, `${citySection}\n  <footer`)
      : html.replace(/<\/body>/i, `${citySection}\n</body>`);
    html = html.replace(/<\/body>/i, `${preselectScript}\n</body>`);

    res.setHeader('Content-Type', 'text/html; charset=UTF-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(html);
  });

  // 2. Currency Converter Pair Routes
  app.get('/currency-converter/:pair', (req, res, next) => {
    const slug = String(req.params.pair || '').toLowerCase();
    const info = CURRENCY_PAIRS[slug];
    if (!info) return next();

    const canonicalUrl = `${SITE_URL}/currency-converter/${slug}`;
    const title = `${info.from} to ${info.to} Converter – Live Rate | HashmiTools`;
    const description = `Convert ${info.fromName} (${info.from}) to ${info.toName} (${info.to}) instantly with our free online calculator. ${info.note}`.slice(0, 155);

    const faqs = [
      { q: `How do I convert ${info.from} to ${info.to}?`, a: `Enter your ${info.from} amount in the calculator above. The tool multiplies by the current exchange rate to display the exact ${info.to} value.` },
      { q: `Can I also convert ${info.to} back to ${info.from}?`, a: `Yes. Click the swap button between the two currency selectors to reverse the conversion instantly.` },
      { q: `Are these rates bank transfer rates?`, a: `Rates shown are mid-market reference estimates. Check your bank or exchange provider for final transfer fees and spread.` },
    ];

    const otherPairs = Object.entries(CURRENCY_PAIRS)
      .filter(([k]) => k !== slug)
      .slice(0, 6)
      .map(([k, v]) => ({ href: `/currency-converter/${k}`, label: `${v.from} to ${v.to}` }));

    let html = rebaseToolHtml(readTool('currency-converter.html'));
    html = replaceMetaAndSchema(html, {
      title: title.length <= 60 ? title : `${info.from} to ${info.to} Currency Converter | HashmiTools`,
      description,
      canonicalUrl,
      h1: `${info.from} to ${info.to} Converter (${info.fromName} to ${info.toName})`,
      breadcrumb: [
        { name: 'Home', item: '/' },
        { name: 'Finance Tools', item: '/tools/finance.html' },
        { name: 'Currency Converter', item: '/tools/currency-converter.html' },
        { name: `${info.from} to ${info.to}`, item: `/currency-converter/${slug}` },
      ],
      faqs,
      appName: `${info.from} to ${info.to} Converter`,
      appCategory: 'FinanceApplication',
      featureList: [`Instant ${info.from} to ${info.to} conversion`, 'One-click swap to reverse direction', 'Quick common-amount table', 'Free browser-based tool'],
    });

    const pairSection = buildPseoGeoSection({
      heading: `${info.fromName} (${info.from}) to ${info.toName} (${info.to}) Guide`,
      intro: `The ${info.from}/${info.to} pair is ${info.note} Use the converter above to calculate exact amounts in seconds.`,
      infoItems: [
        `Base currency: ${info.fromName} (${info.from})`,
        `Target currency: ${info.toName} (${info.to})`,
        'Formula: Target Amount = Source Amount × Exchange Rate',
      ],
      faqs,
      related: otherPairs,
      relatedHeading: 'More Popular Currency Pairs',
    });

    const preselectScript = `
  <script>
  document.addEventListener('DOMContentLoaded', function() {
    try {
      var f = document.getElementById('fromCurrency');
      var t = document.getElementById('toCurrency');
      if (f && t) {
        if (Array.from(f.options).some(function(o){return o.value === ${JSON.stringify(info.from)};})) f.value = ${JSON.stringify(info.from)};
        if (Array.from(t.options).some(function(o){return o.value === ${JSON.stringify(info.to)};})) t.value = ${JSON.stringify(info.to)};
        if (typeof convertCurrency === 'function') convertCurrency();
      }
    } catch (e) {}
  });
  </script>`;

    html = html.includes('<footer')
      ? html.replace(/<footer\b/i, `${pairSection}\n  <footer`)
      : html.replace(/<\/body>/i, `${pairSection}\n</body>`);
    html = html.replace(/<\/body>/i, `${preselectScript}\n</body>`);

    res.setHeader('Content-Type', 'text/html; charset=UTF-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(html);
  });

  // 3. Intent-Specific PDF & Image Routes
  Object.entries(INTENT_PAGES).forEach(([slug, cfg]) => {
    app.get(`/${slug}`, (req, res) => {
      const canonicalUrl = `${SITE_URL}/${slug}`;
      let html = rebaseToolHtml(readTool(cfg.sourceFile));
      html = replaceMetaAndSchema(html, {
        title: cfg.title,
        description: cfg.description,
        canonicalUrl,
        h1: cfg.h1,
        breadcrumb: [
          { name: 'Home', item: '/' },
          { name: cfg.category.name, item: cfg.category.url },
          { name: cfg.h1, item: `/${slug}` },
        ],
        faqs: cfg.faqs,
        appName: cfg.h1,
        appCategory: 'UtilityApplication',
        featureList: [cfg.h1, '100% browser-side processing', 'No server uploads or watermarks', 'Free with zero signup'],
      });

      const section = buildPseoGeoSection({
        heading: `Tips for ${cfg.h1}`,
        intro: cfg.intro,
        infoItems: cfg.tips,
        faqs: cfg.faqs,
        related: cfg.related,
        relatedHeading: 'Related Next-Step Tools',
      });

      html = html.includes('<footer')
        ? html.replace(/<footer\b/i, `${section}\n  <footer`)
        : html.replace(/<\/body>/i, `${section}\n</body>`);

      res.setHeader('Content-Type', 'text/html; charset=UTF-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(html);
    });
  });
}

module.exports = { registerPseoRoutes, getAllPseoPaths, PRAYER_CITIES, CURRENCY_PAIRS, INTENT_PAGES };
