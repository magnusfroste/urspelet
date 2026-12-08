/* ram.js – Världens spel: the shared frame of the series. The same file in every game.
   It draws the start screen's map card, the "Var kommer spelet ifrån?" card (map pin, distance
   from Sweden, timeline, "Visste du?", a word in the original language, "Vi vet inte säkert",
   the game family), the coach box of the tutorial, Kotten's speech line and the end card.
   A game calls RAM.init({ info, val, start(lage, niva, val) }) once; lage is 'lar' | 'kotten' | 'tva'. */
(function () {
  'use strict';
  window.__errs = window.__errs || [];
  window.addEventListener('error', function (e) { window.__errs.push(String(e.message || e)); });
  window.addEventListener('unhandledrejection', function (e) { window.__errs.push(String(e.reason || e)); });

  var HEM = { lat: 59.33, lon: 18.07 };   /* Stockholm */
  /* A very simple world: equirectangular, lon -180..180, lat 84..-58. No borders, no flags. */
  var LAND = [
    [[-168, 66], [-160, 71], [-140, 70], [-110, 73], [-85, 72], [-80, 63], [-95, 58], [-90, 57], [-78, 52], [-65, 60], [-60, 55], [-55, 50], [-66, 45], [-70, 42], [-76, 38], [-81, 31], [-80, 25], [-83, 29], [-90, 29], [-97, 26], [-97, 22], [-92, 18], [-87, 21], [-88, 16], [-83, 10], [-79, 8], [-80, 7.5], [-86, 12], [-92, 15], [-105, 20], [-110, 24], [-112, 30], [-115, 30], [-110, 23], [-117, 32], [-124, 40], [-124, 48], [-131, 55], [-140, 60], [-150, 61], [-158, 57], [-165, 60]],
    [[-73, 78], [-60, 82], [-30, 83], [-20, 80], [-20, 72], [-40, 65], [-44, 60], [-52, 64], [-58, 72], [-70, 76]],
    [[-80, 8], [-73, 12], [-62, 11], [-52, 5], [-50, 0], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-68, -50], [-69, -55], [-74, -52], [-74, -44], [-72, -30], [-71, -18], [-77, -12], [-81, -5], [-80, 0], [-78, 3]],
    [[-9, 37], [-9, 43], [-2, 43.5], [-4.5, 48], [2, 51], [5, 53], [8, 54], [9, 57], [10.5, 57.5], [10.5, 54.5], [14, 54], [19, 54.5], [21, 57], [24, 59.5], [30, 60], [32, 64], [38, 66], [44, 68], [60, 69], [70, 73], [80, 73], [100, 77], [115, 73], [130, 71], [140, 72], [160, 70], [180, 68], [180, 64], [170, 60], [163, 56], [156, 51], [160, 61], [150, 59], [142, 59], [135, 54], [141, 52], [140, 46], [132, 42], [129, 35], [126, 37], [125, 40], [121, 39], [122, 31], [120, 27], [115, 22], [109, 21], [106, 19], [109, 12], [105, 9], [103, 10], [100, 13], [100, 8], [104, 1], [101, 3], [98, 8], [98, 16], [94, 17], [92, 22], [87, 21], [80, 15], [80, 10], [77, 8], [73, 18], [73, 21], [68, 23], [62, 25], [57, 26], [56, 24], [59, 22], [55, 17], [44, 12.5], [43, 15], [39, 21], [35, 28], [34, 31], [35, 33], [36, 36], [28, 37], [26, 40], [29, 41], [40, 41], [41, 42], [37, 45], [30, 46], [28, 44], [23, 40], [23, 36], [20, 40], [13, 46], [16, 41], [18, 40], [15, 38], [12, 42], [9, 44], [3, 43], [0, 39], [-2, 37], [-6, 36]],
    [[5, 58], [5, 62], [10, 64], [14, 67], [18, 69.5], [25, 71], [30, 70], [31, 69], [29, 66], [30, 62], [29, 60.5], [23, 60], [21, 61], [21, 64], [25, 65.7], [22, 66], [17, 63], [19, 60], [18, 59], [16, 56.5], [13, 55.5], [12, 57], [11, 59], [8, 58]],
    [[-17, 21], [-13, 28], [-10, 30], [-6, 36], [0, 36], [10, 37], [11, 33], [20, 31], [25, 32], [32, 31], [34, 28], [38, 20], [43, 12], [51, 12], [51, 10], [44, 2], [40, -3], [39, -10], [41, -15], [35, -24], [33, -28], [27, -34], [20, -35], [18, -32], [15, -26], [12, -17], [13, -12], [9, -1], [9, 4], [4, 6], [-4, 5], [-8, 4.5], [-13, 8], [-17, 14]],
    [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
    [[-5, 50], [1, 51], [2, 53], [-3, 56], [-2, 58], [-5, 58.5], [-6, 56], [-3, 54], [-5, 52]],
    [[-10, 52], [-6, 52], [-6, 55], [-8, 55.3], [-10, 54]],
    [[-24, 64], [-14, 64.5], [-14, 66], [-22, 66.5]],
    [[130, 31], [132, 34], [135, 34], [140, 36], [141, 41], [140, 42], [142, 45.5], [145, 44], [141, 38], [140, 35], [136, 33.5]],
    [[114, -22], [122, -18], [130, -12], [136, -12], [137, -16], [142, -11], [146, -19], [153, -25], [150, -37], [146, -39], [141, -38], [138, -35], [131, -31], [124, -34], [116, -35], [114, -26]],
    [[172, -34], [178, -38], [175, -41], [171, -46], [167, -46], [173, -41]],
    [[95, 5], [106, -6], [104, -6], [98, 1]],
    [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]],
    [[131, -1], [141, -3], [150, -10], [141, -9], [137, -5]],
    [[80, 9.5], [82, 7.5], [81, 6], [80, 6.5]]
  ];
  function xy(lon, lat) { return [lon + 180, 84 - lat]; }
  var LANDPATH = LAND.map(function (p) {
    return 'M' + p.map(function (q) { var a = xy(q[0], q[1]); return a[0].toFixed(1) + ' ' + a[1].toFixed(1); }).join('L') + 'Z';
  }).join('');

  function km(a, b) {
    var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }
  function mil(info) { var m = km(HEM, info) / 10; return m >= 100 ? Math.round(m / 10) * 10 : Math.round(m); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function karta(info, liten) {
    var a = xy(HEM.lon, HEM.lat), b = xy(info.lon, info.lat);
    /* crop around the two pins so the place is easy to find, but keep the whole world on the big card */
    var vb = '0 0 360 142';
    if (liten) {
      var x0 = Math.min(a[0], b[0]) - 34, x1 = Math.max(a[0], b[0]) + 34;
      var y0 = Math.min(a[1], b[1]) - 20, y1 = Math.max(a[1], b[1]) + 20;
      var w = Math.max(x1 - x0, (y1 - y0) * 1.6), h = w / 1.6;
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      vb = (cx - w / 2).toFixed(1) + ' ' + (cy - h / 2).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1);
    }
    var r = liten ? 3.2 : 3;
    return '<svg viewBox="' + vb + '" role="img" aria-label="Världskarta med ' + esc(info.plats) + ' och Sverige">' +
      '<rect x="-400" y="-200" width="1200" height="600" fill="#cfe5ec"/>' +
      '<path d="' + LANDPATH + '" fill="#e9dcc0" stroke="#bda57c" stroke-width=".5" stroke-linejoin="round"/>' +
      '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#7d6b55" stroke-width="' + (liten ? 1.4 : 1) + '" stroke-dasharray="3 2"/>' +
      '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + (r * 0.7) + '" fill="#2f6fa8" stroke="#fff" stroke-width=".8"/>' +
      '<g transform="translate(' + b[0] + ' ' + b[1] + ')"><path d="M0 0 C-1.5 -3 -' + r + ' -4 -' + r + ' -' + (r * 2) + ' A' + r + ' ' + r + ' 0 1 1 ' + r + ' -' + (r * 2) + ' C' + r + ' -4 1.5 -3 0 0Z" fill="#c8442c" stroke="#fff" stroke-width=".7"/>' +
      '<circle cx="0" cy="-' + (r * 2) + '" r="' + (r * 0.4) + '" fill="#fff"/></g>' +
      (liten ? '' : '<text x="' + (a[0] + 3) + '" y="' + (a[1] - 2) + '" font-size="6" fill="#244e74" font-weight="700">Sverige</text>' +
        '<text x="' + (b[0] + 4) + '" y="' + (b[1] + 3) + '" font-size="6" fill="#8a2f1d" font-weight="700">' + esc(info.plats) + '</text>') +
      '</svg>';
  }

  var FORST = -3500, NU = 2026;
  function arText(ar) { return ar < 0 ? (-ar) + ' f.Kr.' : (ar < 1000 ? ar + ' e.Kr.' : String(ar)); }
  function tidslinje(info) {
    function pos(ar) { return ((ar - FORST) / (NU - FORST) * 100).toFixed(2) + '%'; }
    var h = '<div class="tidslinje" aria-hidden="true"><div class="stang"></div>';
    h += '<span class="tick forsta" style="left:0">3500 f.Kr.</span><span class="tick" style="left:' + pos(0) + '">år 0</span><span class="tick sista" style="left:100%">nu</span>';
    info.tid.forEach(function (t, i) { h += '<span class="punkt' + (i ? ' liten' : '') + '" style="left:' + pos(t.ar) + '"></span>'; });
    h += '</div><ul class="tidtext">';
    info.tid.forEach(function (t) { h += '<li><b>' + esc(t.visa || arText(t.ar)) + ':</b> ' + esc(t.text) + '</li>'; });
    return h + '</ul>';
  }
  var BADGE = '<span class="badge">Vi vet inte säkert</span>';
  function ramHtml(info) {
    var o = info.ord;
    return '<h2>Var kommer spelet ifrån?</h2>' +
      '<div class="ramkarta">' + karta(info, false) + '</div>' +
      '<p class="plats"><b>' + esc(info.plats) + '</b> ' + esc(info.region) + ' · ca ' + mil(info) + ' mil från Sverige</p>' +
      '<h3>Tidslinjen</h3>' + tidslinje(info) +
      '<h3>Visste du?</h3><ul>' + info.fakta.map(function (f) {
        return '<li>' + (f.osaker ? BADGE : '') + esc(f.text || f) + '</li>';
      }).join('') + '</ul>' +
      '<h3>Ett ord på originalspråket</h3>' +
      '<div class="ord"><span class="ordet" lang="' + esc(o.lang) + '">' + esc(o.ord) + '</span>' +
      (o.skrift ? '<span class="ordet" lang="' + esc(o.lang) + '">' + esc(o.skrift) + '</span>' : '') +
      '<p>' + esc(o.sprak) + ' – betyder <b>' + esc(o.betyder) + '</b>.' + (o.uttal ? ' Säg ungefär: <i>' + esc(o.uttal) + '</i>.' : '') + '</p></div>' +
      (info.osakert ? '<p class="osaker">' + BADGE + esc(info.osakert) + '</p>' : '') +
      '<p class="slakt"><b>Släktträdet:</b> ' + esc(info.slakt) + '</p>' +
      '<div class="knappar"><button class="stor huvud" data-stang>Stäng</button></div>';
  }

  var R = window.RAM = {};
  var cfg = null, valt = {};
  function $(s) { return document.querySelector(s); }
  function spara() { try { localStorage.setItem('varlden-' + (cfg.id || 'spel'), JSON.stringify(valt)); } catch (e) { /* private window */ } }
  function las() { try { return JSON.parse(localStorage.getItem('varlden-' + (cfg.id || 'spel')) || '{}') || {}; } catch (e) { return {}; } }

  function segment(el, namn, alt) {
    el.innerHTML = alt.map(function (a) {
      return '<button type="button" data-v="' + esc(a[0]) + '" aria-pressed="' + (String(valt[namn]) === String(a[0])) + '">' + esc(a[1]) + (a[2] ? '<small>' + esc(a[2]) + '</small>' : '') + '</button>';
    }).join('');
    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      valt[namn] = b.getAttribute('data-v'); spara();
      [].forEach.call(el.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      if (window.__sma) window.__sma('knapp');
    };
  }

  R.init = function (c) {
    cfg = c;
    valt = las();
    if (!valt.niva) valt.niva = '1';
    (cfg.val || []).forEach(function (v) { if (valt[v.namn] == null || !v.alt.some(function (a) { return String(a[0]) === String(valt[v.namn]); })) valt[v.namn] = String(v.std); });
    var info = cfg.info;
    var mk = $('#minikarta');
    if (mk) {
      mk.innerHTML = karta(info, true) + '<div><b>' + esc(info.plats) + '</b><span>ca ' + mil(info) + ' mil härifrån · ' + esc(info.kortTid) + '</span></div><span class="pil" aria-hidden="true">›</span>';
      mk.onclick = R.ramKort;
    }
    ['#valen', '#valen2'].forEach(function (id) { var e = $(id); if (e) e.innerHTML = ''; });
    (cfg.val || []).forEach(function (v) {
      var valen = $(v.efterTva ? '#valen2' : '#valen');
      if (!valen) return;
      var g = document.createElement('div'); g.className = 'valgrupp';
      g.innerHTML = '<h2>' + esc(v.rubrik) + '</h2><div class="segment"></div>';
      valen.appendChild(g);
      segment(g.querySelector('.segment'), v.namn, v.alt);
    });
    segment($('#nivaer'), 'niva', [['0', 'Snäll', 'lätt'], ['1', 'Klurig', 'mellan'], ['2', 'Mästare', 'svår']]);
    document.querySelectorAll('[data-lage]').forEach(function (b) {
      b.addEventListener('click', function () { R.starta(b.getAttribute('data-lage')); });
    });
    $('#tillMeny').onclick = function () { if (cfg.avbryt) cfg.avbryt(); R.visa('start'); };
    $('#oppnaRam').onclick = R.ramKort;
    $('#ramlager').addEventListener('click', function (e) {
      if (e.target.id === 'ramlager' || e.target.hasAttribute('data-stang')) R.stangRam();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') R.stangRam(); });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }
  };
  R.val = function () { return Object.assign({}, valt); };
  R.starta = function (lage) {
    if (window.__sma) window.__sma('knapp');
    R.coach(null); R.saga('');
    $('#slut').hidden = true;
    R.visa('spel');
    cfg.start(lage, Number(valt.niva), R.val());
  };
  R.visa = function (id) {
    $('#start').hidden = id !== 'start';
    $('#spel').hidden = id !== 'spel';
    document.body.style.overflow = id === 'spel' ? 'hidden' : '';
    if (id === 'start') { $('#slut').hidden = true; window.scrollTo(0, 0); }
    if (cfg.visad) cfg.visad(id);
  };
  R.status = function (html) { $('#status').innerHTML = html; };
  R.saga = function (text) {
    var b = $('#bubbla');
    if (b.textContent === text) return;
    b.textContent = text || '';
    b.classList.remove('ny'); void b.offsetWidth; if (text) b.classList.add('ny');
  };
  R.coach = function (c) {
    var el = $('#coach');
    if (!c) { el.hidden = true; return; }
    el.hidden = false;
    el.querySelector('.coach-steg').textContent = 'Lär dig · ' + c.steg + ' av ' + c.av;
    el.querySelector('.coach-text').textContent = c.text;
    var k = el.querySelector('button');
    k.hidden = !c.knapp;
    k.textContent = c.knapp || '';
    k.onclick = c.knapp ? function () { if (window.__sma) window.__sma('knapp'); c.pa(); } : null;
  };
  R.ramKort = function () {
    var l = $('#ramlager');
    l.querySelector('.kort').innerHTML = ramHtml(cfg.info);
    l.hidden = false;
    l.scrollTop = 0;
    var h = l.querySelector('h2'); h.setAttribute('tabindex', '-1');
    try { h.focus({ preventScroll: true }); } catch (e) { /* old browsers */ }
  };
  R.stangRam = function () { $('#ramlager').hidden = true; };
  /* end card: { rubrik, text, knappar: [{ text, huvud, pa }] } – a "Visste du?" fact is added */
  var faktaNr = 0;
  R.slut = function (o) {
    var l = $('#slut'), k = l.querySelector('.kort');
    var f = cfg.info.fakta[faktaNr++ % cfg.info.fakta.length];
    k.innerHTML = '<img class="slut-kotten" src="kotten/hej-utan.svg" alt="Kotten">' +
      '<h2>' + esc(o.rubrik) + '</h2>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') +
      '<div class="visste"><b>Visste du?</b> ' + (f.osaker ? BADGE : '') + esc(f.text || f) + '</div>' +
      '<div class="knappar"></div>';
    var kn = k.querySelector('.knappar');
    (o.knappar || []).concat([{ text: 'Var kommer spelet ifrån?', pa: R.ramKort }, { text: 'Till menyn', pa: function () { R.visa('start'); } }]).forEach(function (b) {
      var e = document.createElement('button');
      e.className = 'stor' + (b.huvud ? ' huvud' : '');
      e.textContent = b.text;
      e.onclick = function () { if (b.text !== 'Var kommer spelet ifrån?') l.hidden = true; b.pa(); };
      kn.appendChild(e);
    });
    l.hidden = false;
  };
  R.mil = function () { return mil(cfg.info); };
  R.karta = karta;
})();
