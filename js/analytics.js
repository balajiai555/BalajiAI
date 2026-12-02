/**
 * Shared GA4 Loader & Conversion Event Instrumentation
 * Set window.BALAJI_GA4_ID (e.g. 'G-XXXXXXXXXX') once provided by the site owner.
 */
(function () {
  if (window.__balajiAnalyticsInit) return;
  window.__balajiAnalyticsInit = true;

  var GA4_ID = window.BALAJI_GA4_ID || '';

  function trackEvent(eventName, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {});
    }
  }

  if (GA4_ID && /^G-[A-Z0-9]+$/i.test(GA4_ID)) {
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, {
      send_page_view: true,
      page_path: window.location.pathname
    });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a');
    if (!link) return;
    var href = link.getAttribute('href') || '';

    if (href.indexOf('tel:') === 0) {
      trackEvent('tel_click', {
        page_path: window.location.pathname,
        link_url: href
      });
    } else if (href.indexOf('wa.me') !== -1) {
      trackEvent('whatsapp_click', {
        page_path: window.location.pathname,
        link_url: href
      });
    } else if (href === '#demo' || href === '/#demo' || (link.textContent && link.textContent.indexOf('Book Free Demo') !== -1)) {
      trackEvent('demo_booking', {
        page_path: window.location.pathname,
        link_text: (link.textContent || '').trim()
      });
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form && form.tagName === 'FORM') {
      trackEvent('contact_submit', {
        page_path: window.location.pathname,
        form_id: form.id || 'unnamed'
      });
    }
  });
})();
