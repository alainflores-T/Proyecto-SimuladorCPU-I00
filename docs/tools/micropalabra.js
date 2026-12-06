"use strict";
// Traza, con el motor real (src/*.gs), los micro-pasos de UNA instrucción:
// fase, bits de la micro-palabra (28), hexadecimal y señales activas.
// Uso: node docs/tools/micropalabra.js "MOV BX, 40H" "ADD AX, DX" [--n=k]
//   Las instrucciones se ensamblan en orden; se traza la k-ésima (por defecto la última antes de HLT).
var c = require("./_cargar.js");
var args = process.argv.slice(2);
var lineas = args.filter(function (a) { return a.indexOf("--") !== 0; });
var k = lineas.length - 1;
args.forEach(function (a) { if (a.indexOf("--n=") === 0) k = Number(a.slice(4)); });
var e = c.simEstadoInicial();
var r = c.simCargarTexto(e, lineas.join("\n") + "\nHLT", "T");
if (!r.ok) { console.error(r.errores.join("\n")); process.exit(1); }
function agrupa(b) { return b.replace(/(.{4})/g, "$1 ").trim(); }
var pcObjetivo = r.listado[k].va;
var trazando = false, total = 0;
console.log("Instrucción: " + lineas[k] + "   bytes: " + r.listado[k].bytes.map(function (x) { return ("0" + x.toString(16).toUpperCase()).slice(-2); }).join(" ") + "   VA " + pcObjetivo.toString(16).toUpperCase());
console.log("Orden de bits (izq. a der.): " + c.SIM_SENALES.join(" "));
var guard = 0;
while (guard++ < 400 && e.fase !== "HALT" && e.fase !== "ERROR") {
  var antes = e.fase;
  var pcAntes = e.pc;
  if (antes === "F1" && e.pc === pcObjetivo) trazando = true;
  else if (antes === "F1" && trazando) break;
  c.simMicroPaso(e);
  if (trazando) {
    var act = c.SIM_SENALES.filter(function (s) { return e.senales[s]; });
    console.log(antes + " | " + agrupa(e.bits) + " | " + e.palabra + " | " + (act.join(" ") || "—") + " | " + e.evento + " | dirInt=" + JSON.stringify(e.buses.dirInt) + " datInt=" + JSON.stringify(e.buses.datInt) + " dirExt=" + JSON.stringify(e.buses.dirExt) + " datExt=" + JSON.stringify(e.buses.datExt));
  }
}
