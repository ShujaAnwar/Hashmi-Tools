/**
 * Lightweight, zero-dependency Embed Widget Button & Modal
 * Usage: <script src="../assets/js/embed-modal.js" defer data-embed-slug="zakat-calculator" data-embed-name="Zakat Calculator" data-embed-height="760"></script>
 */
(function () {
  'use strict';

  function init() {
    var scriptEl = document.currentScript || document.querySelector('script[data-embed-slug]');
    if (!scriptEl) return;
    var slug = scriptEl.getAttribute('data-embed-slug');
    var name = scriptEl.getAttribute('data-embed-name') || 'Calculator';
    var height = parseInt(scriptEl.getAttribute('data-embed-height') || '740', 10);
    if (!slug) return;

    var siteOrigin = 'https://www.hashmitools.com';
    var embedUrl = siteOrigin + '/embed/' + encodeURIComponent(slug);
    var toolUrl = siteOrigin + '/tools/' + encodeURIComponent(slug) + '.html';

    var snippet =
      '<iframe src="' + embedUrl + '" title="' + name + ' – HashmiTools" ' +
      'width="100%" height="' + height + '" style="border:1px solid #e2e8f0;border-radius:12px;" ' +
      'loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>\n' +
      '<p style="font-size:12px;text-align:right;margin-top:4px;">Powered by ' +
      '<a href="' + toolUrl + '" target="_blank" rel="noopener">HashmiTools</a></p>';

    // Create inline trigger bar before GEO section or footer
    var bar = document.createElement('div');
    bar.className = 'ht-embed-trigger-wrap';
    bar.style.cssText = 'max-width:960px;margin:1.25rem auto 0;padding:0 1.25rem;display:flex;justify-content:flex-end;';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'htEmbedOpenBtn';
    btn.textContent = '</> Embed this Calculator on Your Website';
    btn.style.cssText =
      'display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:10px;' +
      'border:1px solid var(--border-color,rgba(148,163,184,0.4));background:var(--bg-card,#ffffff);' +
      'color:var(--accent-primary,#4f46e5);font-weight:600;font-size:0.88rem;cursor:pointer;' +
      'font-family:inherit;box-shadow:0 2px 8px rgba(0,0,0,0.06);';
    bar.appendChild(btn);

    var target = document.querySelector('.ht-geo-section') || document.querySelector('footer');
    if (target && target.parentNode) {
      target.parentNode.insertBefore(bar, target);
    } else {
      document.body.appendChild(bar);
    }

    // Create modal lazily on first click
    var overlay = null;
    function openModal() {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'htEmbedOverlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Embed ' + name);
        overlay.style.cssText =
          'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.65);' +
          'display:flex;align-items:center;justify-content:center;padding:16px;';

        var modal = document.createElement('div');
        modal.style.cssText =
          'background:var(--bg-card,#ffffff);color:var(--text-primary,#1e293b);' +
          'border:1px solid var(--border-color,#e2e8f0);border-radius:16px;padding:24px;' +
          'width:min(560px,100%);box-shadow:0 24px 60px rgba(0,0,0,0.3);font-family:Inter,system-ui,sans-serif;';

        modal.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
            '<h2 style="margin:0;font-size:1.15rem;font-weight:700;">Embed ' + name + '</h2>' +
            '<button type="button" id="htEmbedCloseBtn" aria-label="Close embed modal" ' +
              'style="background:none;border:none;font-size:1.5rem;cursor:pointer;color:var(--text-secondary,#475569);line-height:1;">&times;</button>' +
          '</div>' +
          '<p style="margin:0 0 12px;font-size:0.9rem;color:var(--text-secondary,#475569);line-height:1.5;">' +
            'Paste this free, responsive HTML snippet on your blog or website. It loads cleanly with no ads, navbar, or footer.' +
          '</p>' +
          '<textarea id="htEmbedCode" readonly rows="5" aria-label="Embed HTML code" ' +
            'style="width:100%;padding:12px;border-radius:10px;border:1px solid var(--border-color,#cbd5e1);' +
            'background:var(--bg-secondary,#f8fafc);color:var(--text-primary,#0f172a);' +
            'font-family:monospace;font-size:0.8rem;line-height:1.45;resize:vertical;"></textarea>' +
          '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;">' +
            '<button type="button" id="htEmbedCopyBtn" ' +
              'style="padding:10px 18px;border-radius:10px;border:none;background:#4f46e5;color:#fff;' +
              'font-weight:600;font-size:0.9rem;cursor:pointer;">Copy Embed Code</button>' +
          '</div>';

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        var ta = document.getElementById('htEmbedCode');
        ta.value = snippet;

        document.getElementById('htEmbedCloseBtn').addEventListener('click', closeModal);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.style.display === 'flex') closeModal(); });

        var copyBtn = document.getElementById('htEmbedCopyBtn');
        copyBtn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(snippet).then(function () {
              copyBtn.textContent = 'Copied!';
              setTimeout(function () { copyBtn.textContent = 'Copy Embed Code'; }, 2000);
            }).catch(fallbackCopy);
          } else {
            fallbackCopy();
          }
        });

        function fallbackCopy() {
          ta.select();
          document.execCommand('copy');
          copyBtn.textContent = 'Copied!';
          setTimeout(function () { copyBtn.textContent = 'Copy Embed Code'; }, 2000);
        }
      }
      overlay.style.display = 'flex';
      document.getElementById('htEmbedCode').focus();
    }

    function closeModal() {
      if (overlay) overlay.style.display = 'none';
    }

    btn.addEventListener('click', openModal);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
