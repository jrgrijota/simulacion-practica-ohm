// Resistencias de la práctica «Ley de Ohm con polímetro».
// Guiada: resistencias de práctica con letra (A, B, C). Libre: las 30 numeradas, una por alumno.
// Todas son de 1/4 W. «nom» es el valor del código de colores (Ω), «tol» la tolerancia (%)
// y «real» el valor que de verdad tiene la pieza (Ω), que es el que sale al medir.
// Los valores reales de los dos juegos no coinciden, para que la Guiada no revele la clave de la Libre.
// La clave de las numeradas va en la guía docente.
(function () {
  var CIFRA = ['negro', 'marron', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco'];
  function bandas(nom, tol) {
    var e = Math.floor(Math.log10(nom)) - 1, m = Math.round(nom / Math.pow(10, e));
    return [CIFRA[Math.floor(m / 10)], CIFRA[m % 10], CIFRA[e], tol === 10 ? 'plata' : 'oro'];
  }
  function r(nom, real, tol) { tol = tol || 5; return { nom: nom, real: real, tol: tol, bandas: bandas(nom, tol) }; }
  var libre = [
    r(180, 176.3), r(390, 402.1), r(1000, 978), r(120, 122.9), r(680, 661.5),
    r(470, 484.6), r(270, 263.8), r(150, 147.6), r(560, 571.2), r(820, 796.4),
    r(100, 102.7), r(330, 351.4, 10), r(220, 214.9), r(1000, 1031), r(100, 97.2),
    r(220, 226.4), r(330, 338.4), r(470, 458.3), r(680, 702.8), r(120, 117.4),
    r(390, 381.7), r(150, 153.9), r(560, 543.6), r(270, 278.5), r(820, 762.0, 10),
    r(180, 184.8), r(1000, 1012), r(680, 668.9), r(390, 395.2), r(470, 476.1)
  ];
  window.RESISTENCIAS = {
    CIFRA: CIFRA,
    NOMBRE: { negro: 'negro', marron: 'marrón', rojo: 'rojo', naranja: 'naranja', amarillo: 'amarillo', verde: 'verde', azul: 'azul', violeta: 'violeta', gris: 'gris', blanco: 'blanco', oro: 'oro', plata: 'plata' },
    guiada: { A: r(100, 101.3), B: r(220, 223.0), C: r(470, 462.5) },
    libre: libre.reduce(function (o, x, i) { o[i + 1] = x; return o; }, {}),
    // Bombilla de linterna de 6 V y 100 mA (reto final de Libre): su filamento no cumple la ley de Ohm.
    // I = K · V^0,6 (el wolframio aumenta su resistencia al calentarse); en frío mide unos 8 Ω.
    bombilla: { Vn: 6, K: 0.1 / Math.pow(6, 0.6), Rfrio: 8, Vmax: 7.5 }
  };
})();
