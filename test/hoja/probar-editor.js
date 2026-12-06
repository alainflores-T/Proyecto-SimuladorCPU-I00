"use strict";
// Pruebas de hoja (mock) del editor CRUD, alertas, micro-palabra, bus de control,
// bit Ref, Pause y presupuesto de Run.
const { crearEntorno, valorVisible } = require("./mock");
const path = require("path");
const fs = require("fs");
const V3 = path.resolve(__dirname, "../../src");
const orden = ["Estado", "Cache", "Memoria", "ES", "CPU", "Ensamblador", "Interfaz", "Editor", "Main", "Pruebas"];
let fallos = 0;
function ok(c, m) { if (!c) { fallos++; console.log("FALLO: " + m); } else console.log("ok  " + m); }

const env = crearEntorno(orden.map(n => path.join(V3, n + ".gs")));
const C = env.ctx, ss = env.ss;
for (const n of ["PANEL", "PROGRAMAS", "PERIFERICOS", "TRACE"]) ss.insertSheet(n);
ss.getSheetByName("PANEL").maxC = 31;
ss.insertSheet("_ESTADO").maxC = 40;
C.simPrepararEstaCopia();
const ed = ss.getSheetByName("PROGRAMAS"), cat = ss.getSheetByName("CATALOGO"), panel = ss.getSheetByName("PANEL"), est = ss.getSheetByName("_ESTADO");
const F0 = 7;
function editar(hoja, r, c, v) { hoja.set(r, c, v); C.onEdit({ range: hoja.getRange(r, c), value: v === true ? "TRUE" : String(v) }); }
const ACC = { ABRIR: 7, NUEVO: 8, GUARDAR: 9, BORRAR: 10, ENSAMBLAR: 11, CARGAR: 12, RESTAURAR: 13, PANEL: 14 };
function accion(n) { editar(ed, ACC[n], 9, true); }
function escribir(lineas) { for (let i = 0; i < 60; i++) ed.set(F0 + i, 2, i < lineas.length ? lineas[i] : ""); }
function estado() { return String(ed.get(4, 2)); }
function catIds() { const o = []; for (let r = 2; r <= cat.getLastRow(); r++) if (cat.get(r, 1)) o.push(cat.get(r, 1)); return o; }
function catFuente(id) { for (let r = 2; r <= cat.getLastRow(); r++) if (cat.get(r, 1) === id) return cat.get(r, 3); return null; }
const esc = (n) => est.get(C.simFilaEscalar(n), 2);
function hastaFin(max) { for (let k = 0; k < (max || 50); k++) { C.simRun(); const f = esc("fase"); if (f === "HALT" || f === "ERROR") break; } }

// ---- catálogo y editor
ok(ed.get(2, 10) === "SIM-EDITOR-v2", "editor preparado (marca J2)");
ok(catIds().join(",") === "P1,P2,P3", "CATALOGO sembrado con P1,P2,P3 como fuente: " + catIds().join(","));
ok(catFuente("P1") === C.simCatalogo()[0].lineas.join("\n"), "P1 en CATALOGO es el texto fuente, no bytes");
ok(ed.get(2, 2) === "P1" && String(ed.get(F0 + 1, 2)) === "MOV AX, 00H", "el editor abre P1 (B2) con su fuente en B7..");
ok(ed.checkboxes.size === 8, "8 acciones con casilla en I7:I14");

// ---- CREAR
editar(ed, 2, 2, "SUMA");
ok(estado().indexOf("ID nuevo SUMA") >= 0, "escribir un ID nuevo orienta al usuario: " + estado());
accion("NUEVO");
ok(ed.get(2, 2) === "SUMA" && String(ed.get(F0, 2)).indexOf("SUMA") >= 0, "NUEVO deja plantilla con ID SUMA");
escribir(["; SUMA: AX = 2 + 3", "MOV AX, 02H", "ADD AX, 03H", "HLT"]);
ed.set(3, 2, "Suma de prueba");
accion("GUARDAR");
ok(catIds().indexOf("SUMA") >= 0, "GUARDAR crea SUMA en CATALOGO");
ok(estado().indexOf("Creado SUMA") >= 0, "estado: " + estado());
ok(C.simEdIds_(ss).indexOf("SUMA") >= 0 && panel.get(3, 14) === "SUMA", "SUMA aparece en la lista de PANEL N3 y queda seleccionado");
// persistencia: repreparar la copia no borra el catálogo
C.simPrepararEstaCopia();
ok(catIds().join(",") === "P1,P2,P3,SUMA", "tras Preparar otra vez el catálogo persiste: " + catIds().join(","));
ok(ed.get(2, 2) === "SUMA" && ed.get(F0 + 2, 2) === "ADD AX, 03H", "Preparar conserva el texto del editor");

// ---- ENSAMBLAR con errores claros
escribir(["MOV AX, 02H", "MOVE AX, 01H", "MOV EX, 01H", "LD AX, [200H]", "ADD AX, 3000", "JNZ fin2", "HLT"]);
C.__dialogos.length = 0;
accion("ENSAMBLAR");
ok(C.__dialogos.length === 0, "la casilla ENSAMBLAR no abre diálogo (solo B4 y columna C)");
C.simEdEnsamblar(false);
ok(String(ed.get(F0 + 1, 3)).indexOf("mnemonico desconocido 'MOVE'") >= 0, "línea 2: mnemónico desconocido en C8: " + ed.get(F0 + 1, 3));
ok(String(ed.get(F0 + 2, 3)).indexOf("registro invalido 'EX'") >= 0, "línea 3: registro inválido en C9");
ok(String(ed.get(F0 + 3, 3)).indexOf("direccion 200H fuera de rango") >= 0, "línea 4: dirección fuera de rango en C10");
ok(String(ed.get(F0 + 4, 3)).indexOf("inmediato BB8H (3000) fuera de rango (00H-FFH)") >= 0, "línea 5: inmediato fuera de rango en C11");
ok(String(ed.get(F0 + 5, 3)).indexOf("etiqueta no encontrada 'FIN2'") >= 0, "línea 6: etiqueta no encontrada en C12");
ok(ed.get(F0, 3) === "" && (ed.fmt.get((F0 + 1) + ",3") || {}).bg === "#FFCDD2", "solo las líneas con error se marcan en rojo");
ok(estado().indexOf("5 error(es)") >= 0 && (ed.fmt.get("4,2") || {}).bg === "#B71C1C", "estado rojo con conteo: " + estado());
ok(C.__dialogos.some(d => String(d.m).indexOf("Linea 2") >= 0), "diálogo con la lista de errores");
// LOAD con errores no toca la CPU
const antesSwap = est.getRange(100, 1, 1, 32).getValues()[0].join(",");
const antesProg = esc("programa");
editar(panel, 3, 11, true);
ok(est.getRange(100, 1, 1, 32).getValues()[0].join(",") === antesSwap && esc("programa") === antesProg, "LOAD con errores: la CPU no se modifica");
// corregir, ensamblar y correr
escribir(["; SUMA: AX = 2 + 3", "MOV AX, 02H", "ADD AX, 03H", "HLT"]);
accion("GUARDAR");
accion("CARGAR");
ok(esc("programa") === "SUMA" && ss.active === panel, "ENSAMBLAR Y CARGAR carga SUMA y abre PANEL");
hastaFin();
ok(esc("fase") === "HALT" && Number(esc("ax")) === 5, "programa nuevo SUMA corre hasta HLT con AX = 5 (AX=" + esc("ax") + ")");

// ---- EDITAR P1 y LOAD carga exactamente el texto editado (sin guardar)
editar(panel, 3, 14, "P1");
ok(ed.get(2, 2) === "P1", "cambiar PANEL N3 abre P1 en el editor");
const filaBX = (() => { for (let i = 0; i < 60; i++) if (ed.get(F0 + i, 2) === "MOV BX, 04H") return F0 + i; return -1; })();
ed.set(filaBX, 2, "MOV BX, 05H");
editar(panel, 3, 11, true); // LOAD del PANEL
const asmEd = C.simEnsamblar(C.simEdTextoEditor_(ss));
const swapFila0 = est.getRange(100, 1, 1, 32).getValues()[0];
ok(swapFila0[3] === 5 && swapFila0.join(",") === asmEd.imagen.slice(0, 32).join(","), "LOAD: el swap es el ensamblado del texto EDITADO (MOV BX, 05H → byte 05)");
ok(catFuente("P1").indexOf("MOV BX, 04H") >= 0, "el catálogo no cambió (la edición no se guardó)");
ok(estado().indexOf("SIN guardar") >= 0, "el estado avisa que se cargó con cambios sin guardar");
hastaFin();
ok(esc("fase") === "HALT" && Number(esc("ax")) === 15, "P1 editado corre: AX = 5 × 3 = 0FH (AX=" + esc("ax") + ")");
// N3 no pisa un editor con cambios sin guardar
C.__dialogos.length = 0;
editar(panel, 3, 14, "P2");
ok(ed.get(2, 2) === "P1" && ed.get(filaBX, 2) === "MOV BX, 05H" && panel.get(3, 14) === "P1", "con cambios sin guardar, N3 no reemplaza el editor y vuelve a P1");
// guardar la edición = persistente
accion("GUARDAR");
ok(catFuente("P1").indexOf("MOV BX, 05H") >= 0, "GUARDAR persiste la edición de P1 (tipo " + cat.get(2, 4) + ")");
editar(ed, 2, 2, "P2"); accion("ABRIR"); editar(ed, 2, 2, "P1"); accion("ABRIR");
ok(ed.get(filaBX, 2) === "MOV BX, 05H", "reabrir P1 trae la versión guardada");

// ---- sin bytes ni imágenes codificadas: los cargadores internos se sabotean y
// simCatalogo se espía (solo puede usarse para sembrar/etiquetar, nunca al cargar).
const sab = {};
for (const f of ["simBuscarPrograma", "simCargarCatalogo"]) { sab[f] = C[f]; C[f] = () => { throw new Error(f + " no debe usarse al cargar desde la hoja"); }; }
sab.simCatalogo = C.simCatalogo; let usosCat = 0; C.simCatalogo = function () { usosCat++; return sab.simCatalogo(); };
let sinCatalogo = true;
try {
  editar(ed, 2, 2, "P3"); accion("ABRIR");
  editar(panel, 3, 11, true);
  C.simCargarFuente("P2");
} catch (err) { sinCatalogo = false; console.log(err.message); }
ok(sinCatalogo && esc("programa") === "P2" && usosCat === 0, "ABRIR, LOAD y simCargarFuente no usan simCatalogo/simBuscarPrograma/simCargarCatalogo (usos de simCatalogo: " + usosCat + ")");
const imgP2 = C.simEnsamblar(C.simEdTextoEditor_(ss)).imagen;
const swapAll = [].concat(...est.getRange(100, 1, 16, 32).getValues());
ok(swapAll.join(",") === imgP2.join(","), "swap completo = ensamblado del texto visible del editor");
for (const f in sab) C[f] = sab[f];
const fuenteHoja = ["Main", "Editor"].map(n => fs.readFileSync(path.join(V3, n + ".gs"), "utf8")).join("\n");
ok(!/simCargarCatalogo\(/.test(fuenteHoja) && !/simBuscarPrograma\(/.test(fuenteHoja), "Main.gs y Editor.gs no llaman a simCargarCatalogo ni a simBuscarPrograma");
ok(!/\b(swap|ram)\s*\[[^\]]+\]\s*=\s*0x[0-9A-F]{2}/i.test(fuenteHoja), "Main.gs y Editor.gs no escriben bytes literales en RAM/swap");

// ---- BORRAR: menú con diálogo, casilla con doble pulso (sin getUi)
editar(ed, 2, 2, "SUMA"); accion("ABRIR");
C.__respuestas = ["NO"];
ok(C.simEdBorrar() === "cancelado" && catIds().indexOf("SUMA") >= 0 && estado().indexOf("cancelado") >= 0, "menú BORRAR + No: no borra");
accion("CARGAR");
C.__respuestas = ["YES", "NO"]; editar(ed, 2, 2, "SUMA");
ok(C.simEdBorrar() === "rechazado (cargado)" && catIds().indexOf("SUMA") >= 0 && estado().indexOf("está cargado en la CPU") >= 0, "menú: SUMA cargado en CPU, sin segunda confirmación no se borra");
C.__respuestas = ["YES", "YES"];
ok(C.simEdBorrar() === "borrado SUMA" && catIds().indexOf("SUMA") < 0 && C.simEdIds_(ss).indexOf("SUMA") < 0, "menú BORRAR + Sí + Sí: SUMA sale del catálogo y del selector");
ok(esc("programa") === "SUMA", "la CPU conserva su copia en memoria");
// casilla: primer pulso pide confirmación en B4, el segundo borra
editar(ed, 2, 2, "P3"); accion("ABRIR");
C.__dialogos.length = 0;
accion("BORRAR");
ok(catIds().indexOf("P3") >= 0 && estado().indexOf("15 s") >= 0 && C.__dialogos.length === 0, "casilla BORRAR (1.er pulso): no borra, avisa en B4, sin diálogo");
ok(ed.get(ACC.BORRAR, 9) === false, "la casilla BORRAR se desmarca tras el primer pulso");
accion("BORRAR");
ok(catIds().indexOf("P3") < 0, "casilla BORRAR (2.º pulso): P3 sale del catálogo");
accion("RESTAURAR");
ok(catIds().indexOf("P3") < 0 && estado().indexOf("15 s") >= 0, "casilla RESTAURAR (1.er pulso) no restaura aún");
accion("RESTAURAR");
ok(catIds().indexOf("P3") >= 0 && catFuente("P1") === C.simCatalogo()[0].lineas.join("\n"), "casilla RESTAURAR (2.º pulso) repone P3 y el P1 original");

// ---- demo de opcode no pisa el editor
editar(ed, 2, 2, "P1"); accion("ABRIR");
const textoP1 = C.simEdTextoEditor_(ss);
const idAntes = ed.get(2, 2);
const n3Antes = panel.get(3, 14);
C.simEdDemoOpcode();
ok(ed.get(2, 2) === idAntes && C.simEdTextoEditor_(ss) === textoP1, "demo de opcode no cambia el editor (sigue " + ed.get(2, 2) + ")");
ok(panel.get(3, 14) === n3Antes, "demo de opcode no cambia el selector N3");
ok(esc("programa") === "ALERTA_OP", "la demo sí carga ALERTA_OP en la CPU");

// ---- alertas
function banner() { return String(panel.get(4, 2)); }
function bannerRojo() { return (panel.fmt.get("4,2") || {}).bg === "#D50000"; }
C.simEdDemoOpcode(); hastaFin();
ok(esc("fase") === "ERROR" && banner().indexOf("OPCODE DESCONOCIDO") >= 0 && bannerRojo(), "opcode F8H: banner rojo + ERROR: " + banner().slice(0, 90));
ok(String(esc("evento")).indexOf("Opcode desconocido 31") === 0, "evento explicativo: " + esc("evento"));
editar(panel, 3, 9, true);
ok(banner() === "" && esc("fase") === "F1" && !bannerRojo(), "RESET limpia la alerta");
C.simEdDemoVA(); C.simStep();
ok(esc("fase") === "ERROR" && banner().indexOf("VIRTUAL FUERA DE RANGO") >= 0 && String(esc("error")).indexOf("200H > 1FFH") >= 0, "VA 200H: " + banner().slice(0, 100));
editar(panel, 3, 9, true);
C.simEdDemoPA(); C.simStep(); C.simStep();
ok(esc("fase") === "ERROR" && banner().indexOf("FÍSICA FUERA DE RANGO") >= 0, "PA > FFH: " + banner().slice(0, 100));
editar(panel, 3, 9, true);
panel.set(43, 3, 600); panel.set(43, 7, 1); C.simEditarHoja();
ok(esc("fase") === "ERROR" && banner().indexOf("VIRTUAL FUERA DE RANGO") >= 0, "Editar memoria con VA 258H: alerta y alto, sin excepción");
editar(panel, 3, 9, true);

// ---- micro-palabra y bus de control
editar(ed, 2, 2, "P1"); C.__respuestas = []; accion("ABRIR"); accion("CARGAR");
const cols = [7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
const nombres = cols.slice(0, 19).map(c => panel.get(32, c));
ok(nombres.join(" ") === "En_PC Ld_MAR En_MAR Mem_R Mem_W Ld_MDR En_MDR Ld_IR En_ALU Ld_AX En_AX Ld_BX En_BX Ld_CX En_CX Ld_DX En_DX En_KBD Ld_LCD", "19 focos con nombre: " + nombres.join(" "));
const reset0 = panel.get(35, 5);
ok(panel.get(35, 2) === "RESET" && String(reset0) === "1" && (panel.fmt.get("35,2") || {}).bg === "#FF1744", "RESET encendido tras LOAD/Reset");
C.simStep();
const foco = (n) => ({ v: panel.get(33, cols[nombres.indexOf(n)]), bg: (panel.fmt.get("33," + cols[nombres.indexOf(n)]) || {}).bg });
ok(foco("En_PC").v === "1" && foco("En_PC").bg === "#00E676" && foco("Ld_MAR").v === "1", "F1: En_PC y Ld_MAR encendidos");
ok(foco("En_MDR").v === "Z" && foco("Mem_R").v === "0" && foco("En_AX").v === "Z", "inactivos: En_* = Z (High-Z), Ld/Mem = 0");
ok(String(panel.get(36, 7)).indexOf("PC 000H") === 0 && panel.get(36, 10) === "High-Z", "buffers: dir. interno = PC 000H, datos interno = High-Z");
const clk1 = panel.get(34, 5); C.simStep(); const clk2 = panel.get(34, 5);
ok(String(clk1)[0] !== String(clk2)[0] && String(panel.get(35, 5)) === "0", "CLOCK alterna (" + clk1 + " → " + clk2 + ") y RESET se apaga");
let vioRead = false; for (let k = 0; k < 8; k++) { C.simStep(); if (String(panel.get(32, 5)) === "1" && foco("Mem_R").v === "1") vioRead = true; }
ok(vioRead, "READ y Mem_R se encienden juntos en una lectura de memoria");
C.simEdAbrir("P2"); C.simEdCargar(true); C.simPulsarDesdeLab("A");
let vioIo = false; for (let k = 0; k < 40 && !vioIo; k++) { C.simStep(); if (String(panel.get(36, 5)) === "1") vioIo = foco("En_KBD").v === "1" || foco("Ld_LCD").v === "1"; }
ok(vioIo, "EN I/O se enciende con En_KBD / Ld_LCD en IN/OUT");

// ---- bit Ref visible en la tabla de páginas
C.simEdAbrir("P3"); C.simEdCargar(true);
const refVis = (vpn) => valorVisible(ss, "PANEL", "I" + (49 + vpn));
let refVisto = false;
for (let k = 0; k < 40; k++) { C.simStep(); const p2 = est.get(120 + 2, 1); if (Number(p2) === 1 && Number(refVis(2)) === 1) { refVisto = true; break; } }
ok(refVisto, "VPN 2 cargada y accedida: Ref = 1 en PANEL!I51 (no solo en _ESTADO)");
hastaFin();
const e = C.simLeerEstado_(ss);
const desalojadas = []; for (let v = 0; v < 15; v++) if (!e.paginas[v].p && e.registroFallos.indexOf(v) >= 0) desalojadas.push(v);
ok(desalojadas.length > 0 && desalojadas.every(v => Number(refVis(v)) === 0), "páginas desalojadas por FIFO quedan con Ref = 0 en el PANEL: VPN " + desalojadas.join(","));

// ---- Pause entre micro-pasos y presupuesto de Run
C.simEdAbrir("P1"); C.simEdCargar(true);
panel.set(3, 17, 1000);
let n = 0; const orig = C.simV3Animar;
C.simV3Animar = function (a, b, c, d) { n++; if (n === 2) C.simStop(); return orig(a, b, c, d); };
const msg = C.simRun(); C.simV3Animar = orig;
ok(C.simLeerEstado_(ss).pasos === 2 && msg.indexOf("pausa") >= 0 && String(esc("evento")).indexOf("PAUSA") === 0, "Pause (propiedad del documento) detiene Run tras el micro-paso en curso: " + msg);
C.__props.simCorriendo = String(Date.now());
ok(C.simRun() === "Run ya está en marcha.", "un segundo Run simultáneo no arranca otro bucle");
delete C.__props.simCorriendo;
// reloj falso: cada micro-paso tarda 4 s
const DateReal = C.Date; let falso = 0;
C.Date = { now: () => falso };
const mp = C.simMicroPaso; C.simMicroPaso = function (x) { falso += 4000; return mp(x); };
panel.set(3, 17, 300);
const r2 = C.simRun();
C.simMicroPaso = mp; C.Date = DateReal;
ok(falso <= 25000 && r2.indexOf("tope de tiempo") >= 0, "con pasos de 4 s, Run para a tiempo: " + r2 + " (reloj " + falso + " ms ≤ 25000)");
ok(C.__props.simCorriendo === undefined, "la marca de Run en marcha se limpia al terminar");
// Reset durante Run: en la hoja real Reset espera el candado; se simula
// ejecutándolo justo al soltar Run el candado tras su 2.º micro-paso.
C.simEdCargar(true); let m = 0, dentro = false;
const cand = C.simConCandado_;
C.simConCandado_ = function (fn, ms) { const r = cand(fn, ms); if (!dentro) { m++; if (m === 2) { dentro = true; C.simResetHoja(); dentro = false; } } return r; };
panel.set(3, 17, 1000); const r3 = C.simRun(); C.simConCandado_ = cand;
const tr = C.simLeerEstado_(ss);
ok(tr.pasos === 0 && tr.fase === "F1" && r3.indexOf("pausa") >= 0, "Reset durante Run: Run se detiene (" + r3 + ") y el estado queda reiniciado (pasos " + tr.pasos + ")");
// ---- activador simple: getUi lanza, el nombre de pestaña no coincide en mayúsculas, e.value es boolean
const uiOk = C.SpreadsheetApp.getUi;
C.SpreadsheetApp.getUi = () => { throw new Error("Cannot call SpreadsheetApp.getUi() from a simple trigger"); };
C.__dialogos.length = 0;
ed.setName("Programas");
function pulso(filaAcc, valor) {
  ed.set(filaAcc, 9, valor);
  C.onEdit({ range: ed.getRange(filaAcc, 9), value: valor });
}
// escribir en B7 debe actualizar B4 aunque la pestaña se llame "Programas"
editar(ed, F0, 2, "MOV AX, 01H");
ok(estado().indexOf("Editor modificado") >= 0, "escribir en B7 actualiza B4 también si la pestaña es Programas: " + estado());
pulso(ACC.NUEVO, true);
ok(ed.get(2, 2) && String(ed.get(F0, 2)).indexOf("programa nuevo") >= 0, "casilla NUEVO funciona con getUi lanzando y pestaña Programas (ID=" + ed.get(2, 2) + ")");
ok(ed.get(ACC.NUEVO, 9) === false, "NUEVO se desmarca aunque getUi no exista");
escribir(["MOV AX, 02H", "ADD AX, 03H", "ST [40H], AX", "HLT"]);
ed.set(2, 2, "SIMPLE"); ed.set(3, 2, "Desde casilla");
pulso(ACC.GUARDAR, true);
ok(catIds().indexOf("SIMPLE") >= 0 && estado().indexOf("Creado SIMPLE") >= 0, "casilla GUARDAR funciona sin getUi: " + estado());
escribir(["MOVE AX, 01H", "HLT"]);
C.__dialogos.length = 0;
pulso(ACC.ENSAMBLAR, true);
ok(estado().indexOf("error") >= 0 && String(ed.get(F0, 3)).indexOf("mnemonico desconocido") >= 0, "casilla ENSAMBLAR muestra el error en B4/C sin diálogo");
ok(C.__dialogos.length === 0, "ningún diálogo en el camino de casilla cuando getUi lanza");
escribir(["MOV AX, 02H", "ADD AX, 03H", "ST [40H], AX", "HLT"]);
pulso(ACC.CARGAR, true);
ok(esc("programa") === "SIMPLE" && esc("fase") === "F1", "casilla CARGAR ensambla el editor y carga la CPU sin getUi");
pulso(ACC.BORRAR, true);
ok(catIds().indexOf("SIMPLE") >= 0 && estado().indexOf("15 s") >= 0, "sin getUi, el 1.er pulso de BORRAR pide confirmación en B4");
pulso(ACC.BORRAR, "VERDADERO");
ok(catIds().indexOf("SIMPLE") < 0, "el 2.º pulso (valor VERDADERO) borra SIMPLE");
ok(ed.get(ACC.BORRAR, 9) === false, "BORRAR queda desmarcada tras el error o la acción");
// error de la acción se publica en B4
const guardarOk = C.simEdGuardar;
C.simEdGuardar = () => { throw new Error("fallo forzado de prueba"); };
pulso(ACC.GUARDAR, true);
ok(estado().indexOf("GUARDAR falló: fallo forzado de prueba") >= 0, "una excepción en la casilla se publica en B4: " + estado());
ok(ed.get(ACC.GUARDAR, 9) === false, "la casilla se desmarca aunque la acción lance");
C.simEdGuardar = guardarOk;
C.SpreadsheetApp.getUi = uiOk;
ed.setName("PROGRAMAS");
C.__dialogos.length = 0;

// ---- pruebas en memoria en la copia
console.log("simProbarEnCopia:", C.simProbarEnCopia(), "|", panel.get(45, 3));
ok(String(panel.get(45, 3)).indexOf("✔ Pruebas OK") === 0 && panel.merges.some(mm => mm.r === 45 && mm.c === 3 && mm.nc === 10), "C45:L45 unida muestra el resumen completo sin cortar");
console.log("\nTOTAL fallos editor:", fallos);
process.exit(fallos ? 1 : 0);
