// Shared by every page: the logo intro, the logo hover, and handwriting drawn from an SVG.
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Home intro. The class is set in the page head so nothing flashes first.
  // The letters rise in one after another, then the links, the line and the work appear.
  if (root.classList.contains('intro')) {
    var started = false;
    var play = function () {
      if (started) return;
      started = true;
      Array.prototype.forEach.call(document.querySelectorAll('.letters span'), function (el, i) {
        el.style.setProperty('--i', i);
      });
      root.classList.add('intro-play');
      setTimeout(function () {
        root.classList.add('intro-go');
        root.classList.remove('intro');
      }, 1000);
      setTimeout(function () {
        root.classList.remove('intro-play', 'intro-go');
      }, 2000);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(play);
    setTimeout(play, 1500);
  }

  // Home: scrolling carries the big logo up to dock under the links.
  if (root.classList.contains('hero')) {
    var queued = false;
    var update = function () {
      queued = false;
      var raw = Math.min(1, Math.max(0, window.scrollY) / (window.innerHeight * 0.55));
      root.style.setProperty('--p', (raw * raw * (3 - 2 * raw)).toFixed(4));
      root.classList.toggle('at-top', raw < 1);
    };
    var ask = function () {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    update();
    penTool();
  }

  // Home: the first screen is a drawing board with Illustrator's pen tool. Click to place
  // points, press and pull to bend the line, click the first point again to close and fill
  // the shape. A double click, Enter or Escape leaves the line open.
  function penTool() {
    var fills = ['#17bebb', '#ffb5a7', '#e4572e', '#7b2cbf', '#006d77', '#e29578'];
    var NS = 'http://www.w3.org/2000/svg';
    var make = function (name, attrs, parent) {
      var node = document.createElementNS(NS, name);
      for (var key in attrs) node.setAttribute(key, attrs[key]);
      if (parent) parent.appendChild(node);
      return node;
    };
    var board = make('svg', { 'class': 'board', 'aria-hidden': 'true' });
    var done = make('g', {}, board);
    var live = make('g', {}, board);
    var header = document.querySelector('.masthead');
    header.parentNode.insertBefore(board, header.nextSibling);

    var points = []; // each: x, y, and hx, hy for the handle pulled out of it
    var pointer = null;
    var pulling = false;
    var made = 0;
    var lastType = 'mouse';
    var snap = 12;

    var n = function (v) { return Math.round(v * 10) / 10; };
    var curve = function (a, b) {
      return 'C' + n(a.x + a.hx) + ' ' + n(a.y + a.hy) + ' ' + n(b.x - b.hx) + ' ' + n(b.y - b.hy) + ' ' + n(b.x) + ' ' + n(b.y);
    };
    var outline = function (closed) {
      var d = 'M' + n(points[0].x) + ' ' + n(points[0].y);
      for (var i = 1; i < points.length; i++) d += curve(points[i - 1], points[i]);
      if (closed) d += curve(points[points.length - 1], points[0]) + 'Z';
      return d;
    };
    var bent = function () {
      return points.some(function (p) { return p.hx || p.hy; });
    };
    var canClose = function () {
      return points.length >= 3 || (points.length === 2 && bent());
    };
    var nearFirst = function (at) {
      return at && canClose() && Math.hypot(at.x - points[0].x, at.y - points[0].y) < snap;
    };
    var where = function (e) {
      var box = board.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };

    var draw = function () {
      while (live.firstChild) live.removeChild(live.firstChild);
      if (!points.length) return;
      var last = points[points.length - 1];
      if (points.length > 1) make('path', { 'class': 'path', d: outline(false) }, live);
      if (pointer && !pulling) {
        var to = nearFirst(pointer) ? points[0] : { x: pointer.x, y: pointer.y, hx: 0, hy: 0 };
        make('path', { 'class': 'next', d: 'M' + n(last.x) + ' ' + n(last.y) + curve(last, to) }, live);
      }
      if (last.hx || last.hy) {
        make('path', { 'class': 'arm', d: 'M' + n(last.x - last.hx) + ' ' + n(last.y - last.hy) + 'L' + n(last.x + last.hx) + ' ' + n(last.y + last.hy) }, live);
        make('circle', { 'class': 'knob', cx: n(last.x - last.hx), cy: n(last.y - last.hy), r: 2.5 }, live);
        make('circle', { 'class': 'knob', cx: n(last.x + last.hx), cy: n(last.y + last.hy), r: 2.5 }, live);
      }
      points.forEach(function (p, i) {
        var name = 'point';
        if (i === 0 && !pulling && nearFirst(pointer)) name += ' shut';
        else if (p === last) name += ' last';
        make('rect', { 'class': name, x: n(p.x - 3.5), y: n(p.y - 3.5), width: 7, height: 7 }, live);
      });
    };

    var close = function () {
      make('path', { 'class': 'shape', d: outline(true), fill: fills[made++ % fills.length] }, done);
      points = [];
      draw();
    };
    var leaveOpen = function () {
      if (points.length > 1) make('path', { 'class': 'open', d: outline(false) }, done);
      points = [];
      draw();
    };
    var place = function (at) {
      if (nearFirst(at)) { close(); return false; }
      points.push({ x: at.x, y: at.y, hx: 0, hy: 0 });
      draw();
      return true;
    };

    board.addEventListener('pointerdown', function (e) {
      lastType = e.pointerType;
      if (e.pointerType === 'touch' || e.button !== 0) return; // a finger places points by tapping, below
      e.preventDefault();
      pointer = where(e);
      if (e.detail > 1) { leaveOpen(); return; }
      if (place(pointer)) {
        pulling = true;
        board.setPointerCapture(e.pointerId);
      }
    });
    board.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      pointer = where(e);
      if (pulling && points.length) {
        var last = points[points.length - 1];
        var hx = pointer.x - last.x;
        var hy = pointer.y - last.y;
        if (Math.hypot(hx, hy) > 4) { last.hx = hx; last.hy = hy; }
      }
      draw();
    });
    var release = function () { pulling = false; draw(); };
    board.addEventListener('pointerup', release);
    board.addEventListener('pointercancel', release);
    board.addEventListener('pointerleave', function () {
      if (!pulling) { pointer = null; draw(); }
    });
    board.addEventListener('click', function (e) {
      if (lastType !== 'touch') return;
      place(where(e));
    });
    document.addEventListener('keydown', function (e) {
      if (points.length && (e.key === 'Escape' || e.key === 'Enter')) leaveOpen();
    });

    // The big logo lies across the board until it has docked. While it does, the pen works
    // straight through it, and a click on it must not reload the page and lose the drawing.
    var logo = document.querySelector('.logo');
    var across = function () { return root.classList.contains('at-top'); };
    logo.draggable = false;
    ['pointerdown', 'pointermove', 'pointerup'].forEach(function (type) {
      logo.addEventListener(type, function (e) {
        if (!across()) return;
        if (type === 'pointerdown') e.preventDefault();
        board.dispatchEvent(new PointerEvent(type, e));
      });
    });
    logo.addEventListener('click', function (e) {
      e.preventDefault();
      if (!across()) window.scrollTo(0, 0);
      else if (lastType === 'touch') place(where(e));
    });
  }

  // Logo hover: the letters nearest the pointer swell and lean away from it.
  var logo = document.querySelector('.logo');
  if (logo && !calm) {
    var letters = Array.prototype.slice.call(logo.querySelectorAll('.letters span'));
    var reach = 2.4; // in letter widths
    var rest = function () {
      letters.forEach(function (el) {
        el.style.setProperty('--f', 0);
        el.style.setProperty('--s', 0);
      });
    };
    logo.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var box = logo.getBoundingClientRect();
      var step = box.width / letters.length;
      letters.forEach(function (el, i) {
        var d = (e.clientX - (box.left + step * (i + 0.5))) / step;
        var f = Math.max(0, 1 - Math.abs(d) / reach);
        f = f * f * (3 - 2 * f);
        el.style.setProperty('--f', f.toFixed(3));
        el.style.setProperty('--s', (Math.max(-1, Math.min(1, d)) * f).toFixed(3));
      });
    });
    logo.addEventListener('pointerleave', rest);
    logo.addEventListener('blur', rest);
  }

  // Contact: the big lettering is a button that shows the details.
  var hand = document.querySelector('button.contact-hand');
  if (hand) {
    hand.addEventListener('click', function () {
      hand.closest('.contact').classList.add('open');
      hand.setAttribute('aria-expanded', 'true');
    });
  }

  // Handwriting supplied as an SVG of drawn lines: bring it into the page and
  // trace each line in order. A PNG or JPG is uncovered by the stylesheet instead.
  Array.prototype.forEach.call(document.querySelectorAll('img.write[src$=".svg"]'), function (img) {
    fetch(img.getAttribute('src'))
      .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
      .then(function (text) {
        var svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
        if (!svg || svg.nodeName.toLowerCase() !== 'svg') return;
        svg.querySelectorAll('script, foreignObject').forEach(function (n) { n.remove(); });
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.setAttribute('class', 'write');
        if (img.alt) {
          svg.setAttribute('role', 'img');
          svg.setAttribute('aria-label', img.alt);
        } else {
          svg.setAttribute('aria-hidden', 'true');
        }
        img.replaceWith(svg);

        // The whole lettering takes about two and a half seconds, each line in turn.
        var lines = Array.prototype.filter.call(svg.querySelectorAll('path, line, polyline'), function (line) {
          return line.getTotalLength && getComputedStyle(line).stroke !== 'none';
        });
        var total = lines.reduce(function (sum, line) { return sum + line.getTotalLength(); }, 0) || 1;
        var wait = 0.35;
        lines.forEach(function (line) {
          var len = line.getTotalLength();
          var dur = Math.max(0.1, (len / total) * 2.4);
          line.classList.add('stroke');
          line.style.setProperty('--len', len);
          line.style.setProperty('--dur', dur + 's');
          line.style.setProperty('--delay', wait + 's');
          wait += dur + 0.05;
        });
      })
      .catch(function () { /* the picture stays as it is */ });
  });
})();
