// Interfaz.gs — PANEL v3b: tarjetas separadas y buses animados.
// Solo presentación. No cambia el motor ni el formato de _ESTADO
// (filas 1-371). Añade dos bloques derivados, solo de lectura para
// la vista: mnemónicos de RAM (_ESTADO!A400:P415) y del swap
// (_ESTADO!A420:AF435). simLeerEstado_ no los lee nunca.
// Todo lo que se pinta sale del estado real del paso: emisores de
// cada bus, palabra de control (bits), nota de caché, VA/PA y recs.
//
// Rejilla (columnas): A margen | B-C registros | D conector | E bus
// interno | F conector | G-L ALU | M separación | N-AD RAM y caché.
// Filas: 1-3 controles | 5-22 CPU, ALU, RAM | 23-28 buses del sistema |
// 29 leyenda | 31-36 micro-palabra y bus de control | 38-45 E/S y caché |
// 47-81 páginas, historial y swap. Fila 4 = alerta de límites.

var SIMV3_MARCA = "SIM-PANEL-v3d";
// Marca en AE2: celda no unida. El título ocupa A1:AD1; AE1 quedaba
// oculta por el desborde del título o por una unión A1:AE1.
var SIMV3_MARCA_FILA = 2;
var SIMV3_MARCA_COL = 31;
var SIMV3_FILAS = 82;
// Banda de micro-palabra y bus de control: filas 31-36.
var SIMV3_MICRO_FILA = 31;
var SIMV3_MICRO_FILAS = 6;
// Alerta de límites: B4:AD4.
var SIMV3_ALERTA_FILA = 4;
var SIMV3_COLS = 31;
var SIMV3_FILA_MNEMO_RAM = 400;
var SIMV3_FILA_MNEMO_SWAP = 420;

var SIMV3 = {
  colRegN: 2,
  colRegV: 3,
  colConR: 4,
  colEspina: 5,
  colConA: 6,
  aluC0: 7,
  ramDir: 14,
  ramCol: 15,
  regFila: { PC: 8, AX: 9, BX: 10, CX: 11, DX: 12, MAR: 13, MDR: 14, IR: 15 },
  aluEntra: 7,
  aluSale: 16,
  espinaDesde: 7,
  espinaHasta: 22,
  carrilFila0: 23,
  tapSup: 24,
  carrilDir: 25,
  carrilDat: 26,
  carrilCtl: 27,
  tapInf: 28,
  leyenda: 29,
  colRam: 23,
  colCache: 17,
  colKbd: 7,
  colLcd: 10,
  colSwap: 28,
  carrilCol0: 2,
  carrilCols: 29,
  carrilFilas: 6,
  selReg: "$C$6",
  selRam: "$AB$5",
  selCache: "$W$38",
  selRamCol: 28,
  ramFila: 7,
  cacheFila: 40,
  esFila: 38,
  ptFila: 49,
  histFila: 68,
  vmFila0: 49,
  chips: [["RD", 14], ["WR", 18], ["CLK", 20], ["IO", 24], ["RST", 26]]
};

var SIMV3_COLOR = {
  fondo: "#060B14", tarjeta: "#0F1B2D", cab: "#13294B", texto: "#E3F2FD", tenue: "#78909C", borde: "#2E4A6B",
  dirIdle: "#0A2340", dirAhead: "#16477A", dirLit: "#29B6F6",
  datIdle: "#2A2200", datAhead: "#5C4A00", datLit: "#FFD600",
  blqAhead: "#6B3A00", blqLit: "#FF9100",
  pagAhead: "#4A1460", pagLit: "#E040FB",
  pkt: "#FFFFFF", pktTx: "#000000",
  ctlIdle: "#2A0B0B", ctlOn: "#FF1744",
  espina: "#22313F", espinaTx: "#546E7A",
  zBg: "#263238", zTx: "#90A4AE",
  emBg: "#00C853", rcBg: "#2979FF", contBg: "#D50000",
  emBorde: "#00E676", rcBorde: "#40C4FF"
};

// ---------------------------------------------------------------- formatos

function simV3Hex_(n, ancho) {
  return simHex(Number(n) & 0xFFFF, ancho);
}

function simV3Formato_(n, modo, hexAncho, binAncho, sufijo) {
  if (n === "" || n === null || typeof n === "undefined") return "";
  var v = Number(n);
  if (isNaN(v)) return String(n);
  if (modo === "HEX") return simV3Hex_(v, hexAncho) + (sufijo ? "H" : "");
  if (modo === "BIN") return simBin(v, binAncho);
  return String(v);
}

// Expresión de hoja (sin "=") que muestra ref en DEC, HEX o BIN según sel.
function simV3ExprFmt_(ref, sel, hexAncho, binAncho, sufijo) {
  return "IF(" + ref + "=\"\",\"\",IF(" + sel + "=\"HEX\",BASE(" + ref + ",16," + hexAncho + ")" +
    (sufijo ? "&\"H\"" : "") + ",IF(" + sel + "=\"BIN\",BASE(" + ref + ",2," + binAncho + ")," + ref + ")))";
}

function simV3Fmt_(ref, sel, hexAncho, binAncho, sufijo) {
  return "=" + simV3ExprFmt_(ref, sel, hexAncho, binAncho, sufijo);
}

// ---------------------------------------------------------------- desensamblador

// Par de bytes (b0, b1) -> [texto celda par, texto celda impar].
// b0 = op<<3 | reg<<1 | a8 ; b1 = inmediato, dirección baja o registro.
function simV3Desensamblar(b0, b1) {
  b0 = Number(b0) & 255;
  b1 = Number(b1) & 255;
  var op = b0 >> 3;
  var nombre = SIM_OPNOMBRE[op];
  if (!nombre) return ["DB " + simHex(b0, 2) + "H", simHex(b1, 2) + "H"];
  var rd = simNombreReg((b0 >> 1) & 3);
  var rs = simNombreReg(b1 & 3);
  var dir = simHex(((b0 & 1) << 8) | b1, 3) + "H";
  var imm = simHex(b1, 2) + "H";
  var base = nombre.split("_")[0];
  if (nombre === "NOP" || nombre === "HLT") return [nombre, "·"];
  if (/_I$/.test(nombre)) return [base + " " + rd, imm];
  if (/_R$/.test(nombre)) return [base + " " + rd, rs];
  if (nombre === "LD" || nombre === "ST") return [nombre + " " + rd, "[" + dir + "]"];
  if (nombre === "MOV_LX") return ["MOV " + rd, (b0 & 1) ? "[BX+100H]" : "[BX]"];
  if (nombre === "MOV_SX") return ["MOV [BX" + ((b0 & 1) ? "+100H" : "") + "]", rd];
  if (nombre === "INC" || nombre === "DEC") return [nombre + " " + rd, "·"];
  if (nombre === "JMP" || nombre === "JZ" || nombre === "JNZ" || nombre === "JC") return [nombre, dir];
  if (nombre === "IN") return ["IN " + rd, "KBD"];
  if (nombre === "OUT") return ["OUT " + rd, "LCD"];
  return [nombre, imm];
}

function simV3MnemoBloque(bytes, ancho) {
  var filas = [];
  var i;
  var fila = [];
  for (i = 0; i < bytes.length; i += 2) {
    var par = simV3Desensamblar(bytes[i], bytes[i + 1]);
    fila.push(par[0], par[1]);
    if (fila.length === ancho) {
      filas.push(fila);
      fila = [];
    }
  }
  return filas;
}

// ---------------------------------------------------------------- transferencias

function simV3Bits_(e) {
  return simEnablesVisual_(e);
}

function simV3NotaCache_(e) {
  var nota = String(e.cacheNota || "");
  if (!nota && e.recs && e.recs.length) nota = String(e.recs[e.recs.length - 1].cache || "");
  return nota;
}

function simV3FaseHecha_(e) {
  if (e.recs && e.recs.length) return String(e.recs[e.recs.length - 1].fase || "");
  return String(e.fase || "");
}

function simV3Estacion_(nombre, rol) {
  var n = String(nombre || "").toUpperCase();
  if (SIMV3.regFila[n]) return { id: n, tipo: "cpu", r: SIMV3.regFila[n] };
  if (n === "ALU") return { id: "ALU", tipo: "cpu", r: rol === "em" ? SIMV3.aluSale : SIMV3.aluEntra };
  if (n === "RAM") return { id: "RAM", tipo: "sup", c: SIMV3.colRam };
  if (n === "KBD") return { id: "KBD", tipo: "inf", c: SIMV3.colKbd };
  if (n === "LCD") return { id: "LCD", tipo: "inf", c: SIMV3.colLcd };
  if (n === "SWAP") return { id: "SWAP", tipo: "inf", c: SIMV3.colSwap };
  if (n === "L1I" || n === "L1D" || n === "L2" || n === "CACHE") return { id: "CACHE", tipo: "inf", c: SIMV3.colCache };
  return null;
}

function simV3Celda_(est) {
  if (est.tipo === "cpu") return [est.r, SIMV3.colEspina];
  if (est.tipo === "sup") return [SIMV3.tapSup, est.c];
  return [SIMV3.tapInf, est.c];
}

function simV3Expandir_(puntos) {
  var celdas = [];
  var i;
  for (i = 0; i < puntos.length; i++) {
    var p = puntos[i];
    if (!celdas.length) {
      celdas.push([p[0], p[1]]);
      continue;
    }
    var u = celdas[celdas.length - 1];
    var dr = p[0] === u[0] ? 0 : (p[0] > u[0] ? 1 : -1);
    var dc = p[1] === u[1] ? 0 : (p[1] > u[1] ? 1 : -1);
    if (dr && dc) throw new Error("Ruta en diagonal");
    var r = u[0];
    var c = u[1];
    while (r !== p[0] || c !== p[1]) {
      r += dr;
      c += dc;
      celdas.push([r, c]);
    }
  }
  return celdas;
}

// externo = bus del sistema: MAR y MDR salen directo al carril (frontera
// de la CPU) y la espina queda solo para los buses internos.
function simV3Ruta(src, dst, carril, externo) {
  if (src.tipo === "cpu" && dst.tipo === "cpu") {
    return simV3Expandir_([[src.r, SIMV3.colEspina], [dst.r, SIMV3.colEspina]]);
  }
  function salida(est) {
    if (externo && est.tipo === "cpu" && (est.id === "MAR" || est.id === "MDR")) return [[carril, SIMV3.colEspina]];
    var t = simV3Celda_(est);
    var col = est.tipo === "cpu" ? SIMV3.colEspina : est.c;
    return [t, [carril, col]];
  }
  var a = salida(src);
  var b = salida(dst).reverse();
  return simV3Expandir_(a.concat(b));
}

function simV3NombreBus_(bus) {
  if (bus === "dirInt") return "Bus interno de direcciones";
  if (bus === "datInt") return "Bus interno de datos";
  if (bus === "dirExt") return "Bus de direcciones";
  if (bus === "datExt") return "Bus de datos";
  if (bus === "bloque") return "Bus de datos (bloque 8 B)";
  if (bus === "pagina") return "Bus de datos (página 32 B)";
  return bus;
}

function simV3NombreCorto_(bus) {
  if (bus === "dirInt") return "Dir. interno";
  if (bus === "datInt") return "Datos interno";
  if (bus === "dirExt") return "Direcciones";
  if (bus === "datExt") return "Datos";
  if (bus === "bloque") return "Datos (bloque)";
  if (bus === "pagina") return "Datos (página)";
  return String(bus || "High-Z");
}

// Lista de transferencias del micro-paso recién hecho, derivada del estado.
function simV3Transferencias(e) {
  var bits = simV3Bits_(e);
  var nota = simV3NotaCache_(e);
  var fase = simV3FaseHecha_(e);
  var b = e.buses || {};
  var out = [];
  var bypass = nota.indexOf("BYPASS") >= 0 || (b.io ? true : false);
  var nivelL1 = nota.indexOf("L1I") === 0 ? "L1I" : (nota.indexOf("L1D") === 0 ? "L1D" : "");
  var pa = typeof e.ultimaPA === "number" ? e.ultimaPA : (e.ultimaPA === "" || e.ultimaPA === null || typeof e.ultimaPA === "undefined" ? null : Number(e.ultimaPA));
  var baseBloque = pa === null || isNaN(pa) ? null : (pa & ~7);

  function anadir(t) {
    var src = simV3Estacion_(t.em, "em");
    var dst = simV3Estacion_(t.rc, "rc");
    if (!src || !dst) return;
    var carril = t.clase === "dir" ? SIMV3.carrilDir : SIMV3.carrilDat;
    t.src = src;
    t.dst = dst;
    t.celdas = simV3Ruta(src, dst, carril, t.bus === "dirExt" || t.bus === "datExt" || t.bus === "bloque");
    out.push(t);
  }
  function hexDir(v, ancho) {
    var n = Number(v);
    return isNaN(n) ? String(v) : simHex(n, ancho) + "H";
  }

  if (b.dirInt && b.dirInt.emisor === "CONTENCION" || b.datInt && b.datInt.emisor === "CONTENCION" ||
      b.dirExt && b.dirExt.emisor === "CONTENCION" || b.datExt && b.datExt.emisor === "CONTENCION") {
    return [{ contencion: 1, texto: String(e.error || "Contención"), celdas: [], grupo: 0 }];
  }

  if (b.dirInt && b.dirInt.emisor) {
    anadir({ grupo: 0, clase: "dir", bus: "dirInt", em: b.dirInt.emisor, rc: bits.Ld_PC ? "PC" : "MAR", valor: hexDir(b.dirInt.valor, 3) });
  }
  if (b.datInt && b.datInt.emisor) {
    var em = String(b.datInt.emisor);
    var rc = "";
    if (bits.Ld_IRH || bits.Ld_IRL) rc = "IR";
    else if (bits.Ld_ALU) rc = "ALU";
    else {
      var regs = ["AX", "BX", "CX", "DX"];
      var i;
      for (i = 0; i < regs.length; i++) if (bits["Ld_" + regs[i]] && regs[i] !== em) { rc = regs[i]; break; }
      if (!rc && bits.Ld_MDR) rc = "MDR";
    }
    if (rc) anadir({ grupo: em === "KBD" ? 1 : 0, clase: "dat", bus: "datInt", em: em, rc: rc, valor: hexDir(b.datInt.valor, 2) });
  }
  var destinoDir = "RAM";
  if (bypass) destinoDir = (b.datExt && b.datExt.emisor === "KBD") ? "KBD" : (bits.Ld_LCD ? "LCD" : "RAM");
  else if (nivelL1) destinoDir = nivelL1;
  if (b.dirExt && b.dirExt.emisor) {
    anadir({ grupo: 0, clase: "dir", bus: "dirExt", em: b.dirExt.emisor, rc: destinoDir, valor: hexDir(b.dirExt.valor, 2) });
    if (!bypass && nota.indexOf("L2 MISS") >= 0) {
      anadir({ grupo: 1, clase: "dir", bus: "dirExt", em: "CACHE", rc: "RAM", valor: baseBloque === null ? "bloque" : hexDir(baseBloque, 2), etiquetaEm: "L2", etiquetaRc: "RAM" });
    }
  }
  if (b.datExt && b.datExt.emisor) {
    var emE = String(b.datExt.emisor);
    var valE = hexDir(b.datExt.valor, 2);
    if (emE === "RAM" && !bypass) {
      var fuente = nota.indexOf("L1I HIT") === 0 ? "L1I" : nota.indexOf("L1D HIT") === 0 ? "L1D" : nota.indexOf("L2 HIT") >= 0 ? "L2" : "RAM";
      if (fuente === "RAM") {
        anadir({ grupo: 2, clase: "blq", bus: "bloque", em: "RAM", rc: "CACHE", valor: "8 B", etiquetaRc: "L2+" + (nivelL1 || "L1") });
        anadir({ grupo: 3, clase: "dat", bus: "datExt", em: "CACHE", rc: "MDR", valor: valE, etiquetaEm: nivelL1 || "L1" });
      } else {
        anadir({ grupo: fuente === "L2" ? 2 : 1, clase: "dat", bus: "datExt", em: "CACHE", rc: "MDR", valor: valE, etiquetaEm: fuente === "L2" ? "L2→" + (nivelL1 || "L1") : fuente });
      }
    } else if (emE === "RAM") {
      anadir({ grupo: 1, clase: "dat", bus: "datExt", em: "RAM", rc: "MDR", valor: valE });
    } else if (emE === "KBD") {
      anadir({ grupo: 1, clase: "dat", bus: "datExt", em: "KBD", rc: "MDR", valor: valE });
    } else if (emE === "MDR") {
      if (bypass) anadir({ grupo: 1, clase: "dat", bus: "datExt", em: "MDR", rc: bits.Ld_LCD ? "LCD" : "RAM", valor: valE });
      else {
        anadir({ grupo: 1, clase: "dat", bus: "datExt", em: "MDR", rc: "CACHE", valor: valE, etiquetaRc: "L1D" });
        anadir({ grupo: 2, clase: "dat", bus: "datExt", em: "CACHE", rc: "RAM", valor: valE, etiquetaEm: "L1D", etiquetaRc: "RAM (write-through)" });
      }
    } else {
      anadir({ grupo: 1, clase: "dat", bus: "datExt", em: emE, rc: "MDR", valor: valE });
    }
  }
  if (fase === "PF2") anadir({ grupo: 0, clase: "pag", bus: "pagina", em: "RAM", rc: "SWAP", valor: "32 B" });
  if (fase === "PF3") anadir({ grupo: 0, clase: "pag", bus: "pagina", em: "SWAP", rc: "RAM", valor: "32 B" });
  return out;
}

function simV3Grupos_(trans) {
  var g = [];
  var i;
  for (i = 0; i < trans.length; i++) if (g.indexOf(trans[i].grupo) < 0) g.push(trans[i].grupo);
  g.sort(function (a, b2) { return a - b2; });
  return g;
}

function simV3SenalesActivas_(e) {
  var bits = simV3Bits_(e);
  var act = [];
  var i;
  for (i = 0; i < SIM_SENALES.length; i++) if (bits[SIM_SENALES[i]]) act.push(SIM_SENALES[i]);
  return act;
}

function simV3EsReset_(e) {
  return !e.pasos && (!e.trace || !e.trace.length) ? 1 : 0;
}

function simV3Leyenda(e, trans) {
  var fase = simV3FaseHecha_(e);
  if (simV3EsReset_(e)) return "RESET · CPU en estado inicial · todos los buffers en Z (alta impedancia)";
  var partes = [];
  var i;
  for (i = 0; i < trans.length; i++) {
    var t = trans[i];
    if (t.contencion) {
      partes.push("CONTENCIÓN · " + t.texto);
      continue;
    }
    partes.push((t.etiquetaEm || t.em) + " → " + simV3NombreBus_(t.bus) + " → " + (t.etiquetaRc || t.rc) + " (" + t.valor + ")");
  }
  if (!partes.length) partes.push("Sin transferencia por bus · buses en Z" + (e.evento ? " · " + e.evento : ""));
  var act = simV3SenalesActivas_(e);
  var nota = simV3NotaCache_(e);
  var s = fase + " · " + partes.join(" · ");
  if (nota) s += " · " + nota;
  if (act.length) s += " · " + act.join("=1 ") + "=1";
  return s;
}

// ---------------------------------------------------------------- carril de buses

function simV3Matriz_(filas, cols, valor) {
  var m = [];
  var r;
  var c;
  for (r = 0; r < filas; r++) {
    var f = [];
    for (c = 0; c < cols; c++) f.push(valor);
    m.push(f);
  }
  return m;
}

function simV3EsIndicador_(r, c) {
  if (c === SIMV3.colEspina && r >= SIMV3.aluEntra && r <= SIMV3.aluSale) return true;
  if (r === SIMV3.tapSup && c === SIMV3.colRam) return true;
  if (r === SIMV3.tapInf && (c === SIMV3.colKbd || c === SIMV3.colLcd || c === SIMV3.colCache || c === SIMV3.colSwap)) return true;
  return false;
}

function simV3Poner_(lienzo, r, c, v, bg, fc) {
  var m = null;
  var i = 0;
  var j = 0;
  if (r >= SIMV3.carrilFila0 && r < SIMV3.carrilFila0 + SIMV3.carrilFilas && c >= SIMV3.carrilCol0 && c < SIMV3.carrilCol0 + SIMV3.carrilCols) {
    m = lienzo.L;
    i = r - SIMV3.carrilFila0;
    j = c - SIMV3.carrilCol0;
  } else if (c >= SIMV3.colConR && c <= SIMV3.colConA && r >= SIMV3.espinaDesde && r <= SIMV3.espinaHasta) {
    m = lienzo.E;
    i = r - SIMV3.espinaDesde;
    j = c - SIMV3.colConR;
  }
  if (!m) return;
  if (v !== null && typeof v !== "undefined") m.v[i][j] = v;
  if (bg) m.bg[i][j] = bg;
  if (fc) m.fc[i][j] = fc;
}

function simV3Leer_(lienzo, r, c) {
  if (r >= SIMV3.carrilFila0 && r < SIMV3.carrilFila0 + SIMV3.carrilFilas && c >= SIMV3.carrilCol0 && c < SIMV3.carrilCol0 + SIMV3.carrilCols) {
    return lienzo.L.v[r - SIMV3.carrilFila0][c - SIMV3.carrilCol0];
  }
  if (c >= SIMV3.colConR && c <= SIMV3.colConA && r >= SIMV3.espinaDesde && r <= SIMV3.espinaHasta) return lienzo.E.v[r - SIMV3.espinaDesde][c - SIMV3.colConR];
  return "";
}

// Lienzo base: B23:AD28 (6 x 29) y D7:F22 (16 x 3), todo en reposo (Z).
function simV3CarrilBase_(e) {
  var C = SIMV3_COLOR;
  var L = { v: simV3Matriz_(SIMV3.carrilFilas, SIMV3.carrilCols, ""), bg: simV3Matriz_(SIMV3.carrilFilas, SIMV3.carrilCols, C.fondo), fc: simV3Matriz_(SIMV3.carrilFilas, SIMV3.carrilCols, C.texto) };
  var E = { v: simV3Matriz_(16, 3, ""), bg: simV3Matriz_(16, 3, C.fondo), fc: simV3Matriz_(16, 3, C.espinaTx) };
  var lz = { L: L, E: E };
  var c;
  var r;
  var i;
  for (c = 4; c <= 30; c++) {
    simV3Poner_(lz, SIMV3.carrilDir, c, "", C.dirIdle, C.texto);
    simV3Poner_(lz, SIMV3.carrilDat, c, "", C.datIdle, C.texto);
    simV3Poner_(lz, SIMV3.carrilCtl, c, "", C.ctlIdle, C.texto);
  }
  for (r = SIMV3.espinaDesde; r <= SIMV3.espinaHasta; r++) {
    if (simV3EsIndicador_(r, SIMV3.colEspina)) simV3Poner_(lz, r, SIMV3.colEspina, "Z", C.zBg, C.zTx);
    else simV3Poner_(lz, r, SIMV3.colEspina, "┃", C.espina, C.espinaTx);
  }
  simV3Poner_(lz, SIMV3.aluEntra, SIMV3.colConA, "▶", C.fondo, C.espinaTx);
  simV3Poner_(lz, SIMV3.aluSale, SIMV3.colConA, "◀", C.fondo, C.espinaTx);
  for (r = SIMV3.regFila.PC; r <= SIMV3.regFila.IR; r++) simV3Poner_(lz, r, SIMV3.colConR, "·", C.fondo, C.espinaTx);
  simV3Poner_(lz, SIMV3.carrilFila0, SIMV3.colEspina, "┃", C.espina, C.espinaTx);
  simV3Poner_(lz, SIMV3.tapSup, SIMV3.colEspina, "┃", C.espina, C.espinaTx);
  simV3Poner_(lz, SIMV3.carrilFila0, SIMV3.colRam, "┃", C.fondo, C.espinaTx);
  simV3Poner_(lz, SIMV3.tapSup, 2, "CPU ▼", C.fondo, C.tenue);
  simV3Poner_(lz, SIMV3.tapSup, 3, "BUSES DEL SISTEMA", C.fondo, C.tenue);
  simV3Poner_(lz, SIMV3.tapSup, SIMV3.colRam, "Z", C.zBg, C.zTx);
  simV3Poner_(lz, SIMV3.tapSup, SIMV3.colRam + 1, "RAM", C.fondo, C.tenue);
  var inf = [[SIMV3.colKbd, "KBD"], [SIMV3.colLcd, "LCD"], [SIMV3.colCache, "CACHÉ"], [SIMV3.colSwap, "SWAP"]];
  for (i = 0; i < inf.length; i++) {
    simV3Poner_(lz, SIMV3.tapInf, inf[i][0], "Z", C.zBg, C.zTx);
    simV3Poner_(lz, SIMV3.tapInf, inf[i][0] + 1, inf[i][1], C.fondo, C.tenue);
  }
  simV3Poner_(lz, SIMV3.tapInf, 2, "E/S ▲", C.fondo, C.tenue);
  simV3Poner_(lz, SIMV3.carrilDir, 2, "DIR", "#0D47A1", "#FFFFFF");
  simV3Poner_(lz, SIMV3.carrilDat, 2, "DATOS", "#8D6E00", "#FFFFFF");
  simV3Poner_(lz, SIMV3.carrilCtl, 2, "CTRL", "#8E1B1B", "#FFFFFF");
  var b = e.buses || {};
  simV3Poner_(lz, SIMV3.carrilDir, 3, "int " + simTextoBus(b.dirInt, 3) + " · ext " + simTextoBus(b.dirExt, 2), "#0D2A4F", "#BBDEFB");
  simV3Poner_(lz, SIMV3.carrilDat, 3, "int " + simTextoBus(b.datInt, 2) + " · ext " + simTextoBus(b.datExt, 2), "#3A3000", "#FFF59D");
  simV3Poner_(lz, SIMV3.carrilCtl, 3, "palabra " + String(e.palabra || ""), "#3A1010", "#FFCDD2");
  var lc = simV3LineasControl_(e);
  var vals = { RD: lc.READ, WR: lc.WRITE, CLK: lc.CLOCK, IO: lc.IO, RST: lc.RESET };
  for (i = 0; i < SIMV3.chips.length; i++) {
    var nombre = SIMV3.chips[i][0];
    var col = SIMV3.chips[i][1];
    var on = vals[nombre];
    simV3Poner_(lz, SIMV3.carrilCtl, col, nombre, on ? C.ctlOn : "#4A1414", on ? "#FFFFFF" : "#E57373");
    simV3Poner_(lz, SIMV3.carrilCtl, col + 1, String(on), on ? C.ctlOn : "#4A1414", on ? "#FFFFFF" : "#E57373");
  }
  return lz;
}

function simV3Colores_(clase) {
  var C = SIMV3_COLOR;
  if (clase === "dir") return { lit: C.dirLit, ahead: C.dirAhead };
  if (clase === "blq") return { lit: C.blqLit, ahead: C.blqAhead };
  if (clase === "pag") return { lit: C.pagLit, ahead: C.pagAhead };
  return { lit: C.datLit, ahead: C.datAhead };
}

// Conector entre la tarjeta del componente y su toma en el bus.
function simV3Conector_(lz, est, rol, color) {
  if (est.tipo === "cpu") {
    if (est.id === "ALU") simV3Poner_(lz, est.r, SIMV3.colConA, rol === "em" ? "◀" : "▶", color, "#000000");
    else simV3Poner_(lz, est.r, SIMV3.colConR, rol === "em" ? "▶" : "◀", color, "#000000");
  } else if (est.id === "RAM") {
    simV3Poner_(lz, SIMV3.carrilFila0, SIMV3.colRam, "┃", color, "#000000");
  }
}

// Un cuadro de la animación. t en (0,1): avance global del micro-paso
// (los grupos de transferencias van uno tras otro). final = true deja
// el camino encendido, el paquete junto al receptor y LD en el receptor.
function simV3Cuadro(e, trans, t, final) {
  var lz = simV3CarrilBase_(e);
  var C = SIMV3_COLOR;
  var grupos = simV3Grupos_(trans);
  var G = grupos.length || 1;
  var i;
  var j;
  for (i = 0; i < trans.length; i++) {
    var tr = trans[i];
    if (tr.contencion) continue;
    var gi = grupos.indexOf(tr.grupo);
    var local = final ? 1 : Math.max(0, Math.min(1, t * G - gi));
    if (local <= 0) continue;
    var col = simV3Colores_(tr.clase);
    var celdas = tr.celdas;
    var n = celdas.length;
    var pos = final || local >= 1 ? n - 1 : Math.max(0, Math.round(local * (n - 1)));
    for (j = 0; j < n; j++) {
      var r = celdas[j][0];
      var c = celdas[j][1];
      var ind = simV3EsIndicador_(r, c);
      // Indicador atravesado por el camino: flecha de sentido en vez de Z.
      var flecha = "";
      if (ind && j > 0 && j < n - 1) {
        var sig = celdas[j + 1];
        flecha = sig[0] > r ? "▼" : (sig[0] < r ? "▲" : (sig[1] > c ? "▶" : "◀"));
      }
      simV3Poner_(lz, r, c, ind ? flecha : "", j <= pos ? col.lit : col.ahead, "#000000");
    }
    var ce = simV3Celda_(tr.src);
    var cr = simV3Celda_(tr.dst);
    simV3Poner_(lz, ce[0], ce[1], "1", C.emBg, "#FFFFFF");
    simV3Conector_(lz, tr.src, "em", C.emBg);
    simV3Conector_(lz, tr.dst, "rc", C.rcBg);
    if (final || local >= 1) {
      if (!(cr[0] === ce[0] && cr[1] === ce[1])) simV3Poner_(lz, cr[0], cr[1], "LD", C.rcBg, "#FFFFFF");
      var k;
      var puesto = false;
      for (k = n - 2; k >= 1; k--) {
        if (!simV3EsIndicador_(celdas[k][0], celdas[k][1])) {
          simV3Poner_(lz, celdas[k][0], celdas[k][1], tr.valor, C.pkt, C.pktTx);
          puesto = true;
          break;
        }
      }
      // Camino solo por la espina (bus interno): el paquete queda junto al receptor.
      if (!puesto && n > 2) simV3Poner_(lz, celdas[n - 2][0], celdas[n - 2][1], tr.valor, C.pkt, C.pktTx);
    } else {
      simV3Poner_(lz, celdas[pos][0], celdas[pos][1], tr.valor, C.pkt, C.pktTx);
    }
  }
  for (i = 0; i < trans.length; i++) {
    if (!trans[i].contencion) continue;
    var nombres = String(trans[i].texto).split(":").slice(1).join(":").split(" y ");
    for (j = 0; j < nombres.length; j++) {
      var est = simV3Estacion_(String(nombres[j]).trim(), "em");
      if (!est) continue;
      var cc = simV3Celda_(est);
      simV3Poner_(lz, cc[0], cc[1], "1!", C.contBg, "#FFFFFF");
    }
  }
  return lz;
}

function simV3Escribir_(hoja, lz) {
  var rL = hoja.getRange(SIMV3.carrilFila0, SIMV3.carrilCol0, SIMV3.carrilFilas, SIMV3.carrilCols);
  rL.setValues(lz.L.v);
  rL.setBackgrounds(lz.L.bg);
  rL.setFontColors(lz.L.fc);
  var rE = hoja.getRange(SIMV3.espinaDesde, SIMV3.colConR, 16, 3);
  rE.setValues(lz.E.v);
  rE.setBackgrounds(lz.E.bg);
  rE.setFontColors(lz.E.fc);
}

// ---------------------------------------------------------------- hoja

// Devuelve { hoja, vista } si PANEL es v3b; null si no.
function simV3Panel_(ss) {
  var hoja = ss.getSheetByName("PANEL");
  if (!hoja) return null;
  if (hoja.getMaxColumns() < SIMV3_MARCA_COL) return null;
  // Una sola lectura: AB1:AE5 trae la marca (AE2; AE1 = v3c antigua) y la vista (AB5).
  var bloque = hoja.getRange(1, SIMV3.selRamCol, 5, SIMV3_MARCA_COL - SIMV3.selRamCol + 1).getValues();
  var colMarca = SIMV3_MARCA_COL - SIMV3.selRamCol;
  var marca = "";
  var iMarca;
  for (iMarca = 0; iMarca < bloque.length; iMarca++) {
    var tMarca = String(bloque[iMarca][colMarca] || "");
    if (tMarca === SIMV3_MARCA || tMarca === "SIM-PANEL-v3c") { marca = tMarca; break; }
  }
  if (!marca) return null;
  return { hoja: hoja, vista: String(bloque[4][0] || "") };
}

function simV3Historial(e) {
  var recs = e.recs || [];
  var filas = [];
  var i;
  for (i = recs.length - 1; i >= 0 && filas.length < 12; i--) {
    var r = recs[i];
    var v = r.valor;
    var valor = v === "" || v === null || typeof v === "undefined" ? "Z" : (isNaN(Number(v)) ? String(v) : simHex(Number(v), 2) + "H");
    var bus = r.bus && r.bus !== "High-Z" ? simV3NombreCorto_(r.bus) : "High-Z";
    // B Fase | C Emisor | D:H Receptor | I:J Bus | K:L Valor
    filas.push([String(r.fase || ""), String(r.emisor || "—"), simV3ReceptorRec(r), "", "", "", "", bus, "", valor, ""]);
  }
  while (filas.length < 12) filas.push(["", "", "", "", "", "", "", "", "", "", ""]);
  return filas;
}

// Receptor de un registro histórico, deducido del texto de evento y la ruta.
function simV3ReceptorRec(r) {
  var ev = String(r.receptor || "");
  var m = /\ba ([A-Z][A-Z_0-9]*)/.exec(ev);
  if (m) return m[1].replace(/_[HL]$/, "");
  if (/^F[25]\b/.test(ev) || /^LD dato/.test(ev)) {
    var nota = String(r.cache || "");
    return nota.indexOf("L1I") === 0 ? "L1I → MDR" : nota.indexOf("L1D") === 0 ? "L1D → MDR" : "RAM → MDR";
  }
  if (/^ST RAM/.test(ev)) return "L1D + RAM";
  if (/^ALU /.test(ev)) return "ALU";
  if (/^LD (AX|BX|CX|DX)/.test(ev)) return ev.slice(3, 5);
  if (/^IN (AX|BX|CX|DX)/.test(ev)) return ev.slice(3, 5) + " + MDR";
  if (/^IN cola vacia/.test(ev)) return "MDR (00H)";
  if (/puntero de cola|direccion/.test(ev)) return "MAR";
  if (/^OUT LCD/.test(ev)) return "LCD";
  if (/tomado/.test(ev) && !/no tomado/.test(ev)) return "PC";
  if (r.ruta && r.ruta.hasta) return String(r.ruta.hasta).toUpperCase();
  return ev ? ev.slice(0, 24) : "—";
}


// Tarjetas que se resaltan según su papel en el paso: [fila, col, filas, cols].
var SIMV3_TARJETAS = {
  ALU: [5, 7, 13, 6],
  RAM: [5, 14, 18, 17],
  CACHE: [38, 14, 8, 17],
  ES: [38, 2, 8, 11],
  SWAP: [47, 14, 35, 17]
};

function simV3Roles_(trans) {
  var em = {};
  var rc = {};
  var i;
  for (i = 0; i < trans.length; i++) {
    if (trans[i].contencion) continue;
    em[trans[i].em] = 1;
    rc[trans[i].rc] = 1;
  }
  return { em: em, rc: rc };
}

function simV3Resaltes_(hoja, e, trans) {
  var C = SIMV3_COLOR;
  var roles = simV3Roles_(trans);
  var em = roles.em;
  var rc = roles.rc;
  var estilo = SpreadsheetApp.BorderStyle || {};
  var i;
  var f;
  var c;
  // Registros: fila entera en verde (emisor) o azul (receptor) con borde grueso.
  var regs = ["PC", "AX", "BX", "CX", "DX", "MAR", "MDR", "IR"];
  var bgR = [];
  for (i = 0; i < regs.length; i++) {
    var tono = em[regs[i]] ? [C.emBg, "#0B3D1E"] : (rc[regs[i]] ? [C.rcBg, "#0D2A66"] : [C.cab, C.tarjeta]);
    bgR.push(tono);
  }
  hoja.getRange(SIMV3.regFila.PC, 2, 8, 2).setBackgrounds(bgR);
  hoja.getRange(SIMV3.regFila.PC, 2, 8, 2).setBorder(true, true, true, true, true, true, "#1F3A5F", estilo.SOLID);
  for (i = 0; i < regs.length; i++) {
    var colorR = em[regs[i]] ? C.emBorde : (rc[regs[i]] ? C.rcBorde : "");
    if (colorR) hoja.getRange(SIMV3.regFila[regs[i]], 2, 1, 2).setBorder(true, true, true, true, null, null, colorR, estilo.SOLID_THICK);
  }
  // Tarjetas: contorno grueso verde o azul; las demás, contorno normal.
  var k;
  for (k in SIMV3_TARJETAS) {
    if (!Object.prototype.hasOwnProperty.call(SIMV3_TARJETAS, k)) continue;
    var t = SIMV3_TARJETAS[k];
    var activo = k === "ES" ? (em.KBD || rc.KBD || em.LCD || rc.LCD) : (em[k] || rc[k]);
    var emisor = k === "ES" ? (em.KBD || em.LCD) : em[k];
    var color = activo ? (emisor ? C.emBorde : C.rcBorde) : C.borde;
    hoja.getRange(t[0], t[1], t[2], t[3]).setBorder(true, true, true, true, null, null, color, activo ? estilo.SOLID_THICK : estilo.SOLID_MEDIUM);
  }
  hoja.getRange(5, 7).setBackground(em.ALU ? C.emBg : (rc.ALU ? C.rcBg : "#4A148C"));
  hoja.getRange(5, 14).setBackground(em.RAM ? C.emBg : (rc.RAM ? C.rcBg : C.cab));
  hoja.getRange(SIMV3.esFila, 2).setBackground(em.KBD ? C.emBg : (rc.LCD ? C.rcBg : C.cab));
  hoja.getRange(SIMV3.esFila, 14).setBackground(em.CACHE ? C.emBg : (rc.CACHE ? C.rcBg : "#4A148C"));

  // RAM: celda accedida (PA) en ámbar, instrucción del PC en cian.
  var bg = [];
  var fc = [];
  var pa = e.ultimaPA === "" || e.ultimaPA === null || typeof e.ultimaPA === "undefined" ? -1 : Number(e.ultimaPA);
  var pg = e.paginas ? e.paginas[(e.pc >> 5) & 15] : null;
  var paPc = pg && pg.p ? pg.pfn * 32 + (e.pc & 31) : -1;
  for (f = 0; f < 16; f++) {
    var fb = [];
    var ff = [];
    for (c = 0; c < 16; c++) {
      var dir = f * 16 + c;
      var b = f >= 14 ? "#13302A" : "#0F2A47";
      var tx = "#E3F2FD";
      if (dir === paPc || dir === paPc + 1) { b = "#00838F"; tx = "#FFFFFF"; }
      if (dir === pa) { b = "#FFAB00"; tx = "#000000"; }
      fb.push(b);
      ff.push(tx);
    }
    bg.push(fb);
    fc.push(ff);
  }
  var rRam = hoja.getRange(SIMV3.ramFila, SIMV3.ramCol, 16, 16);
  rRam.setBackgrounds(bg);
  rRam.setFontColors(fc);

  // Caché: línea con el bloque tocado.
  var lineas = [e.l1i, e.l1d, e.l2[0], e.l2[1], e.l2[2], e.l2[3]];
  var base = pa < 0 ? -1 : (pa & ~7);
  var bgC = [];
  for (i = 0; i < 6; i++) {
    var tocada = base >= 0 && lineas[i] && lineas[i].v && lineas[i].base === base && (em.CACHE || rc.CACHE);
    bgC.push([tocada ? (em.CACHE ? C.emBg : C.rcBg) : C.cab]);
  }
  hoja.getRange(SIMV3.cacheFila, 14, 6, 1).setBackgrounds(bgC);

  // Tabla de páginas: VPN de la última VA o de la página en fallo.
  var vpn = -1;
  if (e.pf && typeof e.pf.vpn === "number" && String(simV3FaseHecha_(e)).indexOf("PF") === 0) vpn = e.pf.vpn;
  else if (e.ultimaVA !== "" && e.ultimaVA !== null && typeof e.ultimaVA !== "undefined") vpn = (Number(e.ultimaVA) >> 5) & 15;
  var bgP = [];
  for (i = 0; i < 16; i++) bgP.push([i === vpn ? "#FFAB00" : C.cab]);
  hoja.getRange(SIMV3.ptFila, 2, 16, 1).setBackgrounds(bgP);
}

function simV3Info_(hoja, e, trans, enCurso) {
  var act = simV3SenalesActivas_(e);
  var va = e.ultimaVA === "" || e.ultimaVA === null || typeof e.ultimaVA === "undefined" ? "" : Number(e.ultimaVA);
  var pa = e.ultimaPA === "" || e.ultimaPA === null || typeof e.ultimaPA === "undefined" ? "" : Number(e.ultimaPA);
  hoja.getRange(19, 7).setValue(act.length ? act.join(" ") : "ninguna (High-Z)");
  hoja.getRange(20, 3).setValue(simV3NotaCache_(e) || "—");
  hoja.getRange(20, 7).setValue(va === "" ? "VA —" : "VA " + simHex(va, 3) + "H → PA " + (pa === "" ? "—" : simHex(pa, 2) + "H") + " (VPN " + ((va >> 5) & 15) + ")");
  hoja.getRange(SIMV3.leyenda, 2).setValue((enCurso ? "▶ " : "■ ") + simV3Leyenda(e, trans));
}

// Bloques derivados en _ESTADO para la vista MNEMÓNICO.
function simV3EscribirMnemos_(ss, e) {
  var est = ss.getSheetByName("_ESTADO");
  if (!est) return;
  est.getRange(SIMV3_FILA_MNEMO_RAM, 1, 16, 16).setValues(simV3MnemoBloque(e.ram, 16));
  est.getRange(SIMV3_FILA_MNEMO_SWAP, 1, 16, 32).setValues(simV3MnemoBloque(e.swap, 32));
}

// ---------------------------------------------------------------- micro-palabra, bus de control y alertas

// Las 19 señales que pide la rúbrica, en orden. "triestado" = habilita un
// buffer sobre un bus: en reposo queda en alta impedancia (Z), no en 0.
var SIMV3_FOCOS = [
  ["En_PC", ["En_PC"], 1], ["Ld_MAR", ["Ld_MAR"], 0], ["En_MAR", ["En_MAR"], 1],
  ["Mem_R", ["Mem_R"], 0], ["Mem_W", ["Mem_W"], 0], ["Ld_MDR", ["Ld_MDR"], 0],
  ["En_MDR", ["En_MDR"], 1], ["Ld_IR", ["Ld_IRH", "Ld_IRL"], 0], ["En_ALU", ["En_ALU"], 1],
  ["Ld_AX", ["Ld_AX"], 0], ["En_AX", ["En_AX"], 1], ["Ld_BX", ["Ld_BX"], 0],
  ["En_BX", ["En_BX"], 1], ["Ld_CX", ["Ld_CX"], 0], ["En_CX", ["En_CX"], 1],
  ["Ld_DX", ["Ld_DX"], 0], ["En_DX", ["En_DX"], 1], ["En_KBD", ["En_KBD"], 1],
  ["Ld_LCD", ["Ld_LCD"], 0]
];
// Columnas de los focos: G-L y N-AD (M es separación).
var SIMV3_COL_FOCOS = [7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];

function simV3Focos_(e) {
  var bits = simV3Bits_(e);
  var out = [];
  var i;
  for (i = 0; i < SIMV3_FOCOS.length; i++) {
    var on = 0;
    var j;
    for (j = 0; j < SIMV3_FOCOS[i][1].length; j++) if (bits[SIMV3_FOCOS[i][1][j]]) on = 1;
    out.push({ nombre: SIMV3_FOCOS[i][0], valor: on ? "1" : (SIMV3_FOCOS[i][2] ? "Z" : "0"), triestado: SIMV3_FOCOS[i][2] });
  }
  return out;
}

// Líneas del bus de control. CLOCK alterna en cada micro-paso (flanco por
// paso); READ/WRITE/EN I/O salen de la palabra de control; RESET se
// enciende en el estado recién reiniciado.
function simV3LineasControl_(e) {
  var b = e.buses || {};
  var pasos = Number(e.pasos) || 0;
  var reset = simV3EsReset_(e);
  return {
    READ: b.rd ? 1 : 0,
    WRITE: b.wr ? 1 : 0,
    CLOCK: reset ? 0 : (pasos % 2 === 1 ? 1 : 0),
    RESET: reset,
    IO: b.io ? 1 : 0,
    pasos: pasos
  };
}

function simV3TextoBuffer_(bus, ancho) {
  if (!bus || !bus.emisor) return "High-Z";
  if (bus.emisor === "CONTENCION") return "¡2 emisores!";
  var v = Number(bus.valor);
  return bus.emisor + " " + (isNaN(v) || bus.valor === "" ? String(bus.valor) : simHex(v, ancho) + "H");
}

// Matriz 6 x 29 (B31:AD36) con valores y colores de la banda.
function simV3Banda_(e) {
  var C = SIMV3_COLOR;
  var F = SIMV3_MICRO_FILAS;
  var N = SIMV3.carrilCols;
  var v = simV3Matriz_(F, N, "");
  var bg = simV3Matriz_(F, N, C.fondo);
  var fc = simV3Matriz_(F, N, C.texto);
  function pon(f, col, val, fondo, color) {
    var c = col - 2;
    if (val !== null) v[f][c] = val;
    if (fondo) bg[f][c] = fondo;
    if (color) fc[f][c] = color;
  }
  var c;
  var f;
  for (f = 0; f < F; f++) for (c = 2; c <= 5; c++) pon(f, c, null, C.tarjeta, null);
  for (f = 0; f < F; f++) for (c = 7; c <= 30; c++) pon(f, c, null, C.tarjeta, null);
  pon(0, 2, "BUS DE CONTROL", "#8E1B1B", "#FFFFFF");
  pon(0, 3, "", "#8E1B1B", null);
  pon(0, 4, "", "#8E1B1B", null);
  pon(0, 5, "", "#8E1B1B", null);
  var lc = simV3LineasControl_(e);
  var lineas = [["READ", lc.READ], ["WRITE", lc.WRITE], ["CLOCK", lc.CLOCK], ["RESET", lc.RESET], ["EN I/O", lc.IO]];
  var i;
  for (i = 0; i < lineas.length; i++) {
    var on = lineas[i][1];
    var esReloj = lineas[i][0] === "CLOCK";
    var lit = esReloj ? "#FFD600" : C.ctlOn;
    pon(1 + i, 2, lineas[i][0], on ? lit : "#2A0B0B", on ? "#000000" : "#E57373");
    pon(1 + i, 3, esReloj ? (on ? "▔▔▔▔▔▔▔▔▔ ▲" : "▁▁▁▁▁▁▁▁▁ ▼") : (on ? "━━━━━━━━━━" : "──────────"), on ? lit : "#1A0808", on ? "#000000" : "#6D2A2A");
    pon(1 + i, 4, "", C.fondo, null);
    pon(1 + i, 5, esReloj ? String(on) + " · " + lc.pasos : String(on), on ? lit : "#2A0B0B", on ? "#000000" : "#E57373");
  }
  pon(0, 7, "MICRO-PALABRA · 19 señales · verde = 1 activa · 0 = en reposo · Z = buffer triestado en alta impedancia (High-Z)", "#1B3A2A", "#B9F6CA");
  for (c = 8; c <= 30; c++) pon(0, c, "", "#1B3A2A", null);
  var focos = simV3Focos_(e);
  for (i = 0; i < SIMV3_COL_FOCOS.length; i++) {
    var col = SIMV3_COL_FOCOS[i];
    if (i < focos.length) {
      var fo = focos[i];
      pon(1, col, fo.nombre, "#102030", "#B0BEC5");
      if (fo.valor === "1") pon(2, col, "1", "#00E676", "#000000");
      else if (fo.valor === "Z") pon(2, col, "Z", "#263238", "#607D8B");
      else pon(2, col, "0", "#14241A", "#4E6E58");
    } else if (i === focos.length) {
      pon(1, col, "PALABRA", "#102030", "#B0BEC5");
      pon(2, col, String(e.palabra || "0000000H"), "#0D2A4F", "#BBDEFB");
    }
  }
  pon(3, 7, "BUFFERS TRIESTADO DE LOS BUSES · emisor y valor, o High-Z si nadie maneja el bus", "#0D2137", "#90CAF9");
  for (c = 8; c <= 30; c++) pon(3, c, "", "#0D2137", null);
  var b = e.buses || {};
  var buses = [[7, "Dir. interno 9 b", simV3TextoBuffer_(b.dirInt, 3)], [10, "Datos interno 8 b", simV3TextoBuffer_(b.datInt, 2)], [14, "Dir. sistema 8 b", simV3TextoBuffer_(b.dirExt, 2)], [17, "Datos sistema 8 b", simV3TextoBuffer_(b.datExt, 2)]];
  for (i = 0; i < buses.length; i++) {
    var z = buses[i][2] === "High-Z";
    pon(4, buses[i][0], buses[i][1], null, "#B0BEC5");
    pon(5, buses[i][0], buses[i][2], z ? "#263238" : (i % 2 ? C.datLit : C.dirLit), z ? "#90A4AE" : "#000000");
    pon(5, buses[i][0] + 1, "", z ? "#263238" : (i % 2 ? C.datLit : C.dirLit), null);
    pon(5, buses[i][0] + 2, "", z ? "#263238" : (i % 2 ? C.datLit : C.dirLit), null);
  }
  var act = simV3SenalesActivas_(e);
  pon(4, 21, "Señales activas en este micro-paso", null, "#B0BEC5");
  pon(5, 21, act.length ? act.join(" ") : "ninguna", null, "#B9F6CA");
  return { v: v, bg: bg, fc: fc };
}

function simV3PintarBanda_(hoja, e) {
  var bd = simV3Banda_(e);
  var r = hoja.getRange(SIMV3_MICRO_FILA, 2, SIMV3_MICRO_FILAS, SIMV3.carrilCols);
  r.setValues(bd.v);
  r.setBackgrounds(bd.bg);
  r.setFontColors(bd.fc);
}

// Alerta de límites (2.7.3) a partir del error real del motor.
function simV3Alerta_(e) {
  var err = String(e.error || "");
  if (e.fase !== "ERROR" && !err) return null;
  var tipo = "ERROR DE EJECUCIÓN";
  if (err.indexOf("Opcode desconocido") === 0) tipo = "OPCODE DESCONOCIDO";
  else if (err.indexOf("VA fuera de rango") === 0) tipo = "DIRECCIÓN VIRTUAL FUERA DE RANGO (> 1FFh)";
  else if (err.indexOf("PA fuera de rango") === 0) tipo = "DIRECCIÓN FÍSICA FUERA DE RANGO (> FFh)";
  else if (err.indexOf("ventana de E/S") >= 0 || err.indexOf("VPN 15") >= 0) tipo = "ACCESO A LA VENTANA DE E/S";
  else if (err.indexOf("Contención") === 0) tipo = "CONTENCIÓN DE BUS";
  return { tipo: tipo, texto: "⚠ ALERTA · " + tipo + " · " + (err || "fase ERROR") + " · Use RESET o LOAD para seguir." };
}

// Aviso informativo (no es alerta): Run continuo entre tramos (#91).
function simV3Aviso_(e) {
  if (e.espera) return { texto: "⌨ ESPERANDO TECLA · IN " + (e.textoIR || "") + " · la cola KBD está vacía: teclee en PERIFERICOS (o Simulador ▸ Teclear) y la CPU sigue sola", bg: "#E65100" };
  if (e.runInfo) return { texto: "▶ " + e.runInfo, bg: "#0D47A1" };
  return null;
}

function simV3PintarAlerta_(hoja, e) {
  var a = simV3Alerta_(e);
  var celda = hoja.getRange(SIMV3_ALERTA_FILA, 2);
  var info = a ? null : simV3Aviso_(e);
  celda.setValue(a ? a.texto : (info ? info.texto : ""));
  celda.setBackground(a ? "#D50000" : (info ? info.bg : SIMV3_COLOR.fondo));
  return a;
}

var simV3YaResaltado_ = null;

// Cuadro final: el último traspaso queda encendido hasta el siguiente paso.
function simV3PintarVivo(ss, e) {
  var p = simV3Panel_(ss);
  if (!p) return false;
  if (p.vista === "MNEMÓNICO") simV3EscribirMnemos_(ss, e);
  var hoja = p.hoja;
  var trans = simV3Transferencias(e);
  simV3Escribir_(hoja, simV3Cuadro(e, trans, 1, true));
  // Si simV3Animar ya resaltó este mismo paso, no se repite (ahorra ~25 llamadas).
  var yaAnimado = simV3YaResaltado_ === e;
  if (!yaAnimado) simV3Resaltes_(hoja, e, trans);
  simV3YaResaltado_ = null;
  simV3Info_(hoja, e, trans, false);
  if (!yaAnimado) simV3PintarBanda_(hoja, e);
  simV3PintarAlerta_(hoja, e);
  hoja.getRange(SIMV3.histFila, 2, 12, 11).setValues(simV3Historial(e));
  return true;
}

// Cuadros intermedios: tarjetas resaltadas y paquete viajando por el bus.
// Cada cuadro: 6 escrituras por lotes + flush + pausa.
function simV3Animar(ss, e, cuadros, ms) {
  var p = simV3Panel_(ss);
  if (!p || !(cuadros > 0)) return 0;
  var hoja = p.hoja;
  var trans = simV3Transferencias(e);
  if (!trans.length) return 0;
  simV3Resaltes_(hoja, e, trans);
  simV3YaResaltado_ = e;
  simV3Info_(hoja, e, trans, true);
  simV3PintarBanda_(hoja, e);
  var k;
  for (k = 1; k <= cuadros; k++) {
    simV3Escribir_(hoja, simV3Cuadro(e, trans, k / (cuadros + 1), false));
    SpreadsheetApp.flush();
    if (ms > 0 && typeof Utilities !== "undefined") Utilities.sleep(ms);
  }
  return cuadros;
}

function simRepintarBuses() {
  var ss = simLibro_();
  var e = simLeerEstado_(ss);
  simV3EscribirMnemos_(ss, e);
  if (!simV3PintarVivo(ss, e)) return "PANEL no es v3b. Use Simulador > Preparar esta copia.";
  return "PANEL repintado.";
}

// onEdit del selector de la RAM: al pasar a MNEMÓNICO se regenera el bloque.
function simV3AlCambiarVista(valor) {
  if (String(valor || "") !== "MNEMÓNICO") return;
  var ss = simLibro_();
  simV3EscribirMnemos_(ss, simLeerEstado_(ss));
}

// ---------------------------------------------------------------- dibujo fijo del PANEL v3b

function simV3Lienzo_(filas, cols, fondo, color) {
  return {
    filas: filas, cols: cols,
    v: simV3Matriz_(filas, cols, ""),
    bg: simV3Matriz_(filas, cols, fondo),
    fc: simV3Matriz_(filas, cols, color),
    fs: simV3Matriz_(filas, cols, 10),
    fw: simV3Matriz_(filas, cols, "normal"),
    ha: simV3Matriz_(filas, cols, "center"),
    ff: simV3Matriz_(filas, cols, "Arial"),
    uniones: []
  };
}

function simV3Pon_(L, r, c, valor, st) {
  if (valor !== null && typeof valor !== "undefined") L.v[r - 1][c - 1] = valor;
  simV3Estilo_(L, r, c, 1, 1, st);
}

function simV3Estilo_(L, r, c, nr, nc, st) {
  if (!st) return;
  var i;
  var j;
  for (i = r; i < r + nr; i++) {
    for (j = c; j < c + nc; j++) {
      if (st.bg) L.bg[i - 1][j - 1] = st.bg;
      if (st.fc) L.fc[i - 1][j - 1] = st.fc;
      if (st.fs) L.fs[i - 1][j - 1] = st.fs;
      if (st.fw) L.fw[i - 1][j - 1] = st.fw;
      if (st.ha) L.ha[i - 1][j - 1] = st.ha;
      if (st.ff) L.ff[i - 1][j - 1] = st.ff;
    }
  }
}

function simV3Une_(L, r, c, nr, nc, valor, st) {
  if (valor !== null && typeof valor !== "undefined") L.v[r - 1][c - 1] = valor;
  simV3Estilo_(L, r, c, nr, nc, st);
  if (nr > 1 || nc > 1) L.uniones.push([r, c, nr, nc]);
}

function simV3RefEsc_(nombre) {
  return "_ESTADO!B" + simFilaEscalar(nombre);
}

function simV3LeerSel_(hoja, fila, col, validos, defecto) {
  if (!hoja) return defecto;
  try {
    if (hoja.getMaxColumns() < col) return defecto;
    var v = String(hoja.getRange(fila, col).getValue() || "").toUpperCase();
    if (v === "MNEMONICO") v = "MNEMÓNICO";
    return validos.indexOf(v) >= 0 ? v : defecto;
  } catch (err) {
    return defecto;
  }
}

// Política para el selector: la de _ESTADO manda; si no hay estado, la celda previa.
function simV3PoliticaActual_(ss, previa, mapa) {
  var est = ss.getSheetByName("_ESTADO");
  try {
    if (est && String(est.getRange(1, 1).getValue()) === SIM_MAGIA) {
      var v = String(est.getRange(simFilaEscalar("politica"), 2).getValue() || "");
      if (v) return simNormalizarPolitica(v);
    }
  } catch (err) {}
  return simV3LeerSel_(previa, mapa.politica[0], mapa.politica[1], ["FIFO", "LRU", "RELOJ"], "FIFO");
}

// Construye todo el PANEL en memoria y lo escribe en pocos lotes.
function simV3PintarPanel(ss, prog, delay, previa) {
  var C = SIMV3_COLOR;
  var mapa = simMapaPanel_();
  var selRegPrev = simV3LeerSel_(previa, mapa.selReg[0], mapa.selReg[1], ["DEC", "HEX", "BIN"], "HEX");
  var selRamPrev = simV3LeerSel_(previa, mapa.selRam[0], mapa.selRam[1], ["DEC", "HEX", "BIN", "MNEMÓNICO"], "HEX");
  var selCachePrev = simV3LeerSel_(previa, mapa.selCache[0], mapa.selCache[1], ["DEC", "HEX", "BIN"], "HEX");
  var politicaPrev = simV3PoliticaActual_(ss, previa, mapa);
  var hoja = simHoja_(ss, "PANEL");
  if (hoja.showColumns) {
    try { hoja.showColumns(1, hoja.getMaxColumns()); } catch (errMostrar) {}
  }
  simLimpiarLienzo_(hoja);
  if (hoja.getMaxColumns() < SIMV3_COLS) hoja.insertColumnsAfter(hoja.getMaxColumns(), SIMV3_COLS - hoja.getMaxColumns());
  if (hoja.getMaxRows() < SIMV3_FILAS + 2) hoja.insertRowsAfter(hoja.getMaxRows(), SIMV3_FILAS + 2 - hoja.getMaxRows());
  if (hoja.setHiddenGridlines) hoja.setHiddenGridlines(true);

  // A B C D E F G..L M N O..AD AE
  var anchos = { 1: 14, 2: 62, 3: 112, 4: 16, 5: 56, 6: 16, 13: 22, 14: 40, 31: 14 };
  var col;
  for (col = 7; col <= 12; col++) anchos[col] = 40;
  for (col = 15; col <= 30; col++) anchos[col] = 40;
  for (col = 1; col <= SIMV3_COLS; col++) hoja.setColumnWidth(col, anchos[col]);

  var L = simV3Lienzo_(SIMV3_FILAS, SIMV3_COLS, C.fondo, C.texto);
  var cab = { bg: C.cab, fc: "#90CAF9", fw: "bold", fs: 10 };
  var tarjeta = { bg: C.tarjeta, fc: C.texto };
  var etq = { bg: C.tarjeta, fc: C.tenue, fs: 9 };
  var S = SIMV3.selReg;
  var R = SIMV3.selRam;
  var K = SIMV3.selCache;
  var i;
  var f;
  var c;

  // Título y controles.
  simV3Une_(L, 1, 1, 1, 30, "SIMULADOR DE CPU · arquitectura y ejecución paso a paso · buses animados", { bg: "#0D1B2E", fc: "#E3F2FD", fs: 15, fw: "bold", ha: "left" });
  var ctrl = [
    [mapa.step[1], 1, "▶ STEP", "#1565C0", "#FFFFFF"],
    [mapa.run[1], 1, "▶▶ RUN", "#2E7D32", "#FFFFFF"],
    [mapa.pause[1], 2, "❚❚ PAUSE", "#F9A825", "#1A1A1A"],
    [mapa.reset[1], 2, "⟲ RESET", "#C62828", "#FFFFFF"],
    [mapa.load[1], 2, "LOAD", "#6A1B9A", "#FFFFFF"]
  ];
  for (i = 0; i < ctrl.length; i++) {
    simV3Une_(L, 2, ctrl[i][0], 1, ctrl[i][1], ctrl[i][2], { bg: ctrl[i][3], fc: ctrl[i][4], fw: "bold", fs: 10 });
    simV3Estilo_(L, 3, ctrl[i][0], 1, ctrl[i][1], { bg: ctrl[i][3], fc: ctrl[i][4] });
  }
  simV3Une_(L, 2, mapa.prog[1], 1, 3, "Programa", { bg: "#FFF59D", fc: "#1A1A1A", fw: "bold" });
  simV3Une_(L, 3, mapa.prog[1], 1, 3, prog, { bg: "#FFF9C4", fc: "#1A1A1A", fs: 12, fw: "bold" });
  simV3Une_(L, 2, mapa.delay[1], 1, 3, "Delay (ms)", { bg: "#FFF59D", fc: "#1A1A1A", fw: "bold" });
  simV3Une_(L, 3, mapa.delay[1], 1, 3, delay, { bg: "#FFF9C4", fc: "#1A1A1A", fs: 12, fw: "bold" });
  simV3Une_(L, 2, 20, 1, 2, "Próx. fase", { bg: "#10243F", fc: "#90CAF9", fw: "bold" });
  simV3Une_(L, 3, 20, 1, 2, "=" + simV3RefEsc_("fase"), { bg: "#10243F", fc: "#E3F2FD", fs: 12, fw: "bold" });
  simV3Une_(L, 2, 22, 1, 6, "Evento", { bg: "#10243F", fc: "#90CAF9", fw: "bold" });
  simV3Une_(L, 3, 22, 1, 6, "=" + simV3RefEsc_("evento"), { bg: "#10243F", fc: "#E3F2FD", fs: 10 });
  simV3Une_(L, 2, 28, 1, 3, "En CPU", { bg: "#10243F", fc: "#90CAF9", fw: "bold" });
  simV3Une_(L, 3, 28, 1, 3, "=" + simV3RefEsc_("programa"), { bg: "#10243F", fc: "#E3F2FD", fs: 12, fw: "bold" });

  // Fila 4: alerta de límites (vacía si no hay alerta).
  simV3Une_(L, SIMV3_ALERTA_FILA, 2, 1, 29, "", { bg: C.fondo, fc: "#FFFFFF", fs: 11, fw: "bold", ha: "left" });
  // Banda de micro-palabra y bus de control (se repinta en cada paso).
  var banda = simV3Banda_(simEstadoInicial());
  for (f = 0; f < SIMV3_MICRO_FILAS; f++) {
    for (c = 0; c < SIMV3.carrilCols; c++) {
      var fsBanda = (f === 1 || f === 4) && c >= 5 ? 7 : 9;
      simV3Pon_(L, SIMV3_MICRO_FILA + f, 2 + c, banda.v[f][c], { bg: banda.bg[f][c], fc: banda.fc[f][c], fs: fsBanda, fw: "bold", ff: f === 0 ? "Arial" : "Roboto Mono" });
    }
  }
  simV3Estilo_(L, SIMV3_MICRO_FILA, 2, 1, 29, { ha: "left" });
  simV3Estilo_(L, SIMV3_MICRO_FILA + 1, 2, 5, 1, { ha: "left", ff: "Arial" });
  simV3Estilo_(L, SIMV3_MICRO_FILA + 3, 7, 3, 24, { ha: "left" });

  // REGISTROS: Registro | Valor, con selector de formato.
  simV3Estilo_(L, 5, 2, 18, 2, tarjeta);
  simV3Une_(L, 5, 2, 1, 2, "REGISTROS", cab);
  simV3Pon_(L, 6, 2, "Formato", etq);
  simV3Pon_(L, 6, 3, selRegPrev, { bg: "#FFF9C4", fc: "#1A1A1A", fw: "bold" });
  simV3Pon_(L, 7, 2, "Registro", { bg: "#1F3A5F", fc: "#FFFFFF", fw: "bold", fs: 9 });
  simV3Pon_(L, 7, 3, "Valor", { bg: "#1F3A5F", fc: "#FFFFFF", fw: "bold", fs: 9 });
  var regs = [["PC", "pc", 3, 9], ["AX", "ax", 2, 8], ["BX", "bx", 2, 8], ["CX", "cx", 2, 8], ["DX", "dx", 2, 8], ["MAR", "mar", 3, 9], ["MDR", "mdr", 2, 8], ["IR", "ir", 4, 16]];
  for (i = 0; i < regs.length; i++) {
    var fr = SIMV3.regFila[regs[i][0]];
    simV3Pon_(L, fr, 2, regs[i][0], { bg: C.cab, fc: "#FFFFFF", fw: "bold" });
    simV3Pon_(L, fr, 3, simV3Fmt_(simV3RefEsc_(regs[i][1]), S, regs[i][2], regs[i][3], true), { bg: C.tarjeta, fc: "#FFFFFF", fs: 10, ff: "Roboto Mono", fw: "bold" });
  }
  simV3Pon_(L, 16, 2, "Próx.", etq);
  simV3Pon_(L, 16, 3, "=" + simV3RefEsc_("fase"), { bg: C.tarjeta, fc: "#E3F2FD", fw: "bold" });
  simV3Pon_(L, 17, 2, "Instr.", etq);
  simV3Pon_(L, 17, 3, "=" + simV3RefEsc_("textoIR"), { bg: C.tarjeta, fc: "#FFF59D", fs: 9, ff: "Roboto Mono" });

  // Etiqueta del bus interno.
  simV3Pon_(L, 5, 5, "BUS INT.", { bg: C.fondo, fc: C.tenue, fs: 7, fw: "bold" });
  simV3Pon_(L, 6, 5, "▼", { bg: C.fondo, fc: C.espinaTx, fs: 8 });

  // ALU en embudo.
  var a0 = SIMV3.aluC0;
  simV3Estilo_(L, 5, a0, 13, 6, { bg: "#0B0F1F" });
  simV3Une_(L, 5, a0, 1, 6, "ALU", { bg: "#4A148C", fc: "#FFFFFF", fw: "bold" });
  simV3Une_(L, 6, a0, 1, 2, "A ▼", { fc: "#A5D6A7", fw: "bold", fs: 9 });
  simV3Une_(L, 6, a0 + 4, 1, 2, "B ▼", { fc: "#90CAF9", fw: "bold", fs: 9 });
  simV3Une_(L, 7, a0, 1, 2, simV3Fmt_(simV3RefEsc_("aluA"), S, 2, 8, true), { bg: "#1B5E20", fc: "#E8F5E9", fw: "bold", fs: 11, ff: "Roboto Mono" });
  simV3Une_(L, 7, a0 + 4, 1, 2, simV3Fmt_(simV3RefEsc_("aluB"), S, 2, 8, true), { bg: "#0D47A1", fc: "#E3F2FD", fw: "bold", fs: 11, ff: "Roboto Mono" });
  simV3Une_(L, 8, a0, 1, 6, "╲  ▼                ▼  ╱", { bg: "#4A148C", fc: "#E1BEE7", fs: 9 });
  var op = simV3RefEsc_("aluOp");
  var simbolo = "IF(" + op + "=\"\",\"\",SWITCH(" + op + ",\"ADD\",\"+\",\"SUB\",\"−\",\"CMP\",\"−\",\"AND\",\"&\",\"OR\",\"|\",\"INC\",\"+1\",\"DEC\",\"−1\",\"MOV\",\"→\",\"?\"))";
  simV3Une_(L, 9, a0 + 1, 1, 4, "=IF(" + op + "=\"\",\"—\"," + op + ")", { bg: "#6A1B9A", fc: "#FFFFFF", fw: "bold", fs: 14 });
  simV3Une_(L, 10, a0 + 1, 1, 4, "=" + simbolo, { bg: "#6A1B9A", fc: "#F3E5F5", fw: "bold", fs: 16 });
  simV3Une_(L, 11, a0 + 2, 1, 2, "", { bg: "#7B1FA2" });
  simV3Une_(L, 12, a0 + 2, 1, 2, "▼", { bg: "#7B1FA2", fc: "#F3E5F5" });
  var fa = simV3ExprFmt_(simV3RefEsc_("aluA"), S, 2, 8, true);
  var fb = simV3ExprFmt_(simV3RefEsc_("aluB"), S, 2, 8, true);
  var fres = simV3ExprFmt_(simV3RefEsc_("aluR"), S, 2, 8, true);
  var simboloDesc = "SWITCH(" + op + ",\"ADD\",\"+\",\"SUB\",\"−\",\"CMP\",\"−\",\"AND\",\"&\",\"OR\",\"|\",\"INC\",\"+\",\"DEC\",\"−\",\"MOV\",\"→\",\"?\")";
  simV3Une_(L, 13, a0, 1, 6, "=IF(" + op + "=\"\",\"sin operación todavía\"," + fa + "&\" \"&" + simboloDesc + "&\" \"&" + fb + "&\" = \"&" + fres + ")", { fc: "#E1BEE7", fs: 9, ff: "Roboto Mono" });
  simV3Une_(L, 14, a0 + 2, 1, 2, "▼", { fc: "#CE93D8" });
  simV3Une_(L, 15, a0, 1, 6, "Resultado", { fc: "#CE93D8", fs: 9 });
  simV3Une_(L, 16, a0, 1, 2, "◀━━", { fc: "#FFB74D", fw: "bold" });
  simV3Une_(L, 16, a0 + 2, 1, 2, simV3Fmt_(simV3RefEsc_("aluR"), S, 2, 8, true), { bg: "#E65100", fc: "#FFFFFF", fw: "bold", fs: 12, ff: "Roboto Mono" });
  var flags = [["ZF", "zf", "#311B92", "#D1C4E9"], ["CF", "cf", "#0D47A1", "#BBDEFB"], ["SF", "sf", "#4A148C", "#E1BEE7"]];
  for (i = 0; i < 3; i++) {
    simV3Pon_(L, 17, a0 + 2 * i, flags[i][0], { bg: flags[i][2], fc: flags[i][3], fs: 9, fw: "bold" });
    simV3Pon_(L, 17, a0 + 2 * i + 1, "=" + simV3RefEsc_(flags[i][1]), { bg: flags[i][2], fc: "#FFFFFF", fw: "bold" });
  }

  // Estado del paso (bajo registros y ALU).
  simV3Estilo_(L, 18, 2, 5, 2, tarjeta);
  simV3Estilo_(L, 18, a0, 5, 6, tarjeta);
  simV3Pon_(L, 18, 2, "Palabra", etq);
  simV3Pon_(L, 18, 3, "=" + simV3RefEsc_("palabra"), { bg: C.tarjeta, fc: "#B3E5FC", ff: "Roboto Mono", fw: "bold" });
  simV3Une_(L, 18, a0, 1, 6, simRefUnidos_(SIM_FILA_BITS, 1, SIM_SENALES.length, false), { bg: C.tarjeta, fc: "#B3E5FC", fs: 8, ff: "Roboto Mono" });
  simV3Une_(L, 19, 2, 1, 2, "Señales activas", etq);
  simV3Une_(L, 19, a0, 1, 6, "", { bg: C.tarjeta, fc: "#FFCDD2", fs: 8, ff: "Roboto Mono", ha: "left" });
  simV3Pon_(L, 20, 2, "Caché", etq);
  simV3Pon_(L, 20, 3, "", { bg: C.tarjeta, fc: "#E1BEE7", fs: 9 });
  simV3Une_(L, 20, a0, 1, 6, "", { bg: C.tarjeta, fc: "#B2DFDB", fs: 9, ff: "Roboto Mono", ha: "left" });
  simV3Une_(L, 21, 2, 1, 2, "Último fallo", etq);
  simV3Une_(L, 21, a0, 1, 6, "=" + simV3RefEsc_("banner"), { bg: C.tarjeta, fc: "#FFE0B2", fs: 9, ha: "left" });
  simV3Une_(L, 22, 2, 1, 2, "Error / aviso", etq);
  simV3Une_(L, 22, a0, 1, 6, "=" + simV3RefEsc_("error"), { bg: C.tarjeta, fc: "#FFCDD2", fs: 9, ha: "left" });

  // RAM 256 B con vista DEC / HEX / BIN / MNEMÓNICO.
  var rc0 = SIMV3.ramCol;
  simV3Une_(L, 5, 14, 1, 13, "RAM 256 B · ámbar = última PA · cian = PC · F0-FF = E/S", cab);
  simV3Pon_(L, 5, 27, "Vista", { bg: C.cab, fc: C.tenue, fs: 9 });
  simV3Une_(L, 5, SIMV3.selRamCol, 1, 3, selRamPrev, { bg: "#FFF9C4", fc: "#1A1A1A", fw: "bold" });
  simV3Pon_(L, 6, 14, "Dir", { bg: "#0D47A1", fc: "#FFFFFF", fw: "bold", fs: 9 });
  for (c = 0; c < 16; c++) simV3Pon_(L, 6, rc0 + c, c.toString(16).toUpperCase(), { bg: "#0D47A1", fc: "#FFFFFF", fw: "bold", fs: 9 });
  for (f = 0; f < 16; f++) {
    simV3Pon_(L, 7 + f, 14, simHex(f * 16, 2) + "h", { bg: "#0D2137", fc: "#90CAF9", fs: 9, ff: "Roboto Mono" });
    for (c = 0; c < 16; c++) {
      var ref = "_ESTADO!" + simColumna_(c + 1) + (SIM_FILA_RAM + f);
      var mn = "_ESTADO!" + simColumna_(c + 1) + (SIMV3_FILA_MNEMO_RAM + f);
      simV3Pon_(L, 7 + f, rc0 + c, "=IF(" + R + "=\"MNEMÓNICO\"," + mn + "," + simV3ExprFmt_(ref, R, 2, 8, false) + ")", { bg: "#0F2A47", fc: "#E3F2FD", fs: 8, ff: "Roboto Mono" });
    }
  }

  // Buses del sistema y leyenda.
  simV3Estilo_(L, SIMV3.carrilFila0, 2, SIMV3.carrilFilas, SIMV3.carrilCols, { fs: 9, fw: "bold", ff: "Roboto Mono" });
  simV3Estilo_(L, SIMV3.carrilDir, 2, 3, 1, { fs: 8 });
  simV3Estilo_(L, SIMV3.tapSup, 3, 5, 1, { fs: 8, fw: "normal", ha: "left" });
  simV3Estilo_(L, 7, 4, 16, 3, { fs: 9, fw: "bold", ff: "Roboto Mono" });
  simV3Une_(L, SIMV3.leyenda, 2, 1, 29, "", { bg: "#0D1B2E", fc: "#FFF59D", fs: 11, fw: "bold", ha: "left", ff: "Roboto Mono" });

  // CACHÉ con selector para la columna Bytes.
  var cf = SIMV3.cacheFila;
  var cfr = SIMV3.esFila;
  simV3Une_(L, cfr, 14, 1, 8, "CACHÉ · L1I/L1D 8 B · L2 4×8 B", { bg: "#4A148C", fc: "#FFFFFF", fw: "bold" });
  simV3Pon_(L, cfr, 22, "Bytes", { bg: "#4A148C", fc: "#E1BEE7", fs: 9 });
  simV3Une_(L, cfr, 23, 1, 3, selCachePrev, { bg: "#FFF9C4", fc: "#1A1A1A", fw: "bold" });
  simV3Une_(L, cfr, 26, 1, 5, "HIT / MISS por nivel", { bg: "#4A148C", fc: "#E1BEE7", fs: 9 });
  var cabC = ["Línea", "V", "Tag", "Base", "B0", "B1", "B2", "B3", "B4", "B5", "B6", "B7", "HIT", "MISS"];
  for (c = 0; c < 14; c++) simV3Pon_(L, cfr + 1, 14 + c, cabC[c], { bg: "#6A1B9A", fc: "#FFFFFF", fw: "bold", fs: 9 });
  simV3Une_(L, cfr + 1, 28, 1, 3, "RATE", { bg: "#6A1B9A", fc: "#FFFFFF", fw: "bold", fs: 9 });
  for (f = 0; f < 6; f++) {
    var fc0 = SIM_FILA_CACHE + f;
    simV3Pon_(L, cf + f, 14, "=_ESTADO!A" + fc0, { bg: C.cab, fc: "#FFFFFF", fw: "bold", fs: 9 });
    simV3Pon_(L, cf + f, 15, "=_ESTADO!B" + fc0, { bg: "#2A1B3D", fc: "#F3E5F5", fs: 9 });
    simV3Pon_(L, cf + f, 16, "=_ESTADO!C" + fc0, { bg: "#2A1B3D", fc: "#F3E5F5", fs: 9 });
    simV3Pon_(L, cf + f, 17, "=_ESTADO!D" + fc0, { bg: "#2A1B3D", fc: "#F3E5F5", fs: 9 });
    for (c = 0; c < 8; c++) {
      var refB = "_ESTADO!" + simColumna_(5 + c) + fc0;
      simV3Pon_(L, cf + f, 18 + c, "=IF(" + refB + "=\"\",\"·\"," + simV3ExprFmt_(refB, K, 2, 8, false) + ")", { bg: "#2A1B3D", fc: "#F3E5F5", fs: 8, ff: "Roboto Mono" });
    }
  }
  var tasa = function (n) { var r2 = "_ESTADO!" + simCeldaVista(n); return "=IF(" + r2 + "=\"—\",\"—\"," + r2 + "&\"%\")"; };
  var estC = { bg: "#2A1B3D", fc: "#F3E5F5", fs: 9, fw: "bold" };
  simV3Pon_(L, cf, 26, "=" + simV3RefEsc_("l1iH"), estC);
  simV3Pon_(L, cf, 27, "=" + simV3RefEsc_("l1iM"), estC);
  simV3Une_(L, cf, 28, 1, 3, tasa("l1iTasa"), estC);
  simV3Pon_(L, cf + 1, 26, "=_ESTADO!" + simCeldaVista("l1dHits"), estC);
  simV3Pon_(L, cf + 1, 27, "=_ESTADO!" + simCeldaVista("l1dMiss"), estC);
  simV3Une_(L, cf + 1, 28, 1, 3, tasa("l1dTasa"), estC);
  simV3Une_(L, cf + 2, 26, 4, 1, "=" + simV3RefEsc_("l2H"), estC);
  simV3Une_(L, cf + 2, 27, 4, 1, "=" + simV3RefEsc_("l2M"), estC);
  simV3Une_(L, cf + 2, 28, 4, 3, tasa("l2Tasa"), estC);

  // E/S compacta: LCD, cola de teclado, entradas del menú y enlaces.
  var ef = SIMV3.esFila;
  simV3Estilo_(L, ef, 2, 8, 11, tarjeta);
  simV3Une_(L, ef, 2, 1, 11, "E/S · LCD 8×1 y cola del teclado", cab);
  simV3Pon_(L, ef + 1, 2, "LCD", etq);
  simV3Une_(L, ef + 1, 3, 1, 10, "=\"[\"&_ESTADO!" + simCeldaVista("lcdTexto") + "&\"]\"", { bg: "#000000", fc: "#39FF14", fs: 16, fw: "bold", ff: "Roboto Mono" });
  var cola = "=\"F0-F7: \"";
  for (c = 0; c < 8; c++) cola += "&BASE(N(_ESTADO!" + simColumna_(c + 1) + SIM_FILA_ES + "),16,2)&\" \"";
  simV3Pon_(L, ef + 2, 2, "Cola", etq);
  simV3Une_(L, ef + 2, 3, 1, 10, cola, { bg: "#10243F", fc: "#E3F2FD", ff: "Roboto Mono" });
  simV3Pon_(L, ef + 3, 2, "Cabeza", etq);
  simV3Pon_(L, ef + 3, 3, "=" + simV3RefEsc_("kbdHead"), tarjeta);
  simV3Une_(L, ef + 3, 4, 1, 4, "Cola", etq);
  simV3Pon_(L, ef + 3, 8, "=" + simV3RefEsc_("kbdTail"), tarjeta);
  simV3Une_(L, ef + 3, 9, 1, 3, "Cuenta", etq);
  simV3Pon_(L, ef + 3, 12, "=" + simV3RefEsc_("kbdCount"), tarjeta);
  simV3Pon_(L, mapa.texto[0], 2, "Teclear", etq);
  simV3Pon_(L, mapa.texto[0], mapa.texto[1], "", { bg: "#FFF9C4", fc: "#1A1A1A" });
  simV3Une_(L, mapa.texto[0], 4, 1, 9, "escriba aquí y use Simulador ▸ Teclear", { bg: C.tarjeta, fc: C.tenue, fs: 8 });
  simV3Pon_(L, mapa.va[0], 2, "VA", etq);
  simV3Pon_(L, mapa.va[0], mapa.va[1], "", { bg: "#FFF9C4", fc: "#1A1A1A" });
  simV3Une_(L, mapa.valor[0], 4, 1, 3, "Valor", etq);
  simV3Une_(L, mapa.valor[0], mapa.valor[1], 1, 2, "", { bg: "#FFF9C4", fc: "#1A1A1A" });
  simV3Une_(L, mapa.valor[0], 9, 1, 4, "▸ Editar memoria", { bg: C.tarjeta, fc: C.tenue, fs: 8 });
  var gidPer = ss.getSheetByName("PERIFERICOS") ? ss.getSheetByName("PERIFERICOS").getSheetId() : 0;
  var gidPro = ss.getSheetByName("PROGRAMAS") ? ss.getSheetByName("PROGRAMAS").getSheetId() : 0;
  var gidTra = ss.getSheetByName("TRACE") ? ss.getSheetByName("TRACE").getSheetId() : 0;
  simV3Une_(L, ef + 6, 2, 1, 2, "=HYPERLINK(\"#gid=" + gidPer + "\",\"⌨ Teclado QWERTY\")", { bg: "#1A2430", fc: "#80D8FF", fw: "bold" });
  simV3Une_(L, ef + 6, 4, 1, 5, "=HYPERLINK(\"#gid=" + gidPro + "\",\"✎ Editor de programas\")", { bg: "#1A2430", fc: "#80D8FF", fw: "bold" });
  simV3Une_(L, ef + 6, 9, 1, 4, "=HYPERLINK(\"#gid=" + gidTra + "\",\"☰ TRACE\")", { bg: "#1A2430", fc: "#80D8FF", fw: "bold" });
  simV3Pon_(L, mapa.pruebas[0], 2, "Pruebas", etq);
  simV3Une_(L, mapa.pruebas[0], mapa.pruebas[1], 1, 10, "", { bg: C.tarjeta, fc: "#A5D6A7", fs: 8, ha: "left" });

  // Abajo: tabla de páginas, historial de buses y memoria virtual.
  var pf = SIMV3.ptFila;
  simV3Une_(L, 47, 2, 1, 6, "TABLA DE PÁGINAS · 8 marcos · VPN 15 = E/S", { bg: "#E65100", fc: "#FFFFFF", fw: "bold", fs: 9 });
  // #94: selector de la política de reemplazo (no es la línea Clock del bus).
  simV3Une_(L, 47, 8, 1, 2, "Reemplazo", { bg: "#BF360C", fc: "#FFFFFF", fw: "bold", fs: 9 });
  simV3Une_(L, mapa.politica[0], mapa.politica[1], 1, 3, politicaPrev, { bg: "#FFF9C4", fc: "#1A1A1A", fw: "bold" });
  var cabP = [[2, 1, "VPN"], [3, 1, "P"], [4, 2, "Marco"], [6, 3, "Dirty"], [9, 2, "Ref"], [11, 2, "Estado"]];
  for (i = 0; i < cabP.length; i++) simV3Une_(L, 48, cabP[i][0], 1, cabP[i][1], cabP[i][2], { bg: "#EF6C00", fc: "#FFFFFF", fw: "bold", fs: 9 });
  var estP = { bg: "#3E2723", fc: "#FFE0B2", fs: 9 };
  for (f = 0; f < 16; f++) {
    var filaP = SIM_FILA_PAG + f;
    simV3Pon_(L, pf + f, 2, String(f) + " (" + simHex(f, 1) + ")", { bg: C.cab, fc: "#FFFFFF", fw: "bold", fs: 9 });
    simV3Pon_(L, pf + f, 3, "=_ESTADO!A" + filaP, estP);
    simV3Une_(L, pf + f, 4, 1, 2, "=IF(_ESTADO!B" + filaP + "=\"\",\"—\",_ESTADO!B" + filaP + ")", estP);
    simV3Une_(L, pf + f, 6, 1, 3, "=_ESTADO!C" + filaP, estP);
    simV3Une_(L, pf + f, 9, 1, 2, "=_ESTADO!D" + filaP, estP);
    simV3Une_(L, pf + f, 11, 1, 2, "=IF(_ESTADO!G" + filaP + "=1,\"E/S (sin marco)\",IF(_ESTADO!A" + filaP + "=1,\"en RAM\",\"en swap\"))", estP);
  }
  var hf = SIMV3.histFila;
  simV3Une_(L, hf - 2, 2, 1, 11, "HISTORIAL DE BUSES · últimos 12 micro-pasos (arriba el más reciente)", { bg: "#263238", fc: "#FFFFFF", fw: "bold" });
  var cabH = [[2, 1, "Fase"], [3, 1, "Emisor"], [4, 5, "Receptor"], [9, 2, "Bus"], [11, 2, "Valor"]];
  for (i = 0; i < cabH.length; i++) simV3Une_(L, hf - 1, cabH[i][0], 1, cabH[i][1], cabH[i][2], { bg: "#37474F", fc: "#FFFFFF", fw: "bold", fs: 9 });
  for (f = 0; f < 12; f++) {
    var estH = { bg: f === 0 ? "#1B3A2A" : "#10243F", fc: "#E3F2FD", fs: 9 };
    simV3Pon_(L, hf + f, 2, "", estH);
    simV3Pon_(L, hf + f, 3, "", estH);
    simV3Une_(L, hf + f, 4, 1, 5, "", estH);
    simV3Une_(L, hf + f, 9, 1, 2, "", estH);
    simV3Une_(L, hf + f, 11, 1, 2, "", { bg: estH.bg, fc: "#FFF59D", fs: 9, ff: "Roboto Mono" });
  }
  simV3Une_(L, 47, 14, 1, 17, "MEMORIA VIRTUAL 512 B (swap) · misma vista que la RAM · fila = VA base", { bg: "#0D47A1", fc: "#FFFFFF", fw: "bold" });
  function mitad(filaCab, desp) {
    simV3Pon_(L, filaCab, 14, "VA", { bg: "#1565C0", fc: "#FFFFFF", fw: "bold", fs: 9 });
    var n;
    for (n = 0; n < 16; n++) simV3Pon_(L, filaCab, rc0 + n, "+" + simHex(desp + n, 2), { bg: "#1565C0", fc: "#FFFFFF", fw: "bold", fs: 8 });
    var r3;
    for (r3 = 0; r3 < 16; r3++) {
      simV3Pon_(L, filaCab + 1 + r3, 14, simHex(r3 * 32 + desp, 3) + "h", { bg: "#102A43", fc: "#90CAF9", fs: 8, ff: "Roboto Mono" });
      for (n = 0; n < 16; n++) {
        var refS = "_ESTADO!" + simColumna_(desp + n + 1) + (SIM_FILA_SWAP + r3);
        var mnS = "_ESTADO!" + simColumna_(desp + n + 1) + (SIMV3_FILA_MNEMO_SWAP + r3);
        simV3Pon_(L, filaCab + 1 + r3, rc0 + n, "=IF(" + R + "=\"MNEMÓNICO\"," + mnS + "," + simV3ExprFmt_(refS, R, 2, 8, false) + ")", { bg: "#0D2137", fc: "#D6E8FF", fs: 8, ff: "Roboto Mono" });
      }
    }
  }
  mitad(48, 0);
  mitad(65, 16);

  // Escritura por lotes.
  var todo = hoja.getRange(1, 1, SIMV3_FILAS, SIMV3_COLS);
  todo.setValues(L.v);
  todo.setBackgrounds(L.bg);
  todo.setFontColors(L.fc);
  todo.setFontSizes(L.fs);
  todo.setFontWeights(L.fw);
  todo.setHorizontalAlignments(L.ha);
  todo.setFontFamilies(L.ff);
  todo.setVerticalAlignment("middle");
  hoja.getRange(mapa.delay[0], mapa.delay[1]).setNumberFormat("0");
  hoja.getRange(mapa.texto[0], mapa.texto[1]).setNumberFormat("@");
  for (i = 0; i < L.uniones.length; i++) {
    var u = L.uniones[i];
    hoja.getRange(u[0], u[1], u[2], u[3]).merge();
  }
  // AE2 queda fuera de la unión del título (A1:AD1). Se limpia AE1 (marca v3c).
  try {
    var celdaMarca = hoja.getRange(SIMV3_MARCA_FILA, SIMV3_MARCA_COL);
    if (celdaMarca.breakApart) celdaMarca.breakApart();
  } catch (errMarca) {}
  hoja.getRange(1, SIMV3_MARCA_COL).clearContent();
  hoja.getRange(SIMV3_MARCA_FILA, SIMV3_MARCA_COL).setValue(SIMV3_MARCA).setFontColor("#0D1B2E").setFontSize(6);
  try { hoja.getRange(SIMV3_MARCA_FILA, SIMV3_MARCA_COL).setNote("Marca del PANEL v3d (celda no unida). No editar."); } catch (errNota) {}
  if (hoja.getMaxColumns() > SIMV3_COLS) {
    try { hoja.hideColumns(SIMV3_COLS + 1, hoja.getMaxColumns() - SIMV3_COLS); } catch (errOcultar) {}
  }

  // Alturas: separaciones entre tarjetas y buses gruesos.
  var alto = {};
  for (f = 1; f <= SIMV3_FILAS; f++) alto[f] = 21;
  alto[1] = 32; alto[2] = 20; alto[3] = 26;
  alto[SIMV3.carrilFila0] = 12; alto[SIMV3.tapSup] = 20;
  alto[SIMV3.carrilDir] = 26; alto[SIMV3.carrilDat] = 26; alto[SIMV3.carrilCtl] = 22; alto[SIMV3.tapInf] = 20;
  alto[SIMV3.leyenda] = 28; alto[30] = 12; alto[37] = 12; alto[46] = 14; alto[ef + 1] = 28;
  alto[SIMV3_ALERTA_FILA] = 26; alto[32] = 22; alto[33] = 26;
  for (f = 1; f <= SIMV3_FILAS; f++) hoja.setRowHeight(f, alto[f]);

  // Casillas de control y selectores.
  for (i = 0; i < ctrl.length; i++) hoja.getRange(3, ctrl[i][0]).insertCheckboxes();
  var listaProg = SpreadsheetApp.newDataValidation().requireValueInList(typeof simEdIds_ === "function" ? simEdIds_(ss) : ["P1", "P2", "P3"], true).setAllowInvalid(false).build();
  hoja.getRange(mapa.prog[0], mapa.prog[1]).setDataValidation(listaProg);
  var listaDelay = SpreadsheetApp.newDataValidation().requireNumberBetween(50, 5000).setAllowInvalid(false).setHelpText("Retardo de 50 a 5000 ms. Con 300 ms o más, Run anima cada micro-paso.").build();
  hoja.getRange(mapa.delay[0], mapa.delay[1]).setDataValidation(listaDelay);
  var lista3 = SpreadsheetApp.newDataValidation().requireValueInList(["DEC", "HEX", "BIN"], true).setAllowInvalid(false).build();
  var lista4 = SpreadsheetApp.newDataValidation().requireValueInList(["DEC", "HEX", "BIN", "MNEMÓNICO"], true).setAllowInvalid(false).build();
  hoja.getRange(mapa.selReg[0], mapa.selReg[1]).setDataValidation(lista3);
  hoja.getRange(mapa.selRam[0], mapa.selRam[1]).setDataValidation(lista4);
  hoja.getRange(mapa.selCache[0], mapa.selCache[1]).setDataValidation(lista3);
  var listaPol = SpreadsheetApp.newDataValidation().requireValueInList(["FIFO", "LRU", "RELOJ"], true).setAllowInvalid(false).setHelpText("Política de reemplazo de páginas: FIFO, LRU o RELOJ (segunda oportunidad). No es la línea Clock del bus de control.").build();
  hoja.getRange(mapa.politica[0], mapa.politica[1]).setDataValidation(listaPol);

  // Tarjetas: contorno oscuro y rejilla interna fina.
  var estilo = SpreadsheetApp.BorderStyle || {};
  var cuadros = [[5, 2, 18, 2], [5, 7, 13, 6], [18, 7, 5, 6], [5, 14, 18, 17], [38, 14, 8, 17], [38, 2, 8, 11], [47, 2, 18, 11], [hf - 2, 2, 14, 11], [47, 14, 35, 17], [31, 2, 6, 4], [31, 7, 6, 24]];
  simBorde_(hoja.getRange(7, 14, 16, 17), "#16314F");
  simBorde_(hoja.getRange(42, 15, 16, 16), "#16314F");
  simBorde_(hoja.getRange(59, 15, 16, 16), "#16314F");
  simBorde_(hoja.getRange(42, 2, 16, 11), "#4E342E");
  for (i = 0; i < cuadros.length; i++) {
    var q = cuadros[i];
    hoja.getRange(q[0], q[1], q[2], q[3]).setBorder(true, true, true, true, null, null, C.borde, estilo.SOLID_MEDIUM);
  }

  // Formato condicional: banderas y bits en 1, NOP atenuado, alertas.
  if (SpreadsheetApp.newConditionalFormatRule) {
    var reglas = [];
    var celdasFlags = [hoja.getRange(17, a0 + 1), hoja.getRange(17, a0 + 3), hoja.getRange(17, a0 + 5)];
    var ramR = hoja.getRange(SIMV3.ramFila, rc0, 16, 16);
    var vm0 = hoja.getRange(49, rc0, 16, 16);
    var vm1 = hoja.getRange(66, rc0, 16, 16);
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenNumberEqualTo(1).setBackground("#2E7D32").setFontColor("#FFFFFF").setRanges(celdasFlags).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenNumberEqualTo(1).setBackground("#2E7D32").setFontColor("#FFFFFF").setRanges([hoja.getRange(pf, 3, 16, 1)]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenNumberEqualTo(1).setBackground("#BF360C").setFontColor("#FFFFFF").setRanges([hoja.getRange(pf, 6, 16, 3)]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenNumberEqualTo(1).setBackground("#00838F").setFontColor("#FFFFFF").setRanges([hoja.getRange(pf, 9, 16, 2)]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("NOP").setFontColor("#455A64").setRanges([ramR, vm0, vm1]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("·").setFontColor("#455A64").setRanges([ramR, vm0, vm1, hoja.getRange(cf, 18, 6, 8)]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied("=LEN($G$22)>0").setBackground("#B71C1C").setFontColor("#FFFFFF").setRanges([hoja.getRange(22, a0, 1, 6)]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextContains("PAGE FAULT").setBackground("#BF360C").setFontColor("#FFFFFF").setRanges([hoja.getRange(21, a0, 1, 6)]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("ERROR").setBackground("#B71C1C").setFontColor("#FFFFFF").setRanges([hoja.getRange(3, 20, 1, 2), hoja.getRange(16, 3)]).build());
    reglas.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("HALT").setBackground("#33691E").setFontColor("#FFFFFF").setRanges([hoja.getRange(3, 20, 1, 2), hoja.getRange(16, 3)]).build());
    hoja.setConditionalFormatRules(reglas);
  }

  if (hoja.setFrozenRows) hoja.setFrozenRows(3);
  simProteger_(hoja, [
    hoja.getRange(mapa.step[0], mapa.step[1]),
    hoja.getRange(mapa.run[0], mapa.run[1]),
    hoja.getRange(mapa.load[0], mapa.load[1]),
    hoja.getRange(mapa.pause[0], mapa.pause[1]),
    hoja.getRange(mapa.reset[0], mapa.reset[1]),
    hoja.getRange(mapa.prog[0], mapa.prog[1], 1, 3),
    hoja.getRange(mapa.delay[0], mapa.delay[1], 1, 3),
    hoja.getRange(mapa.selReg[0], mapa.selReg[1]),
    hoja.getRange(mapa.selRam[0], mapa.selRam[1], 1, 3),
    hoja.getRange(mapa.selCache[0], mapa.selCache[1], 1, 3),
    hoja.getRange(mapa.politica[0], mapa.politica[1], 1, 3),
    hoja.getRange(mapa.texto[0], mapa.texto[1]),
    hoja.getRange(mapa.va[0], mapa.va[1]),
    hoja.getRange(mapa.valor[0], mapa.valor[1], 1, 2)
  ]);
  return hoja;
}

// ---------------------------------------------------------------- pruebas de la vista (en memoria)

function simProbarInterfaz() {
  var fallos = [];
  var total = 0;
  function chequear(ok, msg) { total++; if (!ok) fallos.push(msg); }
  var ids = ["P1", "P2", "P3"];
  var i;
  var j;
  for (i = 0; i < ids.length; i++) {
    var prog = simBuscarPrograma(ids[i]);
    var asm = simEnsamblar(prog.lineas.join("\n"));
    for (j = 0; j < asm.listado.length; j++) {
      var b = asm.listado[j].bytes;
      if (b.length !== 2) continue;
      var par = simV3Desensamblar(b[0], b[1]);
      var dec = simConstruirDec({ ir: (b[0] << 8) | b[1] });
      var esperado = dec ? simTextoDec(dec) : "";
      var raiz = par[0].split(" ")[0];
      chequear(esperado.indexOf(raiz) === 0, ids[i] + " " + asm.listado[j].texto + " -> " + par.join(" "));
      if (par[1] !== "·" && par[1] !== "KBD" && par[1] !== "LCD") chequear(esperado.indexOf(par[1].replace(/[\[\]]/g, "")) >= 0, ids[i] + " operando " + par[1] + " en " + esperado);
    }
  }
  chequear(simV3Desensamblar(0, 0)[0] === "NOP", "00 00 = NOP");
  chequear(simV3Desensamblar(0x14, 0x08).join(" ") === "MOV CX 08H", "14 08 = MOV CX, 08H");
  chequear(simV3Desensamblar(0xA0, 0x02).join(" ") === "JNZ 002H", "A0 02 = JNZ 002H");
  chequear(simV3Desensamblar(0xD0, 0x00)[0].indexOf("DB") === 0, "opcode 26 = DB");
  chequear(simV3Desensamblar(0xC8, 0x00).join(" ") === "MOV [BX] AX", "opcode 25 = MOV [BX], reg (#93)");
  chequear(simV3Formato_(20, "BIN", 2, 8) === "00010100" && simV3Formato_(20, "HEX", 2, 8, true) === "14H", "formatos");
  var e = simEstadoInicial();
  simCargarCatalogo(e, "P1");
  var vistos = {};
  var k;
  for (k = 0; k < 40; k++) {
    simMicroPaso(e);
    var trans = simV3Transferencias(e);
    var t;
    for (t = 0; t < trans.length; t++) {
      var c = trans[t].celdas;
      chequear(c && c.length >= 1, "ruta vacía en " + simV3FaseHecha_(e));
      var a = simV3Celda_(trans[t].src);
      chequear(c[0][0] === a[0] && c[0][1] === a[1] || trans[t].src.id === "MAR" || trans[t].src.id === "MDR", "ruta no sale del emisor " + trans[t].em);
      vistos[trans[t].bus] = 1;
    }
    var cuadro = simV3Cuadro(e, trans, 1, true);
    chequear(cuadro.L.v.length === SIMV3.carrilFilas && cuadro.L.v[0].length === SIMV3.carrilCols && cuadro.E.v.length === 16 && cuadro.E.v[0].length === 3, "tamaño del cuadro");
    var medio = simV3Cuadro(e, trans, 0.5, false);
    var paquetes = 0;
    var rr;
    var cc2;
    for (rr = 0; rr < medio.L.v.length; rr++) for (cc2 = 0; cc2 < medio.L.v[rr].length; cc2++) if (medio.L.bg[rr][cc2] === SIMV3_COLOR.pkt) paquetes++;
    for (rr = 0; rr < medio.E.v.length; rr++) for (cc2 = 0; cc2 < 3; cc2++) if (medio.E.bg[rr][cc2] === SIMV3_COLOR.pkt) paquetes++;
    chequear(!trans.length || paquetes >= 1, "paquete visible a mitad de " + simV3FaseHecha_(e));
  }
  chequear(vistos.dirInt && vistos.datInt && vistos.dirExt && vistos.datExt, "P1 usa los cuatro buses");
  var r = { ok: fallos.length === 0, total: total, fallos: fallos };
  if (typeof console !== "undefined") console.log("INTERFAZ casos=" + total + " fallos=" + fallos.length);
  return r;
}
