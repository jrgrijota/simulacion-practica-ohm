# Práctica: ley de Ohm con polímetro

Práctica virtual de laboratorio de [SimulaCiencia](https://simulaciencia.es/) para 3.º de ESO y Bachillerato. El alumnado monta un circuito con una fuente de 0 a 12 V, un portarresistencias y dos polímetros, mide tensión e intensidad y obtiene R de la pendiente de la recta V–I.

## Qué se hace

- **Leer el código de colores** de la resistencia con la lupa ×5 y anotar su valor nominal y su tolerancia.
- **Montar el circuito** arrastrando cables de borna a borna: amperímetro en serie, voltímetro en paralelo.
- **Elegir función y escala** girando el selector de cada polímetro.
- **Medir** cinco pares V–I sin pasar de 4 V, dibujar la recta y calcular R.
- **Comprobar** con el óhmetro (con la resistencia fuera del circuito) y decidir si R está dentro de la tolerancia.

No hay botones en el banco: todo se arrastra, como en el laboratorio. Los errores dejan huella: el fusible de mA se funde si el amperímetro se pone en paralelo, la resistencia de 1/4 W se calienta y se quema por encima de su potencia y cambiar cables con la fuente encendida queda anotado en el informe. El polímetro fundido y la resistencia quemada se llevan a la repisa del técnico.

## Niveles

- **Guiada**: resistencias de práctica A, B y C, guion de 7 pasos y cuaderno que corrige el técnico.
- **Libre**: 30 resistencias numeradas (cada una con su valor real dentro de la tolerancia; la clave está en `js/resistencias.js` y en la guía docente), hoja sin corregir, gráfica y exportación a CSV. Reto final: la bombilla de 6 V, que no cumple la ley de Ohm.
- **ESO / Bach**: en Bachillerato se añade la incertidumbre de cada polímetro (V: 0,5 % + 2 dígitos; I: 1,2 % + 2 dígitos) y u(R).

## Parámetros del enlace

`?nivel=guiada|libre` · `?curso=eso|bach` · `?resistencia=A|B|C|1…30`

## Cómo está hecha

HTML, CSS y JavaScript sin dependencias ni compilación. El banco es SVG (2 px = 1 mm).

- `js/circuito.js`: resuelve el circuito por análisis nodal (los cables unen bornas; cada aparato aporta sus resistencias internas).
- `js/practica.js`: banco, arrastre, calor, fusibles y teclado.
- `js/cuaderno.js`: guion, cuaderno, gráfica y CSV.
- `js/lab/`: dibujos de los aparatos.

Para probarla en local: `python3 -m http.server` y abrir `http://localhost:8000/`.

## Licencia

Código bajo licencia MIT (`LICENSE`). Contenidos didácticos bajo CC BY-SA 4.0 (`LICENSE-CONTENT.md`).
