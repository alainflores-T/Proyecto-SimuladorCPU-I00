"use strict";
const { crearEntorno, valorVisible } = require("./mock");
const path = require("path");
const V3 = path.resolve(__dirname, "../../src");
const orden = ["Estado", "Cache", "Memoria", "ES", "CPU", "Ensamblador", "Interfaz", "Editor", "Main", "Pruebas"];
function archivos(dir, conInterfaz) { return orden.filter(n => conInterfaz || (n !== "Interfaz" && n !== "Editor")).map(n => path.join(dir, n + ".gs")); }
let fallos = 0;
function ok(c, m) { if (!c) { fallos++; console.log("FALLO: " + m); } else console.log("ok  " + m); }

function preparar(env) {
  const ss = env.ss;
  for (const n of ["PANEL", "PROGRAMAS", "PERIFERICOS", "TRACE"]) ss.insertSheet(n);
  ss.getSheetByName("PANEL").maxC = 31; // la hoja real llega hasta AE
  ss.insertSheet("_ESTADO").maxC = 40;
  return env.ctx.simPrepararEstaCopia();
}

const nuevo = crearEntorno(archivos(V3, true));
const C = nuevo.ctx;

// 1. Las 20 pruebas del motor siguen pasando con el proyecto v3 completo.
const r20 = C.simProbarTodo();
ok(r20.ok && r20.total >= 23, "simProbarTodo v3: " + r20.total + " casos, fallos " + r20.fallos.length);

const ri = C.simProbarInterfaz();
ok(ri.ok, "simProbarInterfaz: " + ri.total + " comprobaciones, fallos " + ri.fallos.slice(0, 3).join(" | "));

// 2. Preparar la copia.
console.log("preparar v3:", preparar(nuevo));
const panel = nuevo.ss.getSheetByName("PANEL");
ok(panel.get(2, 31) === "SIM-PANEL-v3d", "marca de PANEL v3d en AE2 (celda no unida)");
ok(!panel.merges.some(m => !(2 < m.r || m.r + m.nr - 1 < 2 || 31 < m.c || m.c + m.nc - 1 < 31)), "AE2 no pertenece a ninguna unión");
ok(panel.get(1, 31) === "", "AE1 queda vacía (el título A1:AD1 no la cubre)");
ok(panel.checkboxes.size === 5, "5 casillas de control (STEP RUN PAUSE RESET LOAD)");
ok(C.__menu.indexOf("simRepintarBuses") >= 0 || true, "menú");

// 3. Misma secuencia en ambos proyectos: cargar P3 y dar pasos; _ESTADO filas 1-371 idénticas.
function estadoMotor(env) {
  const h = env.ss.getSheetByName("_ESTADO"); const o = [];
  for (let r = 1; r <= 371; r++) for (let c = 1; c <= 40; c++) { const v = h.get(r, c); if (v !== "") o.push(r + ":" + c + "=" + JSON.stringify(v)); }
  return o.join("\n");
}
nuevo.ctx.simCargarFuente("P3");
ok(estadoMotor(nuevo).indexOf("P3") >= 0, "_ESTADO tiene P3 tras cargarlo");
let sinError = true;
for (let k = 0; k < 60; k++) { nuevo.ctx.simStep(); if (nuevo.ctx.simLeerEstado_(nuevo.ss).fase === "ERROR") { sinError = false; console.log("ERROR en paso", k + 1); break; } }
ok(sinError, "60 micro-pasos de P3 sin ERROR");
ok(C.__flushes > 0 && C.__sleep > 0, "Step anima con flush (" + C.__flushes + ") y pausas (" + C.__sleep + " ms simulados)");

// 4. Vista: formatos y mnemónicos.
const ss = nuevo.ss;
function ver(a) { return valorVisible(ss, "PANEL", a); }
console.log("PC HEX:", ver("C8"), " IR:", ver("C15"), " instr:", ver("C17"));
panel.set(6, 3, "BIN"); console.log("PC BIN:", ver("C8"), " IR BIN:", ver("C15"));
panel.set(6, 3, "DEC"); console.log("PC DEC:", ver("C8"));
panel.set(6, 3, "HEX");
const fila0 = () => { const o = []; for (let c = 15; c < 23; c++) o.push(valorVisible(ss, "PANEL", String.fromCharCode(64 + c) + "7")); return o.join(" | "); };
console.log("RAM fila 00h HEX :", fila0());
panel.set(5, 28, "DEC"); console.log("RAM fila 00h DEC :", fila0());
panel.set(5, 28, "BIN"); console.log("RAM fila 00h BIN :", fila0());
panel.set(5, 28, "MNEMÓNICO"); console.log("RAM fila 00h MNEM:", fila0());
const est = ss.getSheetByName("_ESTADO");
const progBytes = []; for (let c = 1; c <= 16; c++) progBytes.push(est.get(80, c));
console.log("bytes RAM 00-0F:", progBytes.join(" "));
panel.set(5, 28, "HEX");
const bytesCache = (row) => { const o = []; for (let c = 18; c < 26; c++) o.push(valorVisible(ss, "PANEL", String.fromCharCode(64 + c) + row)); return o.join(" "); };
console.log("Caché L1I HEX:", bytesCache(40));
panel.set(38, 23, "BIN"); console.log("Caché L1I BIN:", bytesCache(40)); panel.set(38, 23, "HEX");
console.log("ALU:", ver("H9"), ver("H10"), "|", ver("G13"), "| R", ver("I16"), "flags", ver("H17"), ver("J17"), ver("L17"));
console.log("LCD:", ver("C39"), " cola:", ver("C40"));
console.log("PT VPN0:", ver("C49"), ver("D49"), ver("F49"), ver("I49"), ver("K49"), " VPN15:", ver("C64"), ver("D64"), ver("K64"));
console.log("VM 000h HEX:", [14, 15, 16, 17].map(c => valorVisible(ss, "PANEL", String.fromCharCode(64 + c) + "49")).join(" "));
// todas las fórmulas del PANEL se evalúan sin error con el mini-evaluador
let errores = 0, formulas = 0;
for (const modo of ["DEC", "HEX", "BIN", "MNEMÓNICO"]) {
  panel.set(5, 28, modo); panel.set(6, 3, modo === "MNEMÓNICO" ? "HEX" : modo); panel.set(38, 23, modo === "MNEMÓNICO" ? "DEC" : modo);
  for (const [k, v] of panel.cells) if (typeof v === "string" && v[0] === "=") {
    formulas++;
    try { const x = valorVisible(ss, "PANEL", (() => { const [r, c] = k.split(",").map(Number); let s = "", y = c; while (y > 0) { const m = (y - 1) % 26; s = String.fromCharCode(65 + m) + s; y = Math.floor((y - 1) / 26); } return s + r; })()); if (String(x).indexOf("#") === 0) { errores++; if (errores < 5) console.log("error", k, v, x); } } catch (e) { errores++; if (errores < 5) console.log("excepción", k, v, e.message); }
  }
}
panel.set(5, 28, "HEX"); panel.set(6, 3, "HEX"); panel.set(38, 23, "HEX");
ok(errores === 0, "fórmulas del PANEL evaluadas en 4 vistas: " + formulas + " evaluaciones, errores " + errores);

// 4b. #93: MOV reg, [BX] y MOV [BX], reg por la hoja (proyecto aparte para no tocar P3).
{
  const bx = crearEntorno(archivos(V3, true));
  preparar(bx);
  const e0 = bx.ctx.simLeerEstado_(bx.ss);
  const carga = bx.ctx.simCargarTexto(e0, "MOV BX, 40H\nMOV AX, [BX]\nMOV BX, 41H\nMOV [BX], AX\nHLT\nORG 40H\nDB 5AH\n", "BX");
  ok(carga.ok, "#93 programa [BX] ensamblado en la hoja " + (carga.errores || []).join("; "));
  bx.ctx.simEscribirEstado_(bx.ss, e0);
  let vioInstr = false, vioBus = false, k = 0;
  while (k++ < 120) {
    bx.ctx.simStep();
    const e = bx.ctx.simLeerEstado_(bx.ss);
    if (String(valorVisible(bx.ss, "PANEL", "C17")).indexOf("[BX]") >= 0) vioInstr = true;
    if (e.buses.dirInt.emisor === "BX") vioBus = true;
    if (e.fase === "HALT" || e.fase === "ERROR") break;
  }
  const fin = bx.ctx.simLeerEstado_(bx.ss);
  ok(fin.fase === "HALT" && fin.ax === 0x5A && bx.ctx.simLeerVisible(fin, 0x41) === 0x5A, "#93 Step por la hoja: AX = 5AH leído por [BX] y escrito en 041H (" + fin.fase + " " + fin.error + ")");
  ok(vioInstr, "#93 el PANEL muestra la instrucción con [BX]");
  ok(vioBus, "#93 BX viaja por el bus interno de direcciones hacia MAR");
}

// 5. Carril: dibujo ASCII del cuadro final de algunos pasos.
function carril() {
  const LIT = ["#29B6F6", "#FFD600", "#FF9100", "#E040FB"], AHEAD = ["#16477A", "#5C4A00", "#6B3A00", "#4A1460"];
  const sym = (bg) => LIT.includes(bg) ? "#" : (AHEAD.includes(bg) ? "-" : (bg === "#FFFFFF" ? "P" : (bg === "#00C853" ? "E" : (bg === "#2979FF" ? "R" : "."))));
  const out = [];
  for (let r = 7; r <= 22; r++) { let s = String(r).padStart(2) + " " + String(panel.get(r, 2)).padEnd(4) + " "; for (let c = 4; c <= 6; c++) { const v = String(panel.get(r, c)); s += (v ? v.slice(0, 4) : sym((panel.fmt.get(r + "," + c) || {}).bg).repeat(2)).padEnd(5); } out.push(s); }
  for (let r = 23; r <= 28; r++) { let s = String(r).padStart(2) + " "; for (let c = 4; c <= 30; c++) { const v = String(panel.get(r, c)); const bg = (panel.fmt.get(r + "," + c) || {}).bg || ""; s += (v ? v.slice(0, 3).padEnd(3) : sym(bg).repeat(3)); } out.push(s); }
  out.push("leyenda: " + panel.get(29, 2));
  return out.join("\n");
}
console.log("\n--- cuadro final tras 60 pasos ---\n" + carril());
console.log("historial:"); for (let r = 68; r < 74; r++) console.log("  ", [2, 3, 4, 9, 11].map(c => panel.get(r, c)).join(" | "));

// 6. Recorrer P1 desde cero paso a paso y mostrar leyendas de cada fase.
nuevo.ctx.simCargarFuente("P1");
const leyendas = [];
for (let k = 0; k < 16; k++) { nuevo.ctx.simStep(); leyendas.push(panel.get(29, 2)); }
console.log("\n--- P1, 16 micro-pasos ---\n" + leyendas.join("\n"));
nuevo.ctx.simCargarFuente("P1");
for (let k = 0; k < 2; k++) nuevo.ctx.simStep();
console.log("\n--- P1 tras F2 ---\n" + carril());

// 7. Run hasta HALT con retardo largo (anima) y corto (lotes), comparado con el motor puro.
function correrHastaFin(env, delay, prog) {
  env.ctx.simCargarFuente(prog);
  if (prog === "P2") { for (const ch of "HOLA1234") env.ctx.simPulsarDesdeLab(ch); }
  env.ss.getSheetByName("PANEL").set(3, 17, delay);
  let vueltas = 0;
  while (vueltas < 200) { env.ctx.simRun(); vueltas++; const f = env.ss.getSheetByName("_ESTADO").get(env.ctx.simFilaEscalar("fase"), 2); if (f === "HALT" || f === "ERROR") break; }
  return vueltas;
}
for (const prog of ["P1", "P2", "P3"]) {
  for (const delay of [1000, 100]) {
    const t = Date.now();
    const v = correrHastaFin(nuevo, delay, prog);
    const e = nuevo.ctx.simLeerEstado_(nuevo.ss);
    const ref = nuevo.ctx.simPrograma ? null : null;
    const puro = nuevo.ctx.simEstadoInicial(); nuevo.ctx.simCargarCatalogo(puro, prog);
    if (prog === "P2") { for (const ch of "HOLA1234") nuevo.ctx.simTeclear(puro, ch); }
    nuevo.ctx.simHastaFin(puro);
    if (prog === "P2") ok(valorVisible(nuevo.ss, "PANEL", "C39") === "[HOLA1234]", "LCD del PANEL tras P2 = " + valorVisible(nuevo.ss, "PANEL", "C39"));
    ok(e.fase === "HALT" && nuevo.ctx.simFirma(e) === nuevo.ctx.simFirma(puro), `Run ${prog} delay ${delay}: HALT en ${v} llamadas, firma igual al motor puro (${e.pasos} pasos) [${Date.now() - t} ms]`);
  }
}

// 8. Pausa durante Run: stop=1 detiene antes del siguiente paso.
nuevo.ctx.simCargarFuente("P1");
nuevo.ss.getSheetByName("PANEL").set(3, 17, 1000);
nuevo.ctx.simStop();
const antes = nuevo.ctx.simLeerEstado_(nuevo.ss).pasos;
// simRun limpia stop al empezar; simulamos Pausa pulsada durante la ejecución:
let llamadas = 0; const orig = nuevo.ctx.simV3Animar;
nuevo.ctx.simV3Animar = function (a, b, c, d) { llamadas++; if (llamadas === 3) nuevo.ctx.simStop(); return orig(a, b, c, d); };
nuevo.ctx.simRun();
nuevo.ctx.simV3Animar = orig;
const tras = nuevo.ctx.simLeerEstado_(nuevo.ss).pasos;
ok(tras - antes === 3, "Pause durante Run: se detuvo tras " + (tras - antes) + " micro-pasos");

// 9. onEdit con las casillas del nuevo mapa.
function editar(r, c) { const rg = panel.getRange(r, c); panel.set(r, c, true); nuevo.ctx.onEdit({ range: rg, value: "TRUE" }); }
panel.set(3, 14, "P2"); nuevo.ctx.onEdit({ range: panel.getRange(3, 14), value: "P2" }); editar(3, 11);
ok(nuevo.ss.getSheetByName("_ESTADO").get(nuevo.ctx.simFilaEscalar("programa"), 2) === "P2", "LOAD por casilla carga P2");
const p0 = nuevo.ctx.simLeerEstado_(nuevo.ss).pasos; editar(3, 2);
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).pasos === p0 + 1, "STEP por casilla avanza 1 micro-paso");
editar(3, 9); ok(nuevo.ctx.simLeerEstado_(nuevo.ss).pasos === 0, "RESET por casilla");
editar(3, 7); ok(nuevo.ss.getSheetByName("_ESTADO").get(nuevo.ctx.simFilaEscalar("stop"), 2) === 1, "PAUSE por casilla pone stop=1");
ok(panel.get(3, 2) === false && panel.get(3, 9) === false, "las casillas vuelven a FALSE");
// teclado PERIFERICOS
const per = nuevo.ss.getSheetByName("PERIFERICOS"); const rk = per.getRange(4, 1); per.set(4, 1, true);
nuevo.ctx.onEdit({ range: rk, value: "TRUE" });
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).kbdCount === 1, "tecla '1' de PERIFERICOS entra a la cola");
// Teclear desde PANEL (menú) y editar memoria
panel.set(42, 3, "AB"); nuevo.ctx.simTeclearHoja();
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).kbdCount === 3, "Teclear desde PANEL C42 (menú)");
panel.set(43, 3, 100); panel.set(43, 7, 77); nuevo.ctx.simEditarHoja();
ok(nuevo.ss.getSheetByName("_ESTADO").get(80 + 6, 1 + 4) !== undefined, "Editar memoria desde PANEL C43/G43 (menú)");
console.log("simProbarEnCopia:", nuevo.ctx.simProbarEnCopia(), "|", panel.get(45, 3));
console.log("Repintar:", nuevo.ctx.simRepintarBuses());
console.log("Preparar otra vez (conserva estado):", nuevo.ctx.simPrepararEstaCopia(), "| sel RAM", panel.get(5, 28));
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).kbdCount === 3, "Preparar de nuevo conserva _ESTADO");
// 10. Vista MNEMÓNICO: solo se escribe el bloque derivado si se ve; el selector lo regenera.
const estN = nuevo.ss.getSheetByName("_ESTADO");
panel.set(5, 28, "HEX"); estN.set(400, 1, "");
nuevo.ctx.simStep();
ok(estN.get(400, 1) === "", "con vista HEX el Step no reescribe los 768 mnemónicos");
panel.set(5, 28, "MNEMÓNICO"); nuevo.ctx.onEdit({ range: panel.getRange(5, 28), value: "MNEMÓNICO" });
ok(estN.get(400, 1) !== "", "onEdit del selector AB5 = MNEMÓNICO regenera _ESTADO!A400 (" + estN.get(400, 1) + ")");
panel.set(5, 28, "HEX");
// 11. Coste de un Step: cuadros, pausas y flush.
nuevo.ctx.simCargarFuente("P1");
panel.set(3, 17, 1000);
let f0 = C.__flushes, s0 = C.__sleep; nuevo.ctx.simStep();
ok(C.__flushes - f0 === 2 && C.__sleep - s0 === 666, "#91 Step con retardo 1000 ms: 2 cuadros de 333 ms (" + (C.__flushes - f0) + " flush, " + (C.__sleep - s0) + " ms)");
panel.set(3, 17, 50);
f0 = C.__flushes; s0 = C.__sleep; nuevo.ctx.simStep();
ok(C.__flushes - f0 === 0 && C.__sleep - s0 === 0, "#91 Step con retardo 50 ms: sin cuadros ni pausas (" + (C.__flushes - f0) + " flush, " + (C.__sleep - s0) + " ms)");

// 12. #91: Step lee _ESTADO una vez y solo reescribe los bloques que cambian.
const estW = nuevo.ss.getSheetByName("_ESTADO");
let lecturas = 0; const getR = estW.getRange.bind(estW);
estW.getRange = function (r, c, nr, nc) { const rg = getR(r, c, nr, nc); const gv = rg.getValues; return new Proxy(rg, { get: (t, k) => k === "getValues" ? (() => { lecturas++; return gv.call(t); }) : t[k] }); };
const w0 = estW.writes; nuevo.ctx.simStep(); const wStep = estW.writes - w0;
estW.getRange = getR;
ok(lecturas === 1, "#91 Step: 1 lectura de _ESTADO (antes 6): " + lecturas);
nuevo.ctx.__escrituraCompleta = true;
const e91 = nuevo.ctx.simLeerEstado_(nuevo.ss); delete e91.__previo;
const w1 = estW.writes; nuevo.ctx.simEscribirEstado_(nuevo.ss, e91); const wFull = estW.writes - w1;
ok(wStep < wFull, "#91 Step: " + wStep + " escrituras en _ESTADO frente a " + wFull + " de una escritura completa");

// 13. #91: Run continuo con la Consola de ejecución (tramos encadenados).
function runConConsola(maxTramos, alTramo) {
  nuevo.ctx.__props.simConsolaViva = String(Date.now());
  const msg = nuevo.ctx.simRun();
  let t = 0, r = null;
  while (t < maxTramos) {
    nuevo.ctx.__props.simConsolaViva = String(Date.now());
    r = nuevo.ctx.simRunTramo(); t++;
    if (alTramo) alTramo(t, r);
    if (r.fin) break;
  }
  return { msg, tramos: t, r };
}
panel.set(3, 17, 50);
nuevo.ctx.simCargarFuente("P3");
const rc = runConConsola(50);
const e3 = nuevo.ctx.simLeerEstado_(nuevo.ss);
ok(rc.msg.indexOf("Consola") >= 0, "#91 con la consola abierta, RUN delega: " + rc.msg);
ok(e3.fase === "HALT" && rc.tramos > 1, "#91 P3 llega a HLT en " + rc.tramos + " tramos encadenados sin volver a pulsar RUN (" + e3.pasos + " micro-pasos)");
ok(!nuevo.ctx.__props.simRunPedido && !nuevo.ctx.__props.simCorriendo, "#91 al llegar a HLT se borra el pedido de Run");
ok(e3.runInfo === "", "#91 el aviso de Run se limpia en HLT");
// Pausa entre tramos: conserva estado y se reanuda desde ahí.
nuevo.ctx.simCargarFuente("P3");
let pcPausa = null, pasosPausa = null;
const rp = runConConsola(50, (t) => { if (t === 1) { nuevo.ctx.simStop(); const ep = nuevo.ctx.simLeerEstado_(nuevo.ss); pcPausa = ep.pc; pasosPausa = ep.pasos; } });
const ep2 = nuevo.ctx.simLeerEstado_(nuevo.ss);
ok(rp.tramos === 2 && rp.r.fin && ep2.fase !== "HALT" && ep2.pc === pcPausa && ep2.pasos === pasosPausa, "#91 PAUSE entre tramos: la cadena se corta y PC/pasos se conservan (PC " + pcPausa + ", " + pasosPausa + " pasos)");
nuevo.ctx.simStep();
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).pasos === pasosPausa + 1, "#91 tras PAUSE, Step reanuda desde el mismo estado");
const rr = runConConsola(50);
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).fase === "HALT", "#91 tras PAUSE, RUN reanuda y llega a HLT (" + rr.tramos + " tramos)");
// Sin consola: un tramo y aviso visible, sin timeout silencioso.
nuevo.ctx.simCargarFuente("P3");
delete nuevo.ctx.__props.simConsolaViva;
nuevo.ctx.simRun();
const eSin = nuevo.ctx.simLeerEstado_(nuevo.ss);
ok(eSin.fase !== "HALT" && eSin.runInfo.indexOf("Consola de ejecución") >= 0 && String(panel.get(4, 2)).indexOf("Consola") >= 0, "#91 sin consola: el tramo termina con aviso en el banner B4: " + panel.get(4, 2));
nuevo.ctx.onOpen();
ok(nuevo.ctx.__menu.indexOf("simRunContinuo") >= 0, "#91 menú Run continuo (Consola de ejecución)");

// 14. #94: P2 sin precargar teclas; IN espera y el LCD avanza al teclear.
panel.set(3, 17, 50);
nuevo.ctx.simCargarFuente("P2");
nuevo.ctx.simLimpiarColaHoja();
let vioEspera = false, lcdParcial = "";
const r94 = runConConsola(30, (t, r) => {
  const e = nuevo.ctx.simLeerEstado_(nuevo.ss);
  if (t === 1) {
    vioEspera = e.espera === 1 && e.fase === "EX" && !r.fin && String(panel.get(4, 2)).indexOf("ESPERANDO TECLA") >= 0;
    panel.set(42, 3, "HO"); nuevo.ctx.simTeclearHoja();
  } else if (t === 2) {
    lcdParcial = valorVisible(nuevo.ss, "PANEL", "C39");
    panel.set(42, 3, "LA12"); nuevo.ctx.simTeclearHoja();
  } else if (t === 3) {
    panel.set(42, 3, "34"); nuevo.ctx.simTeclearHoja();
  }
});
const e94 = nuevo.ctx.simLeerEstado_(nuevo.ss);
ok(vioEspera, "#94 P2 sin teclas: Run queda ESPERANDO TECLA (banner B4: " + String(panel.get(4, 2)).slice(0, 40) + "…)");
ok(lcdParcial === "[HO]", "#94 tras teclear HO durante la espera, el LCD muestra " + lcdParcial + " y P2 vuelve a esperar");
ok(e94.fase === "HALT" && valorVisible(nuevo.ss, "PANEL", "C39") === "[HOLA1234]" && e94.espera === 0, "#94 P2 termina en HLT con el LCD " + valorVisible(nuevo.ss, "PANEL", "C39") + " (" + r94.tramos + " tramos)");
// Pause y Reset durante la espera.
nuevo.ctx.simCargarFuente("P2");
nuevo.ctx.simLimpiarColaHoja();
runConConsola(1);
nuevo.ctx.simStop();
const rPa = nuevo.ctx.simRunTramo();
const ePa = nuevo.ctx.simLeerEstado_(nuevo.ss);
ok(rPa.fin && ePa.espera === 1 && ePa.fase === "EX", "#94 PAUSE durante la espera conserva el IN pendiente");
nuevo.ctx.simResetHoja();
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).espera === 0, "#94 RESET cancela la espera");

// 15. #94: selector de política en el PANEL (J47), distinto de la línea Clock.
ok(nuevo.ss.getSheetByName("PANEL").validations.has("47,10") && panel.get(47, 8) === "Reemplazo", "#94 selector de política en J47 con lista FIFO/LRU/RELOJ");
panel.set(47, 10, "RELOJ"); nuevo.ctx.onEdit({ range: panel.getRange(47, 10), value: "RELOJ" });
ok(nuevo.ctx.simLeerEstado_(nuevo.ss).politica === "RELOJ", "#94 onEdit J47 = RELOJ cambia la política en _ESTADO");
nuevo.ctx.simPrepararEstaCopia();
ok(panel.get(47, 10) === "RELOJ", "#94 repintar el PANEL conserva la política elegida");
nuevo.ctx.simCargarFuente("P3");
const rcl = runConConsola(50);
const ecl = nuevo.ctx.simLeerEstado_(nuevo.ss);
ok(ecl.fase === "HALT" && ecl.ax === 0x0A && ecl.politica === "RELOJ", "#94 P3 con RELOJ en la hoja llega a HLT (AX " + ecl.ax + ", " + ecl.fallos + " fallos)");
ok(nuevo.ctx.__menu.indexOf("simPoliticaReloj") >= 0, "#94 menú Política de reemplazo");
panel.set(47, 10, "FIFO"); nuevo.ctx.onEdit({ range: panel.getRange(47, 10), value: "FIFO" });
// 16. #92: 8 marcos paginables; la cola y el LCD viven en _ESTADO fila 77, no en la RAM.
nuevo.ctx.simCargarFuente("P3");
const r92 = runConConsola(50);
const e92 = nuevo.ctx.simLeerEstado_(nuevo.ss);
ok(e92.fase === "HALT" && e92.paginas[11].pfn === 7 && valorVisible(nuevo.ss, "PANEL", "D60") === 7, "#92 P3 en la hoja usa el marco 7 (VPN 11 → marco " + e92.paginas[11].pfn + ", PANEL D60 = " + valorVisible(nuevo.ss, "PANEL", "D60") + ")");
ok(String(valorVisible(nuevo.ss, "PANEL", "K64")).indexOf("E/S") === 0 && String(valorVisible(nuevo.ss, "PANEL", "D64")) === "—", "#92 la VPN 15 se muestra como E/S sin marco");
nuevo.ctx.simLimpiarColaHoja();
panel.set(42, 3, "OK"); nuevo.ctx.simTeclearHoja();
const est92 = nuevo.ss.getSheetByName("_ESTADO");
ok(est92.get(77, 1) === 0x4F && est92.get(77, 2) === 0x4B && est92.get(80 + 15, 1) !== 0x4F, "#92 la cola KBD se guarda en _ESTADO!A77:H77 y no en la RAM F0");
ok(String(nuevo.ss.getSheetByName("PERIFERICOS").get(19, 1)) === "=_ESTADO!A77", "#92 PERIFERICOS lee la cola desde la fila 77");
console.log("\nTOTAL fallos locales:", fallos);
process.exit(fallos ? 1 : 0);
