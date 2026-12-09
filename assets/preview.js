/* Live previews: a real page in a small browser window inside a project card.
   It is drawn at a desktop width (or a phone width on small screens) and scaled
   down to fit. It only loads when the card comes near the screen, and it
   ignores the mouse until clicked, so it never steals the page's scrolling.

   Markup:
     <div class="preview" data-src="URL">
       <div class="preview-bar">… <span class="preview-url"></span> <a class="preview-open">Open</a></div>
       <div class="preview-tabs"><button data-src="URL">Label</button>…</div>   (optional)
       <div class="preview-screen"><button class="preview-cover">…</button></div>
     </div> */
(function () {
  var boxes = [].slice.call(document.querySelectorAll('.preview'));
  if (!boxes.length) return;

  function label(src) {
    var u = new URL(src, location.href);
    return u.host + u.pathname.replace(/\/(index\.html)?$/, '') + u.search;
  }

  /* Keep a preview's own scrolling inside its frame. Browsers let a framed
     page's scrollIntoView(), focus() and #links scroll this page too, which
     makes it jump when you click buttons in the preview. Where the page is on
     this site we can reach in and make those scroll only the frame. */
  function contain(frame) {
    var win, doc;
    try { win = frame.contentWindow; doc = win.document; doc.documentElement; } catch (e) { return; }
    if (!doc || win.__contained) return;
    win.__contained = true;
    doc.documentElement.style.overscrollBehavior = 'contain';

    function scrollWithin(el, opts) {
      var o = opts && typeof opts === 'object' ? opts : { block: opts === false ? 'end' : 'start' };
      var r = el.getBoundingClientRect(), h = win.innerHeight, top = r.top + win.scrollY, block = o.block || 'start';
      if (block === 'center') top -= (h - r.height) / 2;
      else if (block === 'end') top -= h - r.height;
      else if (block === 'nearest') {
        if (r.top >= 0 && r.bottom <= h) return;
        if (r.bottom > h) top -= h - r.height;
      }
      win.scrollTo({ top: Math.max(0, top), behavior: o.behavior === 'smooth' ? 'smooth' : 'auto' });
    }
    win.Element.prototype.scrollIntoView = function (opts) { scrollWithin(this, opts); };
    var focus = win.HTMLElement.prototype.focus;
    win.HTMLElement.prototype.focus = function (opts) {
      focus.call(this, Object.assign({}, opts || {}, { preventScroll: true }));
      if (!(opts && opts.preventScroll)) scrollWithin(this, { block: 'nearest' });
    };
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest("a[href*='#']");
      if (!a || e.defaultPrevented || a.target === '_blank') return;
      var url = new URL(a.href, win.location.href);
      if (url.origin + url.pathname !== win.location.origin + win.location.pathname || !url.hash) return;
      var id = decodeURIComponent(url.hash.slice(1));
      var target = doc.getElementById(id) || doc.getElementsByName(id)[0];
      e.preventDefault();
      if (target) scrollWithin(target, { block: 'start', behavior: 'smooth' });
      else win.scrollTo({ top: 0, behavior: 'smooth' });
      try { win.history.pushState(null, '', url.hash); } catch (err) {}
    }, true);
  }

  function fit(screen) {
    var frame = screen.querySelector('iframe');
    if (!frame) return;
    var w = screen.clientWidth, phone = w < 520;
    var vw = phone ? 390 : 1280, vh = phone ? 700 : 760, scale = w / vw;
    frame.style.width = vw + 'px';
    frame.style.height = vh + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    screen.style.height = Math.round(vh * scale) + 'px';
  }

  function load(box) {
    var screen = box.querySelector('.preview-screen');
    if (screen.querySelector('iframe')) return;
    var frame = document.createElement('iframe');
    frame.src = box.dataset.src;
    frame.title = box.dataset.title || 'Live preview';
    frame.tabIndex = -1;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
    frame.addEventListener('load', function () { box.classList.add('loaded'); contain(frame); });
    screen.insertBefore(frame, screen.firstChild);
    fit(screen);
  }

  function activate(box) {
    load(box);
    box.classList.add('active');
    var f = box.querySelector('iframe');
    f.tabIndex = 0;
    f.focus({ preventScroll: true });
  }

  function show(box, src) {
    box.dataset.src = src;
    box.querySelector('.preview-url').textContent = label(src);
    box.querySelector('.preview-open').href = src;
    var f = box.querySelector('iframe');
    if (f) { box.classList.remove('loaded'); f.src = src; } else load(box);
  }

  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (es) { es.forEach(function (e) { fit(e.target); }); }) : null;
  var io = 'IntersectionObserver' in window
    ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }); }, { rootMargin: '400px 0px' })
    : null;

  boxes.forEach(function (box) {
    var screen = box.querySelector('.preview-screen');
    box.querySelector('.preview-url').textContent = label(box.dataset.src);
    box.querySelector('.preview-open').href = box.dataset.src;
    if (ro) ro.observe(screen); else window.addEventListener('resize', function () { fit(screen); });
    if (io) io.observe(box); else load(box);
    box.querySelector('.preview-cover').addEventListener('click', function () { activate(box); });
    [].forEach.call(box.querySelectorAll('.preview-tabs button'), function (b, i, all) {
      b.addEventListener('click', function () {
        [].forEach.call(all, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        show(box, b.dataset.src);
      });
    });
  });

  /* For pages on other sites, which we can't reach into: while someone is
     using a preview, undo any scroll of this page that they didn't cause by
     scrolling this page themselves. */
  var userAt = 0, lockY = window.scrollY;
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (t) {
    window.addEventListener(t, function () { userAt = performance.now(); }, { passive: true });
  });
  function using() {
    return boxes.some(function (box) { return box.classList.contains('active') && box.contains(document.activeElement); });
  }
  window.addEventListener('scroll', function () {
    if (using() && performance.now() - userAt > 400) window.scrollTo({ top: lockY, behavior: 'instant' });
    else lockY = window.scrollY;
  }, { passive: true });

  /* Clicking anywhere else hands the mouse back to the page. */
  document.addEventListener('pointerdown', function (e) {
    boxes.forEach(function (box) {
      if (box.contains(e.target)) return;
      box.classList.remove('active');
      var f = box.querySelector('iframe');
      if (f) f.tabIndex = -1;
    });
  });
})();
