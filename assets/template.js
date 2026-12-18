/* Sayfa şablonu: content.json içeriğinden Türkçe ve İngilizce sayfayı üretir.
   Hem yönetim panelinde (tarayıcı) hem de tools/build.js ile (Node) kullanılır. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SiteTemplate = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var SITE = 'https://www.sinanarslanotomotiv.com/';
  var IDS = {
    tr: { brands: 'markalar', about: 'hakkimizda', channels: 'kanallar', contact: 'iletisim' },
    en: { brands: 'brands', about: 'about', channels: 'channels', contact: 'contact' }
  };
  var ICONS = {
    part: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/><circle cx="12" cy="12" r="6.8"/>',
    oil: '<path d="M12 3c3.6 4.6 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.4-6.4 6-11Z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
    tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3v5.6M12 15.4V21M3 12h5.6M15.4 12H21"/>',
    batt: '<rect x="3" y="7.5" width="18" height="11.5" rx="1.8"/><path d="M6.5 7.5v-2.5h3v2.5M14.5 7.5v-2.5h3v2.5M6.5 13h3M15 13h3M16.5 11.5v3"/>',
    engine: '<path d="M5.5 9.5h2v-2h6v2h3l2 2h2v6h-2l-2 2h-9l-2-3h-2.5v-5h2.5z"/><path d="M9 5h4M11 5v2.5"/>',
    wrench: '<path d="M14.5 6.2a4 4 0 0 0 4.9 4.9l-9 9a2 2 0 0 1-2.9-2.9l9-9a4 4 0 0 0-2-2Z"/><path d="m16.5 4.2 3.3 3.3"/>',
    truck: '<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3v3.5h-7z"/><circle cx="6.5" cy="18" r="1.9"/><circle cx="17" cy="18" r="1.9"/>',
    box: '<path d="m3.5 7.5 8.5-4 8.5 4-8.5 4-8.5-4Zm0 0v9l8.5 4 8.5-4v-9M12 11.5v9"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.7 3.2 7.7 7.5 9.5 4.3-1.8 7.5-4.8 7.5-9.5V6L12 3Z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
    car: '<path d="M5 11 7 6.6a1 1 0 0 1 .9-.6h8.2a1 1 0 0 1 .9.6L19 11"/><path d="M3 16.5V13a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.5h-2.2M8.2 16.5h7.6M3 16.5h1.8"/><circle cx="6.5" cy="16.5" r="1.7"/><circle cx="17.5" cy="16.5" r="1.7"/>',
    drop: '<path d="M7 4h7l3 3v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V4Z"/><path d="M10 12.5c0-1.2 2-3 2-3s2 1.8 2 3a2 2 0 0 1-4 0Z"/>',
    spark: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z"/>'
  };
  var ICON_NAMES = { part: 'Dişli', oil: 'Yağ damlası', tire: 'Lastik', batt: 'Akü', engine: 'Motor', wrench: 'Anahtar', truck: 'Kamyon', box: 'Koli', shield: 'Kalkan', car: 'Otomobil', drop: 'Yağ bidonu', spark: 'Şimşek' };
  function svg(inner, cls, sw) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>'; }
  function iconSvg(name) { return svg(ICONS[name] || ICONS.part); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(s) { return String(s || '').replace(/[^\d+]/g, ''); }

  function render(c, lang, opts) {
    opts = opts || {};
    var en = lang === 'en';
    var prefix = opts.prefix != null ? opts.prefix : (en ? '../' : '');
    var map = opts.map || {};
    var ids = IDS[lang], site = c.site || {};
    var counts = {}; (c.cats || []).forEach(function (k) { counts[k.id] = (k.brands || []).length; });
    function u(path) { return map[path] || (prefix + path); }
    function L(o) { return o ? (o[lang] != null ? o[lang] : '') : ''; }
    function fill(s) { return String(s || '').replace(/\{([a-z0-9_-]+)\}/gi, function (m, k) { return k in counts ? counts[k] : m; }); }
    function T(key) { return esc(fill(L((c.t || {})[key]))); }
    function href(target) {
      if (!target) return '#' + ids.brands;
      if (target.indexOf('cat:') === 0) return '#k-' + target.slice(4);
      return '#' + (ids[target] || ids.brands);
    }
    var url = SITE + (en ? 'en/' : '');
    var home = opts.preview ? '#' : (en ? '../' : '#');
    var other = opts.preview ? '#' : (en ? '../' : 'en/');
    var nav = [['brands', 'navBrands'], ['about', 'navAbout'], ['channels', 'navChannels'], ['contact', 'navContact']].map(function (n) { return '<a href="#' + ids[n[0]] + '">' + T(n[1]) + '</a>'; }).join('');
    var brand = '<a class="brand" href="' + home + '" aria-label="Sinan Arslan Otomotiv"><img src="' + esc(u(site.logo)) + '" width="' + (site.logoW || 980) + '" height="' + (site.logoH || 220) + '" alt="Sinan Arslan Otomotiv"></a>';
    var langSw = '<div class="lang">' + (en
      ? '<a href="' + other + '" lang="tr" hreflang="tr">TR</a><span lang="en" aria-current="true">EN</span>'
      : '<span lang="tr" aria-current="true">TR</span><a href="' + other + '" lang="en" hreflang="en">EN</a>') + '</div>';

    var slidesArr = c.slides || [];
    var slides = slidesArr.map(function (s, i) {
      var color = { navy: 'navy', blue: 'blue', red: 'red' }[s.color] || 'navy';
      return '      <article class="slide ' + color + (s.image ? ' has-img' : '') + '" aria-roledescription="slide" aria-label="' + (i + 1) + ' / ' + slidesArr.length + '">\n' +
        (s.image ? '        <img class="ph" src="' + esc(u(s.image)) + '" alt=""' + (i ? ' loading="lazy"' : '') + ' decoding="async">\n' : '') +
        '        <div class="wrap">\n' +
        (s.image ? '' : '          <img class="mk" src="' + esc(u('assets/mark-white.png')) + '" width="286" height="371" alt="">\n') +
        '          <div class="tx"><h2>' + esc(fill(L(s.h))) + '</h2><p>' + esc(fill(L(s.p))) + '</p>' + (L(s.cta) ? '<a class="btn white" href="' + href(s.target) + '">' + esc(fill(L(s.cta))) + '</a>' : '') + '</div>\n' +
        '        </div>\n      </article>\n';
    }).join('');
    var dots = slidesArr.map(function (s, i) { return '<button type="button" aria-label="' + esc(L((c.t || {}).slDot).replace('{}', i + 1)) + '" aria-current="' + (i === 0 ? 'true' : 'false') + '"></button>'; }).join('');

    var acc = (c.cats || []).map(function (k) {
      var ic = k.iconImg ? '<img src="' + esc(u(k.iconImg)) + '" alt="">' : iconSvg(k.icon);
      var lis = (k.brands || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
      return '        <details id="k-' + esc(k.id) + '" name="brands">\n' +
        '          <summary><span class="ico">' + ic + '</span><h3>' + esc(L(k.name)) + '</h3><span class="count">' + (k.brands || []).length + ' ' + esc(L(k.unit)) + '</span>' + svg('<path d="m6 9 6 6 6-6"/>', 'chev', 2.4) + '</summary>\n' +
        '          <ul class="brands">' + lis + '</ul>\n        </details>\n';
    }).join('');

    var about = (c.about || []).map(function (p) { return L(p) ? '<p>' + esc(fill(L(p))) + '</p>' : ''; }).join('');

    var ct = c.contact || {}, rows = '';
    if (ct.phone) rows += '<li><span>' + T('lblPhone') + '</span><a href="tel:' + esc(digits(ct.phone)) + '">' + esc(ct.phone) + '</a></li>';
    if (ct.whatsapp) rows += '<li><span>' + T('lblWhatsapp') + '</span><a href="https://wa.me/' + esc(digits(ct.whatsapp).replace('+', '')) + '">' + esc(ct.whatsapp) + '</a></li>';
    if (ct.email) rows += '<li><span>' + T('lblMail') + '</span><a href="mailto:' + esc(ct.email) + '">' + esc(ct.email) + '</a></li>';
    if (L(ct.address)) rows += '<li><span>' + T('lblAddr') + '</span><b>' + esc(L(ct.address)) + '</b></li>';
    if (!rows) rows = '<li class="wait">' + T('contactWait') + '</li>';

    var ld = { '@context': 'https://schema.org', '@type': 'AutoPartsStore', name: 'Sinan Arslan Otomotiv', url: url, logo: SITE + site.logo, description: fill(L((c.t || {}).og)), areaServed: 'TR' };
    if (ct.phone) ld.telephone = ct.phone;
    if (ct.email) ld.email = ct.email;
    if (ct.address && ct.address.tr) ld.address = ct.address.tr;

    return '<!DOCTYPE html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + T('title') + '</title>\n<meta name="description" content="' + T('desc') + '">\n' +
      '<link rel="canonical" href="' + url + '">\n<link rel="alternate" hreflang="tr" href="' + SITE + '">\n<link rel="alternate" hreflang="en" href="' + SITE + 'en/">\n<link rel="alternate" hreflang="x-default" href="' + SITE + '">\n' +
      '<meta property="og:type" content="website">\n<meta property="og:locale" content="' + (en ? 'en_US' : 'tr_TR') + '">\n<meta property="og:site_name" content="Sinan Arslan Otomotiv">\n<meta property="og:title" content="Sinan Arslan Otomotiv">\n' +
      '<meta property="og:description" content="' + T('og') + '">\n<meta property="og:url" content="' + url + '">\n<meta property="og:image" content="' + SITE + esc(site.og) + '">\n<meta name="theme-color" content="#FAF8F4">\n' +
      '<link rel="icon" href="' + esc(u(site.favicon)) + '">\n<link rel="apple-touch-icon" href="' + esc(u(site.touchIcon || site.favicon)) + '">\n' +
      '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">\n' +
      '<link rel="stylesheet" href="' + prefix + 'assets/site.css">\n' +
      '<script type="application/ld+json">\n' + JSON.stringify(ld).replace(/</g, '\\u003c') + '\n</script>\n</head>\n<body>\n' +
      '<a class="skip" href="#main">' + T('skip') + '</a>\n\n<header class="top">\n  <div class="wrap">\n    ' + brand + '\n    <nav class="nav">' + nav + '</nav>\n    ' + langSw + '\n' +
      '    <a class="btn sm" href="#' + ids.channels + '">' + T('portalBtn') + '</a>\n    <details class="mnav"><summary>' + T('menu') + '</summary><nav>' + nav + '</nav></details>\n  </div>\n</header>\n\n' +
      '<main id="main">\n  <h1 class="sr">' + T('h1') + '</h1>\n\n' +
      (slidesArr.length ? '  <section class="slider" aria-roledescription="carousel" aria-label="' + T('slLabel') + '">\n    <div class="slides" id="slides" tabindex="0">\n' + slides + '    </div>\n' +
        (slidesArr.length > 1 ? '    <div class="sl-ctrl"><div class="wrap">\n      <div class="dots">' + dots + '</div>\n      <button type="button" class="arr prev" aria-label="' + T('slPrev') + '">' + svg('<path d="m14.5 6-6 6 6 6"/>') + '</button>\n      <button type="button" class="arr next" aria-label="' + T('slNext') + '">' + svg('<path d="m9.5 6 6 6-6 6"/>') + '</button>\n    </div></div>\n' : '') +
        '  </section>\n\n' : '') +
      '  <section class="sec" id="' + ids.brands + '">\n    <div class="wrap">\n      <div class="sec-h">\n        <h2>' + T('brandsH') + '</h2>\n        <p>' + T('brandsP') + '</p>\n      </div>\n      <div class="acc">\n' + acc + '      </div>\n      <p class="fine">' + T('fine') + '</p>\n    </div>\n  </section>\n\n' +
      '  <section class="sec band" id="' + ids.about + '">\n    <div class="wrap about">\n      <div><h2>' + T('aboutH') + '</h2></div>\n      <div>' + about + '</div>\n    </div>\n  </section>\n\n' +
      '  <section class="sec" id="' + ids.channels + '">\n    <div class="wrap">\n      <div class="sec-h">\n        <h2>' + T('chanH') + '</h2>\n        <p>' + T('chanP') + '</p>\n      </div>\n      <div class="chan">\n' +
      '        <article>\n          <h3>' + T('b2bH') + '</h3>\n          <span class="addr">' + T('b2bAddr') + '</span>\n          <p>' + T('b2bP') + '</p>\n' + (T('b2bSoon') ? '          <span class="soon">' + T('b2bSoon') + '</span>\n' : '') + '        </article>\n' +
      '        <article>\n          <h3>' + T('shopH') + '</h3>\n          <span class="addr">' + T('shopSub') + '</span>\n          <p>' + T('shopP') + '</p>\n' + (T('shopSoon') ? '          <span class="soon">' + T('shopSoon') + '</span>\n' : '') + '        </article>\n' +
      '      </div>\n    </div>\n  </section>\n\n' +
      '  <section class="contact" id="' + ids.contact + '">\n    <div class="wrap">\n      <div>\n        <h2>' + T('contactH') + '</h2>\n        <p>' + T('contactP') + '</p>\n      </div>\n      <ul class="reach">' + rows + '</ul>\n    </div>\n  </section>\n</main>\n\n' +
      '<footer class="foot">\n  <div class="wrap">\n    ' + brand + '\n    <span>' + T('footNote') + '</span>\n    <span>' + esc(site.copyright) + '</span>\n  </div>\n' + (site.credit ? '  <p class="credit">' + esc(site.credit) + '</p>\n' : '') + '</footer>\n\n' +
      '<script src="' + prefix + 'assets/site.js" defer></script>\n</body>\n</html>\n';
  }

  function files(c) {
    return {
      'index.html': render(c, 'tr'),
      'en/index.html': render(c, 'en'),
      'sitemap.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>' + SITE + '</loc></url>\n  <url><loc>' + SITE + 'en/</loc></url>\n</urlset>\n'
    };
  }
  return { render: render, files: files, ICONS: ICONS, ICON_NAMES: ICON_NAMES, iconSvg: iconSvg, esc: esc };
});
