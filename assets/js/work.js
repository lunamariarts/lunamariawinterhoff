// Builds the work page from work/projects.txt and the pictures in work/.
(function () {
  var list = document.querySelector('[data-work]');
  if (!list) return;
  var folder = 'work/';
  var PAIR_GAP = 0.09; // space between two stacked pictures, as a share of their width

  function note(text) {
    var p = document.createElement('p');
    p.className = 'work-note';
    p.setAttribute('role', 'status');
    p.textContent = text;
    list.replaceChildren(p);
  }

  // One project per block, blocks separated by an empty line.
  function parse(text) {
    return text.replace(/\r/g, '').split(/\n\s*\n/).map(function (block) {
      var p = { images: [] };
      block.split('\n').forEach(function (line) {
        if (/^\s*#/.test(line)) return;
        var m = line.match(/^\s*([A-Za-z]+)\s*:\s*(.*)$/);
        if (!m) return;
        var key = m[1].toLowerCase();
        var value = m[2].trim();
        if (key === 'title') p.title = value;
        else if (key === 'year') p.year = value;
        else if (key === 'text' || key === 'description') p.text = value;
        else if (key === 'images' || key === 'image') {
          p.images = p.images.concat(value.split(',').map(function (s) { return s.trim(); }).filter(Boolean));
        }
      });
      return p;
    }).filter(function (p) { return p.title && p.images.length; });
  }

  function load(name) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { resolve(img.naturalWidth && img.naturalHeight ? img : null); };
      img.onerror = function () { resolve(null); };
      img.src = folder + name.split('/').map(encodeURIComponent).join('/');
    });
  }

  // Four pictures follow her mockup: two stacked, then two beside them.
  // Otherwise up to three sit side by side.
  function rows(imgs) {
    var out = [];
    var i = 0;
    while (i < imgs.length) {
      var left = imgs.length - i;
      if (left === 4 || left >= 7) {
        out.push([[imgs[i], imgs[i + 1]], imgs[i + 2], imgs[i + 3]]);
        i += 4;
      } else {
        out.push(imgs.slice(i, i + 3));
        i += 3;
      }
    }
    return out;
  }

  function shape(img) { return img.naturalWidth / img.naturalHeight; }

  function build(project, imgs) {
    var article = document.createElement('article');
    article.className = 'project';

    var caption = document.createElement('div');
    caption.className = 'caption';
    var h = document.createElement('h2');
    h.textContent = project.title;
    caption.append(h);
    if (project.year) {
      var y = document.createElement('p');
      y.className = 'year';
      y.textContent = project.year;
      caption.append(y);
    }
    if (project.text) {
      var d = document.createElement('p');
      d.className = 'description';
      d.textContent = project.text;
      caption.append(d);
    }

    imgs.forEach(function (img, i) {
      img.alt = project.title + (project.year ? ' (' + project.year + ')' : '') +
        (imgs.length > 1 ? ', picture ' + (i + 1) + ' of ' + imgs.length : '');
    });

    var lead = null;
    rows(imgs).forEach(function (cells, r) {
      var row = document.createElement('div');
      row.className = 'row';
      var sum = 0;
      cells.forEach(function (c) {
        var cell = document.createElement('div');
        var a;
        if (Array.isArray(c)) {
          cell.className = 'cell pair';
          a = 1 / (1 / shape(c[0]) + 1 / shape(c[1]) + PAIR_GAP);
          cell.append(c[0], c[1]);
        } else {
          cell.className = 'cell';
          a = shape(c);
          if (r === 0 && (!lead || a > lead.a)) lead = { cell: cell, a: a };
        }
        cell.style.setProperty('--a', a.toFixed(4));
        sum += a;
        if (!Array.isArray(c)) cell.append(c);
        row.append(cell);
      });
      row.style.setProperty('--sum', sum.toFixed(4));
      row.style.setProperty('--cells', cells.length);
      article.append(row);
    });

    // The title, year and description sit under the widest picture of the first row.
    if (lead) {
      lead.cell.classList.add('lead');
      lead.cell.append(caption);
    } else {
      article.append(caption);
    }
    return article;
  }

  fetch(folder + 'projects.txt', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
    .then(function (text) {
      var projects = parse(text);
      if (!projects.length) return note('No projects listed yet.');
      return Promise.all(projects.map(function (p) {
        return Promise.all(p.images.map(load)).then(function (imgs) {
          imgs = imgs.filter(Boolean);
          return imgs.length ? build(p, imgs) : null;
        });
      })).then(function (articles) {
        articles = articles.filter(Boolean);
        if (!articles.length) return note('The pictures for the work could not be found.');
        list.replaceChildren.apply(list, articles);
      });
    })
    .catch(function () { note('The work could not be loaded.'); });
})();
