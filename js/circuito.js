// Circuito de la práctica «Ley de Ohm con polímetro»: análisis por nudos.
// Los nudos son las bornas; cada cable con las dos clavijas puestas es un conductor ideal.
//
//  CIRCUITO.resolver({
//    cables: [['F+', 'p1mA'], …],            pares de bornas unidas por un cable
//    fuente: { V, encendida },                 fem (V); resistencia interna 0,05 Ω; limita a 2 A
//    carga:  null | { R } | { bombilla: {K, Rfrio} },   lo que hay entre Ri y Rd
//    pol:    [{ id: 'p1', modo, fusible }, …]  polímetros
//  }) → { v: {borna: tensión}, Ifuente, sobrecarga, carga: {V, I, P, R}, pol: [{ ImA, I10, V, R, absurda }] }
//
// Por dentro de un polímetro: la borna mA va a COM por una resistencia pequeña con fusible de 200 mA
// (≈ 1 Ω) SIEMPRE, esté el selector donde esté; la borna 10A
// va a COM por 0,01 Ω; VΩ–COM son 10 MΩ en voltios, una fuente de corriente de prueba en ohmios y
// un circuito abierto en lo demás.
(function () {
  var BORNAS = ['F-', 'F+', 'Ri', 'Rd', 'p1A10', 'p1mA', 'p1COM', 'p1VO', 'p2A10', 'p2mA', 'p2COM', 'p2VO'];
  var RINT = 0.05, IMAX = 2, GMIN = 1e-12;
  var ITEST = { O200: 1e-3, O2k: 1e-3, O20k: 1e-4 };

  function gauss(A, b) {
    var n = b.length, i, j, k;
    for (i = 0; i < n; i++) {
      var p = i;
      for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      var t = A[i]; A[i] = A[p]; A[p] = t; t = b[i]; b[i] = b[p]; b[p] = t;
      var d = A[i][i]; if (Math.abs(d) < 1e-30) continue;
      for (j = i + 1; j < n; j++) {
        var f = A[j][i] / d; if (!f) continue;
        for (k = i; k < n; k++) A[j][k] -= f * A[i][k];
        b[j] -= f * b[i];
      }
    }
    var x = new Array(n);
    for (i = n - 1; i >= 0; i--) {
      var s = b[i];
      for (k = i + 1; k < n; k++) s -= A[i][k] * x[k];
      x[i] = Math.abs(A[i][i]) < 1e-30 ? 0 : s / A[i][i];
    }
    return x;
  }

  function resolver(c) {
    // 1. Los cables funden bornas en nudos
    var padre = {};
    BORNAS.forEach(function (b) { padre[b] = b; });
    function raiz(b) { while (padre[b] !== b) b = padre[b]; return b; }
    (c.cables || []).forEach(function (w) { var a = raiz(w[0]), b = raiz(w[1]); if (a !== b) padre[a] = b; });
    var tierra = raiz('F-'), idx = {}, n = 0;
    BORNAS.forEach(function (b) { var r = raiz(b); if (r !== tierra && idx[r] == null) idx[r] = n++; });
    function N(b) { var r = raiz(b); return r === tierra ? -1 : idx[r]; }

    var corto = raiz('F+') === tierra;
    var pol = c.pol || [];

    function montar(Rcarga, opt) {
      var A = [], b = [], i, j;
      for (i = 0; i < n; i++) { A.push(new Array(n).fill(0)); b.push(0); A[i][i] = GMIN; }
      function G(x, y, g) {
        var p = N(x), q = N(y); if (p === q) return;
        if (p >= 0) A[p][p] += g; if (q >= 0) A[q][q] += g;
        if (p >= 0 && q >= 0) { A[p][q] -= g; A[q][p] -= g; }
      }
      function I(x, y, amp) { var p = N(x), q = N(y); if (p >= 0) b[p] -= amp; if (q >= 0) b[q] += amp; } // corriente de x a y por la rama
      if (c.fuente && c.fuente.encendida && c.fuente.V > 0 && !corto) {
        if (opt.limitada) I('F-', 'F+', IMAX * opt.limitada);
        else { G('F+', 'F-', 1 / RINT); I('F-', 'F+', c.fuente.V / RINT); }
      }
      if (Rcarga) G('Ri', 'Rd', 1 / Rcarga);
      pol.forEach(function (m, k) {
        var id = m.id;
        if (m.fusible !== false) G(id + 'mA', id + 'COM', 1);
        G(id + 'A10', id + 'COM', 1 / 0.01);
        if (m.modo === 'V2' || m.modo === 'V20' || m.modo === 'V200' || m.modo === 'VAC') G(id + 'VO', id + 'COM', 1e-7);
        if (ITEST[m.modo]) { G(id + 'VO', id + 'COM', 1e-7); if (opt.prueba === k) I(id + 'COM', id + 'VO', ITEST[m.modo]); }
      });
      var x = gauss(A, b);
      return function (borna) { var p = N(borna); return p < 0 ? 0 : x[p]; };
    }

    function unaVez(Rcarga, prueba) {
      var v = montar(Rcarga, { prueba: prueba }), sobre = false, Ifu = 0;
      if (c.fuente && c.fuente.encendida && c.fuente.V > 0) {
        if (corto) { sobre = true; Ifu = IMAX; }
        else {
          Ifu = (c.fuente.V - (v('F+') - v('F-'))) / RINT;
          if (Math.abs(Ifu) > IMAX) { sobre = true; v = montar(Rcarga, { prueba: prueba, limitada: Ifu > 0 ? 1 : -1 }); Ifu = IMAX * (Ifu > 0 ? 1 : -1); }
        }
      }
      return { v: v, sobre: sobre, Ifu: Ifu };
    }

    function completo(prueba) {
      var R = null, s, i;
      if (c.carga && c.carga.R) R = c.carga.R;
      if (c.carga && c.carga.bombilla) {
        var L = c.carga.bombilla; R = L.Rfrio * 3;
        for (i = 0; i < 60; i++) {
          s = unaVez(R, prueba);
          var Vl = Math.abs(s.v('Ri') - s.v('Rd')), Rn = Math.max(L.Rfrio, Math.pow(Vl, 0.4) / L.K);
          if (Math.abs(Rn - R) < 1e-6 * R) { R = Rn; break; }
          R = 0.5 * R + 0.5 * Rn;
        }
      }
      s = unaVez(R, prueba); s.R = R;
      return s;
    }

    var s = completo(-1);
    var res = { v: {}, Ifuente: s.Ifu, sobrecarga: s.sobre, carga: null, pol: [] };
    BORNAS.forEach(function (b) { res.v[b] = s.v(b); });
    if (s.R) { var Vc = s.v('Ri') - s.v('Rd'); res.carga = { V: Vc, I: Vc / s.R, P: Vc * Vc / s.R, R: s.R }; }
    pol.forEach(function (m, k) {
      var id = m.id, o = { V: s.v(id + 'VO') - s.v(id + 'COM') };
      o.ImA = m.fusible !== false ? (s.v(id + 'mA') - s.v(id + 'COM')) : 0;
      o.I10 = (s.v(id + 'A10') - s.v(id + 'COM')) / 0.01;
      if (ITEST[m.modo]) {
        var s1 = completo(k), V1 = s1.v(id + 'VO') - s1.v(id + 'COM');
        o.absurda = Math.abs(o.V) > 0.003;
        o.R = (V1 - o.V) / ITEST[m.modo];
      }
      res.pol.push(o);
    });
    return res;
  }

  // Lo que enseña el LCD de 3½ dígitos (hasta 1999 cuentas). «1» = rebose de escala.
  var ESCALA = {
    V2: { max: 1.9995, dec: 3, k: 1 }, V20: { max: 19.995, dec: 2, k: 1 }, V200: { max: 199.95, dec: 1, k: 1 },
    A20m: { max: 19.995, dec: 2, k: 1000 }, A200m: { max: 199.95, dec: 1, k: 1000 }, A10: { max: 19.995, dec: 2, k: 1 },
    O200: { max: 199.95, dec: 1, k: 1 }, O2k: { max: 1.9995, dec: 3, k: 0.001 }, O20k: { max: 19.995, dec: 2, k: 0.001 }
  };
  function lectura(m, o) {
    if (m.modo === 'off') return { texto: null, valor: null };
    if (m.modo === 'VAC') return { texto: '0', valor: 0 };
    var e = ESCALA[m.modo], x;
    if (m.modo.charAt(0) === 'V') x = o.V;
    else if (m.modo === 'A10') x = o.I10;
    else if (m.modo.charAt(0) === 'A') x = o.ImA;
    else {
      // con tensión ajena, el óhmetro marca cualquier cosa (aquí, «ohmios negativos»)
      if (o.absurda) x = -0.61 * o.V * e.max / e.k;
      else x = o.R;
      if (!(x < 5e6)) return { texto: '1', valor: null, rebose: true, absurda: o.absurda };
    }
    x *= e.k;
    if (Math.abs(x) >= e.max) return { texto: (x < 0 ? '-' : '') + '1', valor: null, rebose: true, absurda: o.absurda };
    var t = Math.abs(x).toFixed(e.dec), cero = +t === 0;
    return { texto: (x < 0 && !cero ? '-' : '') + t, valor: cero ? 0 : +x.toFixed(e.dec), dec: e.dec, res: Math.pow(10, -e.dec), absurda: o.absurda };
  }

  // Devuelve una función que dice a qué nudo pertenece cada borna (para saber qué está unido con qué)
  function nudos(cables) {
    var padre = {};
    BORNAS.forEach(function (b) { padre[b] = b; });
    function raiz(b) { while (padre[b] !== b) b = padre[b]; return b; }
    (cables || []).forEach(function (w) { var a = raiz(w[0]), b = raiz(w[1]); if (a !== b) padre[a] = b; });
    return raiz;
  }

  window.CIRCUITO = { resolver: resolver, lectura: lectura, nudos: nudos, BORNAS: BORNAS, ESCALA: ESCALA };
})();
