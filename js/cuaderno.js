// ============================================================
//  Práctica «Ley de Ohm con polímetro» · guion, cuaderno y vía de teclado
//  Guiada: el alumno escribe y el técnico revisa (valor leído, cálculo y unidad).
//  Libre: la misma hoja, pero aquí no se corrige (lo corrige el docente con la clave).
// ============================================================
(function () {
  'use strict';
  var O = window.OHM, st = O.st, _t = O._t, num = O.num, RES = window.RESISTENCIAS, CIR = window.CIRCUITO;
  function $(s) { return document.querySelector(s); }
  var col, cu, firma = '', firmaM = '';
  var COLOR = { negro: '#16181a', marron: '#6e3b1c', rojo: '#c9271f', naranja: '#ee7a12', amarillo: '#f3c81a', verde: '#25884a', azul: '#1f5fbf', violeta: '#7a3c9e', gris: '#8b9196', blanco: '#f3f2ec', oro: '#c9a234', plata: '#b5bec5' };
  var ORDEN = RES.CIFRA.concat(['oro', 'plata']);

  function nuevoCuaderno() {
    cu = { c: {}, hecho: {}, recta: null, rectaOk: false, guionAbierto: true, guionTocado: false, tecnico: null, grande: false, libre: {}, foco: null };
    firma = ''; firmaM = '';
  }
  function campo(id) { return cu.c[id] || (cu.c[id] = { v: '', ok: false }); }
  function leer(s) { s = String(s == null ? '' : s).trim().replace(/\s/g, '').replace(',', '.'); if (s === '' || isNaN(+s)) return null; return +s; }
  function val(id) { return leer(campo(id).v); }
  function aviso(tipo, s) { cu.tecnico = { tipo: tipo, s: s }; cu.avisoNuevo = true; }
  function bach() { return st.curso === 'bach'; }
  function libre() { return st.nivel === 'libre'; }
  function d() { return O.datos(st.res); }

  // ── Qué se está midiendo bien ahora mismo ──
  function modoAmpOk(E, AN) { var m = E.pol[AN.amp].modo; return AN.ampBorna === 'mA' ? (m === 'A20m' || m === 'A200m') : m === 'A10'; }
  function modoVoltOk(E, AN) { var m = E.pol[AN.volt].modo; return m === 'V2' || m === 'V20' || m === 'V200'; }
  function medida() {
    var E = O.E(), AN = O.AN(), L = O.LEC();
    if (!(E.fuente.on && AN.serie && AN.volt >= 0)) return null;
    if (!modoAmpOk(E, AN) || !modoVoltOk(E, AN)) return null;
    var a = L[AN.amp], v = L[AN.volt];
    if (a.valor == null || v.valor == null || a.valor <= 0 || v.valor <= 0) return null;
    return { V: v.valor, resV: v.res, I: a.valor, resI: a.res, enA: E.pol[AN.amp].modo === 'A10', modoI: E.pol[AN.amp].modo };
  }

  // ── Guion ──
  var PASOS = [
    ['Leer el código de colores', 'Pon tu resistencia en las pinzas y mira la lupa: cuatro bandas, la dorada a la derecha.'],
    ['Montar en serie con la fuente apagada', 'Fuente, amperímetro (bornas mA y COM) y resistencia, en un solo camino.'],
    ['Conectar el voltímetro en paralelo', 'Sus dos cables (VΩ y COM), a los dos extremos de la resistencia.'],
    ['Revisar selectores y bornas; encender', 'Empieza por la escala alta y baja. El mando orienta; el voltímetro mide.'],
    ['Tomar 5 medidas de V e I', 'Repartidas y sin pasar de 4 V: la resistencia es de 1/4 W.'],
    ['Calcular V / I y hacer la gráfica', 'Con I en amperios. La pendiente de la recta V–I es R.'],
    ['Comparar con el código de colores', 'Y, con la fuente apagada, medir R directamente en Ω.']
  ];
  function evaluar() {
    var E = O.E(), AN = O.AN(), h = cu.hecho, i, ok;
    h[1] = [0, 1, 2, 3].every(function (k) { return campo('b' + k).ok; }) && campo('nom').ok && campo('rmin').ok && campo('rmax').ok;
    if (h[1] && !h[2] && AN.serie && !E.fuente.on && E.porta === st.res) { h[2] = true; aviso('bien', _t('<b>Montaje en serie correcto:</b> la corriente solo tiene un camino y pasa entera por el polímetro {n}. Ahora el voltímetro, que va en paralelo.', { n: AN.amp + 1 })); }
    if (h[2] && !h[3] && AN.serie && AN.volt >= 0) { h[3] = true; aviso('bien', _t('<b>Voltímetro en paralelo.</b> Antes de encender, revisa el selector de cada polímetro: empieza por la escala alta.')); }
    if (h[3] && !h[4] && medida()) { h[4] = true; aviso('bien', _t('<b>Circuito midiendo.</b> El número del mando solo orienta: la tensión de verdad es la que marca el voltímetro. Toma cinco medidas sin pasar de 4 V.')); }
    ok = true; for (i = 0; i < 5; i++) ok = ok && campo('v' + i).ok && campo('i' + i).ok;
    h[5] = !!h[4] && ok;
    ok = true; for (i = 0; i < 5; i++) ok = ok && campo('r' + i).ok;
    h[6] = h[5] && ok && cu.rectaOk && campo('rf').ok && (!bach() || (campo('uv').ok && campo('ui').ok && campo('ur').ok));
    h[7] = h[6] && campo('dentro').ok && campo('ohm').ok;
  }
  function pasoActual() { for (var i = 1; i <= 7; i++) if (!cu.hecho[i]) return i - 1; return 7; }

  function pista() {
    var E = O.E(), AN = O.AN(), L = O.LEC(), a = pasoActual();
    if (libre()) return E.porta ? '' : _t('✋ Todo se arrastra: lleva tu resistencia de la ficha a las pinzas');
    if (a === 0) return E.porta !== st.res ? _t('✋ Lleva la resistencia {x} de su ficha a las pinzas', { x: st.res }) : _t('Lee las bandas en la lupa y apúntalas en el cuaderno');
    if (E.porta !== st.res) return _t('✋ Tu resistencia es la {x}: ponla en las pinzas', { x: st.res });
    if (a === 1) return E.fuente.on ? _t('✋ Apaga la fuente antes de montar') : _t('✋ Coge cables del colgador: de la fuente al polímetro (mA y COM) y a la resistencia');
    if (a === 2) return _t('✋ El otro polímetro, en paralelo: de VΩ y COM a los dos extremos de la resistencia');
    if (a === 3) {
      if (AN.serie && !modoAmpOk(E, AN)) return _t('✋ Gira el selector del polímetro {n} a A⎓ 200 mA', { n: AN.amp + 1 });
      if (AN.volt >= 0 && !modoVoltOk(E, AN)) return _t('✋ Gira el selector del polímetro {n} a V⎓ 20 V', { n: AN.volt + 1 });
      if (!E.fuente.on) return _t('✋ Toca el interruptor de la fuente para encenderla');
      return _t('✋ Gira el mando de la fuente poco a poco');
    }
    if (a === 4) return _t('✋ Gira el mando para cada medida y apunta V e I');
    if (a === 5) return _t('Calcula V / I con I en amperios y arrastra la recta de la gráfica');
    if (a === 6) return _t('✋ Apaga la fuente, pasa un polímetro a Ω y mide la resistencia');
    return '';
  }

  function htmlGuion() {
    var a = pasoActual(), pasos = PASOS.slice();
    if (bach()) pasos[5] = ['Calcular V / I, la gráfica y R ± u(R)', 'Con la incertidumbre del polímetro: ± (% de la lectura + dígitos).'];
    if (libre()) {
      if (O.E().fuente.on && !cu.guionTocado) cu.guionAbierto = false;   // al empezar a medir, el guion deja sitio a la hoja
      var cab0 = '<button class="cab" id="b-guion" aria-expanded="' + cu.guionAbierto + '"><h2>' + _t('Práctica libre') + '</h2><span class="nota">' + _t('7 pasos') + ' ' + (cu.guionAbierto ? '▴' : '▾') + '</span></button>';
      if (!cu.guionAbierto) return '<section class="hoja cerrada libre" id="hoja-guion">' + cab0 + '</section>';
      return '<section class="hoja libre" id="hoja-guion">' + cab0 +
        '<div class="obj">' + _t('<b>Objetivo:</b> comprobar que V / I es constante y medir el valor real de tu resistencia.') + '</div>' +
        '<ol class="proc">' + pasos.map(function (p, i) { return '<li><i>' + (i + 1) + '</i>' + _t(p[0]) + '</li>'; }).join('') + '</ol>' +
        '<p class="obj">' + _t('<b>Cómo se maneja:</b> todo se arrastra, como en el laboratorio: las clavijas de los cables, los selectores, el mando de la fuente y las resistencias. El interruptor se toca.') + '</p>' +
        '<p class="obj">' + _t('<b>Cuidado:</b> monta con la fuente apagada y no pases de 4 V. Lo que se funda o se queme queda anotado.') + '</p>' +
        '<p class="obj ultimo">' + _t('<b>Reto final:</b> cambia la resistencia por la bombilla de 6 V y repite las medidas. ¿Cumple la ley de Ohm?') + '</p></section>';
    }
    if (a >= 4 && !cu.guionTocado) cu.guionAbierto = false;
    var cab = '<button class="cab" id="b-guion" aria-expanded="' + cu.guionAbierto + '"><h2>' + _t('Guion de la práctica') + '</h2><span class="nota"' + (a >= 7 ? ' style="color:var(--bien);font-weight:650"' : '') + '>' + (a >= 7 ? _t('✓ 7 de 7') : _t('Paso {n} de 7', { n: a + 1 })) + ' ' + (cu.guionAbierto ? '▴' : '▾') + '</span></button>';
    if (!cu.guionAbierto) return '<section class="hoja cerrada" id="hoja-guion">' + cab + '</section>';
    return '<section class="hoja" id="hoja-guion">' + cab +
      '<div class="obj">' + _t('<b>Objetivo:</b> comprobar que V / I es constante y medir el valor real de la resistencia.') + '</div>' +
      '<ol class="proc">' + pasos.map(function (p, i) {
        return i < a ? '<li class="hecho"><i>✓</i>' + _t(p[0]) + '</li>' : i === a ? '<li class="ahora"><i>' + (i + 1) + '</i><div><b>' + _t(p[0]) + '</b><span>' + _t(p[1]) + '</span></div></li>' : '<li><i>' + (i + 1) + '</i>' + _t(p[0]) + '</li>';
      }).join('') + '</ol></section>';
  }

  // ── Piezas del cuaderno ──
  function caja(id, extra) {
    var c = campo(id), cls = 'caja' + (c.ok ? ' hecha' : c.rara ? ' rara' : '') + (extra ? ' ' + extra : '');
    return '<input class="' + cls + '" id="' + id + '" value="' + String(c.v).replace(/"/g, '') + '" inputmode="decimal" autocomplete="off"' + (c.ok ? ' readonly' : '') + ' aria-label="' + _t(ETIQ[id.replace(/\d/, '')] || id) + (/\d/.test(id) ? ' ' + (+id.slice(-1) + 1) : '') + '">';
  }
  var ETIQ = { nom: 'R según el código, en ohmios', rmin: 'R mínima', rmax: 'R máxima', v: 'V de la medida', i: 'I de la medida', r: 'V / I de la medida', rf: 'R, en ohmios', ohm: 'R con el óhmetro', uv: 'u(V)', ui: 'u(I)', ur: 'u(R)', lv: 'V de la medida', li: 'I de la medida', lr: 'V / I de la medida', lf: 'R' };
  function tic(ok) { return '<div class="tic">' + (ok ? '✓' : '') + '</div>'; }
  function selBanda(k) {
    var c = campo('b' + k);
    return '<select class="banda' + (c.ok ? ' hecha' : c.rara ? ' rara' : '') + '" id="b' + k + '" aria-label="' + _t('Banda {n}', { n: k + 1 }) + '"' + (c.ok ? ' disabled' : '') + ' style="border-left-color:' + (COLOR[c.v] || 'transparent') + '">' +
      '<option value="">' + _t('{n}.ª', { n: k + 1 }) + '</option>' + ORDEN.map(function (n) { return '<option value="' + n + '"' + (c.v === n ? ' selected' : '') + '>' + _t(RES.NOMBRE[n]) + '</option>'; }).join('') + '</select>';
  }
  function huellas() {
    var c = O.E().cont, h = '';
    if (c.fusibles) h += '<div class="huella"><span>' + _t('Fusibles fundidos en esta práctica') + '</span><b>' + c.fusibles + '</b></div>';
    if (c.quemadas) h += '<div class="huella"><span>' + _t('Resistencias quemadas') + '</span><b>' + c.quemadas + '</b></div>';
    if (c.bombillas) h += '<div class="huella"><span>' + _t('Bombillas fundidas') + '</span><b>' + c.bombillas + '</b></div>';
    if (c.tension) h += '<div class="huella"><span>' + _t('Cambios de montaje con la fuente encendida') + '</span><b>' + c.tension + '</b></div>';
    return h;
  }
  function htmlTecnico() { return cu.tecnico ? '<p class="tecnico ' + (cu.tecnico.tipo === 'bien' ? '' : cu.tecnico.tipo) + '" role="status">' + cu.tecnico.s + '</p>' : ''; }

  // ── Gráfica V–I (la hace el alumno: los puntos salen de su tabla y la recta la arrastra) ──
  var GW = 352, GH = 196, OX = 44, OY = 164, GT = 14, GR = 338;
  function escalas(pts) {
    var mi = 0, mv = 0; pts.forEach(function (p) { mi = Math.max(mi, p[1]); mv = Math.max(mv, p[0]); });
    var xs = [2, 5, 10, 20, 40, 50, 100, 200, 400, 2000], ys = [5, 8, 12, 20, 200], xm = 20, ym = 5, i;
    for (i = 0; i < xs.length; i++) if (xs[i] >= mi * 1.02) { xm = xs[i]; break; }
    for (i = 0; i < ys.length; i++) if (ys[i] >= mv * 1.05) { ym = ys[i]; break; }
    return { xm: xm, ym: ym, sx: (GR - OX) / xm, sy: (OY - GT) / ym };
  }
  function finRecta(R, e) {   // R en Ω; devuelve [I (mA), V] donde la recta sale de la gráfica
    var m = R / 1000, y = m * e.xm;
    return y <= e.ym ? [e.xm, y] : [e.ym / m, e.ym];
  }
  function htmlGrafica(pts, R, ok) {
    var e = escalas(pts), s, i, nx = e.xm % 4 === 0 ? 4 : 5, ny = e.ym === 5 ? 5 : 4;
    s = '<svg id="graf" viewBox="0 0 ' + GW + ' ' + GH + '" role="img" aria-label="' + _t('Gráfica de V frente a I') + '">';
    s += '<rect x="' + OX + '" y="' + GT + '" width="' + (GR - OX) + '" height="' + (OY - GT) + '" fill="#fff"/>';
    for (i = 0; i <= nx * 2; i++) { var x = OX + i * (GR - OX) / (nx * 2); s += '<line x1="' + x + '" y1="' + GT + '" x2="' + x + '" y2="' + OY + '" stroke="' + (i % 2 ? '#edf1f4' : '#dbe2e8') + '"/>'; if (i % 2 === 0) s += '<text x="' + x + '" y="' + (OY + 17) + '" font-size="15" text-anchor="middle" fill="#3a4855">' + num(e.xm * i / (nx * 2)) + '</text>'; }
    for (i = 0; i <= ny * 2; i++) { var y = OY - i * (OY - GT) / (ny * 2); s += '<line x1="' + OX + '" y1="' + y + '" x2="' + GR + '" y2="' + y + '" stroke="' + (i % 2 ? '#edf1f4' : '#dbe2e8') + '"/>'; if (i % 2 === 0) s += '<text x="' + (OX - 7) + '" y="' + (y + 5) + '" font-size="15" text-anchor="end" fill="#3a4855">' + num(e.ym * i / (ny * 2)) + '</text>'; }
    s += '<path d="M' + OX + ' ' + GT + ' V' + OY + ' H' + GR + '" fill="none" stroke="#3a4855" stroke-width="1.4"/>';
    var Rr = R || 1000 * e.ym / e.xm * 0.55, f = finRecta(Rr, e), fx = OX + f[0] * e.sx, fy = OY - f[1] * e.sy;
    s += '<line id="g-recta" x1="' + OX + '" y1="' + OY + '" x2="' + fx.toFixed(1) + '" y2="' + fy.toFixed(1) + '" stroke="' + (ok ? '#17663f' : '#005a80') + '" stroke-width="2.6"' + (R ? '' : ' stroke-dasharray="6 5" opacity=".55"') + '/>';
    pts.forEach(function (p) { var px = OX + p[1] * e.sx, py = OY - p[0] * e.sy; s += '<path d="M' + (px - 6) + ' ' + py + ' h12 M' + px + ' ' + (py - 6) + ' v12" stroke="#14202b" stroke-width="2.2" fill="none"/>'; });
    s += '<circle id="g-asa" cx="' + fx.toFixed(1) + '" cy="' + fy.toFixed(1) + '" r="8" fill="#fff" stroke="' + (ok ? '#17663f' : '#005a80') + '" stroke-width="2.6"/>';
    s += '<text x="' + (OX + 6) + '" y="' + (GT + 15) + '" font-size="15" font-weight="650" fill="#14202b">V (V)</text><text x="' + GR + '" y="' + (GH - 2) + '" font-size="15" font-weight="650" text-anchor="end" fill="#14202b">I (mA)</text>';
    s += '</svg>';
    return '<div class="graf' + (cu.grande ? ' grande' : '') + '" id="caja-graf">' + s + '<button class="bot amp" id="b-amp" title="' + _t('Ampliar la gráfica') + '" aria-label="' + _t('Ampliar la gráfica') + '">' + (cu.grande ? '✕' : '⤢') + '</button>' +
      '<p class="ayuda" id="pend">' + textoPendiente(R) + '</p></div>';
  }
  function textoPendiente(R) { return R ? _t('Pendiente de tu recta: <b>{r} Ω</b>', { r: num(R, R < 100 ? 1 : 0) }) : _t('Arrastra el punto azul hasta que la recta pase por tus medidas.'); }
  function puntosGuiada() { var p = [], i; for (i = 0; i < 5; i++) if (campo('v' + i).ok && campo('i' + i).ok) p.push([val('v' + i), val('i' + i)]); return p; }
  function mediaR() { var s = 0, i; for (i = 0; i < 5; i++) s += val('v' + i) / (val('i' + i) / 1000); return s / 5; }

  // ── Cuaderno de la Guiada ──
  function htmlCuaderno() {
    var a = pasoActual(), R = d(), h, i;
    h = '<section class="hoja crece" id="hoja-cuaderno"><div class="cab"><h2>' + _t('Cuaderno') + '</h2><span class="nota">' + (a >= 1 ? O.nombreComp(st.res) : _t('Tú escribes; el técnico revisa')) + '</span></div>';
    h += htmlTecnico() + '<div class="scroll">' + huellas();
    if (a < 5) {
      h += '<div class="fila-b"><div><b>' + _t('Bandas') + '</b> <span>' + _t('de izquierda a derecha') + '</span></div><div class="bandas">' + [0, 1, 2, 3].map(selBanda).join('') + '</div></div>';
      h += '<div class="fila"><div class="mag"><b>R</b> <span>' + _t('según el código') + '</span></div>' + caja('nom') + '<div class="inc">± ' + R.tol + ' % Ω</div>' + tic(campo('nom').ok) + '</div>';
      h += '<div class="fila2"><div><b>R</b> <span>' + _t('entre') + '</span></div><div class="entre">' + caja('rmin') + ' <span>' + _t('y') + '</span> ' + caja('rmax') + ' Ω</div>' + tic(campo('rmin').ok && campo('rmax').ok) + '</div>';
    } else {
      h += '<div class="fila2"><div><b>' + _t('Código') + '</b> <span>' + R.nom + ' Ω ± ' + R.tol + ' % · ' + _t('entre {a} y {b} Ω', { a: num(val('rmin')), b: num(val('rmax')) }) + '</span></div><span class="chips">' + R.bandas.map(function (c) { return '<i style="background:' + COLOR[c] + '"></i>'; }).join('') + '</span>' + tic(true) + '</div>';
    }
    if (cu.hecho[1]) {
      h += '<table class="t4"><tr><th>' + _t('Medida') + '</th><th>V <small>(V)</small></th><th>I <small>(mA)</small></th><th>V / I <small>(Ω)</small></th></tr>';
      for (i = 0; i < 5; i++) h += '<tr><td>' + (i + 1) + '</td><td>' + caja('v' + i) + '</td><td>' + caja('i' + i) + '</td><td>' + (cu.hecho[5] ? caja('r' + i) : '') + '</td></tr>';
      h += '</table>';
    }
    if (cu.hecho[5]) {
      h += htmlGrafica(puntosGuiada(), cu.recta, cu.rectaOk);
      h += '<div class="fila"><div class="mag"><b>R</b> <span>' + _t('pendiente') + '</span></div>' + caja('rf') + '<div class="inc">Ω</div>' + tic(campo('rf').ok) + '</div>';
      if (bach() && campo('rf').ok) {
        h += '<p class="pliego">' + _t('<b>Pliego del polímetro:</b> V⎓ ± (0,5 % + 2 díg.) · A⎓ ± (1,2 % + 2 díg.). Halla la incertidumbre de la medida 5.') + '</p>';
        h += '<div class="fila"><div class="mag"><b>u(V)</b></div>' + caja('uv') + '<div class="inc">V</div>' + tic(campo('uv').ok) + '</div>';
        h += '<div class="fila"><div class="mag"><b>u(I)</b></div>' + caja('ui') + '<div class="inc">mA</div>' + tic(campo('ui').ok) + '</div>';
        h += '<div class="fila"><div class="mag"><b>u(R)</b> <span>' + _t('suma en cuadratura') + '</span></div>' + caja('ur') + '<div class="inc">Ω</div>' + tic(campo('ur').ok) + '</div>';
      }
    }
    if (cu.hecho[6]) {
      var cd = campo('dentro');
      h += '<div class="fila2"><div><b>' + _t('¿Cabe en la tolerancia?') + '</b></div><select class="caja ancha' + (cd.ok ? ' hecha' : '') + '" id="dentro"' + (cd.ok ? ' disabled' : '') + ' aria-label="' + _t('¿Cabe en la tolerancia?') + '"><option value="">…</option><option value="si"' + (cd.v === 'si' ? ' selected' : '') + '>' + _t('Sí') + '</option><option value="no"' + (cd.v === 'no' ? ' selected' : '') + '>' + _t('No') + '</option></select>' + tic(cd.ok) + '</div>';
      h += '<div class="fila"><div class="mag"><b>R</b> <span>' + _t('con el óhmetro') + '</span></div>' + caja('ohm') + '<div class="inc">Ω</div>' + tic(campo('ohm').ok) + '</div>';
    }
    if (cu.hecho[7]) {
      var rf = val('rf');
      h += '<div class="res"><b>R = ' + num(rf) + (bach() ? ' ± ' + num(val('ur')) : '') + ' Ω</b> · ' + _t('el código dice {n} Ω ± {t} %: {s}.', { n: R.nom, t: R.tol, s: campo('dentro').v === 'si' ? _t('dentro de la tolerancia') : _t('fuera de la tolerancia') }) + '</div>';
      h += '<div class="fia">' + _t('<b>La ley de Ohm no es el número:</b> es que V / I te ha salido igual con 1 V que con 4 V. El óhmetro da el número; tus cinco medidas dan la ley.') + '</div>';
    }
    h += '</div><div class="pie"><span class="nota">' + notaPie(a) + '</span>' + (cu.hecho[5] ? '<button class="bot" id="b-csv">' + _t('⤓ Exportar CSV') + '</button>' : '') + '</div></section>';
    return h;
  }
  function notaPie(a) {
    if (a === 0) return _t('La banda dorada o plateada es la 4.ª');
    if (a < 3) return _t('El técnico revisa el montaje antes de encender');
    if (a === 3) return _t('El mando orienta; el voltímetro mide');
    if (a === 4) return _t('Apunta lo que marcan los polímetros');
    if (a === 5) return _t('R = V / I, con I en amperios');
    if (a === 6) return _t('Óhmetro: siempre sin tensión');
    return _t('Práctica terminada');
  }

  // ── Hoja de la Libre (no se corrige) ──
  function claveLibre() { var p = O.E().porta; return p || st.res; }
  function hojaLibre() { var k = claveLibre(); return cu.libre[k] || (cu.libre[k] = { f: [0, 1, 2, 3, 4].map(function () { return { v: '', i: '', r: '' }; }), R: '', recta: null }); }
  function puntosLibre() { return hojaLibre().f.map(function (f) { return [leer(f.v), leer(f.i)]; }).filter(function (p) { return p[0] != null && p[1] != null && p[0] >= 0 && p[1] >= 0; }); }
  function htmlHoja() {
    var k = claveLibre(), H = hojaLibre(), h, i, pts = puntosLibre();
    function cj(id, v) { return '<input class="caja" id="' + id + '" value="' + String(v).replace(/"/g, '') + '" inputmode="decimal" autocomplete="off" aria-label="' + _t(ETIQ[id.slice(0, 2)]) + ' ' + (+id.slice(2) + 1 || '') + '">'; }
    h = '<section class="hoja crece" id="hoja-cuaderno"><div class="cab"><h2>' + _t('Tu hoja') + '</h2><span class="nota">' + O.nombreComp(k) + ' · ' + _t('aquí no se corrige') + '</span></div>';
    h += htmlTecnico() + '<div class="scroll">' + huellas();
    h += '<table class="t4"><tr><th>' + _t('Medida') + '</th><th>V <small>(V)</small></th><th>I <small>(mA)</small></th><th>V / I <small>(Ω)</small></th></tr>';
    for (i = 0; i < 5; i++) h += '<tr><td>' + (i + 1) + '</td><td>' + cj('lv' + i, H.f[i].v) + '</td><td>' + cj('li' + i, H.f[i].i) + '</td><td>' + cj('lr' + i, H.f[i].r) + '</td></tr>';
    h += '</table>';
    if (pts.length >= 2) h += htmlGrafica(pts, H.recta, false);
    else h += '<p class="obj">' + _t('Con dos medidas apuntadas aparece aquí tu gráfica V–I.') + '</p>';
    h += '<div class="fila"><div class="mag"><b>R</b> <span>' + (k === 'L' ? _t('¿tiene un solo valor?') : _t('de tu resistencia')) + '</span></div><input class="caja" id="lf" value="' + String(H.R).replace(/"/g, '') + '" inputmode="decimal" autocomplete="off" aria-label="R"><div class="inc">Ω</div><div class="tic"></div></div>';
    h += '<p class="obj">' + _t('Entrega el CSV o copia la tabla en tu guion en papel: lo corrige tu profesor o profesora con la clave de las resistencias.') + '</p>';
    h += '</div><div class="pie"><span class="nota">' + (k === 'L' ? _t('Bombilla: hasta 6 V') : _t('Sin pasar de 4 V')) + '</span><button class="bot" id="b-csv">' + _t('⤓ Exportar CSV') + '</button></div></section>';
    return h;
  }

  // ── Revisión del técnico (Guiada) ──
  function cerca(x, y, tol) { return x != null && Math.abs(x - y) <= tol + 1e-9; }
  function validar(id, v) {
    var c = campo(id), R = d(), x = leer(v), n = /\d$/.test(id) && !/^b/.test(id) ? +id.slice(-1) : -1, base = id.replace(/\d$/, ''), m, i;
    c.v = v; c.rara = false;
    function bien(s) { c.ok = true; aviso('bien', s); }
    function mal(s) { c.rara = true; aviso('mal', s); }
    if (/^b\d$/.test(id)) {
      var k = +id.charAt(1);
      if (!v) return;
      if (O.E().porta !== st.res) return mal(_t('Pon antes tu resistencia en las pinzas para verla en la lupa.'));
      if (v === R.bandas[k]) {
        c.ok = true;
        if ([0, 1, 2, 3].every(function (j) { return campo('b' + j).ok; })) aviso('bien', _t('Bandas bien leídas. Ahora el valor: 1.ª cifra, 2.ª cifra y multiplicador.'));
        else cu.tecnico = null;
      } else if (R.bandas.indexOf(v) >= 0 && k < 3) mal(_t('Ese color está en la resistencia, pero no en ese lugar. Empieza por el extremo contrario a la banda dorada.'));
      else mal(_t('Mira otra vez la banda {n} en la lupa y compárala con el cartel.', { n: k + 1 }));
      return;
    }
    if (x == null) { if (String(v).trim() !== '') mal(_t('Escribe solo el número, con coma decimal.')); return; }
    if (id === 'nom') {
      if (![0, 1, 2].every(function (j) { return campo('b' + j).ok; })) return mal(_t('Primero apunta las bandas.'));
      if (x === R.nom) bien(_t('{n} Ω. Con ± {t} %, ¿entre qué dos valores puede estar de verdad?', { n: R.nom, t: R.tol }));
      else if (x === R.nom / 10 || x === R.nom * 10) mal(_t('Revisa el multiplicador: la 3.ª banda dice por cuánto se multiplican las dos primeras cifras.'));
      else mal(_t('No sale eso: 1.ª cifra, 2.ª cifra y, con la 3.ª banda, el multiplicador.'));
    } else if (id === 'rmin' || id === 'rmax') {
      if (!campo('nom').ok) return mal(_t('Primero el valor según el código.'));
      var esp = R.nom * (1 + (id === 'rmin' ? -1 : 1) * R.tol / 100);
      if (cerca(x, esp, 0.51)) bien(id === 'rmin' ? _t('Bien: {n} − {t} %.', { n: R.nom, t: R.tol }) : _t('Bien: {n} + {t} %. Si tu medida cae en ese intervalo, la resistencia cumple.', { n: R.nom, t: R.tol }));
      else mal(_t('El {t} % de {n} Ω son {x} Ω: réstalos para el mínimo y súmalos para el máximo.', { t: R.tol, n: R.nom, x: num(R.nom * R.tol / 100) }));
    } else if (base === 'v') {
      m = medida();
      if (!m) return mal(_t('Ahora mismo no hay una medida válida: revisa el montaje, los selectores y que la fuente esté encendida.'));
      if (!cerca(x, m.V, m.resV / 2)) return mal(_t('Eso no es lo que marca ahora el voltímetro. Léelo otra vez, con todas sus cifras.'));
      if (m.V > 4.05) return mal(_t('Te has pasado de 4 V. La resistencia es de 1/4 W: baja el mando y mide otra vez.'));
      if (m.V < 0.3) return mal(_t('Es una tensión muy pequeña para medirla bien: sube un poco el mando.'));
      for (i = 0; i < 5; i++) if (i !== n && campo('v' + i).ok && Math.abs(val('v' + i) - m.V) < 0.25) return mal(_t('Esa medida está muy cerca de la {n}. Reparte las cinco entre 0,5 y 4 V.', { n: i + 1 }));
      c.ok = true; c.medida = m; cu.tecnico = null;
      if (!campo('i' + n).ok) aviso('bien', _t('Anotado. Sin tocar el mando, apunta lo que marca el amperímetro.'));
    } else if (base === 'i') {
      m = medida();
      if (!campo('v' + n).ok) return mal(_t('Apunta primero la tensión de esa medida.'));
      if (!m) return mal(_t('Ahora mismo no hay una medida válida: revisa el montaje, los selectores y que la fuente esté encendida.'));
      if (Math.abs(m.V - val('v' + n)) > 2 * m.resV) return mal(_t('Has movido el mando desde que apuntaste V = {v} V. Vuelve a dejarlo ahí o repite la medida entera.', { v: num(val('v' + n), 2) }));
      if (m.enA) return mal(_t('El amperímetro está en la escala de 10 A y apenas tiene cifras. Usa la borna mA y la escala de 200 mA.'));
      if (!cerca(x, m.I, m.resI / 2)) return mal(cerca(x * 1000, m.I, m.resI / 2) ? _t('La columna va en miliamperios: escribe lo que marca el polímetro, sin pasarlo a amperios.') : _t('Eso no es lo que marca ahora el amperímetro. Léelo otra vez, con todas sus cifras.'));
      c.ok = true;
      var hechas = 0; for (i = 0; i < 5; i++) if (campo('i' + i).ok) hechas++;
      if (m.modoI === 'A200m' && m.I < 19.5) aviso('info', _t('Anotado. En la escala de 20 mA esa lectura tendría un decimal más: cuanto más ajustada la escala, más cifras.'));
      else aviso('bien', hechas === 5 ? _t('Cinco medidas. Ahora calcula V / I en cada fila: recuerda pasar los mA a A.') : _t('Medida {n} anotada. Gira el mando para la siguiente.', { n: hechas }));
    } else if (base === 'r') {
      var e = val('v' + n) / (val('i' + n) / 1000);
      if (cerca(x, e, Math.max(0.6, 0.006 * e))) { c.ok = true; var todas = [0, 1, 2, 3, 4].every(function (j) { return campo('r' + j).ok; }); aviso('bien', todas ? _t('Las cinco salen casi iguales: V / I es constante. Ahora arrastra la recta de la gráfica.') : _t('Bien: {v} V / {i} A.', { v: num(val('v' + n), 2), i: num(val('i' + n) / 1000, 5) })); }
      else if (cerca(x * 1000, e, Math.max(0.6, 0.006 * e))) mal(_t('Has dividido entre miliamperios. Pasa la intensidad a amperios: {i} mA = {a} A.', { i: num(val('i' + n)), a: num(val('i' + n) / 1000, 5) }));
      else mal(_t('Repasa la división de la medida {n}: V en voltios entre I en amperios.', { n: n + 1 }));
    } else if (id === 'rf') {
      if (!cu.rectaOk) return mal(_t('Antes ajusta la recta de la gráfica a tus cinco puntos.'));
      var mr = mediaR();
      if (cerca(x, mr, 0.015 * mr)) bien(bach() ? _t('Bien. Ahora su incertidumbre, con el pliego del polímetro.') : _t('Bien: la pendiente de la recta V–I es la resistencia.'));
      else mal(_t('La pendiente de tu recta es R: debe parecerse a los V / I de la tabla.'));
    } else if (id === 'uv' || id === 'ui' || id === 'ur') {
      var V5 = val('v4'), I5 = val('i4'), mm = campo('v4').medida || { resV: 0.01, resI: 0.01 };
      var uV = 0.005 * V5 + 2 * mm.resV, uI = 0.012 * I5 + 2 * mm.resI, uR = mediaR() * Math.sqrt(Math.pow(uV / V5, 2) + Math.pow(uI / I5, 2));
      var esp2 = id === 'uv' ? uV : id === 'ui' ? uI : uR;
      if (cerca(x, esp2, Math.max(0.15 * esp2, id === 'ur' ? 0.5 : 0.005))) bien(id === 'ur' ? _t('Bien. Con una cifra significativa en la incertidumbre es suficiente.') : _t('Bien: el tanto por ciento de la lectura más dos dígitos de la última cifra.'));
      else mal(id === 'uv' ? _t('u(V) = 0,5 % de {v} V más 2 dígitos ({r} V cada uno).', { v: num(V5, 2), r: num(mm.resV) }) : id === 'ui' ? _t('u(I) = 1,2 % de {i} mA más 2 dígitos ({r} mA cada uno).', { i: num(I5), r: num(mm.resI) }) : _t('u(R) / R = raíz de [u(V) / V]² + [u(I) / I]².'));
    } else if (id === 'ohm') {
      var E = O.E(), L = O.LEC(), hay = false;
      for (i = 0; i < 2; i++) {
        var mo = E.pol[i].modo; if (mo.charAt(0) !== 'O') continue; hay = true;
        if (L[i].absurda) return mal(_t('<b>El óhmetro no vale con la fuente encendida.</b> Mide con su propia pila: si el circuito tiene tensión, marca cualquier cosa. Apaga la fuente y mide otra vez.'));
        if (L[i].rebose) return mal(E.pila[E.pol[i].id + 'VO'].length && E.pila[E.pol[i].id + 'COM'].length ? _t('El «1» a la izquierda es rebose: esa escala de Ω se queda corta. Sube a la siguiente.') : _t('El óhmetro marca «1» porque no tiene nada entre sus puntas: cables en VΩ y COM, a los dos extremos de la resistencia.'));
        var kk = mo === 'O200' ? 1 : 1000;
        if (cerca(x, L[i].valor * kk, L[i].res * kk / 2)) return bien(_t('Coincide con tu V / I. El óhmetro da el número de una vez; tus medidas, además, demuestran que no cambia con la tensión.'));
      }
      mal(hay ? _t('Eso no es lo que marca el óhmetro. Si la escala está en kΩ, pásalo a ohmios.') : _t('Gira el selector de un polímetro a la zona Ω (verde), con los cables en VΩ y COM y la fuente apagada.'));
    }
  }
  function validarDentro(v) {
    var c = campo('dentro'), rf = val('rf'), es = rf >= val('rmin') && rf <= val('rmax') ? 'si' : 'no';
    c.v = v; if (!v) return;
    if (v === es) { c.ok = true; aviso('bien', _t('Eso es: {r} Ω está entre {a} y {b} Ω. Para terminar, mídela directamente con el óhmetro.', { r: num(rf), a: num(val('rmin')), b: num(val('rmax')) })); }
    else aviso('mal', _t('Compara tu R = {r} Ω con el intervalo del código: entre {a} y {b} Ω.', { r: num(rf), a: num(val('rmin')), b: num(val('rmax')) }));
  }
  function comprobarRecta() {
    var mr = mediaR();
    cu.rectaOk = Math.abs(cu.recta - mr) <= 0.02 * mr;
    if (cu.rectaOk) aviso('bien', _t('La recta pasa por el origen y por tus puntos. Su pendiente es R: escríbela.'));
    else aviso('mal', _t('La recta aún no pasa por tus cinco puntos. Arrastra el punto azul.'));
  }

  // ── Pintar la columna y enlazar ──
  function pintarCol() {
    var act = document.activeElement, idFoco = act && col.contains(act) ? act.id : null, sc = col.querySelector('.scroll'), st0 = sc ? sc.scrollTop : 0;
    col.innerHTML = htmlGuion() + (libre() ? htmlHoja() : htmlCuaderno());
    enlazar();
    sc = col.querySelector('.scroll'); if (sc) sc.scrollTop = st0;
    var quiero = cu.foco || idFoco; cu.foco = null;
    if (quiero) { var e = document.getElementById(quiero); if (e && !e.readOnly && !e.disabled) { e.focus(); if (e.select && e.tagName === 'INPUT') { try { e.setSelectionRange(e.value.length, e.value.length); } catch (x) {} } } }
  }
  function siguienteVacio(id) {
    var ins = Array.prototype.slice.call(col.querySelectorAll('input.caja, select.banda, select.caja')), k = ins.findIndex(function (e) { return e.id === id; }), j;
    for (j = k + 1; j < ins.length; j++) if (!ins[j].readOnly && !ins[j].disabled && !ins[j].value) return ins[j].id;
    return null;
  }
  function enlazar() {
    var b;
    if ((b = $('#b-guion'))) b.onclick = function () { cu.guionAbierto = !cu.guionAbierto; cu.guionTocado = true; pintarCol(); };
    col.querySelectorAll('select.banda').forEach(function (s) { s.onchange = function () { validar(s.id, s.value); despues(s.id); }; });
    if ((b = $('#dentro'))) b.onchange = function () { validarDentro(this.value); despues('dentro'); };
    col.querySelectorAll('input.caja').forEach(function (inp) {
      if (libre()) {
        inp.oninput = function () { var H = hojaLibre(), id = inp.id; if (id === 'lf') H.R = inp.value; else H.f[+id.slice(2)][{ lv: 'v', li: 'i', lr: 'r' }[id.slice(0, 2)]] = inp.value; };
        // se repinta cuando el foco ya ha llegado a la casilla siguiente, para no perderlo
        inp.onchange = function () { if (/^l[vi]/.test(inp.id)) setTimeout(function () { firma = ''; alCambiar(); }, 0); };
        inp.onkeydown = function (ev) { if (ev.key === 'Enter') { var n = siguienteVacio(inp.id); inp.blur(); if (n) { var e = document.getElementById(n); if (e) e.focus(); } } };
        return;
      }
      if (inp.readOnly) return;
      inp.oninput = function () { campo(inp.id).v = inp.value; };
      // Intro revisa siempre (aunque el número no haya cambiado: puede haber cambiado el banco); al salir, solo si se ha escrito algo nuevo
      inp.onchange = function () { validar(inp.id, inp.value); setTimeout(function () { despues(inp.id, true); }, 0); };
      inp.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); inp.onchange = null; validar(inp.id, inp.value); despues(inp.id); } };
    });
    if ((b = $('#b-csv'))) b.onclick = exportarCSV;
    if ((b = $('#b-amp'))) b.onclick = function () { cu.grande = !cu.grande; pintarCol(); };
    var g = $('#graf'); if (g) enlazarGrafica(g);
  }
  function despues(id, alSalir) {
    evaluar();
    var c = campo(id), act = document.activeElement;
    firma = ''; pintarTodo();
    // si ha salido de la casilla hacia otra, se respeta adónde ha ido
    if (alSalir && act && act !== document.body && col.contains(document.activeElement)) return;
    if (c.ok) { var n = siguienteVacio(id); if (n) { var e = document.getElementById(n); if (e) e.focus(); } }
  }
  function enlazarGrafica(g) {
    var pts = libre() ? puntosLibre() : puntosGuiada(), e = escalas(pts), dentro = false;
    function mover(ev) {
      var m = g.getScreenCTM().inverse(), p = g.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; p = p.matrixTransform(m);
      var I = (p.x - OX) / e.sx, V = (OY - p.y) / e.sy;
      if (I < e.xm * 0.03 || V <= 0) return;
      var R = 1000 * V / I, f = finRecta(R, e), fx = OX + f[0] * e.sx, fy = OY - f[1] * e.sy;
      if (libre()) hojaLibre().recta = R; else { cu.recta = R; cu.rectaOk = false; }
      var l = $('#g-recta'), a = $('#g-asa');
      l.setAttribute('x2', fx.toFixed(1)); l.setAttribute('y2', fy.toFixed(1)); l.removeAttribute('stroke-dasharray'); l.setAttribute('opacity', 1); l.setAttribute('stroke', '#005a80');
      a.setAttribute('cx', fx.toFixed(1)); a.setAttribute('cy', fy.toFixed(1)); a.setAttribute('stroke', '#005a80');
      $('#pend').innerHTML = textoPendiente(R);
    }
    g.onpointerdown = function (ev) { dentro = true; try { g.setPointerCapture(ev.pointerId); } catch (x) {} mover(ev); ev.preventDefault(); };
    g.onpointermove = function (ev) { if (dentro) mover(ev); };
    g.onpointerup = g.onpointercancel = function () {
      if (!dentro) return; dentro = false;
      if (!libre() && cu.recta && !campo('rf').ok) { comprobarRecta(); evaluar(); firma = ''; pintarTodo(); }
    };
  }

  function exportarCSV() {
    var E = O.E(), filas = [], i, k = libre() ? claveLibre() : st.res;
    filas.push([i18n.t("Práctica"), i18n.t("Ley de Ohm con polímetro")]); filas.push([i18n.t("Nivel"), libre() ? i18n.t("Libre") : i18n.t("Guiada")]); filas.push([i18n.t("Componente"), O.nombreComp(k)]);
    filas.push([]); filas.push([i18n.t("Medida"), 'V (V)', 'I (mA)', 'V / I (Ω)']);
    if (libre()) { var H = hojaLibre(); H.f.forEach(function (f, j) { filas.push([j + 1, f.v, f.i, f.r]); }); filas.push([]); filas.push(['R (Ω)', H.R]); if (H.recta) filas.push([i18n.t("Pendiente de la recta (Ω)"), num(H.recta, 1)]); }
    else {
      for (i = 0; i < 5; i++) filas.push([i + 1, campo('v' + i).v, campo('i' + i).v, campo('r' + i).v]);
      filas.push([]); filas.push([i18n.t("R según el código (Ω)"), campo('nom').v, '± ' + d().tol + ' %']); filas.push(['R (Ω)', campo('rf').v, bach() ? '± ' + campo('ur').v : '']); filas.push([i18n.t("R con el óhmetro (Ω)"), campo('ohm').v]);
    }
    filas.push([]); filas.push([i18n.t("Informe para el docente")]);
    filas.push([i18n.t("Fusibles fundidos"), E.cont.fusibles]); filas.push([i18n.t("Resistencias quemadas"), E.cont.quemadas]); filas.push([i18n.t("Bombillas fundidas"), E.cont.bombillas]); filas.push([i18n.t("Cambios de montaje con la fuente encendida"), E.cont.tension]);
    var csv = '﻿' + filas.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'ohm-' + String(k).toLowerCase() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  // ── Vía de teclado: mandos que solo se ven al recibir el foco ──
  function pintarMandos() {
    var E = O.E(), caja = $('#mandos'), h = '', i, ids = O.fichasIds();
    var f = [E.fuente.on, E.pol[0].fusible, E.pol[1].fusible, E.porta, ids.join(), E.cables.map(function (c) { return c.e.map(function (e) { return e.en === 'borna' ? e.borna : e.en; }).join('-'); }).join(), ids.map(function (id) { var c = O.estadoComp(id); return c.quemada || c.fundida ? 1 : 0; }).join('')].join('|');
    if (f === firmaM) return; firmaM = f;
    var act = document.activeElement, idFoco = act && caja.contains(act) ? act.id : null;
    h += '<p><b>' + _t('Mandos de teclado') + '</b></p>';
    h += '<div><button class="bot" id="k-on">' + (E.fuente.on ? _t('Apagar la fuente') : _t('Encender la fuente')) + '</button><button class="bot" id="k-menos">' + _t('− tensión') + '</button><button class="bot" id="k-mas">' + _t('+ tensión') + '</button></div>';
    for (i = 0; i < 2; i++) h += '<div><span>' + _t('Polímetro {n}', { n: i + 1 }) + '</span><button class="bot" id="k-s' + i + 'a" aria-label="' + _t('Selector del polímetro {n}, posición anterior', { n: i + 1 }) + '">◀</button><button class="bot" id="k-s' + i + 'b" aria-label="' + _t('Selector del polímetro {n}, posición siguiente', { n: i + 1 }) + '">▶</button>' + (E.pol[i].fusible ? '' : '<button class="bot" id="k-t' + i + '">' + _t('Llevar al técnico') + '</button>') + '</div>';
    h += '<div><label for="k-comp">' + _t('En las pinzas') + '</label><select id="k-comp"><option value="">' + _t('nada') + '</option>' + ids.map(function (id) { return '<option value="' + id + '"' + (E.porta === id ? ' selected' : '') + '>' + O.nombreComp(id) + '</option>'; }).join('') + '</select>';
    ids.forEach(function (id) { var c = O.estadoComp(id); if (c.quemada || c.fundida) h += '<button class="bot" id="k-r' + id + '">' + _t('Cambiar {c} en el técnico', { c: O.nombreComp(id) }) + '</button>'; });
    h += '</div>';
    E.cables.forEach(function (c, ci) {
      h += '<div><span>' + _t('Cable {n} ({c})', { n: ci + 1, c: _t(c.color) }) + '</span>';
      [0, 1].forEach(function (ei) {
        var e = c.e[ei];
        h += '<select id="k-c' + ci + ei + '" aria-label="' + _t('Cable {n}, extremo {e}', { n: ci + 1, e: ei + 1 }) + '"><option value="rack">' + (e.en === 'suelo' ? _t('suelto (colgar)') : _t('colgado')) + '</option>' + CIR.BORNAS.map(function (b) { return '<option value="' + b + '"' + (e.en === 'borna' && e.borna === b ? ' selected' : '') + '>' + _t(O.NOMBRE_BORNA[b]) + '</option>'; }).join('') + '</select>';
      });
      h += '</div>';
    });
    caja.innerHTML = h;
    $('#k-on').onclick = O.conmutar; $('#k-menos').onclick = function () { O.tension(-0.25); }; $('#k-mas').onclick = function () { O.tension(0.25); };
    [0, 1].forEach(function (j) {
      $('#k-s' + j + 'a').onclick = function () { O.girarSelector(j, -1); }; $('#k-s' + j + 'b').onclick = function () { O.girarSelector(j, 1); };
      var t = $('#k-t' + j); if (t) t.onclick = function () { O.alTecnico(j); };
    });
    $('#k-comp').onchange = function () { O.montar(this.value || null); };
    ids.forEach(function (id) { var r = document.getElementById('k-r' + id); if (r) r.onclick = function () { O.reponer(id); }; });
    caja.querySelectorAll('select[id^="k-c"]').forEach(function (s) { s.onchange = function () { O.ponerExtremo(+s.id.charAt(3), +s.id.charAt(4), s.value); }; });
    if (idFoco) { var e = document.getElementById(idFoco); if (e) e.focus(); }
  }

  function pintarPista() {
    var p = $('#pista'), s = pista();
    p.hidden = !s; p.textContent = s;
  }
  function pintarTodo() {
    var E = O.E();
    var f = [st.nivel, st.curso, st.res, pasoActual(), cu.tecnico && cu.tecnico.s, cu.guionAbierto, cu.grande, JSON.stringify(E.cont), libre() ? claveLibre() + E.fuente.on : '', cu.rectaOk, Object.keys(cu.c).map(function (k) { return k + (cu.c[k].ok ? 1 : 0) + (cu.c[k].rara ? 'r' : ''); }).join('')].join('|');
    if (f !== firma) { firma = f; pintarCol(); }
    pintarPista(); pintarMandos();
  }
  function alCambiar(forzar) {
    if (!cu) return;
    if (!libre()) evaluar();
    if (forzar) firma = '';
    pintarTodo();
  }

  O.aviso = aviso; O.alCambiar = alCambiar; O.nuevoCuaderno = nuevoCuaderno;
  col = $('#col');
  O.arrancar();
})();
