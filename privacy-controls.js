(() => {
  'use strict';
  const key = 'gf-analytics-consent-v1';
  const id = 'G-6BLJ0CHESW';
  let choice = '';
  let loaded = false;
  try { choice = localStorage.getItem(key) || ''; } catch {}
  function save(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch {}
  }
  function enableAnalytics() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', id);
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  if (choice === 'yes') enableAnalytics();
  function mount() {
    const style = document.createElement('style');
    style.textContent = `
      .gf-privacy-panel{position:fixed;z-index:10000;bottom:16px;right:16px;width:min(420px,calc(100vw - 32px));box-sizing:border-box;background:#17243a;color:#f3f5ff;border:1px solid #526384;border-radius:16px;padding:18px;box-shadow:0 8px 32px #0005;font:15px/1.5 system-ui,sans-serif;text-align:left}
      .gf-privacy-panel[hidden]{display:none!important}
      .gf-privacy-panel p{margin:8px 0 14px;color:inherit}
      .gf-privacy-panel button,.gf-privacy-link{font:inherit;cursor:pointer}
      .gf-privacy-actions{display:flex;gap:8px;flex-wrap:wrap}
      .gf-privacy-actions button{border:1px solid #8797b4;border-radius:8px;padding:8px 12px;background:#263650;color:white}
      .gf-privacy-actions button:first-child{background:#b7a0ff;color:#141d32;border-color:#b7a0ff}
      .gf-privacy-link{border:0;background:transparent;color:inherit;text-decoration:underline;padding:4px}
    `;
    document.head.append(style);
    const panel = document.createElement('aside');
    panel.className = 'gf-privacy-panel';
    panel.setAttribute('aria-label', 'Analytics privacy settings');
    panel.innerHTML = '<strong>Analytics preferences</strong><p>Allow Google Analytics to measure visits and engagement? You can change this choice anytime. <a href="/privacy.html" style="color:#c7baff">Privacy Policy</a></p><div class="gf-privacy-actions"><button type="button" data-choice="yes">Allow analytics</button><button type="button" data-choice="no">Decline analytics</button><button type="button" data-choice="close">Close</button></div>';
    panel.hidden = !!choice;
    document.body.append(panel);
    panel.addEventListener('click', event => {
      const value = event.target.dataset.choice;
      if (!value) return;
      if (value === 'close') { panel.hidden = true; return; }
      const wasLoaded = loaded;
      save(value);
      panel.hidden = true;
      if (value === 'yes') enableAnalytics();
      else if (wasLoaded) {
        window['ga-disable-' + id] = true;
        if (window.gtag) window.gtag('consent', 'update', {analytics_storage:'denied'});
        location.reload();
      }
    });
    const footer = document.querySelector('footer') || document.body;
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'gf-privacy-link';
    link.textContent = 'Analytics settings';
    link.addEventListener('click', () => { panel.hidden = false; panel.querySelector('button').focus(); });
    footer.append(document.createTextNode(' · '), link);
    const adsLink = document.createElement('button');
    adsLink.type = 'button';
    adsLink.className = 'gf-privacy-link';
    adsLink.textContent = 'Advertising privacy options';
    adsLink.addEventListener('click', () => {
      if (window.googlefc && typeof window.googlefc.showRevocationMessage === 'function') {
        window.googlefc.showRevocationMessage();
      } else {
        const message = document.createElement('p');
        message.textContent = 'Advertising consent options are provided by Google where available.';
        adsLink.after(message);
      }
    });
    footer.append(document.createTextNode(' · '), adsLink);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
