"use strict";
// Verifica con el motor real (src/*.gs) todas las cifras del guion del video 06 y de los videos 05 y 07.
// Uso, desde la raíz del repositorio: node videos/06-cache-multinivel-practica/verificar.js
var fs = require("fs");
var path = require("path");
var vm = require("vm");
var raiz = path.resolve(__dirname, "..", "..");
var archivos = ["Estado", "Cache", "Memoria", "ES", "CPU", "Ensamblador", "Interfaz", "Editor", "Pruebas", "Main"];
var ctx = { console: console, Math: Math, parseInt: parseInt, isNaN: isNaN, Object: Object, Array: Array, String: String, Number: Number, Error: Error, JSON: JSON, RegExp: RegExp };
vm.createContext(ctx);
archivos.forEach(function (n) {
  var f = "src/" + n + ".gs";
  vm.runInContext(fs.readFileSync(path.join(raiz, f), "utf8"), ctx, { filename: f });
});
var fallos = 0;
function igual(nombre, real, esperado) {
  var ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) fallos++;
  console.log((ok ? "OK    " : "FALLO ") + nombre + ": " + JSON.stringify(real) + (ok ? "" : " (esperado " + JSON.stringify(esperado) + ")"));
}
function hx(a) { return a.map(function (x) { return ("0" + x.toString(16)).slice(-2).toUpperCase(); }).join(" "); }

// ---- P1 (video 06)
var e = ctx.simEstadoInicial();
ctx.simCargarCatalogo(e, "P1");
var n = 0;
var pasos = {};
while (e.fase !== "HALT" && n < 500) {
  ctx.simMicroPaso(e);
  n++;
  if (n === 5 || n === 8 || n === 41) pasos[n] = { evento: e.evento, cache: e.cacheNota, l1i: e.cont.l1iH + "/" + e.cont.l1iM, l2: e.cont.l2H + "/" + e.cont.l2M, l1iLinea: hx(e.l1i.b), base: e.l1i.base };
  if (n === 4) igual("micro-paso 4: fallos de página", e.fallos, 1);
}
igual("micro-paso 5 evento", pasos[5].evento, "F2 L1I MISS L2 MISS");
igual("micro-paso 5 contadores L1I y L2", [pasos[5].l1i, pasos[5].l2], ["0/1", "0/1"]);
igual("micro-paso 5 línea L1I (base y bytes)", [pasos[5].base, pasos[5].l1iLinea], [0, "10 00 12 04 14 03 1E 01"]);
igual("micro-paso 8 evento y contadores", [pasos[8].evento, pasos[8].l1i, ctx.simTasa(1, 1)], ["F5 L1I HIT", "1/1", 50]);
igual("micro-paso 41 evento", pasos[41].evento, "F2 L1I MISS L2 MISS");
igual("micro-paso 41 línea L1I (base y bytes)", [pasos[41].base, pasos[41].l1iLinea], [8, "38 03 8C 00 A0 08 08 00"]);
igual("P1 micro-pasos", e.pasos, 125);
igual("P1 L1I aciertos y fallos", [e.cont.l1iH, e.cont.l1iM], [26, 2]);
igual("P1 Hit Rate L1I", ctx.simTasa(e.cont.l1iH, e.cont.l1iM), 92.9);
igual("P1 L2 aciertos y fallos", [e.cont.l2H, e.cont.l2M], [0, 2]);
igual("P1 L1D (lecturas y escrituras)", [e.cont.l1dRH, e.cont.l1dRM, e.cont.l1dWH, e.cont.l1dWM], [0, 0, 0, 0]);
igual("P1 AX, BX, CX, DX, PC", [e.ax, e.bx, e.cx, e.dx, e.pc], [12, 4, 0, 4, 16]);
igual("P1 L2.0 y L2.1 (base)", [e.l2[0].base, e.l2[1].base], [0, 8]);
var tr = [];
e.trace.forEach(function (f, i) { if (/MISS/.test(f[17])) tr.push(i + 2); });
igual("TRACE: filas con Miss (micro-paso n = fila n + 1)", tr, [6, 42]);
igual("TRACE: fila 9", e.trace[7][17], "L1I HIT");

// ---- Variante de 10 vueltas (MOV CX, 0AH en B10)
var lineas = ctx.simBuscarPrograma("P1").lineas.slice();
igual("B10 es MOV CX, 03H", lineas[3], "MOV CX, 03H");
lineas[3] = "MOV CX, 0AH";
var v = ctx.simEstadoInicial();
ctx.simCargarTexto(v, lineas.join("\n"), "P1X");
while (v.fase !== "HALT") ctx.simMicroPaso(v);
igual("variante: L1I aciertos y fallos", [v.cont.l1iH, v.cont.l1iM], [68, 2]);
igual("variante: Hit Rate", ctx.simTasa(v.cont.l1iH, v.cont.l1iM), 97.1);
igual("variante: AX y micro-pasos", [v.ax, v.pasos], [40, 307]);

// ---- P3 (videos 05 y 07)
var cifras = { FIFO: [140, 11], LRU: [137, 10], RELOJ: [140, 11] };
Object.keys(cifras).forEach(function (pol) {
  var p = ctx.simEstadoInicial();
  p.politica = pol;
  ctx.simCargarCatalogo(p, "P3");
  while (p.fase !== "HALT") ctx.simMicroPaso(p);
  igual("P3 " + pol + ": micro-pasos y fallos", [p.pasos, p.fallos], cifras[pol]);
  igual("P3 " + pol + ": write-backs", p.writebacks, 0);
  if (pol === "FIFO") {
    igual("P3 FIFO: L1I", [p.cont.l1iH, p.cont.l1iM, ctx.simTasa(p.cont.l1iH, p.cont.l1iM)], [18, 4, 81.8]);
    igual("P3 FIFO: L1D", [p.cont.l1dRH + p.cont.l1dWH, p.cont.l1dRM + p.cont.l1dWM], [0, 9]);
    igual("P3 FIFO: L2", [p.cont.l2H, p.cont.l2M], [0, 13]);
    igual("P3 FIFO: VPN 11 en el marco 7", p.paginas[11].pfn, 7);
  }
});
console.log(fallos ? "FALLOS: " + fallos : "TODO OK");
process.exit(fallos ? 1 : 0);
