/*
 * ==============================================================
 *  Piezas añadidas al construir la práctica «Ley de Ohm con polímetro»
 *  (mismo lenguaje que aparatos-ohm.js: 2 px = 1 mm, vista frontal, luz arriba a la izquierda).
 *  Necesitan LAB.ohmDefs(svg) y las piezas de aparatos-ohm.js.
 *
 *  LAB.bombillaOhm(p, {x, y, k, brillo, fundida, patas})   bombilla tubular de 6 V con casquillos y patillas
 *       (x, y) = centro; k = escala (1 en el banco, 5 en la lupa); brillo de 0 a 1
 *  LAB.colgadorOhm(p, {x, y, n, paso})                      listón de haya con n ganchos para los cables
 *  LAB.madejaOhm(p, {x, y, color, largo})                   cable colgado de un gancho, con sus dos clavijas apiladas
 *  LAB.repisaTecnicoOhm(p, {x, y, w, fusibles, quemadas})   repisa con la bandeja del técnico y lo estropeado a la vista
 *  LAB.humoOhm(p, {x, y, fuerza})                           hilos de humo (se animan con la clase CSS «humo»)
 *  LAB.rotuloSelectorOhm(p, {x, y, texto})                  etiqueta grande que sale al girar el selector
 * ==============================================================
 */
(function () {
  'use strict';
  var LAB = window.LAB = window.LAB || {};
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function f1(v) { return (+v).toFixed(1); }
  var COLC = { rojo: ['#c62f26', '#7d1710', '#ff9a8c'], negro: ['#22272c', '#060708', '#8b949b'], azul: ['#2a66b8', '#102f5c', '#9cc0f2'] };

  // ================= BOMBILLA TUBULAR 6 V · 100 mA =================
  LAB.bombillaOhm = function (p, o) {
    var x = o.x, y = o.y, k = o.k || 1, u = 2 * k, b = Math.max(0, Math.min(1, o.brillo || 0)), g = el('g', {}, p);
    var L = 13 * u, D = 5.2 * u, cap = 2.6 * u, pata = (o.patas == null ? 7 : o.patas) * u, dl = .6 * u;
    var x0 = x - L / 2, x1 = x + L / 2;
    // patillas
    [[x0 - pata, x0 + 1], [x1 - 1, x1 + pata]].forEach(function (s) { el('rect', { x: s[0], y: y - dl / 2, width: s[1] - s[0], height: dl, fill: 'url(#ohEstano)' }, g); });
    // halo de luz (por detrás y por delante del vidrio)
    if (b > .02 && !o.fundida) {
      el('ellipse', { cx: x, cy: y, rx: L * (.42 + .22 * b), ry: D * (.8 + .8 * b), fill: b > .6 ? '#fff0b8' : '#ffb347', opacity: f1(.25 + .5 * b), filter: 'url(#ohHalo)' }, g);
    }
    // ampolla de vidrio
    var gx0 = x0 + cap - .5 * k, gx1 = x1 - cap + .5 * k, r = D / 2;
    var d = 'M' + f1(gx0) + ' ' + f1(y - r * .78) + ' C' + f1(gx0 + r * .7) + ' ' + f1(y - r * 1.02) + ' ' + f1(gx1 - r * .7) + ' ' + f1(y - r * 1.02) + ' ' + f1(gx1) + ' ' + f1(y - r * .78) +
      ' V' + f1(y + r * .78) + ' C' + f1(gx1 - r * .7) + ' ' + f1(y + r * 1.02) + ' ' + f1(gx0 + r * .7) + ' ' + f1(y + r * 1.02) + ' ' + f1(gx0) + ' ' + f1(y + r * .78) + ' Z';
    el('path', { d: d, fill: o.fundida ? '#cfd3d2' : '#f2f7f9', opacity: o.fundida ? .8 : .5 }, g);
    if (b > .02 && !o.fundida) el('path', { d: d, fill: b > .6 ? '#fff6d0' : '#ffd08a', opacity: f1(.25 + .6 * b) }, g);
    if (o.fundida) el('ellipse', { cx: x + k, cy: y - r * .2, rx: L * .22, ry: r * .7, fill: '#3a3632', opacity: .55, filter: 'url(#ohBlur1)' }, g);
    // soportes y filamento en espiral
    var fx0 = x - L * .17, fx1 = x + L * .17, sw = Math.max(.6, .22 * k);
    el('path', { d: 'M' + f1(gx0) + ' ' + y + ' L' + f1(fx0) + ' ' + y + ' M' + f1(fx1) + ' ' + y + ' L' + f1(gx1) + ' ' + y, stroke: '#8a949b', 'stroke-width': sw * 1.3, fill: 'none' }, g);
    var n = 9, paso = (fx1 - fx0) / n, amp = r * .34, fd = 'M' + f1(fx0) + ' ' + y, i;
    var hasta = o.fundida ? 4 : n;
    for (i = 0; i < hasta; i++) fd += ' q' + f1(paso / 2) + ' ' + f1(i % 2 ? amp * 2 : -amp * 2) + ' ' + f1(paso) + ' 0';
    var colF = o.fundida ? '#4d4a46' : b < .05 ? '#6f6a63' : b < .3 ? '#d4561e' : b < .6 ? '#ff9a2e' : '#fff3c4';
    if (b > .05 && !o.fundida) el('path', { d: fd, fill: 'none', stroke: b > .6 ? '#ffd76a' : '#ff7a1a', 'stroke-width': sw * 4.5, opacity: f1(.35 + .4 * b), filter: 'url(#ohBlur1)', 'stroke-linecap': 'round' }, g);
    el('path', { d: fd, fill: 'none', stroke: colF, 'stroke-width': sw * 1.5, 'stroke-linecap': 'round' }, g);
    if (o.fundida) el('path', { d: 'M' + f1(fx1) + ' ' + y + ' l' + f1(-paso * 2.2) + ' ' + f1(amp * 1.4), fill: 'none', stroke: '#4d4a46', 'stroke-width': sw * 1.5, 'stroke-linecap': 'round' }, g);
    // brillos del vidrio
    el('path', { d: d, fill: 'url(#ohVidrioF)', opacity: .8 }, g);
    el('path', { d: d, fill: 'none', stroke: '#7f96a5', 'stroke-width': Math.max(.5, .12 * k), opacity: .85 }, g);
    if (k > 2) el('path', { d: 'M' + f1(gx0 + r * .6) + ' ' + f1(y - r * .62) + ' H' + f1(gx1 - r * .9), stroke: '#fff', 'stroke-width': .8 * k, opacity: .6, 'stroke-linecap': 'round' }, g);
    // casquillos de latón niquelado
    [x0, x1 - cap].forEach(function (cx, j) {
      el('rect', { x: cx, y: y - D * .43, width: cap, height: D * .86, rx: Math.max(.6, .35 * k), fill: 'url(#ohEstano)', stroke: '#5f6a72', 'stroke-width': Math.max(.4, .1 * k) }, g);
      el('rect', { x: cx + cap * .12, y: y - D * .34, width: cap * .76, height: D * .14, fill: '#fff', opacity: .55 }, g);
      if (k > 2) el('line', { x1: cx + (j ? cap * .25 : cap * .75), y1: y - D * .43, x2: cx + (j ? cap * .25 : cap * .75), y2: y + D * .43, stroke: '#4f5a62', 'stroke-width': .5 * k / 2, opacity: .6 }, g);
    });
    return g;
  };

  // ================= COLGADOR DE CABLES =================
  LAB.colgadorOhm = function (p, o) {
    var x = o.x, y = o.y, n = o.n || 5, paso = o.paso || 20, w = (n - 1) * paso + 28, g = el('g', {}, p), i;
    el('rect', { x: x - 14, y: y - 6, width: w, height: 14, rx: 2.5, fill: '#1d2c38', opacity: .13, filter: 'url(#ohMuro)', transform: 'translate(9 -3)' }, g);
    el('rect', { x: x - 14, y: y - 6, width: w, height: 14, rx: 2.5, fill: 'url(#ohHaya)', stroke: '#8a5f2e', 'stroke-width': .8 }, g);
    el('line', { x1: x - 13, y1: y - 4.5, x2: x - 14 + w - 2, y2: y - 4.5, stroke: '#f3dcb6', 'stroke-width': 1, opacity: .8 }, g);
    for (i = 0; i < n; i++) {
      var gx = x + i * paso;
      // gancho de acero visto de frente: la punta sobresale hacia nosotros
      el('ellipse', { cx: gx + 1.2, cy: y + 10.5, rx: 4.2, ry: 2.2, fill: '#1d2c38', opacity: .25, filter: 'url(#ohBlur1)' }, g);
      el('rect', { x: gx - 1.6, y: y - 1, width: 3.2, height: 9, rx: 1.4, fill: 'url(#ohAluV)', stroke: '#5f6b75', 'stroke-width': .5 }, g);
      el('circle', { cx: gx, cy: y + 8, r: 3.4, fill: 'url(#ohCromoR)', stroke: '#56616a', 'stroke-width': .6 }, g);
    }
    txt(g, x - 14 + w / 2, y - 12, i18n.t('CABLES'), { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, 'letter-spacing': 1.2, fill: '#3a4855' });
    return g;
  };

  // Cable doblado por la mitad y colgado del gancho; abajo, sus dos clavijas apiladas una en otra
  LAB.madejaOhm = function (p, o) {
    var x = o.x, y = o.y + 8, L = o.largo || 128, c = COLC[o.color || 'rojo'], g = el('g', {}, p);
    var yb = y + L;
    var d = 'M' + f1(x - 2.6) + ' ' + f1(yb - 8) + ' C' + f1(x - 7.5) + ' ' + f1(yb - 46) + ' ' + f1(x - 6.5) + ' ' + f1(y + 22) + ' ' + f1(x - 3.4) + ' ' + f1(y + 2) +
      ' C' + f1(x - 2.6) + ' ' + f1(y - 5.2) + ' ' + f1(x + 2.6) + ' ' + f1(y - 5.2) + ' ' + f1(x + 3.4) + ' ' + f1(y + 2) +
      ' C' + f1(x + 6.5) + ' ' + f1(y + 22) + ' ' + f1(x + 7.5) + ' ' + f1(yb - 46) + ' ' + f1(x + 2.6) + ' ' + f1(yb - 8);
    el('path', { d: d, fill: 'none', stroke: '#16202a', 'stroke-width': 6, opacity: .16, transform: 'translate(7 -2)', filter: 'url(#ohS2)', 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: c[1], 'stroke-width': 5.4, 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: c[0], 'stroke-width': 3.9, 'stroke-linecap': 'round' }, g);
    el('path', { d: d, fill: 'none', stroke: c[2], 'stroke-width': 1.1, opacity: .55, transform: 'translate(-.8 -.6)', 'stroke-linecap': 'round' }, g);
    LAB.clavijaOhm(g, { x: x, y: yb, color: o.color, apilada: o.color });
    return g;
  };

  // ================= REPISA Y BANDEJA DEL TÉCNICO =================
  LAB.repisaTecnicoOhm = function (p, o) {
    var x = o.x, y = o.y, w = o.w || 230, g = el('g', {}, p), i;
    el('rect', { x: x, y: y, width: w, height: 9, rx: 2, fill: '#1d2c38', opacity: .14, filter: 'url(#ohMuro)', transform: 'translate(9 -3)' }, g);
    // escuadras
    [x + 24, x + w - 24].forEach(function (ex, j) {
      el('path', { d: 'M' + ex + ' ' + (y + 9) + ' v15 h' + (j ? -15 : 15), fill: 'none', stroke: '#59656f', 'stroke-width': 4.2, 'stroke-linejoin': 'round' }, g);
      el('path', { d: 'M' + ex + ' ' + (y + 9) + ' v15 h' + (j ? -15 : 15), fill: 'none', stroke: '#aeb8c0', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, g);
    });
    // lo estropeado, a la vista sobre la tabla
    var n = Math.min(4, o.fusibles || 0);
    for (i = 0; i < n; i++) LAB.fusibleOhm(g, { x: x + 30 + i * 9, y: y - 5.2 - (i % 2) * 0, k: 1, fundido: true }).setAttribute('transform', 'rotate(' + (i * 7 - 6) + ' ' + (x + 30 + i * 9) + ' ' + (y - 5) + ')');
    var q = Math.min(3, o.quemadas || 0);
    for (i = 0; i < q; i++) LAB.resistenciaOhm(g, { x: x + 92 + i * 13, y: y - 3.2 - i * .8, k: 1, bandas: ['marron', 'negro', 'marron', 'oro'], patas: 5, quemada: true });
    // tabla de haya
    el('rect', { x: x, y: y, width: w, height: 9, rx: 2, fill: 'url(#ohHaya)', stroke: '#8a5f2e', 'stroke-width': .8 }, g);
    el('line', { x1: x + 2, y1: y + 1.3, x2: x + w - 2, y2: y + 1.3, stroke: '#f3dcb6', 'stroke-width': 1, opacity: .85 }, g);
    // bandeja de aluminio con etiqueta
    var bx = x + w - 122;
    el('ellipse', { cx: bx + 55, cy: y + .5, rx: 54, ry: 2, fill: '#18232c', opacity: .3, filter: 'url(#ohS2)' }, g);
    el('path', { d: 'M' + bx + ' ' + (y - 24) + ' h110 l-7 24 h-96 Z', fill: 'url(#ohAluV)', stroke: '#6f7b85', 'stroke-width': .9 }, g);
    el('path', { d: 'M' + (bx - 2) + ' ' + (y - 24) + ' h114', stroke: '#eef1f3', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M' + (bx - 2) + ' ' + (y - 22.6) + ' h114', stroke: '#6f7b85', 'stroke-width': .6 }, g);
    el('rect', { x: bx + 24, y: y - 18.5, width: 62, height: 14, rx: 2, fill: '#fbfaf3', stroke: '#c9c3a6', 'stroke-width': .6 }, g);
    txt(g, bx + 55, y - 8, i18n.t("TÉCNICO"), { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, 'letter-spacing': .6, fill: '#1c2a38' });
    return g;
  };

  // ================= HUMO =================
  LAB.humoOhm = function (p, o) {
    var x = o.x, y = o.y, g = el('g', { 'class': 'humo' }, p), i, n = o.fuerza > 1 ? 4 : 2;
    for (i = 0; i < n; i++) {
      var dx = (i - (n - 1) / 2) * 5;
      el('path', { d: 'M' + (x + dx) + ' ' + y + ' c-5 -9 5 -15 0 -24 s5 -15 -1 -25 s4 -13 1 -20', fill: 'none', stroke: '#4a535b', 'stroke-width': 3.4 + (i % 2), 'stroke-linecap': 'round', opacity: .7, filter: 'url(#ohBlur1)', style: 'animation-delay:' + (-i * .55) + 's' }, g);
    }
    return g;
  };

  // ================= ETIQUETA GRANDE DEL SELECTOR =================
  LAB.rotuloSelectorOhm = function (p, o) {
    var w = o.texto.length * 15.5 + 34, g = el('g', {}, p), x = o.x, y = o.y;
    el('rect', { x: x - w / 2 + 2, y: y - 22 + 3, width: w, height: 46, rx: 10, fill: '#0b141c', opacity: .3, filter: 'url(#ohS2)' }, g);
    el('rect', { x: x - w / 2, y: y - 22, width: w, height: 46, rx: 10, fill: '#14202b', stroke: '#fff', 'stroke-width': 2 }, g);
    el('path', { d: 'M' + (x - 9) + ' ' + (y + 23.5) + ' l9 10 l9 -10 Z', fill: '#14202b' }, g);
    txt(g, x, y + 10, o.texto, { 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 750, fill: '#fff' });
    return g;
  };
})();
