// Main.gs — menú, Step/Run/Stop/Reset y preparación de la copia.
// v3: el PANEL lo dibuja Interfaz.gs (buses animados). El motor no cambia.
// onOpen solo crea el menú. No hay disparadores instalables
// (las casillas no llaman a getUi: confirmación en la hoja).
// Ni UrlFetch, ni Drive, ni web app.
// Toda escritura exige la hoja copia y el script copia.
// Proyecto: Estado, Cache, Memoria, ES, CPU, Ensamblador, Interfaz,
// Main, Pruebas (.gs) y Laboratorio.html. Ver INSTALAR.md.

var SIM_VIEJOS = [
  "Config", "CPU", "Util", "Decoder", "ALU", "Registros", "Buses", "Microcodigo",
  "animaciones", "loader", "ProgramLoader", "Assembler", "Editor", "Catalog",
  "Disassembler", "FetchBytes", "MemoriaFisica", "MarcosRAM", "MUU", "SwapVM",
  "ReemplazoPaginas", "CacheEstructura", "CacheLogica", "CacheVisual",
  "loCycles", "IoCycle", "Keyboard", "LCD", "Issue22", "UI"
];

function simLibro_() {
  if (typeof SpreadsheetApp === "undefined" || typeof ScriptApp === "undefined") {
    throw new Error("Esta función solo corre dentro de la copia de Apps Script.");
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("No hay una hoja activa.");
  simExigirIds(ss.getId(), ScriptApp.getScriptId());
  return ss;
}

function simNombreIgual_(a, b) {
  return String(a || "").toLowerCase() === String(b || "").toLowerCase();
}

// getSheetByName es insensible a mayúsculas; getName() no lo es.
// Por eso onEdit no debe comparar con === "PROGRAMAS": si la pestaña
// se llama "Programas", el menú funciona y las casillas no.
function simBuscarHoja_(ss, nombre) {
  if (!ss || !nombre) return null;
  var hoja = ss.getSheetByName(nombre);
  if (hoja) return hoja;
  var todas = ss.getSheets ? ss.getSheets() : [];
  var i;
  for (i = 0; i < todas.length; i++) {
    if (simNombreIgual_(todas[i].getName(), nombre)) return todas[i];
  }
  return null;
}

function simRenombrarHoja_(hoja, nombre) {
  if (!hoja || hoja.getName() === nombre) return hoja;
  // Sheets no acepta un cambio solo de mayúsculas en un paso.
  try {
    hoja.setName(nombre + "\u00b7tmp");
    hoja.setName(nombre);
  } catch (err) {
    try { hoja.setName(nombre); } catch (err2) {}
  }
  return hoja;
}

function simHoja_(ss, nombre) {
  var hoja = simBuscarHoja_(ss, nombre);
  if (!hoja) return ss.insertSheet(nombre);
  if (hoja.getName() !== nombre) simRenombrarHoja_(hoja, nombre);
  return hoja;
}

// Casillas: e.value puede ser true, "TRUE" o "VERDADERO" (hoja en español).
function simCasillaMarcada_(valor, rango) {
  if (valor === true || valor === 1) return true;
  var s = String(valor === null || typeof valor === "undefined" ? "" : valor).toUpperCase();
  if (s === "TRUE" || s === "VERDADERO" || s === "1") return true;
  if ((valor === "" || valor === null || typeof valor === "undefined") && rango && rango.getValue) {
    try { return simCasillaMarcada_(rango.getValue(), null); } catch (err) {}
  }
  return false;
}

function simMedirMatriz_(matriz) {
  if (!matriz || !matriz.length) return { filas: 0, cols: 0 };
  var cols = matriz[0].length;
  var i;
  for (i = 1; i < matriz.length; i++) {
    if (!matriz[i] || matriz[i].length !== cols) {
      throw new Error("Matriz irregular: la fila " + (i + 1) + " tiene " + (matriz[i] ? matriz[i].length : 0) + " columnas y la primera tiene " + cols + ".");
    }
  }
  return { filas: matriz.length, cols: cols };
}

function simPegar_(hoja, fila, col, matriz) {
  var med = simMedirMatriz_(matriz);
  if (!med.filas || !med.cols) return;
  hoja.getRange(fila, col, med.filas, med.cols).setValues(matriz);
}

function simDescombinar_(hoja) {
  if (!hoja.getMaxRows || !hoja.getRange) return;
  var rango = hoja.getRange(1, 1, hoja.getMaxRows(), hoja.getMaxColumns());
  if (!rango.getMergedRanges) return;
  var grupos = rango.getMergedRanges();
  var i;
  for (i = 0; i < grupos.length; i++) {
    if (grupos[i].breakApart) grupos[i].breakApart();
  }
}

function simLimpiarLienzo_(hoja) {
  simDescombinar_(hoja);
  var todo = hoja.getRange(1, 1, hoja.getMaxRows(), hoja.getMaxColumns());
  if (todo.clearDataValidations) todo.clearDataValidations();
  if (todo.removeCheckboxes) todo.removeCheckboxes();
  hoja.clear();
  if (hoja.setConditionalFormatRules) hoja.setConditionalFormatRules([]);
}

function simLeerStop_(ss) {
  var hoja = ss.getSheetByName("_ESTADO");
  if (!hoja) return 0;
  return Number(hoja.getRange(simFilaEscalar("stop"), 2).getValue()) ? 1 : 0;
}

function simEscribirEstado_(ss, e) {
  var hoja = simHoja_(ss, "_ESTADO");
  var bloques = simExportar(e);
  var previo = e.__previo || null;
  var esc = [];
  var i;
  for (i = 0; i < bloques.escalares.length; i++) esc.push([bloques.escalares[i][1]]);
  if (!previo) {
    hoja.getRange(1, 1).setValue(SIM_MAGIA);
    hoja.getRange(simFilaEscalar("bits"), 2).setNumberFormat("@");
  }
  simPegar_(hoja, SIM_FILA_ESC, 2, esc);
  var ahora = simHuellaBloques_(e);
  if (!previo || previo.ram !== ahora.ram) simPegar_(hoja, SIM_FILA_RAM, 1, bloques.ram);
  if (!previo || previo.swap !== ahora.swap) simPegar_(hoja, SIM_FILA_SWAP, 1, bloques.swap);
  if (!previo || previo.paginas !== ahora.paginas) simPegar_(hoja, SIM_FILA_PAG, 1, bloques.paginas);
  if (!previo || previo.cache !== ahora.cache) simPegar_(hoja, SIM_FILA_CACHE, 1, bloques.cache);
  var nTraza = e.trace.length;
  if (nTraza > SIM_TRAZA_MAX) nTraza = SIM_TRAZA_MAX;
  // Traza: solo desde la primera fila distinta (al correr suele ser la última).
  var desde = 0;
  if (previo) {
    while (desde < nTraza && desde < previo.traza.length && previo.traza[desde] === ahora.traza[desde]) desde++;
  }
  if (nTraza > desde) simPegar_(hoja, SIM_FILA_TRAZA + desde, 1, bloques.traza.slice(desde, nTraza));
  var nPrevio = previo ? previo.traza.length : SIM_TRAZA_MAX;
  if (nTraza < nPrevio) {
    hoja.getRange(SIM_FILA_TRAZA + nTraza, 1, nPrevio - nTraza, 19).clearContent();
  }
  var vista = simVistaFilas(e);
  var izq = [];
  var der = [];
  var iVista;
  for (iVista = 0; iVista < vista.length; iVista++) {
    if (iVista < 16) izq.push(vista[iVista]);
    else der.push(vista[iVista]);
  }
  if (!previo) {
    hoja.getRange(SIM_FILA_VISTA, 6, 16, 1).setNumberFormat("@");
    if (der.length) hoja.getRange(SIM_FILA_VISTA, 8, der.length, 1).setNumberFormat("@");
    hoja.getRange(SIM_FILA_BITS, 1, 1, SIM_SENALES.length).setNumberFormat("@");
  }
  simPegar_(hoja, SIM_FILA_VISTA, 5, izq);
  if (der.length) simPegar_(hoja, SIM_FILA_VISTA, 7, der);
  var bits = String(e.bits || "");
  var filaBits = [];
  for (iVista = 0; iVista < SIM_SENALES.length; iVista++) filaBits.push(bits.charAt(iVista) || "0");
  simPegar_(hoja, SIM_FILA_BITS, 1, [filaBits]);
  var lcd = [];
  for (iVista = 0; iVista < 8; iVista++) lcd.push(simGlifo(simLcdByte(e, iVista)));
  simPegar_(hoja, 76, 1, [lcd]);
  // #92: bytes de los dispositivos (A-H cola KBD, I-P LCD) en la fila 77.
  simPegar_(hoja, SIM_FILA_ES, 1, [simEsBytes_(e).slice()]);
  simEscribirRecientes_(hoja, e);
  e.__previo = ahora;
  if (typeof simV3PintarVivo === "function") {
    try { simV3PintarVivo(ss, e); }
    catch (errVista) { if (typeof console !== "undefined") console.log("Vista v3: " + errVista); }
  }
}

function simEscribirRecientes_(hoja, e) {
  var recs = e.recs || [];
  var filas = [];
  var i;
  var desde = recs.length > 12 ? recs.length - 12 : 0;
  for (i = desde; i < recs.length; i++) {
    var r = recs[i];
    filas.push([r.seq, r.fase, r.bus, r.emisor, String(r.receptor || "").slice(0, 80)]);
  }
  while (filas.length < 12) filas.push(["", "", "", "", ""]);
  simPegar_(hoja, SIM_FILA_LOG, 1, filas);
}

// Una sola lectura de _ESTADO (filas 1-349, columnas A-AF) en lugar de seis.
// Se guarda la imagen exportada para que simEscribirEstado_ solo reescriba
// los bloques que cambiaron (#91: Step más rápido).
var SIM_LECTURA_FILAS = SIM_FILA_TRAZA + SIM_TRAZA_MAX - 1;
var SIM_LECTURA_COLS = 32;

function simTrozo_(vals, fila, col, nFilas, nCols) {
  var out = [];
  var r;
  for (r = 0; r < nFilas; r++) {
    var src = vals[fila - 1 + r] || [];
    var f = [];
    var c;
    for (c = 0; c < nCols; c++) {
      var v = src[col - 1 + c];
      f.push(typeof v === "undefined" ? "" : v);
    }
    out.push(f);
  }
  return out;
}

function simLeerEstado_(ss) {
  var hoja = ss.getSheetByName("_ESTADO");
  if (!hoja) throw new Error("Falta preparar la copia. Use el menú Simulador > Preparar esta copia.");
  var cols = SIM_LECTURA_COLS;
  if (hoja.getMaxColumns && hoja.getMaxColumns() < cols) cols = hoja.getMaxColumns();
  var vals = hoja.getRange(1, 1, SIM_LECTURA_FILAS, cols).getValues();
  if (String(vals[0][0]) !== SIM_MAGIA) {
    throw new Error("Falta preparar la copia. Use el menú Simulador > Preparar esta copia.");
  }
  var e = simEstadoInicial();
  var escVals = simTrozo_(vals, SIM_FILA_ESC, 1, SIM_ESCALARES.length, 2);
  var escalares = [];
  var i;
  for (i = 0; i < escVals.length; i++) escalares.push([String(escVals[i][0] || SIM_ESCALARES[i]), escVals[i][1]]);
  simImportar(e, {
    escalares: escalares,
    ram: simTrozo_(vals, SIM_FILA_RAM, 1, 16, 16),
    swap: simTrozo_(vals, SIM_FILA_SWAP, 1, 16, 32),
    paginas: simTrozo_(vals, SIM_FILA_PAG, 1, 16, 7),
    cache: simTrozo_(vals, SIM_FILA_CACHE, 1, 6, 12),
    traza: simTrozo_(vals, SIM_FILA_TRAZA, 1, SIM_TRAZA_MAX, 19)
  });
  e.__previo = simHuellaBloques_(e);
  return e;
}

function simHuellaBloques_(e) {
  var b = simExportar(e);
  var traza = [];
  var i;
  for (i = 0; i < e.trace.length && i < SIM_TRAZA_MAX; i++) traza.push(JSON.stringify(b.traza[i]));
  return {
    ram: JSON.stringify(b.ram),
    swap: JSON.stringify(b.swap),
    paginas: JSON.stringify(b.paginas),
    cache: JSON.stringify(b.cache),
    traza: traza
  };
}

function simConCandado_(fn, esperaMs) {
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(esperaMs || 1500)) throw new Error("Candado ocupado. Reintente Step o Run.");
  try { return fn(); }
  finally { lock.releaseLock(); }
}

function simColumna_(n) {
  var s = "";
  var x = n;
  while (x > 0) {
    var r = (x - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
}

function simProteger_(hoja, libres) {
  var protecciones = hoja.getProtections(SpreadsheetApp.ProtectionType.SHEET);
  var i;
  for (i = 0; i < protecciones.length; i++) protecciones[i].remove();
  var p = hoja.protect();
  p.setDescription("Presentación del simulador");
  p.setWarningOnly(false);
  if (libres && libres.length) p.setUnprotectedRanges(libres);
  try { p.removeEditors(p.getEditors()); } catch (err) {}
  return p;
}

function simRefVista_(nombre) {
  return "=_ESTADO!" + simCeldaVista(nombre);
}

function simRefEsc_(nombre) {
  return "=_ESTADO!B" + simFilaEscalar(nombre);
}

function simOcultarSiExiste_(ss, nombre) {
  var hoja = ss.getSheetByName(nombre);
  if (hoja && hoja.hideSheet) hoja.hideSheet();
}

function simPrepararEstaCopia() {
  var ss = simLibro_();
  var estado = simHoja_(ss, "_ESTADO");
  var ya = String(estado.getRange(1, 1).getValue()) === SIM_MAGIA;
  simPintarEstado_(estado, ya);
  simEdPreparar_(ss);
  simPintarPerifericos_(ss);
  simPintarTraza_(ss);
  simPintarPanel_(ss);
  var ocultar = ["CPU", "BUSES", "CACHE", "MEMORIA", "ES"];
  var i;
  for (i = 0; i < ocultar.length; i++) simOcultarSiExiste_(ss, ocultar[i]);
  var orden = ["PANEL", "PROGRAMAS", "PERIFERICOS", "TRACE", "CATALOGO"];
  for (i = 0; i < orden.length; i++) {
    var h = simHoja_(ss, orden[i]);
    if (h) {
      ss.setActiveSheet(h);
      ss.moveActiveSheet(i + 1);
    }
  }
  estado.hideSheet();
  simRepararBinarios_(ss);
  if (String(estado.getRange(1, 1).getValue()) === SIM_MAGIA) {
    var estadoActual = simLeerEstado_(ss);
    simV3EscribirMnemos_(ss, estadoActual);
    simV3PintarVivo(ss, estadoActual);
  }
  ss.setActiveSheet(ss.getSheetByName("PANEL"));
  return ya ? "Presentación recuperada. El estado existente se conservó." : "Copia preparada con el estado inicial.";
}

function simPintarEstado_(hoja, conservar) {
  simDescombinar_(hoja);
  hoja.getRange(1, 1).setValue(SIM_MAGIA);
  var etiquetas = [];
  var i;
  for (i = 0; i < SIM_ESCALARES.length; i++) etiquetas.push([SIM_ESCALARES[i]]);
  simPegar_(hoja, SIM_FILA_ESC, 1, etiquetas);
  if (!conservar) simEscribirEstado_(hoja.getParent(), simEstadoInicial());
  hoja.setFrozenRows(2);
  simPegar_(hoja, 2, 1, [["campo", "valor"]]);
  hoja.getRange(2, 1, 1, 2).setFontWeight("bold");
  simProteger_(hoja, []);
}

function simEstiloTitulo_(rango) {
  rango.setBackground("#1F4E78").setFontColor("#FFFFFF").setFontWeight("bold");
}

function simCheck_(hoja, fila, texto) {
  var celda = hoja.getRange(fila, 3);
  celda.insertCheckboxes();
  hoja.getRange(fila, 2).setValue(texto);
  celda.setBackground("#C8E6C9");
  return celda;
}

// ID de programa del catálogo (P1-P3 o uno creado en el editor).
function simIdPrograma_(valor) {
  var id = String(valor === null || typeof valor === "undefined" ? "" : valor).trim().toUpperCase();
  if (id === "TRUE" || id === "FALSE") return "";
  return /^[A-Z][A-Z0-9_]{0,11}$/.test(id) ? id : "";
}

function simRefUnidos_(fila, desdeCol, n, conEspacio) {
  var s = "=";
  var i;
  for (i = 0; i < n; i++) {
    if (i) s += conEspacio ? "&\" \"&" : "&";
    s += "_ESTADO!" + simColumna_(desdeCol + i) + fila;
  }
  return s;
}

function simPosA1_(a1) {
  var m = /^([A-Z]+)(\d+)$/.exec(String(a1 || ""));
  var col = 0;
  var i;
  if (!m) return { fila: 1, col: 1 };
  for (i = 0; i < m[1].length; i++) col = col * 26 + (m[1].charCodeAt(i) - 64);
  return { fila: Number(m[2]), col: col };
}

function simRepararBinarios_(ss) {
  var hoja = ss.getSheetByName("_ESTADO");
  if (!hoja || String(hoja.getRange(1, 1).getValue()) !== SIM_MAGIA) return;
  var pares = [
    ["pc", 9, "pcBin"], ["mar", 9, "marBin"], ["mdr", 8, "mdrBin"], ["ir", 16, "irBin"],
    ["ax", 8, "axBin"], ["bx", 8, "bxBin"], ["cx", 8, "cxBin"], ["dx", 8, "dxBin"]
  ];
  var i;
  for (i = 0; i < pares.length; i++) {
    var n = Number(hoja.getRange(simFilaEscalar(pares[i][0]), 2).getValue()) || 0;
    var pos = simPosA1_(simCeldaVista(pares[i][2]));
    var celda = hoja.getRange(pos.fila, pos.col);
    celda.setNumberFormat("@");
    celda.setValue(simBin(n, pares[i][1]));
  }
}

function simUnir_(hoja, fila, col, nFilas, nCols) {
  var rango = hoja.getRange(fila, col, nFilas, nCols);
  if (rango.merge) rango.merge();
  if (rango.setWrap) rango.setWrap(true);
  return rango;
}

function simMapaPanel_() {
  // PANEL v3b (Interfaz.gs). Fila 3 = casillas de control.
  return {
    ctrlFila: 3,
    step: [3, 2],
    run: [3, 3],
    pause: [3, 7],
    reset: [3, 9],
    load: [3, 11],
    prog: [3, 14],
    delay: [3, 17],
    selReg: [6, 3],
    selRam: [5, 28],
    selCache: [38, 23],
    politica: [47, 10],
    regFila: 7,
    pcFila: 8,
    aluFila: 5,
    ramEncabezadoFila: 6,
    ramEncabezadoCol: 12,
    ramFila: 7,
    ramCol: 13,
    cacheFila: 30,
    cacheBytesFila: 32,
    cacheBytesCol: 16,
    busFila: 23,
    vmNotaFila: 39,
    vmNotaCol: 12,
    pagFila: 40,
    logFila: 58,
    logCol: 2,
    texto: [42, 3],
    va: [43, 3],
    valor: [43, 7],
    pruebas: [45, 3]
  };
}

function simLeerSelector_(ss) {
  var mapa = simMapaPanel_();
  var previa = ss.getSheetByName("PANEL");
  var prog = "P1";
  var delay = 1000;
  if (previa) {
    prog = simIdPrograma_(previa.getRange(mapa.prog[0], mapa.prog[1]).getValue()) || simIdPrograma_(previa.getRange(3, 12).getValue()) || simIdPrograma_(previa.getRange(3, 5).getValue()) || simIdPrograma_(previa.getRange(3, 4).getValue()) || "P1";
    var d = Number(previa.getRange(mapa.delay[0], mapa.delay[1]).getValue());
    if (!(d >= 50 && d <= 5000)) d = Number(previa.getRange(3, 15).getValue());
    if (!(d >= 50 && d <= 5000)) d = Number(previa.getRange(3, 7).getValue());
    if (!(d >= 50 && d <= 5000)) d = Number(previa.getRange(3, 5).getValue());
    if (d >= 50 && d <= 5000) delay = d;
  }
  var estado = ss.getSheetByName("_ESTADO");
  if (estado && String(estado.getRange(1, 1).getValue()) === SIM_MAGIA) {
    var cargado = simIdPrograma_(estado.getRange(simFilaEscalar("programa"), 2).getValue());
    if (cargado) prog = cargado;
  }
  return { prog: prog, delay: delay, mapa: mapa };
}

function simTasaCelda_(nombre) {
  var ref = simRefVista_(nombre).slice(1);
  return "=IF(" + ref + "=\"—\",\"—\"," + ref + "&\"%\")";
}

function simEstadoBus_(emisor) {
  return "=IF(" + simRefEsc_(emisor).slice(1) + "=\"\",\"High-Z\",\"EN\")";
}

function simEstadoSenal_(nombre) {
  return "=IF(" + simRefEsc_(nombre).slice(1) + "=1,\"EN\",\"inactivo\")";
}

function simFondo_(rango, fondo, color, tam) {
  if (!rango) return rango;
  if (fondo && rango.setBackground) rango.setBackground(fondo);
  if (color && rango.setFontColor) rango.setFontColor(color);
  if (tam && rango.setFontSize) rango.setFontSize(tam);
  if (rango.setHorizontalAlignment) rango.setHorizontalAlignment("center");
  if (rango.setVerticalAlignment) rango.setVerticalAlignment("middle");
  return rango;
}

function simBorde_(rango, color) {
  if (!rango || !rango.setBorder) return;
  try {
    var estilo = SpreadsheetApp.BorderStyle && SpreadsheetApp.BorderStyle.SOLID;
    if (estilo) rango.setBorder(true, true, true, true, true, true, color || "#90A4AE", estilo);
  } catch (err) {}
}

function simPintarPanel_(ss) {
  var elegido = simLeerSelector_(ss);
  var previa = ss.getSheetByName("PANEL");
  return simV3PintarPanel(ss, elegido.prog, elegido.delay, previa);
}

function simPintarPerifericos_(ss) {
  var hoja = simHoja_(ss, "PERIFERICOS");
  simLimpiarLienzo_(hoja);
  if (hoja.setHiddenGridlines) hoja.setHiddenGridlines(true);
  var c;
  for (c = 1; c <= 21; c++) hoja.setColumnWidth(c, c % 2 ? 46 : 8);
  simFondo_(hoja.getRange(1, 1, 28, 21), "#0B1016", "#E7EEF6", 11);
  hoja.getRange(1, 1).setValue("PERIFERICOS");
  simUnir_(hoja, 1, 1, 1, 11);
  simFondo_(hoja.getRange(1, 1), "#1565C0", "#FFFFFF", 16);
  var libres = [];
  function ponerFila(fila, teclas, inicio) {
    var i;
    var col = inicio;
    if (hoja.setRowHeight) {
      hoja.setRowHeight(fila, 26);
      hoja.setRowHeight(fila + 1, 22);
    }
    for (i = 0; i < teclas.length; i++) {
      var etiqueta = hoja.getRange(fila, col);
      etiqueta.setValue(teclas[i]);
      simFondo_(etiqueta, "#314052", "#FFFFFF", 12);
      etiqueta.setFontWeight("bold");
      var casilla = hoja.getRange(fila + 1, col);
      casilla.insertCheckboxes();
      simFondo_(casilla, "#1A2430", "#FFFFFF", 10);
      libres.push(casilla);
      col += 2;
    }
  }
  ponerFila(3, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"], 1);
  ponerFila(6, ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"], 3);
  ponerFila(9, ["A", "S", "D", "F", "G", "H", "J", "K", "L"], 3);
  ponerFila(12, ["Z", "X", "C", "V", "B", "N", "M"], 5);
  hoja.getRange(15, 5).setValue("Espacio");
  simUnir_(hoja, 15, 5, 1, 9);
  simFondo_(hoja.getRange(15, 5), "#314052", "#FFFFFF", 12);
  hoja.getRange(16, 5).insertCheckboxes();
  simFondo_(hoja.getRange(16, 5), "#1A2430", "#FFFFFF", 10);
  libres.push(hoja.getRange(16, 5));
  hoja.getRange(15, 17).setValue("Borrar");
  simFondo_(hoja.getRange(15, 17), "#C62828", "#FFFFFF", 12);
  hoja.getRange(16, 17).insertCheckboxes();
  simFondo_(hoja.getRange(16, 17), "#C62828", "#FFFFFF", 10);
  libres.push(hoja.getRange(16, 17));
  if (hoja.setRowHeight) {
    hoja.setRowHeight(5, 8);
    hoja.setRowHeight(8, 8);
    hoja.setRowHeight(11, 8);
    hoja.setRowHeight(14, 8);
    hoja.setRowHeight(15, 26);
    hoja.setRowHeight(22, 36);
  }
  simPegar_(hoja, 18, 1, [[
    "Cabeza", simRefEsc_("kbdHead"),
    "Cola", simRefEsc_("kbdTail"),
    "Cuenta", simRefEsc_("kbdCount"),
    "FIFO F0-F7"
  ]]);
  var fifo = [];
  for (c = 0; c < 8; c++) fifo.push("=_ESTADO!" + simColumna_(c + 1) + SIM_FILA_ES);
  simPegar_(hoja, 19, 1, [fifo]);
  simFondo_(hoja.getRange(19, 1, 1, 8), "#10243F", "#E3F2FD", 12);
  var lcd = ["LCD"];
  for (c = 0; c < 8; c++) lcd.push("=_ESTADO!" + simColumna_(c + 1) + "76");
  simPegar_(hoja, 21, 1, [lcd]);
  simFondo_(hoja.getRange(22, 1, 1, 8), "#000000", "#39FF14", 18);
  var glifos = [];
  for (c = 0; c < 8; c++) glifos.push("=_ESTADO!" + simColumna_(c + 1) + "76");
  simPegar_(hoja, 22, 1, [glifos]);
  simFondo_(hoja.getRange(22, 1, 1, 8), "#000000", "#39FF14", 18);
  if (hoja.setFrozenRows) hoja.setFrozenRows(1);
  simProteger_(hoja, libres);
}

function simPintarCpu_(ss) {
  var hoja = simHoja_(ss, "CPU");
  simLimpiarLienzo_(hoja);
  var nombres = ["PC", "MAR", "MDR", "IR", "AX", "BX", "CX", "DX", "ZF", "CF", "SF"];
  var claves = ["pc", "mar", "mdr", "ir", "ax", "bx", "cx", "dx", "zf", "cf", "sf"];
  var bits = [9, 9, 8, 16, 8, 8, 8, 8, 1, 1, 1];
  var cuerpo = [["Registro", "Decimal", "HEX", "Binario", "Bits"]];
  var i;
  for (i = 0; i < nombres.length; i++) {
    var fila = simFilaEscalar(claves[i]);
    var hex = "=_ESTADO!B" + fila;
    var bin = "=_ESTADO!B" + fila;
    if (claves[i] === "zf" || claves[i] === "cf" || claves[i] === "sf") {
      hex = "=_ESTADO!B" + fila;
      bin = "=_ESTADO!B" + fila;
    } else {
      hex = "=_ESTADO!" + simCeldaVista(claves[i] + "Hex");
      bin = "=_ESTADO!" + simCeldaVista(claves[i] + "Bin");
    }
    cuerpo.push([nombres[i], "=_ESTADO!B" + fila, hex, bin, bits[i]]);
  }
  simPegar_(hoja, 1, 1, cuerpo);
  simEstiloTitulo_(hoja.getRange(1, 1, 1, 5));
  simPegar_(hoja, 14, 1, [
    ["Texto IR", "=_ESTADO!B" + simFilaEscalar("textoIR")],
    ["ALU A", "=_ESTADO!B" + simFilaEscalar("aluA")],
    ["ALU B / op / R", "=_ESTADO!" + simCeldaVista("aluTxt")],
    ["Micro-paso", "=_ESTADO!B" + simFilaEscalar("fase")]
  ]);
  hoja.setColumnWidth(1, 160);
  hoja.setColumnWidth(4, 220);
  simProteger_(hoja, []);
}

function simPintarBuses_(ss) {
  var hoja = simHoja_(ss, "BUSES");
  simLimpiarLienzo_(hoja);
  var lineas = [
    ["Bus", "Bits", "Emisor", "Valor o ZZ"],
    ["Dirección interna", "9", "=_ESTADO!B" + simFilaEscalar("emDirI"), "=_ESTADO!" + simCeldaVista("dirI")],
    ["Datos internos", "8", "=_ESTADO!B" + simFilaEscalar("emDatI"), "=_ESTADO!" + simCeldaVista("datI")],
    ["Dirección externa", "8", "=_ESTADO!B" + simFilaEscalar("emDirE"), "=_ESTADO!" + simCeldaVista("dirE")],
    ["Datos externos", "8", "=_ESTADO!B" + simFilaEscalar("emDatE"), "=_ESTADO!" + simCeldaVista("datE")],
    ["Read", "1", "", "=_ESTADO!B" + simFilaEscalar("rd")],
    ["Write", "1", "", "=_ESTADO!B" + simFilaEscalar("wr")],
    ["Clock", "1", "", "=_ESTADO!B" + simFilaEscalar("ck")],
    ["IO", "1", "", "=_ESTADO!B" + simFilaEscalar("io")],
    ["Micro-palabra", "28", "", "=_ESTADO!B" + simFilaEscalar("palabra")]
  ];
  simPegar_(hoja, 1, 1, lineas);
  simEstiloTitulo_(hoja.getRange(1, 1, 1, 4));
  var bits = [["Señal", "Bit"]];
  var i;
  for (i = 0; i < SIM_SENALES.length; i++) {
    bits.push([SIM_SENALES[i], "=_ESTADO!" + simColumna_(i + 1) + SIM_FILA_BITS]);
  }
  simPegar_(hoja, 12, 1, bits);
  simEstiloTitulo_(hoja.getRange(12, 1, 1, 2));
  var reglas = [
    hoja.getRange(2, 4, 4, 1)
  ];
  var iReg;
  for (iReg = 0; iReg < reglas.length; iReg++) {
    var alta = SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("ZZ").setBackground("#B0BEC5").setRanges([reglas[iReg]]).build();
    var viva = SpreadsheetApp.newConditionalFormatRule().whenTextDoesNotContain("ZZ").setBackground("#C8E6C9").setRanges([reglas[iReg]]).build();
    var actuales = hoja.getConditionalFormatRules();
    actuales.push(alta);
    actuales.push(viva);
    hoja.setConditionalFormatRules(actuales);
  }
  hoja.setColumnWidth(1, 200);
  simProteger_(hoja, []);
}

function simPintarCache_(ss) {
  var hoja = simHoja_(ss, "CACHE");
  simLimpiarLienzo_(hoja);
  var cab = ["Línea", "V", "Tag", "Base", "B0", "B1", "B2", "B3", "B4", "B5", "B6", "B7"];
  var cuerpo = [cab];
  var i;
  var c;
  for (i = 0; i < 6; i++) {
    var fila = [];
    for (c = 0; c < 12; c++) fila.push("=_ESTADO!" + simColumna_(c + 1) + (SIM_FILA_CACHE + i));
    cuerpo.push(fila);
  }
  simPegar_(hoja, 1, 1, cuerpo);
  simEstiloTitulo_(hoja.getRange(1, 1, 1, 12));
  simPegar_(hoja, 9, 1, [
    ["Nivel", "Hits", "Miss", "Tasa"],
    ["L1I", "=_ESTADO!B" + simFilaEscalar("l1iH"), "=_ESTADO!B" + simFilaEscalar("l1iM"), "=_ESTADO!" + simCeldaVista("l1iTasa")],
    ["L1D lectura", "=_ESTADO!B" + simFilaEscalar("l1dRH"), "=_ESTADO!B" + simFilaEscalar("l1dRM"), "=_ESTADO!" + simCeldaVista("l1dRTasa")],
    ["L1D escritura", "=_ESTADO!B" + simFilaEscalar("l1dWH"), "=_ESTADO!B" + simFilaEscalar("l1dWM"), "=_ESTADO!" + simCeldaVista("l1dWTasa")],
    ["L1D total", "=_ESTADO!" + simCeldaVista("l1dHits"), "=_ESTADO!" + simCeldaVista("l1dMiss"), "=_ESTADO!" + simCeldaVista("l1dTasa")],
    ["L2 demanda", "=_ESTADO!B" + simFilaEscalar("l2H"), "=_ESTADO!B" + simFilaEscalar("l2M"), "=_ESTADO!" + simCeldaVista("l2Tasa")]
  ]);
  simPegar_(hoja, 15, 1, [["Mantenimiento write-through", "=_ESTADO!B" + simFilaEscalar("mant")]]);
  hoja.getRange(16, 1).setValue("El mantenimiento no entra en ninguna tasa. IN y OUT no cuentan.");
  simEstiloTitulo_(hoja.getRange(9, 1, 1, 4));
  simProteger_(hoja, []);
}

function simPintarMemoria_(ss) {
  var hoja = simHoja_(ss, "MEMORIA");
  simLimpiarLienzo_(hoja);
  simPegar_(hoja, 1, 1, [
    ["VA", ""],
    ["Traducción", "000H → VPN 0 offset 0"],
    ["Aviso", "=_ESTADO!B" + simFilaEscalar("banner")],
    ["Fallos / write-back", "=_ESTADO!B" + simFilaEscalar("fallos") + "&\" / \"&_ESTADO!B" + simFilaEscalar("writebacks")]
  ]);
  hoja.getRange(3, 2).setBackground("#FFCDD2");
  var cab = ["VPN", "P", "PFN", "Dirty", "Ref", "Orden", "Uso", "Fija"];
  simPegar_(hoja, 6, 1, [cab]);
  simEstiloTitulo_(hoja.getRange(6, 1, 1, 8));
  var filas = [];
  var i;
  var c;
  for (i = 0; i < 16; i++) {
    var fila = [i];
    for (c = 0; c < 7; c++) fila.push("=_ESTADO!" + simColumna_(c + 1) + (SIM_FILA_PAG + i));
    filas.push(fila);
  }
  simPegar_(hoja, 7, 1, filas);
  simPegar_(hoja, 24, 1, [
    ["Editar VA (0-511)", ""],
    ["Editar valor (0-255)", ""]
  ]);
  hoja.getRange(24, 2).setNumberFormat("0");
  hoja.getRange(25, 2).setNumberFormat("0");
  var aviso = SpreadsheetApp.newConditionalFormatRule()
    .whenTextContains("PAGE FAULT")
    .setBackground("#B71C1C")
    .setFontColor("#FFFFFF")
    .setRanges([hoja.getRange(3, 2)])
    .build();
  hoja.setConditionalFormatRules([aviso]);
  hoja.setColumnWidth(1, 180);
  simProteger_(hoja, [hoja.getRange(1, 2), hoja.getRange(24, 2, 2, 1)]);
}

function simPintarEs_(ss) {
  var hoja = simHoja_(ss, "ES");
  simLimpiarLienzo_(hoja);
  simPegar_(hoja, 1, 1, [
    ["Tecla (un carácter o ENTER)", ""],
    ["Cabeza / cola / cuenta", "=_ESTADO!B" + simFilaEscalar("kbdHead") + "&\" / \"&_ESTADO!B" + simFilaEscalar("kbdTail") + "&\" / \"&_ESTADO!B" + simFilaEscalar("kbdCount")],
    ["Cursor LCD", "=_ESTADO!B" + simFilaEscalar("lcdCursor")],
    ["IO del último paso", "=_ESTADO!B" + simFilaEscalar("io")]
  ]);
  var cola = ["F0", "F1", "F2", "F3", "F4", "F5", "F6", "F7"];
  var lcd = ["F8", "F9", "FA", "FB", "FC", "FD", "FE", "FF"];
  var vals = [];
  var i;
  for (i = 0; i < 8; i++) vals.push("=_ESTADO!" + simColumna_(i + 1) + SIM_FILA_ES);
  var valsL = [];
  for (i = 0; i < 8; i++) valsL.push("=_ESTADO!" + simColumna_(i + 9) + SIM_FILA_ES);
  simPegar_(hoja, 6, 1, [cola]);
  simPegar_(hoja, 7, 1, [vals]);
  hoja.getRange(8, 1).setValue("LCD");
  simPegar_(hoja, 9, 1, [lcd]);
  simPegar_(hoja, 10, 1, [valsL]);
  var glifos = [];
  for (i = 0; i < 8; i++) glifos.push("=_ESTADO!" + simColumna_(i + 1) + "76");
  simPegar_(hoja, 11, 1, [glifos]);
  hoja.getRange(11, 1, 1, 8).setFontSize(18).setBackground("#1565C0").setFontColor("#FFFFFF").setHorizontalAlignment("center");
  hoja.getRange(13, 1).setValue("VA 1F0H-1F7H = cola KBD; VA 1F8H-1FFH = LCD. La VPN 15 es la ventana de E/S: no ocupa marco de RAM.");
  simProteger_(hoja, [hoja.getRange(1, 2)]);
}

function simPintarTraza_(ss) {
  var hoja = simHoja_(ss, "TRACE");
  simLimpiarLienzo_(hoja);
  var cab = ["#", "Fase", "PC", "IR", "MAR", "MDR", "AX", "BX", "CX", "DX", "ZF", "CF", "SF", "Palabra", "VA", "PA", "PF", "Caché", "Evento"];
  simPegar_(hoja, 1, 1, [cab]);
  simEstiloTitulo_(hoja.getRange(1, 1, 1, cab.length));
  var filas = [];
  var r;
  var c;
  for (r = 0; r < SIM_TRAZA_MAX; r++) {
    var fila = [];
    for (c = 0; c < cab.length; c++) {
      fila.push("=_ESTADO!" + simColumna_(c + 1) + (SIM_FILA_TRAZA + r));
    }
    filas.push(fila);
  }
  simPegar_(hoja, 2, 1, filas);
  hoja.setFrozenRows(1);
  var pf = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo("Si")
    .setBackground("#FFCDD2")
    .setRanges([hoja.getRange(2, 17, SIM_TRAZA_MAX, 1)])
    .build();
  hoja.setConditionalFormatRules([pf]);
  simProteger_(hoja, []);
}

// Retardo del PANEL (Q3) con una sola lectura de la fila 3.
function simLeerDelay_(ss) {
  var panel = ss.getSheetByName("PANEL");
  if (!panel) return 1000;
  var mapa = simMapaPanel_();
  var d = Number(panel.getRange(mapa.delay[0], mapa.delay[1]).getValue());
  return d >= 50 && d <= 5000 ? d : 1000;
}

// Cuadros de animación según el retardo: con 50 ms no se anima (Step
// inmediato); con 1000 ms, 2 cuadros de 333 ms. Así el retardo se nota.
function simCuadrosStep_(delay) {
  if (delay < 150) return { n: 0, ms: 0 };
  if (delay < 300) return { n: 1, ms: Math.floor(delay / 2) };
  return { n: 2, ms: Math.min(800, Math.floor(delay / 3)) };
}

function simStep() {
  var ss = simLibro_();
  var delay = simLeerDelay_(ss);
  var cu = simCuadrosStep_(delay);
  simConCandado_(function () {
    var e = simLeerEstado_(ss);
    if (e.fase === "HALT" || e.fase === "ERROR") return;
    e.stop = 0;
    e.runInfo = "";
    simMicroPaso(e);
    if (cu.n) simV3Animar(ss, e, cu.n, cu.ms);
    simEscribirEstado_(ss, e);
  });
}

// ---------------------------------------------------------------- Run continuo (#91)
// Apps Script corta una ejecución a 30 s (casilla, activador simple) o
// 6 min (menú, barra lateral). Run se parte en tramos de SIM_RUN_MS que
// reanudan desde _ESTADO. La «Consola de ejecución» (barra lateral HTML,
// sin ámbitos nuevos ni disparadores) encadena los tramos sola hasta HLT,
// ERROR o PAUSE. La casilla RUN deja el pedido en la propiedad simRunPedido;
// si la consola está abierta, ella lo toma en menos de 1 s.
var SIM_CONSOLA_VIVA_MS = 4000;
var SIM_ESPERA_SONDEO_MS = 400;
// En el mock Utilities.sleep no avanza el reloj: se corta también por sondeos.
var SIM_ESPERA_MAX_SONDEOS = 60;

function simProps_() {
  if (typeof PropertiesService === "undefined") return null;
  try { return PropertiesService.getDocumentProperties(); } catch (err) { return null; }
}

function simConsolaViva_() {
  var props = simProps_();
  if (!props) return false;
  var t = Number(props.getProperty("simConsolaViva") || 0);
  return t > 0 && Date.now() - t < SIM_CONSOLA_VIVA_MS;
}

function simPedirRun_(valor) {
  var props = simProps_();
  if (!props) return;
  try {
    if (valor) props.setProperty("simRunPedido", String(Date.now()));
    else props.deleteProperty("simRunPedido");
  } catch (err) {}
}

function simRunPedido_() {
  var props = simProps_();
  return props && props.getProperty("simRunPedido") ? true : false;
}

function simRun() {
  var ss = simLibro_();
  simPedirPausa_(false);
  simPedirRun_(true);
  if (simConsolaViva_()) {
    return "Run continuo: la Consola de ejecución encadena los tramos hasta HLT o PAUSE.";
  }
  var r = simRunTramo_(ss, SIM_RUN_MS);
  if (r.ocupado) return "Run ya está en marcha.";
  return "Run: " + r.n + " micro-pasos en " + r.ms + " ms" + (r.motivo ? " (" + r.motivo + ")" : "");
}

// Llamada por la Consola de ejecución: un tramo y el resumen para seguir.
function simRunTramo() {
  var ss = simLibro_();
  if (!simRunPedido_()) return { fin: true, motivo: "sin pedido", n: 0, ms: 0 };
  return simRunTramo_(ss, SIM_RUN_MS);
}

function simRunTramo_(ss, presupuesto) {
  var t0 = Date.now();
  var n = 0;
  var seguir = true;
  var delay = simLeerDelay_(ss);
  // Con 300 ms o más se anima cada micro-paso (2 cuadros); con menos,
  // lotes de 20 y solo el cuadro final.
  var animar = delay >= 300;
  var lote = animar ? 1 : 20;
  var msCuadro = animar ? Math.max(200, Math.min(800, Math.floor(delay / 3))) : 0;
  var props = simProps_();
  // Un solo Run a la vez: un segundo clic mientras corre no lanza otro bucle.
  if (props) {
    var marca = Number(props.getProperty("simCorriendo") || 0);
    if (marca && Date.now() - marca < presupuesto + 8000) return { fin: false, motivo: "ya en marcha", n: 0, ms: 0, ocupado: true };
    props.setProperty("simCorriendo", String(Date.now()));
  }
  if (simLeerStop_(ss)) {
    ss.getSheetByName("_ESTADO").getRange(simFilaEscalar("stop"), 2).setValue(0);
  }
  // Presupuesto adaptable: se mide el micro-paso más lento y no se empieza
  // otro si no cabe antes del presupuesto (25 s; el disparador corta a 30 s).
  var durMax = 0;
  var motivo = "";
  var fin = false;
  var esperando = false;
  var esperas = 0;
  var fase = "";
  try {
    while (seguir && n < SIM_RUN_PASOS) {
      var transcurrido = Date.now() - t0;
      var previsto = Math.max(1500, Math.ceil(durMax * 1.3)) + (animar ? delay : 0);
      if (transcurrido + previsto >= presupuesto) { motivo = "tope de tiempo"; break; }
      var tPaso = Date.now();
      simConCandado_(function () {
        if (simPausaPedida_(ss)) {
          seguir = false;
          fin = true;
          motivo = "pausa";
          return;
        }
        var e = simLeerEstado_(ss);
        fase = e.fase;
        if (e.fase === "HALT" || e.fase === "ERROR") {
          seguir = false;
          fin = true;
          motivo = e.fase;
          return;
        }
        e.stop = 0;
        // #94: IN pendiente con la cola vacía. No se gastan micro-pasos: se
        // espera la tecla (PERIFERICOS o Teclear) y se vuelve a mirar.
        if (simEsperandoTecla(e)) {
          esperando = true;
          var info = "RUN esperando tecla (IN): teclee en PERIFERICOS · PC " + simHex(e.pc, 3) + "H";
          if (e.runInfo !== info) { e.runInfo = info; simEscribirEstado_(ss, e); }
          return;
        }
        esperando = false;
        var k = 0;
        while (k < lote && n < SIM_RUN_PASOS) {
          simMicroPaso(e);
          n++;
          k++;
          if (e.fase === "HALT" || e.fase === "ERROR" || e.fase === "STOP") break;
          if (simEsperandoTecla(e)) break;
        }
        if (e.fase === "HALT" || e.fase === "ERROR" || e.fase === "STOP") { seguir = false; fin = true; motivo = e.fase; }
        if (animar) simV3Animar(ss, e, 2, msCuadro);
        // Pause pulsado mientras corría este paso: se respeta y no se pisa.
        if (simPausaPedida_(ss)) {
          e.stop = 1;
          e.evento = "PAUSA · Run detenido por el usuario; próxima fase " + e.fase;
          seguir = false;
          fin = true;
          motivo = "pausa";
        }
        e.runInfo = fin ? "" : "RUN continuo · " + (e.pasos || 0) + " micro-pasos · PC " + simHex(e.pc, 3) + "H · fase " + e.fase;
        fase = e.fase;
        simEscribirEstado_(ss, e);
      });
      if (SpreadsheetApp.flush) SpreadsheetApp.flush();
      if (esperando && seguir) {
        if (typeof Utilities !== "undefined") Utilities.sleep(SIM_ESPERA_SONDEO_MS);
        esperas++;
        if (esperas >= SIM_ESPERA_MAX_SONDEOS) { motivo = "esperando tecla"; break; }
        continue;
      }
      var dur = Date.now() - tPaso;
      if (dur > durMax) durMax = dur;
      if (animar && seguir) {
        var resto = delay - dur;
        var margen = presupuesto - (Date.now() - t0) - Math.ceil(durMax * 1.3);
        if (resto > margen) resto = margen;
        if (resto > 0 && typeof Utilities !== "undefined") Utilities.sleep(Math.min(resto, 5000));
      }
    }
    if (!motivo && n >= SIM_RUN_PASOS) motivo = "tope de pasos";
    if (fin) {
      simPedirRun_(false);
    } else if (!simConsolaViva_()) {
      // Sin consola abierta no hay quien encadene: se avisa en el banner.
      simConCandado_(function () {
        var e2 = simLeerEstado_(ss);
        if (e2.fase === "HALT" || e2.fase === "ERROR") return;
        e2.runInfo = "RUN en pausa entre tramos (límite de 30 s de Apps Script). Abra Simulador ▸ Consola de ejecución para seguir sin clics, o pulse RUN.";
        simEscribirEstado_(ss, e2);
      });
    }
  } finally {
    if (props) {
      try { props.deleteProperty("simCorriendo"); } catch (errFin) {}
    }
  }
  return { fin: fin, motivo: motivo, n: n, ms: Date.now() - t0, fase: fase };
}

// Latido de la Consola: marca que está abierta y devuelve un resumen corto.
function simConsolaLatido() {
  var ss = simLibro_();
  var props = simProps_();
  if (props) props.setProperty("simConsolaViva", String(Date.now()));
  var hoja = ss.getSheetByName("_ESTADO");
  var r = { pedido: simRunPedido_(), fase: "", pc: "", evento: "", aviso: "" };
  if (!hoja) return r;
  var vals = hoja.getRange(SIM_FILA_ESC, 1, SIM_ESCALARES.length, 2).getValues();
  var i;
  for (i = 0; i < vals.length; i++) {
    var k = String(vals[i][0] || SIM_ESCALARES[i]);
    if (k === "fase") r.fase = String(vals[i][1]);
    else if (k === "pc") r.pc = simHex(Number(vals[i][1]) || 0, 3) + "H";
    else if (k === "evento") r.evento = String(vals[i][1]).slice(0, 120);
    else if (k === "error") r.error = String(vals[i][1]).slice(0, 160);
    else if (k === "continuacion") {
      try {
        var c = JSON.parse(String(vals[i][1] || "{}"));
        r.aviso = String(c.runInfo || "");
        r.espera = c.espera ? 1 : 0;
      } catch (errC) {}
    }
  }
  return r;
}

function simConsolaCerrada() {
  var props = simProps_();
  if (props) { try { props.deleteProperty("simConsolaViva"); } catch (err) {} }
}

function simAbrirConsola() {
  var salida = HtmlService.createHtmlOutputFromFile("Consola").setTitle("Consola de ejecución");
  SpreadsheetApp.getUi().showSidebar(salida);
}

function simRunContinuo() {
  simPedirPausa_(false);
  simPedirRun_(true);
  simAbrirConsola();
}

// Pause: dos canales. La propiedad del documento no la pisa la escritura
// del estado que hace Run, así que Run la ve entre micro-pasos aunque
// Pause llegue en mitad de una escritura. La celda stop sigue igual.
function simPedirPausa_(valor) {
  if (typeof PropertiesService === "undefined") return;
  try {
    var props = PropertiesService.getDocumentProperties();
    if (valor) props.setProperty("simPausa", String(new Date().getTime()));
    else props.deleteProperty("simPausa");
  } catch (err) {}
}

function simPausaPedida_(ss) {
  if (typeof PropertiesService !== "undefined") {
    try {
      if (PropertiesService.getDocumentProperties().getProperty("simPausa")) return true;
    } catch (err) {}
  }
  return simLeerStop_(ss) ? true : false;
}

function simStop() {
  var ss = simLibro_();
  var hoja = ss.getSheetByName("_ESTADO");
  if (!hoja) throw new Error("Falta preparar la copia.");
  simPedirPausa_(true);
  simPedirRun_(false);
  hoja.getRange(simFilaEscalar("stop"), 2).setValue(1);
}

function simTraerPrograma() { return simEdAbrir(); }
function simEnsamblarHoja() { var a = simEdEnsamblar(false); return a.ok ? "Ensamblado correcto." : a.errores.join("\n"); }
function simCargarHoja() { var r = simEdCargar(false); return r.ok ? "Cargado " + r.programa : (r.errores || [r.mensaje]).join("\n"); }

function simAlinearEditorAlEstado() {
  var ss = simLibro_();
  var id = simEdProgramaEnCpu_(ss);
  if (!id) return "La CPU no tiene programa. El editor no se tocó.";
  if (!simEdBuscar_(ss, id)) return "El programa en CPU (" + id + ") no está en el catálogo. El editor no se tocó.";
  simEdAbrir(id);
  return "Editor y listado en " + id + " (versión del catálogo). La CPU no se modificó.";
}

// Reset limpio: primero pide pausa (un Run en marcha se detiene en el
// siguiente micro-paso y no sigue con el estado nuevo), espera el candado
// hasta 12 s y reinicia. La pausa queda pedida; el próximo Run la limpia.
function simResetHoja() {
  var ss = simLibro_();
  simPedirPausa_(true);
  simPedirRun_(false);
  simConCandado_(function () {
    var e = simLeerEstado_(ss);
    simReset(e);
    e.stop = 0;
    e.evento = "RESET · CPU reiniciada; el programa sigue en el swap";
    simEscribirEstado_(ss, e);
  }, 12000);
}

// LOAD del PANEL: ensambla y carga EXACTAMENTE el texto del editor
// (PROGRAMAS). El selector N3 solo abre programas en el editor.
function simCargarDesdePanel() {
  var r = simEdCargar(false);
  return r.ok ? "Cargado " + r.programa + " desde el editor." : (r.errores || [r.mensaje]).join("\n");
}

// #94: selector de política (PANEL J47). Cambia e.politica sin tocar la CPU.
function simCambiarPoliticaHoja(valor) {
  var ss = simLibro_();
  var pol = simNormalizarPolitica(valor);
  return simConCandado_(function () {
    var e = simLeerEstado_(ss);
    e.politica = pol;
    if (pol === "RELOJ" && !(Number(e.manecilla) >= 0)) e.manecilla = 0;
    e.evento = "Política de reemplazo: " + pol + (pol === "RELOJ" ? " (segunda oportunidad, manecilla en marco " + (Number(e.manecilla) || 0) + ")" : "");
    simEscribirEstado_(ss, e);
    return e.evento;
  });
}

function simPoliticaFifo() { return simCambiarPoliticaHoja("FIFO"); }
function simPoliticaLru() { return simCambiarPoliticaHoja("LRU"); }
function simPoliticaReloj() { return simCambiarPoliticaHoja("RELOJ"); }

function simTeclearHoja() {
  var ss = simLibro_();
  var panel = ss.getSheetByName("PANEL");
  var mapaTecla = simMapaPanel_();
  var texto = panel ? panel.getRange(mapaTecla.texto[0], mapaTecla.texto[1]).getValue() : "";
  simConCandado_(function () {
    var e = simLeerEstado_(ss);
    var r = simTeclear(e, texto);
    if (!r.ok) e.evento = r.error;
    else if (r.n) e.evento = "Teclas " + r.n;
    else e.evento = "Tecla " + r.byte;
    simEscribirEstado_(ss, e);
  });
}

function simLimpiarColaHoja() {
  var ss = simLibro_();
  simConCandado_(function () {
    var e = simLeerEstado_(ss);
    simLimpiarCola(e);
    simEscribirEstado_(ss, e);
  });
}

function simEditarHoja() {
  var ss = simLibro_();
  var panel = ss.getSheetByName("PANEL");
  var mapaEd = simMapaPanel_();
  var va = Number(panel.getRange(mapaEd.va[0], mapaEd.va[1]).getValue());
  var valor = Number(panel.getRange(mapaEd.valor[0], mapaEd.valor[1]).getValue());
  if (!(va >= 0 && va <= 511)) {
    // Alerta de límites: VA fuera del espacio virtual. Banner rojo y alto.
    var texto = "VA fuera de rango: " + simHex(va > 0 ? va : 0, 3) + "H > 1FFH (espacio virtual de 512 B). Edición rechazada, CPU detenida.";
    simConCandado_(function () {
      var e0 = simLeerEstado_(ss);
      e0.error = texto;
      e0.evento = texto;
      e0.fase = "ERROR";
      simEscribirEstado_(ss, e0);
    });
    if (typeof simEdAviso_ === "function") simEdAviso_("Alerta de límites", texto);
    return texto;
  }
  if (!(valor >= 0 && valor <= 255)) {
    if (typeof simEdAviso_ === "function") simEdAviso_("Valor fuera de rango", "El valor debe estar entre 0 y 255 (00H-FFH).");
    return "Valor fuera de 0..255";
  }
  simConCandado_(function () {
    var e = simLeerEstado_(ss);
    var r = simEditarDireccion(e, va, valor);
    e.evento = "Edición " + r.donde;
    simEscribirEstado_(ss, e);
  });
}

function simProbarEnCopia() {
  var ss = simLibro_();
  var r = simProbarTodo();
  var panel = ss.getSheetByName("PANEL");
  if (panel) {
    var mapaPr = simMapaPanel_();
    var rUi = typeof simProbarInterfaz === "function" ? simProbarInterfaz() : { ok: true, total: 0, fallos: [] };
    var rEd = typeof simProbarEditor === "function" ? simProbarEditor() : { ok: true, total: 0, fallos: [] };
    var todoOk = r.ok && rUi.ok && rEd.ok;
    var resumen = (todoOk ? "✔ Pruebas OK" : "✖ Pruebas con fallos") + " · motor " + (r.total - r.fallos.length) + "/" + r.total + " · interfaz " + (rUi.total - rUi.fallos.length) + "/" + rUi.total + " · editor y alertas " + (rEd.total - rEd.fallos.length) + "/" + rEd.total;
    var celda = panel.getRange(mapaPr.pruebas[0], mapaPr.pruebas[1]);
    celda.setValue(resumen);
    var detalle = [].concat(r.fallos, rUi.fallos, rEd.fallos).join("\n").slice(0, 2000);
    if (celda.setNote) celda.setNote(detalle || "Sin fallos.");
  }
  return r.ok ? "OK " + r.total : r.fallos.join("\n");
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Simulador")
    .addItem("Preparar esta copia", "simPrepararEstaCopia")
    .addSubMenu(SpreadsheetApp.getUi().createMenu("Programas (editor)")
      .addItem("Abrir programa del ID (B2)", "simEdAbrir")
      .addItem("Nuevo programa", "simEdNuevo")
      .addItem("Guardar en el catálogo", "simEdGuardar")
      .addItem("Borrar programa…", "simEdBorrar")
      .addItem("Ensamblar (revisar errores)", "simEdEnsamblar")
      .addItem("Ensamblar y cargar (LOAD)", "simEdCargarYPanel")
      .addItem("Restaurar ejemplos P1-P3", "simEdRestaurar")
      .addItem("Alinear editor al programa en CPU", "simAlinearEditorAlEstado"))
    .addSubMenu(SpreadsheetApp.getUi().createMenu("Alertas (demostración)")
      .addItem("Opcode desconocido (programa con F8H)", "simEdDemoOpcode")
      .addItem("VA fuera de rango (MAR = 200H)", "simEdDemoVA")
      .addItem("PA fuera de rango (marco 8)", "simEdDemoPA"))
    .addSeparator()
    .addItem("Step", "simStep")
    .addItem("Run", "simRun")
    .addItem("Run continuo (Consola de ejecución)", "simRunContinuo")
    .addSubMenu(SpreadsheetApp.getUi().createMenu("Política de reemplazo")
      .addItem("FIFO", "simPoliticaFifo")
      .addItem("LRU", "simPoliticaLru")
      .addItem("RELOJ (segunda oportunidad)", "simPoliticaReloj"))
    .addItem("Stop", "simStop")
    .addItem("Reset", "simResetHoja")
    .addSeparator()
    .addItem("Teclear", "simTeclearHoja")
    .addItem("Limpiar cola", "simLimpiarColaHoja")
    .addItem("Editar memoria", "simEditarHoja")
    .addItem("Correr pruebas en memoria", "simProbarEnCopia")
    .addItem("Probar interfaz v3 (memoria)", "simProbarInterfaz")
    .addItem("Probar editor y alertas (memoria)", "simProbarEditor")
    .addSeparator()
    .addItem("Repintar buses del PANEL", "simRepintarBuses")
    .addItem("Laboratorio visual", "simAbrirLab")
    .addToUi();
}

function simEscaparHtml_(texto) {
  return String(texto === null || typeof texto === "undefined" ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function simCableLab_(nombre, linea, y) {
  var activo = linea && linea.estado === "EN";
  var color = activo ? "#7CFFB2" : "#8A93A0";
  var trazo = activo ? "" : ' stroke-dasharray="7 5"';
  var detalle = activo ? ("EN " + linea.emisor) : "High-Z";
  return '<text x="24" y="' + y + '" fill="#D5DDE6" font-size="14">' + simEscaparHtml_(nombre) + '</text>' +
    '<line x1="250" y1="' + (y - 4) + '" x2="620" y2="' + (y - 4) + '" stroke="' + color + '" stroke-width="4"' + trazo + '/>' +
    '<text x="640" y="' + y + '" fill="' + color + '" font-size="14">' + simEscaparHtml_(detalle) + '</text>';
}

function simPaginaLab_(evento) {
  var buses = evento.buses;
  var ctrl = evento.control;
  return '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#0E141B;color:#E8EEF4;font-family:sans-serif">' +
    '<svg viewBox="0 0 980 420" width="100%" height="420">' +
    '<rect x="16" y="16" width="280" height="250" rx="8" fill="#1A2332" stroke="#1565C0"/>' +
    '<text x="28" y="42" fill="#90CAF9" font-size="16">CPU</text>' +
    '<text x="28" y="78" fill="#E3F2FD" font-size="14">PC ' + evento.pc + '  AX ' + evento.ax + '  BX ' + evento.bx + '</text>' +
    '<text x="28" y="102" fill="#E3F2FD" font-size="14">CX ' + evento.cx + '  DX ' + evento.dx + '</text>' +
    '<text x="28" y="126" fill="#E3F2FD" font-size="14">MAR ' + evento.mar + '  MDR ' + evento.mdr + '</text>' +
    '<polygon points="40,190 150,160 260,190 220,240 80,240" fill="#37474F" stroke="#CE93D8"/>' +
    '<text x="118" y="210" fill="#E1BEE7" font-size="13">ALU</text>' +
    '<rect x="320" y="16" width="640" height="250" rx="8" fill="#0D2137" stroke="#1565C0"/>' +
    '<text x="340" y="42" fill="#90CAF9" font-size="16">RAM</text>' +
    simCableLab_("Dirección interna", buses.internoDir, 300) +
    simCableLab_("Datos internos", buses.internoDat, 334) +
    simCableLab_("Dirección a memoria", buses.memoriaDir, 368) +
    simCableLab_("Datos a memoria", buses.memoriaDat, 402) +
    '</svg>' +
    '<p style="padding:0 24px">Fase ' + simEscaparHtml_(evento.fase) +
    ' · RD ' + ctrl.rd + ' WR ' + ctrl.wr + ' CK ' + ctrl.ck + ' IO ' + ctrl.io +
    ' · AX ' + evento.ax + ' BX ' + evento.bx + ' CX ' + evento.cx + ' DX ' + evento.dx +
    ' · ' + simEscaparHtml_(evento.evento) + '</p>' +
    '<p style="padding:0 24px"><button onclick="acc(\'simStep\')">Step</button> <button onclick="acc(\'simRun\')">Run</button> <button onclick="acc(\'simStop\')">Pause</button> <button onclick="acc(\'simResetHoja\')">Reset</button></p>' +
    '<script>var ultimo=0;function acc(fn){google.script.run.withSuccessHandler(pintar)[fn]();}' +
    'function pintar(paquete){if(!paquete||paquete.seq===ultimo)return;ultimo=paquete.seq;}' +
    'function ciclo(){google.script.run.withSuccessHandler(function(p){pintar(p);setTimeout(ciclo,p&&p.delay?p.delay:400);}).simPaqueteVisual();}' +
    'ciclo();</script></body></html>';
}

function simAbrirLab() {
  var salida = HtmlService.createHtmlOutputFromFile("Laboratorio").setWidth(1280).setHeight(860);
  SpreadsheetApp.getUi().showModelessDialog(salida, "Laboratorio");
}

function simLabEstado() {
  var ss = simLibro_();
  var e = simLeerEstado_(ss);
  var delay = 280;
  var panel = ss.getSheetByName("PANEL");
  if (panel) {
    var mapaLab = simMapaPanel_();
    var n = Number(panel.getRange(mapaLab.delay[0], mapaLab.delay[1]).getValue());
    if (n >= 40 && n <= 2000) delay = n;
  }
  var rec = e.recs && e.recs.length ? e.recs[e.recs.length - 1] : null;
  return { gen: e.visGen || 0, seq: e.visSeq || 0, delay: delay, fase: e.fase, pausa: e.stop ? 1 : 0, rec: rec, snap: simSnapshotLab(e) };
}

function simLabPaso() {
  var ss = simLibro_();
  return simConCandado_(function () {
    var e = simLeerEstado_(ss);
    if (e.fase === "HALT" || e.fase === "ERROR") {
      return { gen: e.visGen || 0, seq: e.visSeq || 0, fase: e.fase, pausa: 0, rec: null, snap: simSnapshotLab(e) };
    }
    if (simLeerStop_(ss) && e.fase !== "STOP") {
      return { gen: e.visGen || 0, seq: e.visSeq || 0, fase: e.fase, pausa: 1, rec: null, snap: simSnapshotLab(e) };
    }
    var antes = e.visSeq || 0;
    e.stop = 0;
    simMicroPaso(e);
    simEscribirEstado_(ss, e);
    var rec = e.recs && e.recs.length && e.recs[e.recs.length - 1].seq !== antes ? e.recs[e.recs.length - 1] : null;
    return { gen: e.visGen || 0, seq: e.visSeq || 0, fase: e.fase, pausa: 0, error: e.error || "", rec: rec, snap: simSnapshotLab(e) };
  });
}

function simLabReset() {
  var ss = simLibro_();
  return simConCandado_(function () {
    var e = simLeerEstado_(ss);
    simReset(e);
    simEscribirEstado_(ss, e);
    return { gen: e.visGen || 0, seq: 0, snap: simSnapshotLab(e) };
  });
}

// Abre un programa del catálogo en el editor y lo carga desde ahí
// (mismo camino que LOAD: fuente visible → ensamblador → CPU).
function simCargarFuente(id) {
  var ss = simLibro_();
  var clave = simIdPrograma_(id);
  if (!clave || !simEdBuscar_(ss, clave)) throw new Error("El programa " + id + " no está en el catálogo.");
  simEdAbrir(clave);
  var r = simEdCargar(true);
  if (!r.ok) return (r.errores || [r.mensaje]).join("\n");
  return clave;
}

function simPaqueteVisual() {
  var ss = simLibro_();
  var e = simLeerEstado_(ss);
  var delay = 400;
  var panel = ss.getSheetByName("PANEL");
  if (panel) {
    var mapaVis = simMapaPanel_();
    var n = Number(panel.getRange(mapaVis.delay[0], mapaVis.delay[1]).getValue());
    if (n >= 50 && n <= 5000) delay = n;
  }
  return { seq: e.visSeq || 0, delay: delay, recs: e.recs || [], evento: simEventoVisual(e) };
}

function simPulsarDesdeLab(texto) {
  var ss = simLibro_();
  var crudo = String(texto || "");
  return simConCandado_(function () {
    var e = simLeerEstado_(ss);
    var r;
    if (crudo === "Borrar") r = simBorrarTecla(e);
    else if (crudo === "Espacio") r = simTeclear(e, " ");
    else r = simTeclear(e, crudo);
    if (!r.ok) e.evento = r.error;
    else if (crudo === "Borrar") e.evento = "Borrar";
    else if (r.n) e.evento = "Teclas " + r.n;
    else e.evento = "Tecla " + r.byte;
    simEscribirEstado_(ss, e);
    return e.evento;
  });
}

function onEdit(e) {
  if (!e || !e.range) return;
  var nombre = e.range.getSheet().getName();
  var mapaVista = simMapaPanel_();
  // Comparación insensible a mayúsculas: la pestaña puede llamarse "Programas".
  if (simNombreIgual_(nombre, "PANEL") && e.range.getRow() === mapaVista.selRam[0] && e.range.getColumn() === mapaVista.selRam[1]) {
    if (typeof simV3AlCambiarVista === "function") simV3AlCambiarVista(e.value);
    return;
  }
  if (simNombreIgual_(nombre, "PROGRAMAS")) {
    if (typeof simEdAlEditar === "function") simEdAlEditar(e);
    return;
  }
  if (simNombreIgual_(nombre, "PANEL") && e.range.getRow() === mapaVista.politica[0] && e.range.getColumn() === mapaVista.politica[1]) {
    simCambiarPoliticaHoja(e.value);
    return;
  }
  if (simNombreIgual_(nombre, "PANEL") && e.range.getRow() === mapaVista.prog[0] && e.range.getColumn() === mapaVista.prog[1]) {
    if (typeof simEdAlCambiarSelector === "function") simEdAlCambiarSelector(e.value);
    return;
  }
  if (!simCasillaMarcada_(e.value, e.range)) return;
  var fila = e.range.getRow();
  var col = e.range.getColumn();
  if (simNombreIgual_(nombre, "PERIFERICOS")) {
    if (fila < 2) return;
    var tecla = String(e.range.getSheet().getRange(fila - 1, col).getValue() || "");
    if (!simEsTecla_(tecla)) return;
    e.range.setValue(false);
    simPulsarDesdeLab(tecla);
    return;
  }
  var mapaEdicion = simMapaPanel_();
  if (!simNombreIgual_(nombre, "PANEL") || fila !== mapaEdicion.ctrlFila) return;
  e.range.setValue(false);
  if (col === mapaEdicion.step[1]) simStep();
  else if (col === mapaEdicion.run[1]) simRun();
  else if (col === mapaEdicion.load[1]) simCargarDesdePanel();
  else if (col === mapaEdicion.pause[1]) simStop();
  else if (col === mapaEdicion.reset[1]) simResetHoja();
}

function onSelectionChange(e) {
  if (!e || !e.range) return;
  if (e.range.getSheet().getName() !== "PERIFERICOS") return;
  var texto = String(e.range.getValue() || "");
  if (!simEsTecla_(texto)) return;
  var ahora = new Date().getTime();
  var marca = e.range.getA1Notation() + "|" + texto;
  if (typeof PropertiesService !== "undefined") {
    var props = PropertiesService.getDocumentProperties();
    var prev = String(props.getProperty("simUltimaTecla") || "");
    var partes = prev.split("|");
    if (partes.length >= 3 && partes[0] + "|" + partes[1] === marca && (ahora - Number(partes[2])) < 450) return;
    props.setProperty("simUltimaTecla", marca + "|" + ahora);
  }
  simPulsarDesdeLab(texto);
}
