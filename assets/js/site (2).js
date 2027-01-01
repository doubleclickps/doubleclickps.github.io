/* Double Click — shared site behaviour */
(function () {
  'use strict';

  /* ---------- mobile nav ---------- */
  var burger = document.getElementById('burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('#nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- copy buttons ---------- */
  [].slice.call(document.querySelectorAll('[data-num]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var num = btn.getAttribute('data-num') || '';
      var done = function () { btn.textContent = 'اتنسخ ✓'; };
      var fail = function () { btn.textContent = 'دوس مطوّل على الرقم وانسخه'; };
      var legacy = function () {
        try {
          var t = document.createElement('textarea');
          t.value = num; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
          document.body.appendChild(t); t.select(); t.setSelectionRange(0, num.length);
          var ok = document.execCommand('copy');
          document.body.removeChild(t);
          return ok;
        } catch (e) { return false; }
      };
      if (legacy()) { done(); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(num).then(done, fail);
      } else { fail(); }
    });
  });

  /* ---------- products ---------- */
  var A = (document.documentElement.getAttribute('data-assets') || 'assets/');
  var EN = /^en/i.test(document.documentElement.lang || 'ar');
  var T = EN ? {
    phSoon: 'Photo soon', phName: 'Product slot — ', askPrice: 'Price on request', askPrice2: 'Ask for price',
    egp: 'EGP', withOffer: 'With the bundle: ', orderWa: 'Order on WhatsApp', orderBundle: 'Order the bundle on WhatsApp',
    kicker: 'Bundle', bundleH: 'The bundle includes',
    bundleAlt: 'Bundle: bag, two controller cases, two controllers and a DOBE dual charger',
    bundleNote: 'It adds 500 EGP to the console price, and the final price is on each console card.',
    b: ['Two controllers', 'Two controller cases', 'Bag', 'DOBE dual charger', 'Modded console with games', 'Games of your choice'],
    waBundle: 'Hello Double Click, I would like the details of the bundle: two controllers, two controller cases, a bag and a DOBE dual charger with a modded console.',
    waPh: function (n) { return 'Hello Double Click, I would like to order: product slot — ' + n + '. What is the price and the shipping cost?'; },
    waProd: function (name, price, label) { return 'Hello Double Click, I would like to order: ' + name + (price ? ' — price: ' + price + ' EGP' : '') + (label ? ', and I would like to ask about ' + label : '') + '. What is the shipping cost?'; },
    waAsk: function (q) { return 'Hello Double Click, I am looking for: ' + q + '. What do you have and what is the price?'; },
    resultsFor: 'Search results for «', resultsTail: ' products', noHit: 'Nothing in the list matches that name. Send us what you are after on WhatsApp and we will tell you what is available and the price.',
    sendWa: 'Send your request on WhatsApp', clearSearch: 'Clear search ✕',
    countOne: '1 product shown', countMany: ' products shown'
  } : {
    phSoon: 'صورة قريبًا', phName: 'مكان منتج — ', askPrice: 'السعر يتحدد', askPrice2: 'اسأل عن السعر',
    egp: 'ج.م', withOffer: 'مع العرض: ', orderWa: 'اطلب على واتساب', orderBundle: 'اطلب الباكدج على واتساب',
    kicker: 'الباكدج', bundleH: 'الباكدج يشمل',
    bundleAlt: 'الباكدج: شنطة وجرابين ودراعين وشاحن مزدوج DOBE',
    bundleNote: 'بيزيد 500 جنيه على سعر الجهاز، والسعر النهائي مكتوب في كارت كل جهاز.',
    b: ['دراعين', 'جرابين للدراعين', 'شنطة', 'شاحن مزدوج DOBE', 'جهاز معدّل بالألعاب', 'الألعاب حسب اختيارك'],
    waBundle: 'أهلاً Double Click، عايز أعرف تفاصيل الباكدج: دراعين + جرابين للدراعين + شنطة + شاحن مزدوج DOBE مع جهاز معدل بالألعاب.',
    waPh: function (n) { return 'أهلاً Double Click، عايز أطلب: مكان منتج — ' + n + '. ممكن أعرف السعر ومصاريف الشحن؟'; },
    waProd: function (name, price, label) { return 'أهلاً Double Click، عايز أطلب: ' + name + (price ? ' — السعر: ' + price + ' ج.م' : '') + (label ? '، وعايز أعرف عرض ' + label : '') + '. ممكن أعرف مصاريف الشحن؟'; },
    waAsk: function (q) { return 'أهلاً Double Click، بدوّر على: ' + q + '. ممكن أعرف المتاح والسعر؟'; },
    resultsFor: 'نتائج البحث عن «', resultsTail: ' منتج', noHit: 'مفيش منتج بالاسم ده في الليستة. ابعتلنا اللي بتدور عليه على واتساب ونقولك المتاح والسعر.',
    sendWa: 'ابعت طلبك على واتساب', clearSearch: 'امسح البحث ✕',
    countOne: 'منتج واحد معروض', countMany: ' منتجات معروضة'
  };
  function nm(o, k) { return (EN && o[k + '_en']) ? o[k + '_en'] : o[k]; }

  var featured = document.getElementById('featured');
  var catalog = document.getElementById('catalog');
  if (!featured && !catalog) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Number(n).toLocaleString('en-US'); }

  var WA_BASE = 'https://wa.me/201117688394?text=';
  function waOrder(msg) { return WA_BASE + encodeURIComponent(msg).replace(/%20/g, '+'); }

  function bundleBlock() {
    return '<section class="bundle" id="bundle">' +
      '<div class="bundle-media"><img src="' + A + 'img/products/bundle-photo.jpg?v=20270102" alt="الباكدج: شنطة وجرابين ودراعين وشاحن مزدوج DOBE" width="800" height="800" loading="lazy"></div>' +
      '<div class="bundle-body">' +
        '<span class="kicker">الباكدج</span>' +
        '<h3>الباكدج يشمل</h3>' +
        '<ul class="bundle-list">' +
          '<li>دراعين</li><li>جرابين للدراعين</li><li>شنطة</li><li>شاحن مزدوج DOBE</li>' +
          '<li>جهاز معدّل بالألعاب</li><li>الألعاب حسب اختيارك</li>' +
        '</ul>' +
        '<p class="bundle-note">بيزيد 500 جنيه على سعر الجهاز، والسعر النهائي مكتوب في كارت كل جهاز.</p>' +
        '<a class="btn btn-red" href="' + waOrder('أهلاً Double Click، عايز أعرف تفاصيل الباكدج: دراعين + جرابين للدراعين + شنطة + شاحن مزدوج DOBE مع جهاز معدل بالألعاب.') +
        '" target="_blank" rel="noopener">اطلب الباكدج على واتساب</a>' +
      '</div></section>';
  }

  function placeholderCard(cat) {
    return '<article class="pcard is-empty">' +
      '<div class="ph"><svg aria-hidden="true"><use href="' + A + 'img/icons.svg#' + esc(cat.icon) + '"/></svg>' +
      '<span class="ph-note">' + T.phSoon + '</span></div>' +
      '<div class="pb"><h3 class="pname">' + T.phName + esc(nm(cat, 'name')) + '</h3>' +
      '<div class="pprice ask">' + T.askPrice + '</div>' +
      '<a class="pbtn" href="' + waOrder(T.waPh(nm(cat, 'name'))) + '" target="_blank" rel="noopener">' + T.orderWa + '</a></div></article>';
  }

  function productCard(p, cat) {
    var pimg = (EN && p.image_en) ? p.image_en : p.image;
    var media = pimg
      ? '<img src="' + esc(pimg.replace(/^assets\//, A)) + '" alt="' + esc(nm(p, 'name')) + '" loading="lazy" width="800" height="800">'
      : '<svg aria-hidden="true"><use href="' + A + 'img/icons.svg#' + esc((cat && cat.icon) || 'i-chip') + '"/></svg>' +
        '<span class="ph-note">' + T.phSoon + '</span>';
    var hasPrice = !(p.price === null || p.price === undefined || p.price === '');
    var price = hasPrice
      ? '<div class="pprice">' + money(p.price) + ' <small>ج.م</small></div>'
      : '<div class="pprice ask">' + T.askPrice2 + '</div>';
    var bundle = p.bundle
      ? '<div class="pbundle">' + T.withOffer + esc(nm(p.bundle, 'label')) + ' — <b>' + money(p.bundle.price) + ' ' + T.egp + '</b></div>'
      : '';
    var msg = 'أهلاً Double Click، عايز أطلب: ' + p.name +
      (hasPrice ? ' — السعر: ' + money(p.price) + ' ج.م' : '') +
      (p.bundle ? '، وعايز أعرف عرض ' + p.bundle.label : '') +
      '. ممكن أعرف مصاريف الشحن؟';
    return '<article class="pcard">' +
      '<div class="ph">' + (p.badge ? '<span class="tag">' + esc(p.badge) + '</span>' : '') + media + '</div>' +
      '<div class="pb"><h3 class="pname">' + esc(nm(p, 'name')) + '</h3>' +
      (nm(p, 'price_note') ? '<div class="pmeta">' + esc(nm(p, 'price_note')) + '</div>' : '') +
      price + bundle +
      '<a class="pbtn" href="' + waOrder(msg) + '" target="_blank" rel="noopener">' +
      '<svg aria-hidden="true"><use href="' + A + 'img/icons.svg#i-chat"/></svg>' + T.orderWa + '</a></div></article>';
  }

  function render(data) {
    var cats = data.categories || [];
    var products = data.products || [];
    var byCat = {};
    products.forEach(function (p) { (byCat[p.category] = byCat[p.category] || []).push(p); });
    function catOf(p) {
      return cats.filter(function (c) { return c.id === p.category; })[0];
    }

    if (featured) {
      var limit = parseInt(featured.getAttribute('data-limit') || '4', 10);
      var out = '';
      products.slice(0, limit).forEach(function (p) { out += productCard(p, catOf(p)); });
      featured.innerHTML = out;
    }

    if (catalog) {
      var q = (new URLSearchParams(location.search).get('q') || '').trim();
      var countEl = document.getElementById('count');
      var toolbar = document.getElementById('toolbar');
      var qbar = document.getElementById('qbar');
      var html = '';

      if (q) {
        var needle = q.toLowerCase();
        var hits = products.filter(function (p) {
          var c = catOf(p);
          return (nm(p, 'name') + ' ' + (nm(p, 'price_note') || '') + ' ' + (c ? nm(c, 'name') : '')).toLowerCase().indexOf(needle) > -1;
        });
        if (toolbar) toolbar.hidden = true;
        if (qbar) {
          qbar.hidden = false;
          qbar.innerHTML = '<div class="count">' + T.resultsFor + esc(q) + '» — ' + hits.length + T.resultsTail + '</div>' +
            '<a class="link-more" href="products.html">' + T.clearSearch + '</a>';
        }
        if (countEl) countEl.textContent = '';
        html = hits.length
          ? '<section class="cat-block"><div class="grid-products">' +
            hits.map(function (p) { return productCard(p, catOf(p)); }).join('') + '</div></section>'
          : '<div class="note"><svg aria-hidden="true"><use href="' + A + 'img/icons.svg#i-info"/></svg>' +
            '<span>' + T.noHit + '</span></div>' +
            '<a class="btn btn-red" href="' + waOrder(T.waAsk(q)) +
            '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="' + A + 'img/icons.svg#i-chat"/></svg>' + T.sendWa + '</a>';
        catalog.innerHTML = html;
        return;
      }

      if (toolbar) toolbar.hidden = false;
      if (qbar) qbar.hidden = true;
      if (countEl) {
        countEl.textContent = products.length === 1
          ? T.countOne
          : products.length + T.countMany;
      }

      cats.forEach(function (cat) {
        var items = byCat[cat.id] || [];
        if (!items.length) return;
        html += '<section class="cat-block" id="' + esc(cat.id) + '" data-cat="' + esc(cat.id) + '">' +
          '<h2><svg aria-hidden="true"><use href="' + A + 'img/icons.svg#' + esc(cat.icon) + '"/></svg>' + esc(nm(cat, 'name')) + '</h2>' +
          '<p class="cat-desc">' + esc(nm(cat, 'desc') || '') + '</p>' +
          '<div class="grid-products">' + items.map(function (p) { return productCard(p, cat); }).join('') + '</div>' +
          (cat.id === 'playstation' ? bundleBlock() : '') +
          '</section>';
      });
      catalog.innerHTML = html;

      var chipBox = document.getElementById('chips');
      if (chipBox && !chipBox.dataset.built) {
        chipBox.dataset.built = '1';
        cats.forEach(function (c) {
          var b = document.createElement('button');
          b.className = 'chip';
          b.setAttribute('data-cat', c.id);
          b.textContent = nm(c, 'name');
          chipBox.appendChild(b);
        });
      }
      var chips = document.querySelectorAll('.chip');
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (c) { c.classList.remove('on'); });
          chip.classList.add('on');
          var want = chip.getAttribute('data-cat');
          document.querySelectorAll('.cat-block').forEach(function (b) {
            b.style.display = (!want || want === 'all' || b.getAttribute('data-cat') === want) ? '' : 'none';
          });
        });
      });
      if (location.hash) {
        var hid = location.hash.slice(1);
        var target = document.querySelector('.chip[data-cat="' + hid + '"]');
        if (target) target.click();
        var el = document.getElementById(hid);
        if (el) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 60);
      }
    }
  }

  fetch(A + 'data/products.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (d) { render(d); if (window.markHeight) window.markHeight(); })
    .catch(function () { render({ categories: [], products: [] }); if (window.markHeight) window.markHeight(); });
})();

/* page height marker (used by the screenshot tooling) */
function markHeight() {
  var f = document.querySelector('.site-foot');
  var bottom = f ? Math.ceil(f.getBoundingClientRect().bottom + window.pageYOffset) : 0;
  var h = Math.max(bottom, document.documentElement.scrollHeight, document.body.scrollHeight);
  document.documentElement.setAttribute('data-h', String(h));
}
window.markHeight = markHeight;
window.addEventListener('load', function () { markHeight(); setTimeout(markHeight, 900); });

/* home hero rotation */
(function () {
  var root = document.getElementById('heroSlider');
  if (!root) return;
  var slides = [].slice.call(root.querySelectorAll('.hero-slide'));
  var dots = [].slice.call(root.querySelectorAll('.hero-dot'));
  if (slides.length < 2) return;
  var delay = parseInt(root.getAttribute('data-interval') || '6000', 10);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, timer = null;

  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      var on = k === i;
      s.classList.toggle('is-on', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) { s.removeAttribute('inert'); } else { s.setAttribute('inert', ''); }
    });
    dots.forEach(function (d, k) {
      d.classList.toggle('is-on', k === i);
      d.setAttribute('aria-selected', k === i ? 'true' : 'false');
    });
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() { stop(); if (reduce) return; timer = setInterval(function () { show(i + 1); }, delay); }

  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); start(); }); });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { start(); } });
  var wanted = parseInt(new URLSearchParams(location.search).get('slide') || '0', 10);
  if (wanted > 0) { show(wanted - 1); return; }
  show(0);
  start();
})();

/* mega menus */
(function () {
  var wrap = document.getElementById('megaWrap');
  var btn = wrap ? document.getElementById('megaToggle') : null;
  if (!wrap || !btn) return;
  function mobile() { return window.matchMedia('(max-width:900px)').matches; }
  function set(open) {
    wrap.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function (e) {
    if (mobile()) { e.preventDefault(); set(!wrap.classList.contains('open')); }
  });
  wrap.addEventListener('mouseenter', function () { if (!mobile()) set(true); });
  wrap.addEventListener('mouseleave', function () { if (!mobile()) set(false); });
  wrap.addEventListener('focusin', function () { set(true); });
  wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) set(false); });
  if (new URLSearchParams(location.search).get('menu') === '1') {
    set(true);
    if (mobile()) {
      document.body.classList.add('nav-open');
      var b = document.getElementById('burger');
      if (b) b.setAttribute('aria-expanded', 'true');
    }
  }
})();

/* services dropdown */
(function () {
  var wrap = document.getElementById('svcWrap');
  if (!wrap) return;
  var btn = document.getElementById('svcToggle');
  function mobile() { return window.matchMedia('(max-width:900px)').matches; }
  function set(open) { wrap.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  btn.addEventListener('click', function (e) { if (mobile()) { e.preventDefault(); set(!wrap.classList.contains('open')); } });
  wrap.addEventListener('mouseenter', function () { if (!mobile()) set(true); });
  wrap.addEventListener('mouseleave', function () { if (!mobile()) set(false); });
  wrap.addEventListener('focusin', function () { set(true); });
  wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) set(false); });
  if (new URLSearchParams(location.search).get('menu') === '2') {
    set(true);
    if (mobile()) {
      document.body.classList.add('nav-open');
      var b = document.getElementById('burger');
      if (b) b.setAttribute('aria-expanded', 'true');
    }
  }
})();
