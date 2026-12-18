/* Slider ve açılır marka kategorileri. Betik çalışmasa da sayfa kullanılabilir: slaytlar elle kaydırılır, kategoriler tıklamayla açılır. */
(function () {
  var box = document.getElementById('slides');
  if (box) {
    var slides = box.children, n = slides.length, cur = 0, timer = null, paused = false;
    var dots = [].slice.call(document.querySelectorAll('.dots button'));
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function go(i) {
      cur = (i + n) % n;
      box.scrollTo({ left: cur * box.clientWidth, behavior: calm ? 'auto' : 'smooth' });
      mark();
    }
    function mark() { dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); }); }
    function play() { stop(); if (!calm && !paused) timer = setInterval(function () { if (!document.hidden) go(cur + 1); }, 6000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    var t;
    box.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { cur = Math.round(box.scrollLeft / Math.max(1, box.clientWidth)); mark(); }, 90);
    }, { passive: true });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); play(); }); });
    var prev = document.querySelector('.arr.prev'), next = document.querySelector('.arr.next');
    if (prev) prev.addEventListener('click', function () { go(cur - 1); play(); });
    if (next) next.addEventListener('click', function () { go(cur + 1); play(); });
    var wrap = box.parentNode;
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (e) { wrap.addEventListener(e, function () { paused = true; stop(); }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (e) { wrap.addEventListener(e, function () { paused = false; play(); }); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    });
    window.addEventListener('resize', function () { box.scrollTo({ left: cur * box.clientWidth, behavior: 'auto' }); });
    play();
  }
  /* bir kategoriye bağlantıyla gelindiğinde o kategoriyi aç */
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView({ block: 'start' }); }
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
  /* mobil menü: bağlantıya tıklanınca kapansın */
  var m = document.querySelector('.mnav');
  if (m) m.addEventListener('click', function (e) { if (e.target.tagName === 'A') m.open = false; });
})();
