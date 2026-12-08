/* Urspelet – the Royal Game of Ur, as reconstructed by Irving Finkel (British Museum).
   Engine, Kotten (three levels), the board (SVG), the tutorial and the test hook window.__ur.
   Track per player: 0 = start, 1–4 own row, 5–12 the shared middle row, 13–14 own row, 15 = home. */
(function () {
  'use strict';
  var RAM = window.RAM;
  var T = 230;                         /* ms per step; 0 in fast mode */
  var MAL = 15, ROS = [4, 8, 13];
  var SANNOLIK = [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16];

  /* ---------------- engine ---------------- */
  function nytt(n) { var a = [], b = []; for (var i = 0; i < n; i++) { a.push(0); b.push(0); } return { n: n, pos: [a, b], tur: 0, slut: false, vinnare: null }; }
  function kopia(s) { return { n: s.n, pos: [s.pos[0].slice(), s.pos[1].slice()], tur: s.tur, slut: s.slut, vinnare: s.vinnare }; }
  function delad(t) { return t >= 5 && t <= 12; }
  function drag(s, n) {
    if (!n || s.slut) return [];
    var p = s.tur, mina = s.pos[p], dina = s.pos[1 - p], sett = {}, ut = [];
    mina.forEach(function (f) {
      if (f === MAL || sett[f]) return;
      sett[f] = 1;
      var t = f + n;
      if (t > MAL) return;                               /* exact throw to go home */
      if (t < MAL && mina.indexOf(t) >= 0) return;        /* never on your own piece */
      var slar = false;
      if (delad(t) && dina.indexOf(t) >= 0) { if (t === 8) return; slar = true; }   /* the middle rosette is safe */
      ut.push({ fran: f, till: t, slar: slar });
    });
    return ut;
  }
  function gor(s, m) {
    var s2 = kopia(s), p = s.tur, extra = false;
    s2.pos[p][s2.pos[p].indexOf(m.fran)] = m.till;
    if (m.slar) s2.pos[1 - p][s2.pos[1 - p].indexOf(m.till)] = 0;
    if (ROS.indexOf(m.till) >= 0) extra = true;
    if (s2.pos[p].every(function (x) { return x === MAL; })) { s2.slut = true; s2.vinnare = p; }
    else if (!extra) s2.tur = 1 - p;
    return { s: s2, extra: extra };
  }

  /* ---------------- Kotten ---------------- */
  function fara(s, p, t) {
    /* chance that the other player hits a piece of p standing on t next turn */
    if (!delad(t) || t === 8) return 0;
    var hot = {}, q = 0;
    s.pos[1 - p].forEach(function (x) { var d = t - x; if (d >= 1 && d <= 4 && x < t) hot[d] = 1; });
    for (var d in hot) q += SANNOLIK[d];
    return Math.min(q, 1);
  }
  function poang(s, m, niva) {
    var p = s.tur, v = (m.till - m.fran) * 1.0;
    if (m.slar) v += 6 + m.till * 0.6;
    if (ROS.indexOf(m.till) >= 0) v += m.till === 8 ? 8 : 5;
    if (m.till === MAL) v += 4;
    if (m.fran === 0) v += 1.5;
    if (niva >= 2) {
      var efter = gor(s, m).s;
      v -= fara(efter, p, m.till) * (m.till * 1.1 + 4);
      v += fara(s, p, m.fran) * (m.fran * 1.0 + 3);
      if (m.fran === 8) v -= 4;                     /* leaving the safe middle rosette */
    }
    return v;
  }
  function kottensVal(s, n, niva) {
    var ms = drag(s, n);
    if (!ms.length) return null;
    if (niva === 0) return ms[Math.floor(Math.random() * ms.length)];
    var bast = -Infinity, val = [];
    ms.forEach(function (m) {
      var v = poang(s, m, niva) + Math.random() * 0.01;
      if (v > bast) { bast = v; val = [m]; }
    });
    return val[0];
  }

  /* ---------------- board ---------------- */
  var CELL = 100, M = 20, W = M * 2 + CELL * 8, H = M * 2 + CELL * 3;
  function ruta(p, t) {
    var rad = p === 0 ? 2 : 0;
    if (t === 0) return { c: 4, r: rad };
    if (t === MAL) return { c: 5, r: rad };
    if (t <= 4) return { c: 4 - t, r: rad };
    if (t <= 12) return { c: t - 5, r: 1 };
    return { c: 20 - t, r: rad };
  }
  function finns(c, r) { return r === 1 || c <= 3 || c >= 6; }
  function arRos(c, r) { return (c === 0 && r !== 1) || (c === 3 && r === 1) || (c === 7 && r !== 1); }
  var namn = ['Du', 'Kotten'];
  var FARG = [{ fyll: '#f7f1e3', kant: '#3a2a1a', prick: '#3a2a1a' }, { fyll: '#24252b', kant: '#0c0c0f', prick: '#f1e6cc' }];
  function rosett(x, y) {
    var h = '<circle cx="' + x + '" cy="' + y + '" r="34" fill="#2f5c9a"/>';
    for (var k = 0; k < 8; k++) {
      var a = k * Math.PI / 4, px = x + Math.cos(a) * 20, py = y + Math.sin(a) * 20;
      h += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="11" fill="#f3ead6" stroke="#b4442f" stroke-width="2"/>';
    }
    return h + '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#b4442f"/>';
  }
  function monster(c, r, x, y) {
    var k = (c * 3 + r * 5) % 3;
    if (k === 0) {   /* five dots */
      return [[0, 0], [-22, -22], [22, -22], [-22, 22], [22, 22]].map(function (d) {
        return '<circle cx="' + (x + d[0]) + '" cy="' + (y + d[1]) + '" r="8" fill="#2f5c9a"/>';
      }).join('');
    }
    if (k === 1) {   /* "eyes" */
      return '<circle cx="' + x + '" cy="' + y + '" r="28" fill="none" stroke="#2f5c9a" stroke-width="6"/><circle cx="' + x + '" cy="' + y + '" r="10" fill="#b4442f"/>';
    }
    return '<path d="M' + (x - 30) + ' ' + (y - 14) + ' l15 14 l15 -14 l15 14 l15 -14 M' + (x - 30) + ' ' + (y + 12) + ' l15 14 l15 -14 l15 14 l15 -14" fill="none" stroke="#2f5c9a" stroke-width="5" stroke-linejoin="round"/>';
  }
  function pjas(x, y, p, extra, sk) {
    var f = FARG[p];
    sk = sk || 1;
    var h = '<circle cx="' + x + '" cy="' + (y + 4) + '" r="' + 33 * sk + '" fill="rgba(0,0,0,.25)"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + 33 * sk + '" fill="' + f.fyll + '" stroke="' + f.kant + '" stroke-width="4"/>';
    [[0, 0], [-14, -14], [14, -14], [-14, 14], [14, 14]].forEach(function (d) {
      h += '<circle cx="' + (x + d[0] * sk) + '" cy="' + (y + d[1] * sk) + '" r="' + 4.5 * sk + '" fill="' + f.prick + '"/>';
    });
    return h + (extra || '');
  }
  function rita(o) {
    o = o || {};
    var s = o.s || S;
    var bord = document.getElementById('bord');
    var bw = bord.clientWidth || 800, bh = bord.clientHeight || 400;
    var staende = bh > bw * 1.1;
    function P(x, y) { return staende ? { x: y, y: W - x } : { x: x, y: y }; }
    function mitt(c, r) { return P(M + c * CELL + CELL / 2, M + r * CELL + CELL / 2); }
    var vb = staende ? '0 0 ' + H + ' ' + W : '0 0 ' + W + ' ' + H;
    var h = '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Brädet">';
    var c, r, q;
    /* the board: inlaid squares on a dark wooden box */
    var rutor = [[0, 0, 4, 3], [4, 1, 2, 1], [6, 0, 2, 3]];
    rutor.forEach(function (b) {
      var a = P(M + b[0] * CELL - 8, M + b[1] * CELL - 8), z = P(M + (b[0] + b[2]) * CELL + 8, M + (b[1] + b[3]) * CELL + 8);
      h += '<rect x="' + Math.min(a.x, z.x) + '" y="' + Math.min(a.y, z.y) + '" width="' + Math.abs(z.x - a.x) + '" height="' + Math.abs(z.y - a.y) + '" rx="12" fill="#3b2618"/>';
    });
    for (c = 0; c < 8; c++) for (r = 0; r < 3; r++) {
      if (!finns(c, r)) continue;
      q = mitt(c, r);
      h += '<rect x="' + (q.x - 46) + '" y="' + (q.y - 46) + '" width="92" height="92" rx="8" fill="#f3ead6"/>';
      h += arRos(c, r) ? rosett(q.x, q.y) : monster(c, r, q.x, q.y);
    }
    var mal = o.mal || [], malP = s.tur;
    /* start and home piles in the gaps of the outer rows */
    for (var p = 0; p < 2; p++) {
      var start = 0, hem = 0;
      s.pos[p].forEach(function (x) { if (x === 0) start++; if (x === MAL) hem++; });
      if (o.flytt && o.flytt.p === p) { if (o.flytt.fran === 0) start--; }
      var a0 = ruta(p, 0), a1 = ruta(p, MAL), qs = mitt(a0.c, a0.r), qh = mitt(a1.c, a1.r);
      function etikett(q, text) {
        var y = staende ? q.y + 41 : q.y + (p === 0 ? 44 : -36);
        return '<text x="' + q.x + '" y="' + y + '" text-anchor="middle" font-size="17" font-weight="800" fill="#6b5a44">' + text + '</text>';
      }
      function hog(q, antal) {
        var u = '';
        var sk = staende ? 0.8 : 1, dy = (!staende && p === 1) ? 3 : -3;
        for (var k = 0; k < Math.min(antal, 7); k++) u += pjas(q.x, q.y + k * dy, p, '', sk);
        var by = q.y + (Math.min(antal, 7) - 1) * dy;
        if (antal > 1) u += '<circle cx="' + (q.x + 28) + '" cy="' + (by - 26) + '" r="16" fill="#c8442c" stroke="#fff" stroke-width="3"/>' +
          '<text x="' + (q.x + 28) + '" y="' + (by - 19) + '" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">' + antal + '</text>';
        return { svg: u, y: by };
      }
      h += etikett(qs, 'start') + etikett(qh, 'mål');
      var startMal = mal.some(function (m) { return m.fran === 0; }) && malP === p;
      var hs = hog(qs, start);
      h += '<g data-fran="0" data-p="' + p + '" style="cursor:pointer">' +
        (startMal ? '<circle class="mal" cx="' + qs.x + '" cy="' + hs.y + '" r="' + (staende ? 34 : 41) + '" fill="none" stroke="#ffd447" stroke-width="7"/>' : '') +
        (start ? hs.svg : '') +
 (startMal ? '<circle class="mal" cx="' + qs.x + '" cy="' + hs.y + '" r="' + (staende ? 34 : 41) + '" fill="none" stroke="#ffd447" stroke-width="7"/>' : '') +
        '<circle cx="' + qs.x + '" cy="' + qs.y + '" r="48" fill="transparent"/></g>';
      if (hem) h += hog(qh, hem).svg;
      /* pieces on the track */
      s.pos[p].forEach(function (x, i) {
        if (x === 0 || x === MAL) return;
        if (o.flytt && o.flytt.p === p && o.flytt.fran === x) return;
        var rr = ruta(p, x), qq = mitt(rr.c, rr.r);
        var arMal = malP === p && mal.some(function (m) { return m.fran === x; });
        h += '<g data-fran="' + x + '" data-p="' + p + '" style="cursor:pointer">' + pjas(qq.x, qq.y, p,
          arMal ? '<circle class="mal" cx="' + qq.x + '" cy="' + qq.y + '" r="41" fill="none" stroke="#ffd447" stroke-width="7"/>' : '') + '</g>';
      });
    }
    /* destinations of the moves the player may make */
    mal.forEach(function (m) {
      if (m.till === MAL) return;
      var rr = ruta(malP, m.till), qq = mitt(rr.c, rr.r);
      h += '<rect class="mal" data-fran="' + m.fran + '" x="' + (qq.x - 46) + '" y="' + (qq.y - 46) + '" width="92" height="92" rx="8" fill="rgba(255,212,71,.35)" stroke="#e0a800" stroke-width="6" stroke-dasharray="10 6"/>';
    });
    if (o.flytt) {
      var f = o.flytt, rr = ruta(f.p, f.nu), qq = mitt(rr.c, rr.r);
      h += pjas(qq.x, qq.y - 10, f.p, '');
    }
    h += '</svg>';
    bord.innerHTML = h;
  }
  function tarningar(n, rullar) {
    /* four tetrahedral dice: a white tip counts 1 */
    var spetsar = [];
    if (n != null) { for (var i = 0; i < 4; i++) spetsar.push(i < n); spetsar.sort(function () { return Math.random() - 0.5; }); }
    var h = '<svg viewBox="0 0 250 64" aria-hidden="true">';
    for (var k = 0; k < 4; k++) {
      var x = 10 + k * 60, vit = n != null && spetsar[k];
      h += '<path d="M' + x + ' 58 L' + (x + 25) + ' 8 L' + (x + 50) + ' 58 Z" fill="#3b3b44" stroke="#1b1b22" stroke-width="3" stroke-linejoin="round"' + (rullar ? ' transform="rotate(' + (k * 23 % 40 - 20) + ' ' + (x + 25) + ' 36)"' : '') + '/>' +
        '<path d="M' + (x + 25) + ' 8 L' + (x + 25) + ' 58" stroke="#5a5a66" stroke-width="2"/>' +
        (vit ? '<circle cx="' + (x + 25) + '" cy="16" r="8" fill="#fff" stroke="#999" stroke-width="1"/>' : '');
    }
    return h + '</svg>';
  }

  /* ---------------- game flow ---------------- */
  var S = nytt(7), lage = 'kotten', niva = 1, kast = null, fas = 'kasta', upptagen = false, gen = 0, lar = null, rullar = false;
  function vanta(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function mansklig(p) { return lage !== 'kotten' || p === 0; }
  function prick(p) { return '<span class="prick" style="background:' + FARG[p].fyll + ';border:2px solid ' + FARG[p].kant + '"></span>'; }
  function lagliga() { return fas === 'valja' ? drag(S, kast) : []; }
  function uppdatera() {
    if (S.slut) RAM.status('Slut!');
    else if (lage === 'lar') RAM.status('Lär dig Urspelet');
    else if (lage === 'kotten') RAM.status(S.tur === 0 ? prick(0) + 'Din tur' : prick(1) + 'Kottens tur');
    else RAM.status(prick(S.tur) + namn[S.tur] + ' – din tur');
    var visaMal = !upptagen && fas === 'valja' && mansklig(S.tur);
    var mal = visaMal ? lagliga() : [];
    if (lar && lar.mal && visaMal) mal = mal.filter(function (m) { return lar.mal.indexOf(m.fran) >= 0; });
    rita({ mal: mal });
    var k = document.getElementById('kontroll');
    var kanKasta = !S.slut && !upptagen && fas === 'kasta' && mansklig(S.tur) && !(lar && lar.vantar);
    k.innerHTML = '<div class="kastet">' + tarningar(kast, rullar) + '<span class="summa">' + (kast == null || rullar ? '' : kast) + '</span></div>' +
      '<button class="kast" type="button" id="kastknapp"' + (kanKasta ? '' : ' disabled') + '>Kasta</button>';
    document.getElementById('kastknapp').onclick = function () { kasta(); };
  }

  function kasta(rig) {
    if (S.slut || upptagen || fas !== 'kasta') return false;
    var min = gen;
    var n = rig != null ? rig : (lar && lar.rig != null ? lar.rig : (function () { var t = 0; for (var i = 0; i < 4; i++) t += Math.random() < 0.5 ? 1 : 0; return t; })());
    upptagen = true; rullar = true; kast = n;
    if (window.__sma) window.__sma('plock');
    uppdatera();
    return vanta(T ? 450 : 0).then(function () {
      if (min !== gen) return;
      rullar = false; upptagen = false;
      if (window.__sma) window.__sma('plats');
      var ms = drag(S, n);
      if (lar && lar.efterKast) RAM.coach({ steg: lar.k + 1, av: lar.av, text: lar.efterKast });
      if (!ms.length) {
        RAM.saga(n === 0 ? 'Noll! Ingen pjäs kan gå. Turen går över.' : 'Inget drag går med ' + n + '. Turen går över.');
        fas = 'paus'; uppdatera();
        return vanta(T ? 1300 : 0).then(function () {
          if (min !== gen) return;
          S.tur = 1 - S.tur; fas = 'kasta'; kast = null; nasta();
        });
      }
      fas = 'valja';
      if (mansklig(S.tur)) RAM.saga(ms.length === 1 ? 'Du fick ' + n + '. Tryck på pjäsen som lyser.' : 'Du fick ' + n + '. Välj en pjäs som lyser.');
      uppdatera();
      if (!mansklig(S.tur)) {
        return vanta(T ? 650 : 0).then(function () { if (min === gen) utfor(kottensVal(S, n, niva)); });
      }
    });
  }

  function valj(fran) {
    if (upptagen || fas !== 'valja' || !mansklig(S.tur)) return false;
    var ms = drag(S, kast).filter(function (m) { return m.fran === fran; });
    if (lar && lar.mal && lar.mal.indexOf(fran) < 0) { RAM.saga('Prova pjäsen som lyser.'); return false; }
    if (!ms.length) {
      var ag = S.pos[S.tur].indexOf(fran) >= 0;
      RAM.saga(!ag ? 'Det är inte din pjäs.' : 'Den pjäsen kan inte gå ' + kast + ' steg. Prova en som lyser.');
      return false;
    }
    utfor(ms[0]);
    return true;
  }

  function utfor(m) {
    var min = gen, p = S.tur, fore = S;
    upptagen = true; fas = 'flytt';
    RAM.saga('');
    var kedja = Promise.resolve();
    for (var t = m.fran + 1; t <= m.till; t++) {
      (function (t) {
        kedja = kedja.then(function () {
          if (min !== gen) return;
          rita({ s: fore, flytt: { p: p, fran: m.fran, nu: t } });
          if (window.__sma) window.__sma('plats');
          return vanta(T);
        });
      })(t);
    }
    return kedja.then(function () {
      if (min !== gen) return;
      var r = gor(S, m);
      S = r.s; upptagen = false; kast = null; fas = 'kasta';
      var jag = lage === 'kotten' && p === 1;
      if (m.slar) { RAM.saga(jag ? 'Jag slog ut din pjäs! Den får börja om.' : 'Pang! ' + (lage === 'kotten' ? 'Kottens' : namn[1 - p] + 's') + ' pjäs får börja om.'); if (window.__sma) window.__sma('stjarna'); }
      else if (m.till === MAL) RAM.saga(jag ? 'En av mina pjäser är i mål.' : 'I mål!');
      if (r.extra && !S.slut) RAM.saga((m.slar ? 'Pang – och rosett! ' : 'Rosett! ') + (jag ? 'Jag kastar igen.' : 'Kasta igen.'));
      if (S.slut) { uppdatera(); return slutet(); }
      if (lar) { uppdatera(); return lar.klar(); }
      nasta();
    });
  }

  function nasta() {
    uppdatera();
    if (S.slut) return;
    if (lage === 'kotten' && S.tur === 1 && fas === 'kasta') {
      var min = gen;
      setTimeout(function () { if (min === gen) kasta(); }, T ? 700 : 0);
    }
  }

  function slutet() {
    var rub, txt, v = S.vinnare, kvar = S.pos[1 - v].filter(function (x) { return x === MAL; }).length;
    if (lage === 'kotten') {
      if (v === 0) { rub = 'Du vann!'; txt = 'Alla dina pjäser kom i mål. Kotten hade ' + kvar + ' i mål.'; if (window.__sma) window.__sma('stjarna'); }
      else { rub = 'Kotten vann den här gången'; txt = 'Du hade ' + kvar + ' pjäser i mål. Vill du försöka igen?'; }
    } else { rub = namn[v] + ' vann!'; txt = 'Alla pjäser i mål.'; }
    setTimeout(function () {
      RAM.slut({ rubrik: rub, text: txt, knappar: [{ text: 'Spela igen', huvud: true, pa: function () { RAM.starta(lage); } }] });
    }, T ? 900 : 0);
  }

  /* ---------------- tutorial ---------------- */
  function fyll(arr, n, v) { arr = arr.slice(); while (arr.length < n) arr.push(v); return arr; }
  var LAR = [
    { p0: [], p1: [], rig: 2, mal: [0],
      text: 'Tryck på Kasta. Det är fyra tärningar med tre hörn. Varje vit spets är ett steg.',
      efterKast: 'Du fick 2. Tryck på dina pjäser vid start – en går in på brädet.',
      efter: 'Bra! Pjäsen går först på din rad, sedan längs mitten och sist tillbaka på din rad till mål.' },
    { p0: [2], p1: [], rig: 2, mal: [2],
      text: 'Rosetterna är lyckorutor. Kasta och flytta pjäsen till rosetten.',
      efterKast: 'Du fick 2. Tryck på pjäsen som lyser.',
      efter: 'Rosett! Där får du kasta igen. På rosetten i mitten kan ingen slå ut dig.' },
    { p0: [6], p1: [9], rig: 3, mal: [6],
      text: 'I mittraden kan man slå ut varandra. Kasta och landa på Kottens pjäs!',
      efterKast: 'Du fick 3. Flytta pjäsen som lyser.',
      efter: 'Pang! Kottens pjäs får börja om från start. Men akta dig – Kotten kan göra likadant.' },
    { p0: [13, 0], p1: [], rig: 2, mal: [13], hem: true,
      text: 'För att gå i mål behöver du exakt rätt antal. Pjäsen behöver 2 steg. Kasta!',
      efterKast: 'Du fick 2 – precis rätt. Flytta pjäsen i mål.',
      efter: 'I mål! Den som först får alla sina pjäser i mål vinner.' },
    { sist: true, text: 'Med fyra tärningar blir 2 vanligast: 6 kast av 16. 0 och 4 är ovanligast: 1 kast av 16 var.' }
  ];
  function larVisa(k) {
    var st = LAR[k];
    lar = { k: k, av: LAR.length, rig: st.rig, mal: st.mal, efterKast: st.efterKast, klar: function () {
      RAM.coach({ steg: k + 1, av: LAR.length, text: st.efter, knapp: 'Nästa', pa: function () { larVisa(k + 1); } });
      lar.vantar = true; fas = 'kasta'; uppdatera();
    } };
    if (st.sist) {
      lar.vantar = true;
      RAM.coach({ steg: k + 1, av: LAR.length, text: st.text, knapp: 'Spela mot Kotten', pa: function () { RAM.starta('kotten'); } });
      RAM.saga('Nu kan du spela!');
      uppdatera();
      return;
    }
    var n = S.n;
    S = nytt(n);
    S.pos[0] = fyll(st.p0, n, st.hem ? MAL : 0);
    S.pos[1] = fyll(st.p1, n, 0);
    kast = null; fas = 'kasta';
    RAM.coach({ steg: k + 1, av: LAR.length, text: st.text });
    RAM.saga('');
    uppdatera();
  }

  function start(l, nv, val) {
    gen++;
    lage = l; niva = nv; upptagen = false; lar = null; kast = null; fas = 'kasta'; rullar = false;
    S = nytt(Number(val.pjaser) === 3 ? 3 : 7);
    namn = lage === 'tva' ? ['Vit', 'Svart'] : ['Du', 'Kotten'];
    if (lage === 'lar') { larVisa(0); return; }
    RAM.saga(lage === 'kotten' ? 'Hej! Du har de ljusa pjäserna och börjar. Tryck på Kasta.' : 'Vit börjar. Turas om att kasta.');
    nasta();
  }

  document.getElementById('bord').addEventListener('click', function (e) {
    var g = e.target.closest('[data-fran]');
    if (g) valj(Number(g.getAttribute('data-fran')));
  });
  window.addEventListener('resize', function () { if (!document.getElementById('spel').hidden && !upptagen) uppdatera(); });

  RAM.init({
    id: 'urspelet',
    info: window.SPELINFO,
    val: [{ namn: 'pjaser', rubrik: 'Hur långt spel?', std: '7', alt: [['7', '7 pjäser', 'hela spelet'], ['3', '3 pjäser', 'kort spel']] }],
    start: start,
    avbryt: function () { gen++; upptagen = false; }
  });

  /* ---------------- test hook ---------------- */
  window.__ur = {
    start: function (l, nv, pjaser) {
      RAM.visa('spel'); RAM.coach(null); document.getElementById('slut').hidden = true;
      start(l || 'kotten', nv == null ? 0 : nv, { pjaser: pjaser || 7 });
      return this.state();
    },
    state: function () {
      return { lage: lage, niva: niva, pos: [S.pos[0].slice(), S.pos[1].slice()], tur: S.tur, kast: kast, fas: fas,
        slut: S.slut, vinnare: S.vinnare, lagliga: lagliga(), upptagen: upptagen,
        lar: lar ? { k: lar.k, mal: lar.mal, vantar: !!lar.vantar } : null, slutkort: !document.getElementById('slut').hidden,
        bubbla: document.getElementById('bubbla').textContent, errs: window.__errs.slice() };
    },
    kasta: function (n) { return kasta(n); },
    valj: function (fran) { return valj(fran); },
    snabb: function (on) { T = on ? 0 : 230; return T; },
    larNasta: function () { var b = document.querySelector('#coach button'); if (b && !b.hidden) b.click(); return this.state(); },
    motor: { nytt: function (n) { return nytt(Number(n) || 7); }, drag: drag, gor: gor, kottensVal: kottensVal,
      kastSlump: function () { var t = 0; for (var i = 0; i < 4; i++) t += Math.random() < 0.5 ? 1 : 0; return t; },
      pass: function (s) { var s2 = kopia(s); s2.tur = 1 - s.tur; return s2; } }
  };
})();
