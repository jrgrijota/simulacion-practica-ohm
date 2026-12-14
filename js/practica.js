// ============================================================
//  Práctica «Ley de Ohm con polímetro» · banco de laboratorio
//  Todo se arrastra, como en el laboratorio: clavijas, selectores, mando e interruptor de la
//  fuente, resistencias y polímetros. Los botones solo existen para el teclado.
//  El guion y el cuaderno están en js/cuaderno.js; el circuito, en js/circuito.js.
// ============================================================
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  var LAB = window.LAB, RES = window.RESISTENCIAS, CIR = window.CIRCUITO;
  function $(s) { return document.querySelector(s); }
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM }, a || {}), p); t.textContent = s; return t; }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function lim(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function _t(s, v) { return window.i18n ? window.i18n.t(s, v) : (v ? s.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s); }
  function num(x, d) { return window.i18n ? window.i18n.num(x, d) : (d == null ? String(x) : (+x).toFixed(d)).replace('.', ','); }

  // ── Geometría del banco (2 px = 1 mm; encimera en y = 552) ──
  var APOYO = 552, FX = 172, RX = 438, PX = [652, 830];
  var LX = 391, LY = 178, LR = 100;               // vista ampliada ×5
  var RACK = { x: 520, y: 60, paso: 19, largo: 128 };
  var FICHAS = { y: 60, paso: 74 };
  var REPISA = { x: 700, y: 212, w: 226 };
  var SUELOS = [547, 541, 536, 550, 544], YSUELTA = 541;
  var COLORES = ['rojo', 'azul', 'negro', 'rojo', 'negro'];
  var MODOS = [['off', 0], ['V2', 33], ['V20', 56], ['V200', 79], ['A20m', 128], ['A200m', 151], ['A10', 174], ['O200', 222], ['O2k', 245], ['O20k', 268], ['VAC', 322]];
  var NOMBRE_BORNA = { 'F+': 'fuente +', 'F-': 'fuente −', Ri: 'resistencia, borna izquierda', Rd: 'resistencia, borna derecha',
    p1A10: 'polímetro 1, 10A', p1mA: 'polímetro 1, mA', p1COM: 'polímetro 1, COM', p1VO: 'polímetro 1, VΩ',
    p2A10: 'polímetro 2, 10A', p2mA: 'polímetro 2, mA', p2COM: 'polímetro 2, COM', p2VO: 'polímetro 2, VΩ' };

  // ── Estado ──
  var Q = new URLSearchParams(location.search);
  var st = { nivel: Q.get('nivel') === 'libre' ? 'libre' : 'guiada', curso: Q.get('curso') === 'bach' ? 'bach' : 'eso', res: 'B' };
  (function () {
    var r = (Q.get('resistencia') || '').toUpperCase();
    if (st.nivel === 'guiada') st.res = RES.guiada[r] ? r : 'B';
    else st.res = RES.libre[+r] ? String(+r) : String(1 + Math.floor(Math.random() * 30));
  })();
  var E, S, HYP, LEC = [], AN = {};
  var arr = null;              // arrastre en curso
  var rotulo = null;           // etiqueta grande del selector: { i, hasta }
  var svg, G = {}, clave = {};

  function nuevoBanco() {
    E = {
      fuente: { on: false, dial: 0 },
      pol: [{ id: 'p1', modo: 'off', fusible: true, x: PX[0], y: APOYO }, { id: 'p2', modo: 'off', fusible: true, x: PX[1], y: APOYO }],
      porta: null, comp: {},
      cables: COLORES.map(function (c) { return { color: c, e: [{ en: 'rack' }, { en: 'rack' }] }; }),
      pila: {},
      cont: { fusibles: 0, quemadas: 0, bombillas: 0, tension: 0 },
      bandeja: { fusibles: 0, quemadas: 0 },
      flash: 0, humo: 0
    };
    CIR.BORNAS.forEach(function (b) { E.pila[b] = []; });
    clave = {};
  }

  function datos(id) { return id === 'L' ? null : (RES.guiada[id] || RES.libre[id]); }
  function nombreComp(id) { return id === 'L' ? _t('Bombilla de 6 V') : RES.guiada[id] ? _t('Resistencia {x}', { x: id }) : _t('Resistencia n.º {x}', { x: id }); }
  function estadoComp(id) { return E.comp[id] || (E.comp[id] = { quemada: false, fundida: false, calor: 0 }); }
  function fichasIds() {
    if (st.nivel === 'guiada') return ['A', 'B', 'C'];
    var a = lim(+st.res - 1, 1, 28);
    return [String(a), String(a + 1), String(a + 2), 'L'];
  }
  function fichasX() { return st.nivel === 'guiada' ? 702 : 628; }
  function posFicha(id) { var i = fichasIds().indexOf(id), fx = fichasX() + i * FICHAS.paso + 4; return { x: fx, y: FICHAS.y + 12, w: 66, h: 104, cx: fx + 33, cy: FICHAS.y + 82 }; }

  // ── Bornas y cables ──
  function posBorna(b) {
    if (b === 'F+') return [FX + 50, APOYO - 52];
    if (b === 'F-') return [FX + 108, APOYO - 52];
    if (b === 'Ri') return [RX - 70, APOYO - 72];
    if (b === 'Rd') return [RX + 70, APOYO - 72];
    var p = E.pol[b.charAt(1) === '1' ? 0 : 1], k = b.slice(2);
    return [p.x + { A10: -48, mA: -16, COM: 16, VO: 48 }[k], p.y - 36];
  }
  function posRack(ci) { return [RACK.x + ci * RACK.paso, RACK.y + 8 + RACK.largo]; }
  function posExtremo(ci, ei) {
    var e = E.cables[ci].e[ei];
    if (e.en === 'borna') return posBorna(e.borna);
    if (e.en === 'rack') return posRack(ci);
    return [e.x, e.y];
  }
  function cablesUnidos() {
    return E.cables.filter(function (c) { return c.e[0].en === 'borna' && c.e[1].en === 'borna'; }).map(function (c) { return [c.e[0].borna, c.e[1].borna]; });
  }
  function quitarDePila(ci, ei) {
    var e = E.cables[ci].e[ei];
    if (e.en === 'borna') E.pila[e.borna] = E.pila[e.borna].filter(function (q) { return !(q[0] === ci && q[1] === ei); });
  }
  function enchufar(ci, ei, b) { quitarDePila(ci, ei); var e = E.cables[ci].e[ei]; e.en = 'borna'; e.borna = b; E.pila[b].push([ci, ei]); }
  function soltarEnMesa(ci, ei, x) { quitarDePila(ci, ei); var e = E.cables[ci].e[ei]; e.en = 'suelo'; e.x = lim(x, 18, 928); e.y = YSUELTA; delete e.borna; }
  function colgar(ci) { [0, 1].forEach(function (ei) { quitarDePila(ci, ei); E.cables[ci].e[ei] = { en: 'rack' }; }); }
  // Un cable solo cuelga del gancho entero; si no, el extremo libre descansa en la encimera
  function ordenarCable(ci) {
    var c = E.cables[ci], a = c.e[0], b = c.e[1];
    var libres = [a, b].filter(function (e) { return e.en !== 'borna'; }).length;
    if (libres === 2) { colgar(ci); return; }
    [0, 1].forEach(function (ei) {
      var e = c.e[ei], o = c.e[1 - ei];
      if (e.en === 'rack' || e.en === 'mano') { var p = posBorna(o.borna); soltarEnMesa(ci, ei, p[0] + (p[0] > 473 ? -44 : 44) + (ci - 2) * 5); }
    });
  }
  function libreEnBorna(b, ci) {
    if (E.pila[b].length >= 2) return false;
    return !E.pila[b].some(function (q) { return q[0] === ci; });
  }
  function cambioDeMontaje() {
    if (E.fuente.on) { E.cont.tension++; window.OHM.aviso('info', _t('<b>Has cambiado el montaje con la fuente encendida.</b> En el laboratorio se apaga antes de tocar un cable: queda anotado.')); }
  }

  // ── Circuito ──
  function circuito(V, on) {
    var carga = null, id = E.porta;
    if (id && !(arr && arr.tipo === 'comp' && arr.id === id)) {
      var cs = estadoComp(id);
      if (id === 'L') carga = cs.fundida ? null : { bombilla: RES.bombilla };
      else carga = { R: datos(id).real * (cs.quemada ? 1.38 : 1) };
    }
    return { cables: cablesUnidos(), fuente: { V: V, encendida: on }, carga: carga, pol: E.pol.map(function (m) { return { id: m.id, modo: m.modo, fusible: m.fusible }; }) };
  }
  function fem() { return E.fuente.dial * 1.004; }   // el «5» del mando da 5,02 V: el mando orienta, el voltímetro mide
  function calcular() {
    var i, otra;
    for (i = 0; i < 4; i++) {
      S = CIR.resolver(circuito(fem(), E.fuente.on)); otra = false;
      E.pol.forEach(function (m, k) {
        if (m.fusible && Math.abs(S.pol[k].ImA) > 0.25) {
          m.fusible = false; E.cont.fusibles++; otra = true;
          E.flash = Date.now() + 1500;
          window.OHM.aviso('mal', _t('<b>¡Clac! Se ha fundido el fusible del polímetro {n}.</b> Tenía un cable en la borna <b>mA</b>: por ahí dentro es casi un cable (≈ 1 Ω) y han pasado más de 200 mA. Con la borna mA, el polímetro va siempre <b>en serie</b> con la resistencia. Para medir tensión: cable rojo en <b>VΩ</b> y selector en <b>V⎓</b>. Arrastra el polímetro a la bandeja del técnico.', { n: k + 1 }));
          anunciar(_t('Fusible fundido en el polímetro {n}', { n: k + 1 }));
        }
      });
      if (E.porta === 'L' && S.carga && Math.abs(S.carga.V) > RES.bombilla.Vmax && !estadoComp('L').fundida) {
        estadoComp('L').fundida = true; E.cont.bombillas++; otra = true;
        window.OHM.aviso('mal', _t('<b>La bombilla se ha fundido.</b> Es de 6 V y le han llegado más de 7,5 V. Llévala a la bandeja del técnico para que te dé otra.'));
      }
      if (!otra) break;
    }
    LEC = E.pol.map(function (m, k) { return CIR.lectura(m, S.pol[k]); });
    HYP = CIR.resolver(circuito(1, true));
    analizar();
  }
  function conectada(b) {
    return E.pila[b].some(function (q) { var c = E.cables[q[0]]; return c.e[0].en === 'borna' && c.e[1].en === 'borna'; });
  }
  // Qué polímetro hace de amperímetro (en serie con la carga) y cuál de voltímetro (en paralelo con ella)
  function analizar() {
    var c = HYP.carga, r = CIR.nudos(cablesUnidos());
    AN = { serie: false, amp: -1, ampBorna: null, volt: -1, cruzAmp: false, cruzVolt: false, voltSerie: -1 };
    if (c && Math.abs(c.I) > 1e-5 && !HYP.sobrecarga) {
      E.pol.forEach(function (m, i) {
        var o = HYP.pol[i], porMA = Math.abs(o.ImA) > 1e-6, Ia = porMA ? o.ImA : o.I10;
        if (Math.abs(Math.abs(Ia) - Math.abs(c.I)) < 0.01 * Math.abs(c.I)) { AN.amp = i; AN.ampBorna = porMA ? 'mA' : 'A10'; AN.cruzAmp = Ia < 0; }
      });
      AN.serie = AN.amp >= 0;
    }
    E.pol.forEach(function (m, i) {
      if (i === AN.amp) return;
      var a = r(m.id + 'VO'), b = r(m.id + 'COM'), x = r('Ri'), y = r('Rd');
      if (!conectada(m.id + 'VO') || !conectada(m.id + 'COM') || x === y) return;
      if ((a === x && b === y) || (a === y && b === x)) { AN.volt = i; AN.cruzVolt = HYP.pol[i].V < 0; }
    });
    // voltímetro en serie: con la fuente encendida no pasa corriente y marca casi toda la tensión
    if (E.fuente.on && fem() > 0.3) E.pol.forEach(function (m, i) {
      if (m.modo.charAt(0) === 'V' && m.modo !== 'VAC' && Math.abs(S.pol[i].V) > 0.9 * fem() && i !== AN.volt && (!S.carga || Math.abs(S.carga.I) < 1e-5) && conectada(m.id + 'VO') && conectada(m.id + 'COM')) AN.voltSerie = i;
    });
  }
  function potencia() { return S && S.carga ? S.carga.P : 0; }

  // ── Dibujo ──
  function crearLienzo() {
    svg = $('#svg');
    ['fondo', 'pared', 'placas', 'fuente', 'porta', 'p1', 'p2', 'cables', 'lupa', 'top'].forEach(function (k) { G[k] = el('g', {}, svg); });
    LAB.fondoDisolucion(G.fondo, {});
    LAB.ohmDefs(svg);
    LAB.codigoColoresOhm(G.fondo, { x: 16, y: 20 });
    LAB.colgadorOhm(G.fondo, { x: RACK.x, y: RACK.y, n: 5, paso: RACK.paso });
  }
  function siCambia(k, v) { if (clave[k] === v) return false; clave[k] = v; return true; }

  function dibujarComp(g, id, x, y, k, patas) {
    var cs = estadoComp(id);
    if (id === 'L') {
      var b = 0;
      if (E.porta === 'L' && S && S.carga && !(arr && arr.tipo === 'comp')) b = lim(Math.pow(Math.abs(S.carga.V) / 6, 1.6), 0, 1);
      return LAB.bombillaOhm(g, { x: x, y: y, k: k, brillo: b, fundida: cs.fundida, patas: patas == null ? 6.5 : patas });
    }
    return LAB.resistenciaOhm(g, { x: x, y: y, k: k, bandas: datos(id).bandas, patas: patas == null ? 13 : patas, quemada: cs.quemada });
  }
  function enArrastre(id) { return arr && arr.tipo === 'comp' && arr.id === id; }

  function pintarPared() {
    var ids = fichasIds();
    var k = [st.nivel, st.res, E.porta, arr && arr.tipo === 'comp' ? arr.id : '', E.bandeja.fusibles, E.bandeja.quemadas, ids.map(function (id) { var c = estadoComp(id); return (c.quemada ? 'q' : '') + (c.fundida ? 'f' : ''); }).join()].join('|');
    if (!siCambia('pared', k)) return;
    vaciar(G.pared);
    LAB.fichasOhm(G.pared, { x: fichasX(), y: FICHAS.y, paso: FICHAS.paso, fichas: ids.map(function (id) {
      var d = datos(id), cs = estadoComp(id);
      return { rot: id === 'L' ? '6 V' : id, bandas: d && d.bandas, vacia: E.porta === id || enArrastre(id), quemada: cs.quemada, tuya: id === st.res && st.nivel === 'libre',
        pie: id === 'L' ? _t('bombilla') : '1/4 W', dibujo: id === 'L' ? function (g, x, y) { LAB.bombillaOhm(g, { x: x, y: y, k: 1, fundida: cs.fundida, patas: 5 }); } : null };
    }) });
    LAB.repisaTecnicoOhm(G.pared, { x: REPISA.x, y: REPISA.y, w: REPISA.w, fusibles: E.bandeja.fusibles, quemadas: E.bandeja.quemadas });
  }
  function placa(p, cx, s) {
    var w = s.length * 8.6 + 28, y = APOYO + 38;
    el('rect', { x: cx - w / 2, y: y, width: w, height: 28, rx: 3, fill: '#f7f9fa', stroke: '#9ba8b3' }, p);
    el('rect', { x: cx - w / 2 + 1, y: y + 1, width: w - 2, height: 5, rx: 2, fill: '#fff' }, p);
    [cx - w / 2 + 7, cx + w / 2 - 7].forEach(function (x) { el('circle', { cx: x, cy: y + 14, r: 1.8, fill: '#8e9ba6' }, p); });
    txt(p, cx, y + 19.5, s, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#1e2b36' });
  }
  function textoModo(m) { return m.modo === 'off' ? _t('apagado') : LAB.MODOS_POLIMETRO[m.modo]; }
  function pintarPlacas() {
    var t = [_t('Fuente 0–12 V') + (E.fuente.on ? '' : ' · ' + _t('apagada')), E.porta ? nombreComp(E.porta) : _t('Portarresistencias'), '1 · ' + textoModo(E.pol[0]), '2 · ' + textoModo(E.pol[1])];
    if (!siCambia('placas', t.join('|'))) return;
    vaciar(G.placas);
    [FX, RX, PX[0], PX[1]].forEach(function (x, i) { placa(G.placas, x, t[i]); });
  }
  function sobrecarga() { return (S && S.sobrecarga && E.fuente.on) || Date.now() < E.flash; }
  function pintarFuente() {
    var k = [E.fuente.on, E.fuente.dial.toFixed(2), sobrecarga()].join('|');
    if (!siCambia('fuente', k)) return;
    vaciar(G.fuente);
    LAB.fuenteOhm(G.fuente, { x: FX, V: E.fuente.dial, encendida: E.fuente.on, sobrecarga: sobrecarga() });
  }
  function humea() { return E.porta && E.porta !== 'L' && potencia() > 0.25 && !enArrastre(E.porta); }
  function pintarPorta() {
    var id = E.porta, cs = id ? estadoComp(id) : {};
    var b = id === 'L' && S && S.carga ? Math.round(Math.abs(S.carga.V) * 20) : 0;
    var k = [id, enArrastre(id), cs.quemada, cs.fundida, b, humea(), potencia() > 0.6].join('|');
    if (!siCambia('porta', k)) return;
    vaciar(G.porta);
    LAB.portaOhm(G.porta, { x: RX });
    if (id && !enArrastre(id)) {
      dibujarComp(G.porta, id, RX, APOYO - 72, 1);
      if (humea()) LAB.humoOhm(G.porta, { x: RX, y: APOYO - 78, fuerza: potencia() > 0.6 ? 2 : 1 });
    }
  }
  function pintarPol(i) {
    var m = E.pol[i], k = [m.modo, LEC[i] && LEC[i].texto, m.x, m.y].join('|');
    if (!siCambia('pol' + i, k)) return;
    var g = G['p' + (i + 1)];
    vaciar(g);
    LAB.polimetroOhm(g, { x: m.x, y: m.y, modo: m.modo, lectura: LEC[i] ? LEC[i].texto : null, etiqueta: String(i + 1) });
  }
  function rutaLibre(a, b) {
    var yb = Math.max(a[1], b[1]) + 26 + Math.abs(a[0] - b[0]) * .08;
    return 'M' + a[0] + ' ' + a[1] + ' C' + a[0] + ' ' + yb + ' ' + b[0] + ' ' + yb + ' ' + b[0] + ' ' + b[1];
  }
  function pintarCables() {
    vaciar(G.cables);
    var enMano = arr && arr.tipo === 'clavija' ? arr : null;
    // madejas colgadas
    E.cables.forEach(function (c, ci) { if (c.e[0].en === 'rack' && c.e[1].en === 'rack') LAB.madejaOhm(G.cables, { x: RACK.x + ci * RACK.paso, y: RACK.y, color: c.color, largo: RACK.largo }); });
    // cables tendidos
    E.cables.forEach(function (c, ci) {
      if (c.e[0].en === 'rack' && c.e[1].en === 'rack') return;
      var a = posExtremo(ci, 0), b = posExtremo(ci, 1), o = { a: a, b: b, color: c.color, suelo: SUELOS[ci] };
      var alto = Math.max(a[1], b[1]);
      if (c.e[0].en === 'mano' || c.e[1].en === 'mano') o.libre = rutaLibre(a, b);
      else if (alto > SUELOS[ci] - 14 && Math.min(a[1], b[1]) > 500) o.libre = 'M' + a[0] + ' ' + a[1] + ' C' + a[0] + ' ' + (alto + 9) + ' ' + b[0] + ' ' + (alto + 9) + ' ' + b[0] + ' ' + b[1];
      else if (alto > SUELOS[ci] - 6 || Math.abs(a[0] - b[0]) < 30) o.libre = rutaLibre(a, b);
      LAB.cableOhm(G.cables, o);
    });
    // clavijas en las bornas (las apiladas, una encima de otra)
    CIR.BORNAS.forEach(function (bn) {
      var p = E.pila[bn]; if (!p.length) return;
      var q = posBorna(bn), arriba = E.cables[p[p.length - 1][0]].color;
      LAB.clavijaOhm(G.cables, { x: q[0], y: q[1], color: arriba, apilada: p.length > 1 ? E.cables[p[0][0]].color : null });
    });
    // clavijas sueltas en la encimera y en la mano
    E.cables.forEach(function (c, ci) {
      c.e.forEach(function (e, ei) {
        if (e.en !== 'suelo' && e.en !== 'mano') return;
        var cogida = enMano && enMano.ci === ci && enMano.ei === ei;
        if (e.en === 'suelo') el('ellipse', { cx: e.x + 1, cy: APOYO + 1, rx: 11, ry: 2, fill: '#18232c', opacity: .3, filter: 'url(#ohS2)' }, G.cables);
        if (cogida) el('ellipse', { cx: e.x + 5, cy: e.y + 17, rx: 11, ry: 4, fill: '#1d2c38', opacity: .2, filter: 'url(#ohS2)' }, G.cables);
        LAB.clavijaOhm(G.cables, { x: e.x, y: e.y, color: c.color });
        if (cogida) {
          el('circle', { cx: e.x, cy: e.y, r: 14, fill: 'none', stroke: '#fff', 'stroke-width': 2.5, opacity: .95 }, G.cables);
          el('circle', { cx: e.x, cy: e.y, r: 14, fill: 'none', stroke: '#005a80', 'stroke-width': 1.2 }, G.cables);
        }
      });
    });
    if (enMano && enMano.cand) {
      var t = posBorna(enMano.cand);
      el('circle', { cx: t[0], cy: t[1], r: 19, fill: 'none', stroke: '#005a80', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, G.cables);
    }
  }
  function fusibleALaVista() { for (var i = 0; i < 2; i++) if (!E.pol[i].fusible) return i; return -1; }
  function pintarLupa() {
    var fu = fusibleALaVista(), id = E.porta && !enArrastre(E.porta) ? E.porta : null, cs = id ? estadoComp(id) : {};
    var b = id === 'L' && S && S.carga ? Math.round(Math.abs(S.carga.V) * 20) : 0;
    if (fu >= 0 && id && (cs.quemada || cs.fundida || humea())) fu = -1;   // lo último que se ha estropeado es lo que se mira
    var k = [fu, fu >= 0 ? E.pol[fu].x + ',' + E.pol[fu].y : '', id, cs.quemada, cs.fundida, b].join('|');
    if (!siCambia('lupa', k)) return;
    vaciar(G.lupa);
    var zona = null;
    if (fu >= 0) { var q = posBorna(E.pol[fu].id + 'mA'); zona = { x: q[0] - 14, y: q[1] - 14, w: 28, h: 28 }; }
    else if (id) zona = { x: RX - 20, y: APOYO - 72 - 8, w: 40, h: 16 };
    if (zona) {
      el('rect', { x: zona.x, y: zona.y, width: zona.w, height: zona.h, rx: 3, fill: 'none', stroke: '#14202b', 'stroke-width': 1.3 }, G.lupa);
      el('line', { x1: zona.x, y1: zona.y, x2: LX - LR * .72, y2: LY + LR * .7, stroke: '#14202b', 'stroke-width': .9, opacity: .8 }, G.lupa);
      el('line', { x1: zona.x + zona.w, y1: zona.y, x2: LX + LR * .72, y2: LY + LR * .7, stroke: '#14202b', 'stroke-width': .9, opacity: .8 }, G.lupa);
    }
    LAB.lupaHooke(G.lupa, { x: LX, y: LY, radio: LR, flecha: false, titulo: fu >= 0 ? _t('FUSIBLE mA · ×5') : _t('VISTA AMPLIADA ×5'), contenido: function (gi, cx, cy, r) {
      el('rect', { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, fill: fu >= 0 ? '#eceeec' : '#f1f2ef' }, gi);
      if (fu >= 0) {
        el('ellipse', { cx: cx + 4, cy: cy + 34, rx: 88, ry: 6, fill: '#1d2c38', opacity: .18, filter: 'url(#ohBlur1)' }, gi);
        LAB.fusibleOhm(gi, { x: cx, y: cy + 12, k: 4.4, fundido: true });
        txt(gi, cx, cy - 54, _t('polímetro {n}: hilo partido,', { n: fu + 1 }), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 650, fill: '#14305c' });
        txt(gi, cx, cy - 36, _t('vidrio negro'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 650, fill: '#14305c' });
      } else if (id) {
        el('ellipse', { cx: cx + 4, cy: cy + (id === 'L' ? 30 : 22), rx: id === 'L' ? 66 : 40, ry: 5, fill: '#1d2c38', opacity: .18, filter: 'url(#ohBlur1)' }, gi);
        dibujarComp(gi, id, cx, cy, 5, id === 'L' ? 7 : 8);
        if (cs.quemada) { txt(gi, cx, cy - 52, _t('tostada: ya no vale'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 650, fill: '#7a2a0a' }); txt(gi, cx, cy - 34, _t('lo que dice su código'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 650, fill: '#7a2a0a' }); }
        if (cs.fundida) txt(gi, cx, cy - 42, _t('filamento roto'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 650, fill: '#7a2a0a' });
      } else {
        txt(gi, cx, cy - 8, _t('Pon una resistencia'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 650, fill: '#3a4855' });
        txt(gi, cx, cy + 12, _t('en las pinzas'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 650, fill: '#3a4855' });
      }
    } });
  }
  function pintarTop() {
    vaciar(G.top);
    if (arr && arr.tipo === 'comp') {
      el('ellipse', { cx: arr.x + 6, cy: arr.y + 20, rx: 26, ry: 5, fill: '#1d2c38', opacity: .2, filter: 'url(#ohS2)' }, G.top);
      dibujarComp(G.top, arr.id, arr.x, arr.y, 2, arr.id === 'L' ? 5 : 7);
      if (arr.cand) el('rect', { x: arr.cand.x, y: arr.cand.y, width: arr.cand.w, height: arr.cand.h, rx: 6, fill: 'none', stroke: '#005a80', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, G.top);
    }
    if (arr && arr.tipo === 'pol' && arr.cand) el('rect', { x: REPISA.x - 6, y: REPISA.y - 34, width: REPISA.w + 12, height: 52, rx: 8, fill: 'none', stroke: '#005a80', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, G.top);
    if (rotulo) { var m = E.pol[rotulo.i]; LAB.rotuloSelectorOhm(G.top, { x: lim(m.x, 120, 826), y: m.y - 334, texto: textoModo(m) }); }
  }

  function pintar() {
    pintarPared(); pintarPlacas(); pintarFuente(); pintarPorta(); pintarPol(0); pintarPol(1); pintarCables(); pintarLupa(); pintarTop();
  }
  // Tras cualquier cambio: se resuelve el circuito, se dibuja y se avisa al guion y al cuaderno
  function actualizar(soloBanco) {
    calcular(); pintar(); pintarChip();
    if (!soloBanco) window.OHM.alCambiar();
  }

  // ── Rótulo de estado y pista ──
  function estadoChip() {
    var fu = fusibleALaVista(), id = E.porta, i;
    if (fu >= 0) return ['mal', _t('El polímetro {n} se queda en 0: fusible fundido', { n: fu + 1 })];
    if (id && estadoComp(id).quemada) return ['mal', _t('Resistencia quemada: llévala al técnico')];
    if (id && estadoComp(id).fundida) return ['mal', _t('Bombilla fundida: llévala al técnico')];
    if (humea()) return ['mal', _t('¡Huele a quemado! Más de 1/4 W: baja la tensión')];
    if (S.sobrecarga && E.fuente.on) return ['mal', _t('SOBRECARGA: hay un cortocircuito')];
    for (i = 0; i < 2; i++) if (LEC[i].absurda) return ['mal', _t('El óhmetro no vale con la fuente encendida')];
    if (AN.voltSerie >= 0) return ['mal', _t('Voltímetro en serie: no deja pasar corriente')];
    for (i = 0; i < 2; i++) if (LEC[i].rebose && E.pol[i].modo.charAt(0) !== 'O') return ['mal', _t('«1» a la izquierda: escala corta en el polímetro {n}', { n: i + 1 })];
    if (E.fuente.on) for (i = 0; i < 2; i++) if (LEC[i].valor < 0) return ['mal', _t('Signo menos: cables cruzados en el polímetro {n}', { n: i + 1 })];
    if (E.fuente.on && AN.serie && AN.volt >= 0 && LEC[AN.amp].valor > 0 && LEC[AN.volt].valor > 0) return ['bien', _t('Lectura estable')];
    if (AN.serie && AN.volt >= 0) return ['bien', _t('Voltímetro en paralelo')];
    if (AN.serie) return ['bien', _t('Amperímetro en serie')];
    return null;
  }
  function pintarChip() {
    var c = estadoChip(), chip = $('#chip');
    if (!c) { chip.hidden = true; return; }
    chip.hidden = false; chip.className = 'estado' + (c[0] === 'mal' ? ' mal' : '');
    chip.textContent = (c[0] === 'mal' ? '! ' : '✓ ') + c[1];
  }
  function anunciar(s) { var v = $('#vivo'); v.textContent = ''; setTimeout(function () { v.textContent = s; }, 30); }

  // ── Arrastre ──
  function punto(ev) {
    var m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; p = p.matrixTransform(m);
    return [p.x, p.y];
  }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function angulo(c, p) { var a = Math.atan2(p[0] - c[0], -(p[1] - c[1])) * 180 / Math.PI; return a < 0 ? a + 360 : a; }
  function modoPorAngulo(a) {
    var mejor = MODOS[0], d = 999;
    MODOS.forEach(function (m) { var x = Math.abs(((a - m[1] + 540) % 360) - 180); if (x < d) { d = x; mejor = m; } });
    return mejor[0];
  }
  function dialPorAngulo(a, previo) {
    var s = a > 180 ? a - 360 : a;                  // −180…180, 0 arriba
    if (Math.abs(s) > 135) s = previo > 6 ? 135 : -135;
    var v = (s + 135) / 270 * 12;
    if (Math.abs(v - previo) > 6) return previo;     // no saltar de un tope al otro por abajo
    return Math.round(v * 20) / 20;
  }
  function clavijaEn(p, tactil) {
    var R = tactil ? 24 : 16, mejor = null, d = R;
    E.cables.forEach(function (c, ci) {
      var enRack = c.e[0].en === 'rack' && c.e[1].en === 'rack';
      if (enRack) {
        var q = posRack(ci), dd = dist(p, q);
        // toda la madeja sirve para coger el cable
        if (Math.abs(p[0] - q[0]) < 10 && p[1] > RACK.y && p[1] < q[1] + 14) dd = Math.min(dd, 6 + Math.abs(p[0] - q[0]));
        if (dd < d) { d = dd; mejor = { ci: ci, ei: 0, rack: true }; }
        return;
      }
      c.e.forEach(function (e, ei) {
        if (e.en === 'borna') { var pl = E.pila[e.borna], ar = pl[pl.length - 1]; if (ar[0] !== ci || ar[1] !== ei) return; }
        var dd = dist(p, posExtremo(ci, ei));
        if (dd < d) { d = dd; mejor = { ci: ci, ei: ei }; }
      });
    });
    return mejor;
  }
  function dentro(p, r) { return p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h; }
  var ZONA_PORTA = { x: RX - 100, y: APOYO - 140, w: 200, h: 140 };
  var ZONA_REPISA = { x: REPISA.x - 20, y: REPISA.y - 60, w: REPISA.w + 50, h: 100 };
  var ZONA_RACK = { x: RACK.x - 24, y: 30, w: 4 * RACK.paso + 48, h: 200 };

  function alBajar(ev) {
    if (arr) return;
    var p = punto(ev), tactil = ev.pointerType === 'touch', i, m;
    var c = clavijaEn(p, tactil);
    if (c) {
      var cab = E.cables[c.ci];
      if (c.rack) { cab.e[0] = { en: 'mano', x: p[0], y: p[1] }; cab.e[1] = { en: 'mano', x: p[0] + 10, y: p[1] + 64 }; }
      else {
        var estaba = cab.e[c.ei].en === 'borna';
        quitarDePila(c.ci, c.ei); cab.e[c.ei] = { en: 'mano', x: p[0], y: p[1] };
        if (estaba) cambioDeMontaje();
      }
      arr = { tipo: 'clavija', ci: c.ci, ei: c.ei, deRack: !!c.rack, cand: null };
      empezar(ev); actualizar(); return;
    }
    for (i = 0; i < 2; i++) {
      m = E.pol[i];
      if (dist(p, [m.x, m.y - 132]) <= 47) { arr = { tipo: 'selector', i: i }; rotulo = { i: i }; moverSelector(p); empezar(ev); return; }
    }
    if (dist(p, [FX - 72, APOYO - 78]) <= 46) { arr = { tipo: 'mando' }; empezar(ev); return; }
    if (dentro(p, { x: FX + 2, y: APOYO - 128, w: 40, h: 32 })) { arr = { tipo: 'interruptor' }; empezar(ev); return; }
    if (E.porta && dentro(p, { x: RX - 34, y: APOYO - 88, w: 68, h: 32 })) { arr = { tipo: 'comp', id: E.porta, x: p[0], y: p[1], dePorta: true }; if (E.fuente.on) cambioDeMontaje(); empezar(ev); actualizar(); return; }
    var ids = fichasIds();
    for (i = 0; i < ids.length; i++) {
      if (E.porta !== ids[i] && dentro(p, posFicha(ids[i]))) { arr = { tipo: 'comp', id: ids[i], x: p[0], y: p[1] }; empezar(ev); actualizar(true); return; }
    }
    for (i = 1; i >= 0; i--) {
      m = E.pol[i];
      if (dentro(p, { x: m.x - 75, y: m.y - 290, w: 150, h: 290 })) { arr = { tipo: 'pol', i: i, dx: p[0] - m.x, dy: p[1] - m.y, x0: m.x, y0: m.y }; empezar(ev); return; }
    }
    // fondo: en el móvil, arrastrar desplaza el banco
    var caja = $('#lienzo');
    if (caja.scrollWidth > caja.clientWidth + 2) { arr = { tipo: 'pan', x: ev.clientX, s: caja.scrollLeft }; empezar(ev); }
  }
  function empezar(ev) {
    try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
    svg.classList.add('arrastrando'); ev.preventDefault();
  }
  function moverSelector(p) {
    var m = E.pol[arr.i], nuevo = modoPorAngulo(angulo([m.x, m.y - 132], p));
    if (nuevo !== m.modo) { m.modo = nuevo; actualizar(); } else pintarTop();
  }
  function candBorna(p, ci, tactil) {
    var mejor = null, d = tactil ? 36 : 28;
    CIR.BORNAS.forEach(function (b) { if (!libreEnBorna(b, ci)) return; var dd = dist(p, posBorna(b)); if (dd < d) { d = dd; mejor = b; } });
    return mejor;
  }
  function alMover(ev) {
    if (!arr) { cursor(ev); return; }
    var p = punto(ev), caja = $('#lienzo');
    if (arr.tipo === 'pan') { caja.scrollLeft = arr.s - (ev.clientX - arr.x); return; }
    // en el móvil, al llegar al borde el banco se desplaza solo
    if (caja.scrollWidth > caja.clientWidth + 2 && arr.tipo !== 'selector' && arr.tipo !== 'mando') {
      var r = caja.getBoundingClientRect();
      if (ev.clientX > r.right - 34) caja.scrollLeft += 10; else if (ev.clientX < r.left + 34) caja.scrollLeft -= 10;
    }
    if (arr.tipo === 'clavija') {
      var c = E.cables[arr.ci], e = c.e[arr.ei], o = c.e[1 - arr.ei];
      e.x = lim(p[0], 8, 938); e.y = lim(p[1], 8, 560);
      if (o.en === 'mano') { o.x = e.x + 10; o.y = Math.min(e.y + 64, 548); }
      arr.cand = candBorna(p, arr.ci, ev.pointerType === 'touch');
      pintarCables();
    } else if (arr.tipo === 'selector') moverSelector(p);
    else if (arr.tipo === 'mando') {
      var v = dialPorAngulo(angulo([FX - 72, APOYO - 78], p), E.fuente.dial);
      if (v !== E.fuente.dial) { E.fuente.dial = v; arr.movido = true; actualizar(); }
    } else if (arr.tipo === 'comp') {
      arr.x = p[0]; arr.y = p[1];
      var cs = estadoComp(arr.id);
      arr.cand = dentro(p, ZONA_PORTA) ? { x: RX - 40, y: APOYO - 90, w: 80, h: 36 } : ((cs.quemada || cs.fundida) && dentro(p, ZONA_REPISA)) ? { x: REPISA.x - 6, y: REPISA.y - 34, w: REPISA.w + 12, h: 52 } : null;
      pintarTop();
    } else if (arr.tipo === 'pol') {
      var m = E.pol[arr.i];
      m.x = lim(p[0] - arr.dx, 80, 866); m.y = lim(p[1] - arr.dy, 300, APOYO);
      arr.cand = enRepisa(m);
      pintarPol(arr.i); pintarCables(); pintarLupa(); pintarTop();
    }
  }
  function enRepisa(m) { return m.y <= 505 && m.x >= 640; }
  function alSoltar(ev) {
    if (!arr) return;
    var a = arr, p = punto(ev);
    arr = null; svg.classList.remove('arrastrando');
    if (a.tipo === 'clavija') {
      var b = candBorna(p, a.ci, ev.pointerType === 'touch');
      if (b) {
        enchufar(a.ci, a.ei, b); cambioDeMontaje();
        anunciar(_t('Clavija en {b}', { b: _t(NOMBRE_BORNA[b]) }));
      } else if (dentro(p, ZONA_RACK)) colgar(a.ci);
      else { var o = E.cables[a.ci].e[1 - a.ei]; if (o.en === 'borna' || o.en === 'suelo') soltarEnMesa(a.ci, a.ei, p[0]); }
      ordenarCable(a.ci);
    } else if (a.tipo === 'selector') {
      rotulo = { i: a.i, hasta: Date.now() + 900 };
      setTimeout(function () { if (rotulo && rotulo.hasta && Date.now() >= rotulo.hasta - 20) { rotulo = null; pintarTop(); } }, 920);
      anunciar(_t('Polímetro {n}: {m}', { n: a.i + 1, m: textoModo(E.pol[a.i]) }));
    } else if (a.tipo === 'interruptor') {
      if (dentro(p, { x: FX - 6, y: APOYO - 136, w: 56, h: 48 })) conmutar();
    } else if (a.tipo === 'comp') {
      var cs = estadoComp(a.id);
      if (dentro(p, ZONA_PORTA)) montar(a.id);
      else if ((cs.quemada || cs.fundida) && dentro(p, ZONA_REPISA)) reponer(a.id);
      else if (a.dePorta) { E.porta = null; anunciar(_t('{c} de vuelta a su ficha', { c: nombreComp(a.id) })); }
    } else if (a.tipo === 'pol') {
      var m = E.pol[a.i];
      if (enRepisa(m)) alTecnico(a.i);
      volver(a.i, a.x0, a.y0);
    }
    actualizar();
  }
  function cursor(ev) {
    if (ev.pointerType === 'touch') return;
    var p = punto(ev), c = 'default', i;
    if (clavijaEn(p)) c = 'grab';
    else if (dist(p, [FX - 72, APOYO - 78]) <= 46 || dist(p, [E.pol[0].x, E.pol[0].y - 132]) <= 47 || dist(p, [E.pol[1].x, E.pol[1].y - 132]) <= 47) c = 'grab';
    else if (dentro(p, { x: FX + 2, y: APOYO - 128, w: 40, h: 32 })) c = 'pointer';
    else if (E.porta && dentro(p, { x: RX - 34, y: APOYO - 88, w: 68, h: 32 })) c = 'grab';
    else {
      var ids = fichasIds();
      for (i = 0; i < ids.length; i++) if (E.porta !== ids[i] && dentro(p, posFicha(ids[i]))) c = 'grab';
      for (i = 0; i < 2; i++) if (c === 'default' && dentro(p, { x: E.pol[i].x - 75, y: E.pol[i].y - 290, w: 150, h: 290 })) c = E.pol[i].fusible ? 'default' : 'grab';
    }
    svg.style.cursor = c;
  }

  // ── Acciones (las usan el arrastre y el teclado) ──
  function conmutar() {
    E.fuente.on = !E.fuente.on;
    anunciar(E.fuente.on ? _t('Fuente encendida') : _t('Fuente apagada'));
  }
  function montar(id) {
    if (E.porta && E.porta !== id) anunciar(_t('{c} de vuelta a su ficha', { c: nombreComp(E.porta) }));
    if (E.porta !== id && E.fuente.on) cambioDeMontaje();
    E.porta = id;
    anunciar(_t('{c} en las pinzas', { c: nombreComp(id) }));
  }
  function reponer(id) {
    var cs = estadoComp(id);
    if (cs.quemada) E.bandeja.quemadas++;
    cs.quemada = false; cs.fundida = false; cs.calor = 0;
    if (E.porta === id) E.porta = null;
    window.OHM.aviso('bien', id === 'L' ? _t('El técnico te da otra bombilla. Queda anotado en el informe.') : _t('El técnico te da otra resistencia igual. Queda anotado en el informe: una de 1/4 W no aguanta más de 0,25 W (P = V · I).'));
  }
  function alTecnico(i) {
    var m = E.pol[i];
    if (!m.fusible) {
      m.fusible = true; E.bandeja.fusibles++;
      var apaga = E.fuente.on; E.fuente.on = false;
      window.OHM.aviso('bien', (apaga ? _t('<b>El técnico ha apagado la fuente</b> y ha cambiado el fusible del polímetro {n}.', { n: i + 1 }) : _t('El técnico ha cambiado el fusible del polímetro {n}.', { n: i + 1 })) + ' ' + _t('Queda anotado en el informe. Antes de volver a encender, revisa en qué borna está su cable rojo y si está en serie.'));
    } else window.OHM.aviso('info', _t('El técnico mira el polímetro {n}: «Este está bien».', { n: i + 1 }));
  }
  function volver(i, x0, y0) {
    var m = E.pol[i], x1 = m.x, y1 = m.y, t0 = performance.now();
    if (x1 === x0 && y1 === y0) return;
    (function paso(t) {
      var k = lim((t - t0) / 260, 0, 1), s = 1 - Math.pow(1 - k, 3);
      m.x = x1 + (x0 - x1) * s; m.y = y1 + (y0 - y1) * s;
      if (k < 1) { pintarPol(i); pintarCables(); pintarLupa(); requestAnimationFrame(paso); }
      else { m.x = x0; m.y = y0; actualizar(true); }
    })(t0);
  }
  function girarSelector(i, d) {
    var m = E.pol[i], k = MODOS.findIndex(function (x) { return x[0] === m.modo; });
    m.modo = MODOS[lim(k + d, 0, MODOS.length - 1)][0];
    anunciar(_t('Polímetro {n}: {m}', { n: i + 1, m: textoModo(m) }));
    actualizar();
  }
  // Teclado: lleva un extremo de un cable a una borna, a la encimera o al colgador
  function ponerExtremo(ci, ei, destino) {
    var c = E.cables[ci], estaba = c.e[ei].en === 'borna';
    if (destino === 'rack') { colgar(ci); if (estaba) cambioDeMontaje(); actualizar(); return; }
    if (!libreEnBorna(destino, ci)) { anunciar(_t('Esa borna ya tiene dos clavijas')); return; }
    enchufar(ci, ei, destino); cambioDeMontaje(); ordenarCable(ci); actualizar();
  }

  // ── Reloj: calentamiento de la resistencia y piloto de sobrecarga ──
  function tic() {
    var id = E.porta, cambia = false;
    if (id && id !== 'L' && !enArrastre(id)) {
      var cs = estadoComp(id), P = potencia();
      if (!cs.quemada) {
        if (P > 0.30) cs.calor += 0.1 * Math.min(6, P / 0.3); else cs.calor = Math.max(0, cs.calor - 0.2);
        if (cs.calor > 2.4) {
          cs.quemada = true; cs.calor = 0; E.cont.quemadas++; cambia = true;
          window.OHM.aviso('mal', _t('<b>La resistencia se ha quemado.</b> Disipaba {p} W y es de 1/4 W (0,25 W): P = V · I. Se ha tostado y ya no vale lo que dice su código. Baja la tensión y llévala a la bandeja del técnico para que te dé otra.', { p: num(P, 2) }));
          anunciar(_t('Resistencia quemada'));
        }
      }
    }
    if (E.flash && Date.now() > E.flash) { E.flash = 0; cambia = true; }
    if (cambia) actualizar(); else if (clave.fuente && clave.fuente.split('|')[2] !== String(sobrecarga())) pintarFuente();
  }

  // ── Arranque y controles de la cabecera ──
  function reiniciar() { nuevoBanco(); window.OHM.nuevoCuaderno(); rellenarSelect(); actualizar(); }
  function rellenarSelect() {
    var s = $('#resistencia'), ids = st.nivel === 'guiada' ? Object.keys(RES.guiada) : Object.keys(RES.libre);
    s.innerHTML = ids.map(function (id) { return '<option value="' + id + '"' + (id === st.res ? ' selected' : '') + '>' + nombreComp(id) + '</option>'; }).join('');
    document.querySelectorAll('#nivel button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === st.nivel); b.setAttribute('aria-pressed', b.dataset.v === st.nivel); });
    document.querySelectorAll('#curso button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === st.curso); b.setAttribute('aria-pressed', b.dataset.v === st.curso); });
    document.body.dataset.nivel = st.nivel;
  }
  function enlace() {
    var u = new URL(location.href.split('?')[0]), l = Q.get('lang');
    u.searchParams.set('nivel', st.nivel); u.searchParams.set('curso', st.curso); u.searchParams.set('resistencia', st.res);
    if (l) u.searchParams.set('lang', l);
    return u.toString();
  }
  function ajustar() {
    var raiz = document.documentElement, vw = Math.min(window.innerWidth, raiz.clientWidth || window.innerWidth), vh = window.innerHeight, app = $('#app');
    var movil = vw < 900;
    document.body.classList.toggle('movil', movil); document.body.classList.toggle('escritorio', !movil);
    if (movil) { app.style.transform = ''; app.style.height = ''; app.style.width = ''; return; }
    var s = Math.min(vw / 1366, vh / 768);
    app.style.width = '1366px'; app.style.height = (vh / s) + 'px';
    app.style.transform = 'translate(' + Math.max(0, (vw - 1366 * s) / 2) + 'px,0) scale(' + s + ')';
  }
  function arrancar() {
    crearLienzo();
    svg.addEventListener('pointerdown', alBajar);
    svg.addEventListener('pointermove', alMover);
    svg.addEventListener('pointerup', alSoltar);
    svg.addEventListener('pointercancel', alSoltar);
    document.querySelectorAll('#nivel button').forEach(function (b) {
      b.onclick = function () {
        if (st.nivel === b.dataset.v) return;
        st.nivel = b.dataset.v; st.res = st.nivel === 'guiada' ? 'B' : String(1 + Math.floor(Math.random() * 30)); reiniciar();
      };
    });
    document.querySelectorAll('#curso button').forEach(function (b) { b.onclick = function () { st.curso = b.dataset.v; rellenarSelect(); window.OHM.alCambiar(true); }; });
    $('#resistencia').onchange = function () { st.res = this.value; reiniciar(); };
    $('#b-reiniciar').onclick = reiniciar;
    $('#b-ajustes').onclick = function () {
      var p = $('#pop-ajustes'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', !p.hidden);
      if (!p.hidden) $('#enlace-clase').value = enlace();
    };
    $('#b-copiar').onclick = function () {
      var i = $('#enlace-clase'); i.select();
      try { navigator.clipboard.writeText(i.value).catch(function () { document.execCommand('copy'); }); } catch (e) { document.execCommand('copy'); }
      this.textContent = _t('✓ Copiado');
    };
    document.addEventListener('click', function (ev) { var p = $('#pop-ajustes'); if (!p.hidden && !ev.target.closest('.menu-ajustes')) { p.hidden = true; $('#b-ajustes').setAttribute('aria-expanded', 'false'); } });
    $('#b-pantalla').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); };
    document.querySelectorAll('.pestanas button').forEach(function (b) {
      b.onclick = function () { document.body.dataset.p = b.dataset.p; document.querySelectorAll('.pestanas button').forEach(function (x) { x.classList.toggle('on', x === b); }); };
    });
    document.body.dataset.p = 'banco';
    window.addEventListener('resize', ajustar);
    ajustar();
    reiniciar();
    // en el móvil el banco empieza enseñando los aparatos
    var caja = $('#lienzo'); caja.scrollLeft = 0;
    setInterval(tic, 100);
  }

  window.OHM = {
    st: st, _t: _t, num: num, el: el, txt: txt,
    E: function () { return E; }, S: function () { return S; }, LEC: function () { return LEC; }, AN: function () { return AN; },
    datos: datos, nombreComp: nombreComp, estadoComp: estadoComp, fichasIds: fichasIds, textoModo: textoModo, fem: fem,
    conmutar: function () { conmutar(); actualizar(); },
    tension: function (d) { E.fuente.dial = lim(Math.round((E.fuente.dial + d) * 20) / 20, 0, 12); anunciar(_t('Mando de la fuente en {v}', { v: num(E.fuente.dial, 2) })); actualizar(); },
    girarSelector: girarSelector, ponerExtremo: ponerExtremo,
    montar: function (id) { if (id) montar(id); else E.porta = null; actualizar(); },
    reponer: function (id) { reponer(id); actualizar(); },
    alTecnico: function (i) { alTecnico(i); actualizar(); },
    actualizar: actualizar, anunciar: anunciar, MODOS: MODOS, NOMBRE_BORNA: NOMBRE_BORNA,
    aviso: function () {}, alCambiar: function () {}, nuevoCuaderno: function () {},
    arrancar: arrancar
  };
})();
