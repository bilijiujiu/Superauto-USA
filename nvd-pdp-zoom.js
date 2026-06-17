/* PDP hover magnifier — Amazon-style. On hover over the main image, a zoomed
   detail panel pops out to the right (over the info column), following the cursor. */
(function () {
  var ZOOM = 2.3;          // magnification factor
  var MIN_WIDTH = 768;     // desktop only

  function hiRes(src) {
    if (!src) return src;
    src = src.replace(/_(\d+)x(\d+)?(?=\.(jpe?g|png|webp|gif))/i, '');
    try {
      var u = new URL(src, location.href);
      u.searchParams.set('width', '1600');
      return u.href;
    } catch (e) { return src; }
  }

  function initGallery(gallery) {
    if (gallery.__nvdZoom) return;
    gallery.__nvdZoom = true;
    var feat = gallery.querySelector('.featured-image');
    if (!feat) return;

    var panel = document.createElement('div');
    panel.className = 'nvd-zoom-panel';
    gallery.appendChild(panel);

    var lens = document.createElement('div');
    lens.className = 'nvd-zoom-lens';
    feat.appendChild(lens);

    function activeImg() {
      return feat.querySelector('.variant-image.visible img')
          || feat.querySelector('figure:not(.hidden) img')
          || feat.querySelector('img');
    }

    function hide() {
      panel.style.display = 'none';
      lens.style.display = 'none';
    }

    function move(e) {
      if (window.innerWidth < MIN_WIDTH) { hide(); return; }
      var img = activeImg();
      if (!img) { hide(); return; }
      var ir = img.getBoundingClientRect();
      var fr = feat.getBoundingClientRect();
      var x = e.clientX - ir.left;
      var y = e.clientY - ir.top;
      if (x < 0 || y < 0 || x > ir.width || y > ir.height) { hide(); return; }

      panel.style.display = 'block';
      lens.style.display = 'block';

      var pw = panel.offsetWidth, ph = panel.offsetHeight;
      var lw = pw / ZOOM, lh = ph / ZOOM;
      var lx = Math.max(0, Math.min(x - lw / 2, ir.width - lw));
      var ly = Math.max(0, Math.min(y - lh / 2, ir.height - lh));

      // lens is positioned relative to .featured-image; offset by image's position within it
      var offX = ir.left - fr.left, offY = ir.top - fr.top;
      lens.style.width = lw + 'px';
      lens.style.height = lh + 'px';
      lens.style.left = (offX + lx) + 'px';
      lens.style.top = (offY + ly) + 'px';

      panel.style.backgroundSize = (ir.width * ZOOM) + 'px ' + (ir.height * ZOOM) + 'px';
      panel.style.backgroundPosition = '-' + (lx * ZOOM) + 'px -' + (ly * ZOOM) + 'px';
    }

    function show(e) {
      if (window.innerWidth < MIN_WIDTH) return;
      var img = activeImg();
      if (!img) return;
      panel.style.backgroundImage = 'url("' + hiRes(img.currentSrc || img.src) + '")';
      move(e);
    }

    feat.addEventListener('mouseenter', show);
    feat.addEventListener('mousemove', move);
    feat.addEventListener('mouseleave', hide);

    // prev / next arrows on the main image (hover-revealed) — switch via the thumbnails
    var figs = feat.querySelectorAll('[data-product-gallery-figure]');
    if (figs.length > 1) {
      function makeArrow(dir, cls, glyph) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nvd-gallery-arrow ' + cls;
        btn.setAttribute('aria-label', dir > 0 ? 'Next image' : 'Previous image');
        btn.innerHTML = glyph;
        btn.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var visible = feat.querySelector('.variant-image.visible') || feat.querySelector('figure:not(.hidden)');
          var cur = visible ? parseInt(visible.getAttribute('data-product-gallery-figure'), 10) : 0;
          var total = figs.length;
          var idx = (cur + dir + total) % total;
          var thumb = gallery.querySelector('[data-product-gallery-thumbnail="' + idx + '"]');
          if (thumb) thumb.click();
        });
        feat.appendChild(btn);
      }
      makeArrow(-1, 'nvd-gallery-arrow-prev', '‹');
      makeArrow(1, 'nvd-gallery-arrow-next', '›');
    }
  }

  function boot() {
    document.querySelectorAll('.nvd-gallery').forEach(initGallery);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
