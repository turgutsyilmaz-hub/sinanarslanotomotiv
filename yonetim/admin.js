/* Site yönetim paneli.
   İçerik content.json dosyasında durur. Panel bu dosyayı düzenler, sayfaları assets/template.js ile
   yeniden üretir ve hepsini tek bir kayıt (commit) olarak GitHub reposuna gönderir. Sunucu yoktur;
   yetki, kullanıcının girdiği GitHub erişim anahtarından gelir ve anahtar yalnızca api.github.com'a gönderilir. */
(function () {
  'use strict';
  var CFG = window.ADMIN_CONFIG || {}, T = window.SiteTemplate, esc = T.esc;
  var API = (CFG.api || 'https://api.github.com') + '/repos/' + CFG.owner + '/' + CFG.repo;
  var KEY = 'sa_admin_token';
  var S = { token: '', c: null, saved: '', head: '', files: {}, tab: 'genel', busy: false, pv: { lang: 'tr', phone: false } };
  var app = document.getElementById('app'), overlay = document.getElementById('overlay');
  var TABS = [['genel', 'Genel ve logo'], ['menu', 'Menü ve düğmeler'], ['slider', 'Slider'], ['markalar', 'Markalar'], ['hakkimizda', 'Hakkımızda'], ['kanallar', 'Satış kanalları'], ['iletisim', 'İletişim'], ['alt', 'Alt bilgi']];
  var KIND = {
    logo: { max: 1400, type: 'image/png', name: 'logo' }, favicon: { max: 512, type: 'image/png', name: 'favicon' },
    og: { max: 1200, type: 'image/jpeg', name: 'paylasim' }, slide: { max: 2400, type: 'image/jpeg', name: 'slayt' }, icon: { max: 128, type: 'image/png', name: 'ikon' }
  };

  /* ---------- yardımcılar ---------- */
  function get(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function set(o, path, v) { var ks = path.split('.'), last = ks.pop(); ks.reduce(function (a, k) { if (a[k] == null) a[k] = {}; return a[k]; }, o)[last] = v; }
  function val(path) { var v = get(S.c, path); return v == null ? '' : v; }
  function src(p) { return S.files[p] ? S.files[p].url : '../' + p; }
  function isDirty() { return !!S.c && JSON.stringify(S.c) !== S.saved; }
  function toast(msg, err) { var t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg; document.getElementById('toasts').appendChild(t); setTimeout(function () { t.remove(); }, err ? 9000 : 5000); }
  function norm(c) {
    c.site = c.site || {}; c.t = c.t || {}; c.slides = c.slides || []; c.cats = c.cats || []; c.about = c.about || [];
    c.contact = c.contact || {}; c.contact.address = c.contact.address || { tr: '', en: '' }; return c;
  }

  /* ---------- GitHub ---------- */
  function gh(method, path, body, raw) {
    var h = { Authorization: 'Bearer ' + S.token, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (body) h['Content-Type'] = 'application/json';
    return fetch(API + path, { method: method, headers: h, cache: 'no-store', body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      if (r.ok) return raw ? r.text() : (r.status === 204 ? null : r.json());
      return r.json().catch(function () { return {}; }).then(function (j) { var e = new Error(j.message || ('HTTP ' + r.status)); e.status = r.status; throw e; });
    }, function () { var e = new Error('ağ hatası'); e.status = 0; throw e; });
  }
  function explain(e) {
    if (e.status === 0) return "GitHub'a ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.";
    if (e.status === 401) return 'Erişim anahtarı geçersiz ya da süresi dolmuş. Yeni bir anahtar oluşturup tekrar giriş yapın.';
    if (e.status === 403 || e.status === 404) return 'Bu anahtarın siteyi değiştirme izni yok. Anahtarı oluştururken ' + CFG.repo + ' reposunu seçtiğinizden ve Contents iznini "Read and write" yaptığınızdan emin olun.';
    if (e.status === 409 || e.status === 422) return 'Site siz düzenlerken başka bir yerden güncellenmiş olabilir. Sayfayı yenileyip tekrar deneyin. (' + e.message + ')';
    return 'Beklenmeyen bir hata oluştu: ' + e.message;
  }
  function login(token, remember) {
    S.token = String(token || '').trim();
    return gh('GET', '').then(function () { return gh('GET', '/git/ref/heads/' + CFG.branch); })
      .then(function (ref) { S.head = ref.object.sha; return gh('GET', '/contents/content.json?ref=' + S.head, null, true); })
      .then(function (txt) {
        S.c = norm(JSON.parse(txt)); S.saved = JSON.stringify(S.c); S.files = {};
        try { sessionStorage.setItem(KEY, S.token); if (remember) localStorage.setItem(KEY, S.token); } catch (e) { }
        view();
      });
  }
  function logout() { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch (e) { } S.token = ''; S.c = null; loginView(''); }

  function publish(force) {
    if (S.busy || !isDirty()) return;
    S.busy = true; mark('Yayınlanıyor…');
    var out = T.files(S.c); out['content.json'] = JSON.stringify(S.c, null, 2) + '\n';
    var json = out['content.json'];
    var entries = Object.keys(out).map(function (p) { return { path: p, content: out[p], encoding: 'utf-8' }; });
    Object.keys(S.files).forEach(function (p) { if (!S.files[p].done && json.indexOf(p) >= 0) entries.push({ path: p, content: S.files[p].b64, encoding: 'base64' }); });
    var head, baseTree, tree = [], sha, mirrorFailed = false, n = 0;
    gh('GET', '/git/ref/heads/' + CFG.branch).then(function (ref) {
      head = ref.object.sha;
      if (head !== S.head && !force) { var e = new Error('changed'); e.changed = true; throw e; }
      return gh('GET', '/git/commits/' + head);
    }).then(function (commit) {
      baseTree = commit.tree.sha;
      return entries.reduce(function (p, f) {
        return p.then(function () { mark('Yayınlanıyor… ' + (++n) + ' / ' + entries.length); return gh('POST', '/git/blobs', { content: f.content, encoding: f.encoding }); })
          .then(function (b) { tree.push({ path: f.path, mode: '100644', type: 'blob', sha: b.sha }); });
      }, Promise.resolve());
    }).then(function () { return gh('POST', '/git/trees', { base_tree: baseTree, tree: tree }); })
      .then(function (t) { return gh('POST', '/git/commits', { message: 'Yönetim paneli: içerik güncellendi', tree: t.sha, parents: [head] }); })
      .then(function (c) { sha = c.sha; return gh('PATCH', '/git/refs/heads/' + CFG.branch, { sha: sha }); })
      .then(function () { return CFG.mirror ? gh('PATCH', '/git/refs/heads/' + CFG.mirror, { sha: sha }).catch(function () { mirrorFailed = true; }) : null; })
      .then(function () {
        S.head = sha; S.saved = JSON.stringify(S.c); Object.keys(S.files).forEach(function (p) { S.files[p].done = true; });
        S.busy = false; mark();
        toast('Yayınlandı. Değişikliklerin sitede görünmesi birkaç dakika sürebilir.' + (mirrorFailed ? ' Yedek dal güncellenemedi; site bundan etkilenmez.' : ''));
      }).catch(function (e) {
        S.busy = false; mark();
        if (e.changed) return confirmBox('Site başka bir yerden güncellenmiş', 'Bu sayfayı açtıktan sonra sitede başka bir değişiklik yayınlanmış. Yine de yayınlarsanız metinler ve görseller sizin sürümünüzle değişir.', 'Yine de yayınla', function () { publish(true); });
        toast(explain(e), true);
      });
  }

  /* ---------- görsel yükleme ---------- */
  function b64(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  function prepare(file, k) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('okunamadı')); };
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight;
        if (file.type === 'image/svg+xml') { URL.revokeObjectURL(url); return res({ blob: file, ext: 'svg', w: w, h: h }); }
        if (!w || !h) { URL.revokeObjectURL(url); return rej(new Error('boş')); }
        var jpg = k.type === 'image/jpeg';
        if (w <= k.max && file.type === k.type && file.size < 700 * 1024) { URL.revokeObjectURL(url); return res({ blob: file, ext: jpg ? 'jpg' : 'png', w: w, h: h }); }
        var sc = Math.min(1, k.max / w), cw = Math.round(w * sc), ch = Math.round(h * sc), cv = document.createElement('canvas');
        cv.width = cw; cv.height = ch; var x = cv.getContext('2d');
        if (jpg) { x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); }
        x.drawImage(im, 0, 0, cw, ch); URL.revokeObjectURL(url);
        cv.toBlob(function (blob) { blob ? res({ blob: blob, ext: jpg ? 'jpg' : 'png', w: cw, h: ch }) : rej(new Error('dönüştürülemedi')); }, k.type, 0.84);
      };
      im.src = url;
    });
  }
  function upload(path, kind) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
    i.onchange = function () {
      var file = i.files[0]; if (!file) return;
      if (file.size > 12 * 1024 * 1024) return toast('Dosya çok büyük. En fazla 12 MB yükleyebilirsiniz.', true);
      prepare(file, KIND[kind]).then(function (r) {
        return b64(r.blob).then(function (data) {
          var p = 'assets/uploads/' + KIND[kind].name + '-' + Date.now().toString(36) + '.' + r.ext;
          S.files[p] = { b64: data, url: URL.createObjectURL(r.blob) }; set(S.c, path, p);
          if (kind === 'logo' && r.w && r.h) { S.c.site.logoW = r.w; S.c.site.logoH = r.h; }
          if (kind === 'favicon') S.c.site.touchIcon = p;
          refresh();
        });
      }).catch(function () { toast('Görsel okunamadı. PNG, JPG, WebP ya da SVG dosyası seçin.', true); });
    };
    i.click();
  }

  /* ---------- alan kurucular ---------- */
  var uid = 0;
  function inp(path, o) {
    o = o || {}; var id = 'f' + (++uid), v = val(path);
    if (o.area) return { id: id, html: '<textarea class="fld' + (o.tall ? ' tall' : '') + '" id="' + id + '" data-p="' + path + '"' + (o.lines ? ' data-lines="1"' : '') + ' rows="' + (o.rows || 3) + '">' + esc(o.lines ? (v || []).join('\n') : v) + '</textarea>' };
    return { id: id, html: '<input class="fld" id="' + id + '" data-p="' + path + '" value="' + esc(v) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>' };
  }
  function hint(o) { return o && o.hint ? '<p class="hint">' + o.hint + '</p>' : ''; }
  function fOne(path, label, o) { var i = inp(path, o); return '<div class="f"><label for="' + i.id + '">' + esc(label) + '</label>' + i.html + hint(o) + '</div>'; }
  function fTwo(base, label, o) {
    var a = inp(base + '.tr', o), b = inp(base + '.en', o);
    return '<div class="f"><span class="lb">' + esc(label) + '</span><div class="two"><div><small><label for="' + a.id + '">Türkçe</label></small>' + a.html + '</div><div><small><label for="' + b.id + '">English</label></small>' + b.html + '</div></div>' + hint(o) + '</div>';
  }
  function fImg(path, label, kind, o) {
    o = o || {}; var p = val(path);
    return '<div class="f"><span class="lb">' + esc(label) + '</span><div class="img"><div class="th' + (o.dark ? ' dark' : '') + (o.cover ? ' cover' : '') + '">' + (p ? '<img src="' + esc(src(p)) + '" alt="">' : 'Görsel yok') + '</div>' +
      '<div class="acts"><button type="button" class="btn line s" data-up="' + path + '|' + kind + '">' + (p ? 'Değiştir' : 'Görsel yükle') + '</button>' + (o.clear && p ? '<button type="button" class="btn danger s" data-clear="' + path + '">Kaldır</button>' : '') + '</div></div>' + hint(o) + '</div>';
  }
  function fSel(path, label, opts) {
    var id = 'f' + (++uid), v = val(path);
    return '<div class="f"><label for="' + id + '">' + esc(label) + '</label><select class="fld" id="' + id + '" data-p="' + path + '">' + opts.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function card(title, body, tools) { return '<section class="card"><h3>' + esc(title) + (tools ? '<span class="sp"></span>' + tools : '') + '</h3>' + body + '</section>'; }
  function rowTools(list, i, n) {
    return '<button type="button" class="btn line s" data-mv="' + list + '|' + i + '|-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Yukarı taşı">Yukarı</button>' +
      '<button type="button" class="btn line s" data-mv="' + list + '|' + i + '|1"' + (i === n - 1 ? ' disabled' : '') + ' aria-label="Aşağı taşı">Aşağı</button>' +
      '<button type="button" class="btn danger s" data-del="' + list + '|' + i + '">Sil</button>';
  }
  function tip() {
    if (!S.c.cats.length) return '';
    return '<p class="tip">Metinlerde ' + S.c.cats.map(function (k) { return '<code>{' + esc(k.id) + '}</code> (' + esc((k.name || {}).tr || k.id) + ')'; }).join(', ') + ' yazarsanız yerine o kategorideki marka sayısı gelir.</p>';
  }

  /* ---------- sekmeler ---------- */
  var PANES = {
    genel: function () {
      return '<h2>Genel ve logo</h2><p class="mute">Logo, sekme simgesi ve arama motorlarında görünen metinler.</p>' +
        card('Görseller', fImg('site.logo', 'Logo', 'logo', { hint: 'Saydam zeminli PNG ya da SVG önerilir.' }) + fImg('site.favicon', 'Sekme simgesi (favicon)', 'favicon', { hint: 'Kare bir PNG yükleyin.' }) + fImg('site.og', 'Paylaşım görseli', 'og', { hint: 'Bağlantı WhatsApp ya da sosyal medyada paylaşıldığında görünür. 1200 × 630 piksel önerilir.' })) +
        card('Arama motoru ve paylaşım metinleri', tip() + fTwo('t.title', 'Sayfa başlığı (tarayıcı sekmesinde görünür)') + fTwo('t.desc', 'Arama sonucu açıklaması', { area: 1 }) + fTwo('t.og', 'Paylaşım açıklaması', { area: 1 }) + fTwo('t.h1', 'Ana başlık', { hint: 'Ekranda görünmez; arama motorları ve ekran okuyucular okur.' }));
    },
    menu: function () {
      return '<h2>Menü ve düğmeler</h2><p class="mute">Sayfanın en üstündeki bağlantılar.</p>' +
        card('Üst menü', fTwo('t.navBrands', 'Markalar bağlantısı') + fTwo('t.navAbout', 'Hakkımızda bağlantısı') + fTwo('t.navChannels', 'Satış kanalları bağlantısı') + fTwo('t.navContact', 'İletişim bağlantısı') + fTwo('t.portalBtn', 'Sağ üstteki düğme') + fTwo('t.menu', 'Telefonda menü düğmesi') + fTwo('t.skip', 'İçeriğe atlama bağlantısı', { hint: 'Klavyeyle gezenler için; yalnızca Tab tuşuna basınca görünür.' }));
    },
    slider: function () {
      var targets = [['brands', 'Markalar bölümü']].concat(S.c.cats.map(function (k) { return ['cat:' + k.id, 'Marka kategorisi: ' + ((k.name || {}).tr || k.id)]; }), [['about', 'Hakkımızda'], ['channels', 'Satış kanalları'], ['contact', 'İletişim']]);
      var n = S.c.slides.length;
      return '<h2>Slider</h2><p class="mute">Sayfanın girişindeki slaytlar. Yüksekliği 400 pikseldir.</p>' + tip() +
        S.c.slides.map(function (s, i) {
          var b = 'slides.' + i;
          return card('Slayt ' + (i + 1), fSel(b + '.color', 'Zemin rengi', [['navy', 'Lacivert'], ['blue', 'Mavi'], ['red', 'Kırmızı']]) +
            fImg(b + '.image', 'Arka plan görseli', 'slide', { clear: 1, cover: 1, dark: 1, hint: 'Ürünün sağda durduğu, sol tarafı boş, yatay bir görsel kullanın (3:1 oran, örneğin 2400 × 800 piksel). Görsel sağa yaslanır, yazı solda zemin renginin üstünde durur. Görsel yoksa renk ve logo işareti görünür.' }) +
            fTwo(b + '.h', 'Başlık') + fTwo(b + '.p', 'Metin', { area: 1 }) + fTwo(b + '.cta', 'Düğme yazısı', { hint: 'Boş bırakırsanız düğme görünmez.' }) + fSel(b + '.target', 'Düğme nereye götürsün', targets), rowTools('slides', i, n));
        }).join('') +
        '<p><button type="button" class="btn line" data-add="slide">Slayt ekle</button></p><br>' +
        card('Ekran okuyucu metinleri', fTwo('t.slLabel', 'Slider adı') + fTwo('t.slPrev', 'Önceki düğmesi') + fTwo('t.slNext', 'Sonraki düğmesi') + fTwo('t.slDot', 'Nokta düğmeleri', { hint: '<code>{}</code> yerine slayt numarası gelir.' }));
    },
    markalar: function () {
      var n = S.c.cats.length;
      return '<h2>Markalar</h2><p class="mute">Tıklanınca açılan marka kategorileri.</p>' +
        card('Bölüm metinleri', fTwo('t.brandsH', 'Başlık') + fTwo('t.brandsP', 'Açıklama', { area: 1 }) + fTwo('t.fine', 'Alttaki küçük not', { area: 1 })) +
        S.c.cats.map(function (k, i) {
          var b = 'cats.' + i;
          var icons = '<div class="f"><span class="lb">İkon</span><div class="icons">' + (k.iconImg ? '<span class="cur"><img src="' + esc(src(k.iconImg)) + '" alt=""></span><button type="button" class="btn line s" style="width:auto;height:34px;padding:0 11px" data-clear="' + b + '.iconImg">Hazır ikonlara dön</button>'
            : Object.keys(T.ICONS).map(function (name) { return '<button type="button" data-icon="' + i + '|' + name + '" aria-pressed="' + (k.icon === name) + '" title="' + esc(T.ICON_NAMES[name] || name) + '" aria-label="' + esc(T.ICON_NAMES[name] || name) + '">' + T.iconSvg(name) + '</button>'; }).join('')) +
            '<button type="button" class="btn line s" style="width:auto;height:34px;padding:0 11px" data-up="' + b + '.iconImg|icon">Kendi ikonunuzu yükleyin</button></div><p class="hint">Kendi ikonunuz için SVG ya da kare bir PNG kullanın.</p></div>';
          return card(((k.name || {}).tr || 'Kategori') + ' (' + (k.brands || []).length + ' marka)', icons + fTwo(b + '.name', 'Kategori adı') + fTwo(b + '.unit', 'Sayının yanındaki sözcük', { hint: 'Sitede marka sayısıyla birlikte görünür: 18 araç markası.' }) +
            fOne(b + '.brands', 'Markalar', { area: 1, lines: 1, tall: 1, hint: 'Her satıra bir marka yazın. Sitedeki sıra buradaki sıradır. Marka adları iki dilde aynı görünür.' }), rowTools('cats', i, n));
        }).join('') +
        '<p><button type="button" class="btn line" data-add="cat">Kategori ekle</button></p>';
    },
    hakkimizda: function () {
      var n = S.c.about.length;
      return '<h2>Hakkımızda</h2><p class="mute">Markaların altındaki tanıtım metni.</p>' + tip() + card('Başlık', fTwo('t.aboutH', 'Bölüm başlığı')) +
        S.c.about.map(function (p, i) { return card('Paragraf ' + (i + 1), fTwo('about.' + i, 'Metin', { area: 1, rows: 5 }), rowTools('about', i, n)); }).join('') +
        '<p><button type="button" class="btn line" data-add="para">Paragraf ekle</button></p>';
    },
    kanallar: function () {
      return '<h2>Satış kanalları</h2><p class="mute">Bayi portalı ve mağaza kartları.</p>' +
        card('Bölüm metinleri', fTwo('t.chanH', 'Başlık') + fTwo('t.chanP', 'Açıklama', { area: 1 })) +
        card('Bayi portalı kartı', fTwo('t.b2bH', 'Başlık') + fTwo('t.b2bAddr', 'Adres satırı') + fTwo('t.b2bP', 'Metin', { area: 1 }) + fTwo('t.b2bSoon', 'Etiket', { hint: 'Boş bırakırsanız etiket görünmez.' })) +
        card('Mağaza kartı', fTwo('t.shopH', 'Başlık') + fTwo('t.shopSub', 'Alt satır') + fTwo('t.shopP', 'Metin', { area: 1 }) + fTwo('t.shopSoon', 'Etiket', { hint: 'Boş bırakırsanız etiket görünmez.' }));
    },
    iletisim: function () {
      return '<h2>İletişim</h2><p class="mute">Sayfanın altındaki iletişim bölümü. Doldurduğunuz bilgiler sitede görünür, boş bıraktıklarınız görünmez.</p>' +
        card('İletişim bilgileri', fOne('contact.phone', 'Telefon', { ph: '+90 5xx xxx xx xx' }) + fOne('contact.whatsapp', 'WhatsApp numarası', { ph: '+90 5xx xxx xx xx', hint: 'Ülke koduyla yazın; sitedeki bağlantı bu numarayla WhatsApp sohbeti açar.' }) + fOne('contact.email', 'E-posta') + fTwo('contact.address', 'Adres', { area: 1 })) +
        card('Bölüm metinleri', fTwo('t.contactH', 'Başlık') + fTwo('t.contactP', 'Metin', { area: 1 }) + fTwo('t.contactWait', 'Hiç bilgi girilmediğinde görünen metin')) +
        card('Satır başlıkları', fTwo('t.lblPhone', 'Telefon satırı') + fTwo('t.lblWhatsapp', 'WhatsApp satırı') + fTwo('t.lblMail', 'E-posta satırı') + fTwo('t.lblAddr', 'Adres satırı'));
    },
    alt: function () {
      return '<h2>Alt bilgi</h2><p class="mute">Sayfanın en altındaki satırlar.</p>' +
        card('Alt bilgi', fTwo('t.footNote', 'Marka notu') + fOne('site.copyright', 'Telif satırı') + fOne('site.credit', 'En alttaki satır', { hint: 'Boş bırakırsanız satır görünmez.' }));
    }
  };

  /* ---------- görünümler ---------- */
  function loginView(err) {
    app.innerHTML = '<div class="login"><div class="box"><img src="../assets/logo-v2.png" alt="Sinan Arslan Otomotiv"><h1>Site yönetimi</h1>' +
      '<p class="mute">Giriş için bir GitHub erişim anahtarı gerekir. Anahtarı bir kez oluşturmanız yeterli:</p>' +
      '<ol><li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub\'da yeni anahtar sayfasını</a> açın.</li><li>"Repository access" altında "Only select repositories" seçip <b>' + esc(CFG.repo) + '</b> reposunu işaretleyin.</li><li>"Permissions" altında "Contents" iznini "Read and write" yapın.</li><li>Anahtarı oluşturup aşağıya yapıştırın.</li></ol>' +
      (err ? '<p class="err">' + esc(err) + '</p>' : '') +
      '<form id="loginForm"><label for="tok">Erişim anahtarı</label><input class="fld" id="tok" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…" required>' +
      '<div class="row"><input type="checkbox" id="rem"><label for="rem" style="font-weight:400;margin:0">Bu cihazda hatırla</label></div><button class="btn" id="loginBtn">Giriş yap</button></form>' +
      '<p class="note">Anahtar yalnızca bu tarayıcıda saklanır ve yalnızca GitHub\'a gönderilir. Ortak kullanılan bilgisayarlarda "hatırla" seçeneğini işaretlemeyin.</p></div></div>';
  }
  function view() {
    app.innerHTML = '<header class="bar"><div class="in"><h1><img src="../assets/favicon-192.png" alt=""><span>Site yönetimi</span></h1><span class="state" id="state"></span>' +
      '<button type="button" class="btn line" id="btnPreview">Önizleme</button><button type="button" class="btn" id="btnPublish">Yayınla</button><a class="btn line" href="../" target="_blank" rel="noopener">Siteyi aç</a><button type="button" class="btn line" id="btnLogout">Çıkış</button></div></header>' +
      '<div class="lay"><nav class="tabs" aria-label="Bölümler">' + TABS.map(function (t) { return '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</nav><main class="pane" id="pane"></main></div>';
    refresh();
  }
  function refresh() {
    var pane = document.getElementById('pane'); if (!pane) return;
    uid = 0; pane.innerHTML = (PANES[S.tab] || PANES.genel)();
    [].forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.setAttribute('aria-current', b.dataset.tab === S.tab ? 'true' : 'false'); });
    mark();
  }
  function mark(text) {
    var st = document.getElementById('state'), pb = document.getElementById('btnPublish'); if (!st) return;
    var d = isDirty();
    st.textContent = text || (d ? 'Yayınlanmamış değişiklik var' : 'Site güncel');
    st.className = 'state' + (d || text ? ' dirty' : '');
    pb.disabled = S.busy || !d;
  }
  function closeOverlay() { overlay.innerHTML = ''; }
  function confirmBox(title, text, ok, fn) {
    overlay.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgT"><h3 id="dlgT">' + esc(title) + '</h3><p>' + esc(text) + '</p><div class="acts"><button type="button" class="btn line" data-ov-close>Vazgeç</button><button type="button" class="btn" id="dlgOk">' + esc(ok) + '</button></div></div>';
    document.getElementById('dlgOk').onclick = function () { closeOverlay(); fn(); };
    document.getElementById('dlgOk').focus();
  }
  function preview() {
    var map = {}; Object.keys(S.files).forEach(function (p) { map[p] = S.files[p].url; });
    var seg = function (key, a, b) { return '<div class="seg">' + [a, b].map(function (x) { return '<button type="button" data-pv="' + key + '|' + x[0] + '" aria-pressed="' + (String(S.pv[key]) === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
    overlay.innerHTML = '<div class="pv-bar"><b>Önizleme</b>' + seg('lang', ['tr', 'Türkçe'], ['en', 'English']) + seg('phone', ['false', 'Masaüstü'], ['true', 'Telefon']) + '<button type="button" class="btn line s" data-ov-close>Kapat</button></div><div class="pv-body' + (S.pv.phone ? ' phone' : '') + '"><iframe title="Site önizlemesi"></iframe></div>';
    overlay.querySelector('iframe').srcdoc = T.render(S.c, S.pv.lang, { prefix: '../', map: map, preview: true });
  }

  /* ---------- olaylar ---------- */
  app.addEventListener('input', function (e) {
    var t = e.target, p = t.dataset && t.dataset.p; if (!p || !S.c) return;
    set(S.c, p, t.dataset.lines ? t.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : t.value); mark();
  });
  app.addEventListener('submit', function (e) {
    if (e.target.id !== 'loginForm') return; e.preventDefault();
    var btn = document.getElementById('loginBtn'), tok = document.getElementById('tok').value, rem = document.getElementById('rem').checked;
    btn.disabled = true; btn.textContent = 'Giriş yapılıyor…';
    login(tok, rem).catch(function (er) { S.token = ''; loginView(er instanceof SyntaxError ? 'İçerik dosyası okunamadı (content.json bozuk).' : explain(er)); });
  });
  app.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || !S.c) return; var d = t.dataset;
    if (d.tab) { S.tab = d.tab; refresh(); window.scrollTo(0, 0); return; }
    if (t.id === 'btnPreview') return preview();
    if (t.id === 'btnPublish') return publish();
    if (t.id === 'btnLogout') return isDirty() ? confirmBox('Yayınlanmamış değişiklikler var', 'Çıkış yaparsanız yayınlamadığınız değişiklikler kaybolur.', 'Çıkış yap', logout) : logout();
    if (d.up) { var u = d.up.split('|'); return upload(u[0], u[1]); }
    if (d.clear) { set(S.c, d.clear, ''); return refresh(); }
    if (d.icon) { var ic = d.icon.split('|'); S.c.cats[+ic[0]].icon = ic[1]; S.c.cats[+ic[0]].iconImg = ''; return refresh(); }
    if (d.mv) { var m = d.mv.split('|'), arr = S.c[m[0]], i = +m[1], j = i + (+m[2]); if (j < 0 || j >= arr.length) return; var x = arr[i]; arr[i] = arr[j]; arr[j] = x; return refresh(); }
    if (d.del) { var q = d.del.split('|'); return confirmBox('Silinsin mi?', 'Bu öğe listeden kaldırılacak. Yayınlayana kadar sitede değişiklik olmaz.', 'Sil', function () { S.c[q[0]].splice(+q[1], 1); refresh(); }); }
    if (d.add === 'slide') { S.c.slides.push({ color: 'navy', image: '', target: 'brands', h: { tr: '', en: '' }, p: { tr: '', en: '' }, cta: { tr: '', en: '' } }); return refresh(); }
    if (d.add === 'cat') { S.c.cats.push({ id: 'k' + Date.now().toString(36), icon: 'box', iconImg: '', name: { tr: 'Yeni kategori', en: 'New category' }, unit: { tr: 'marka', en: 'brands' }, brands: [] }); return refresh(); }
    if (d.add === 'para') { S.c.about.push({ tr: '', en: '' }); return refresh(); }
  });
  overlay.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-ov-close')) return closeOverlay();
    if (t.dataset.pv) { var p = t.dataset.pv.split('|'); S.pv[p[0]] = p[0] === 'phone' ? p[1] === 'true' : p[1]; preview(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });
  window.addEventListener('beforeunload', function (e) { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- başlat ---------- */
  var stored = ''; try { stored = sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || ''; } catch (e) { }
  if (stored) login(stored, false).catch(function (er) { S.token = ''; loginView(er.status === 0 ? explain(er) : 'Oturumunuz sona ermiş. Erişim anahtarınızla yeniden giriş yapın.'); });
  else loginView('');
})();
