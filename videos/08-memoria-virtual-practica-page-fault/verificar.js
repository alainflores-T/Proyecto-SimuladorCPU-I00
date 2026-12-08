"use strict";
// Verifica con el motor real (src/*.gs) las cifras del guion del video 08 (programa_PF1.asm con LRU).
// Uso, desde la raíz del repositorio: node videos/08-memoria-virtual-practica-page-fault/verificar.js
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
var fuente = fs.readFileSync(path.join(__dirname, "programa_PF1.asm"), "utf8");
var fallos = 0;
function igual(nombre, real, esperado) {
  var ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) fallos++;
  console.log((ok ? "OK    " : "FALLO ") + nombre + ": " + JSON.stringify(real) + (ok ? "" : " (esperado " + JSON.stringify(esperado) + ")"));
}
function tabla(e) {
  return e.paginas.map(function (p, i) { return i + ":" + (p.p ? (p.pfn < 0 ? "IO" : "M" + p.pfn) : "-") + (p.dirty ? "D" : ""); }).join(" ");
}
function correr(pol) {
  var e = ctx.simEstadoInicial();
  e.politica = pol;
  var r = ctx.simCargarTexto(e, fuente, "PF1");
  if (!r.ok) { console.log("No ensambla: " + r.errores.join("; ")); process.exit(1); }
  var n = 0;
  return {
    e: e,
    paso: function () { ctx.simMicroPaso(e); n++; },
    hastaEspera: function () {
      var k = 0;
      while (e.fase !== "HALT" && e.fase !== "ERROR" && !ctx.simEsperandoTecla(e) && k < 800) { ctx.simMicroPaso(e); n++; k++; }
    },
    n: function () { return n; }
  };
}

// ---- LRU, el recorrido del video
var s = correr("LRU");
var e = s.e;
igual("carga: política", e.politica, "LRU");
s.paso(); s.paso();
igual("micro-paso 2: evento y próxima fase", [e.evento, e.fase], ["PAGE FAULT VPN 0 marco libre 0", "PF3"]);
s.paso();
igual("micro-paso 3: evento y próxima fase", [e.evento, e.fase], ["PAGE FAULT carga VPN 0 marco 0", "PF4"]);
s.paso();
igual("micro-paso 4: evento", e.evento, "PAGE FAULT VPN 0 PFN 0");
igual("VPN 0 presente en el marco 0", [e.paginas[0].p, e.paginas[0].pfn], [1, 0]);
s.hastaEspera();
igual("primera espera: micro-paso", s.n(), 112);
igual("primera espera: banner", e.banner, "ESPERANDO TECLA");
igual("primera espera: tabla de páginas", tabla(e), "0:M0 1:M1D 2:M2 3:M3 4:M4 5:M5 6:M6 7:M7 8:- 9:- 10:- 11:- 12:- 13:- 14:- 15:IO");
igual("primera espera: RAM[20H] y swap[020h]", [e.ram[0x20], e.swap[0x20]], [0x55, 0]);
ctx.simTeclear(e, "A");
var n0 = s.n();
while (e.fase !== "PF2" && s.n() < 900) s.paso();
igual("STEP desde la tecla hasta PF2", s.n() - n0, 10);
igual("víctima elegida", e.evento, "PAGE FAULT VPN 8 víctima VPN 1 marco 1");
s.paso();
igual("PF2: evento y write-backs", [e.evento, e.writebacks], ["PAGE FAULT write-back VPN 1 marco 1", 1]);
igual("PF2: swap[020h]", e.swap[0x20], 0x55);
s.paso();
igual("PF3: evento", e.evento, "PAGE FAULT carga VPN 8 marco 1");
s.paso();
igual("PF4: evento", e.evento, "PAGE FAULT VPN 8 PFN 1");
igual("PF4: VPN 1 en swap; VPN 8 en el marco 1 sin Dirty", [e.paginas[1].p, e.paginas[8].pfn, e.paginas[8].dirty], [0, 1, 0]);
igual("9 Page Faults hasta aquí", e.fallos, 9);
s.hastaEspera();
igual("segunda espera: micro-paso", s.n(), 136);
ctx.simTeclear(e, "B");
s.hastaEspera();
igual("fin: fase y micro-pasos", [e.fase, s.n()], ["HALT", 158]);
igual("fin: DX y PC", [e.dx, e.pc], [0x55, 0x1A]);
igual("fin: Page Faults y write-backs", [e.fallos, e.writebacks], [10, 1]);
igual("fin: orden de Page Faults", e.registroFallos, [0, 1, 2, 3, 4, 5, 6, 7, 8, 1]);
igual("fin: tabla de páginas", tabla(e), "0:M0 1:M2 2:- 3:M3 4:M4 5:M5 6:M6 7:M7 8:M1 9:- 10:- 11:- 12:- 13:- 14:- 15:IO");

// ---- FIFO: la primera víctima es el código (VPN 0)
var f = correr("FIFO");
f.hastaEspera();
ctx.simTeclear(f.e, "A");
while (f.e.fase !== "PF2" && f.e.fase !== "PF3" && f.n() < 900) f.paso();
igual("FIFO: primera víctima es la VPN 0", /víctima VPN 0 marco 0/.test(f.e.evento), true);

console.log(fallos ? "FALLOS: " + fallos : "TODO OK");
process.exit(fallos ? 1 : 0);
