// Pruebas.gs — casos deterministas en memoria. No tocan Google.
// Los resultados esperados están escritos a mano, no copiados del ciclo anterior.

function simAfirmar(fallos, ok, mensaje) {
  if (!ok) fallos.push(mensaje);
}

function simPrograma(id) {
  var e = simEstadoInicial();
  var r = simCargarCatalogo(e, id);
  return { e: e, r: r };
}

function simHastaFin(e) {
  return simCorrer(e, { maxPasos: 800, maxMs: 999999, ahora: function () { return 0; } });
}

function simInformePruebas_(total, fallos) {
  var lineas = ["PRUEBAS casos=" + total + " fallos=" + fallos.length];
  var i;
  for (i = 0; i < fallos.length; i++) lineas.push("FALLO " + (i + 1) + ": " + fallos[i]);
  if (!fallos.length) lineas.push("OK");
  for (i = 0; i < lineas.length; i++) {
    if (typeof console !== "undefined" && console.log) console.log(lineas[i]);
    if (typeof Logger !== "undefined" && Logger.log) Logger.log(lineas[i]);
  }
  return lineas;
}

function simProbarTodo() {
  var fallos = [];
  var total = 0;
  function caso(nombre, fn) {
    total++;
    var antes = fallos.length;
    try { fn(); }
    catch (err) { fallos.push(nombre + " excepción " + (err && err.message ? err.message : err)); }
    var i;
    for (i = antes; i < fallos.length; i++) {
      if (String(fallos[i]).indexOf(nombre) !== 0) fallos[i] = nombre + ": " + fallos[i];
    }
  }

  caso("1 errores de ensamblador", function () {
    var malo = simEnsamblar("MOV AX\nFOO BX\nST [1E0H], AX\nJNZ noExiste\n");
    simAfirmar(fallos, malo.ok === false, "ensamblado inválido debe rechazarse");
    simAfirmar(fallos, malo.errores.length >= 3, "al menos tres errores, hay " + malo.errores.length);
    var e = simEstadoInicial();
    var carga = simCargarTexto(e, "ST [1F0H], BX\nHLT\n", "malo");
    simAfirmar(fallos, carga.ok === false, "no carga VPN 15");
    simAfirmar(fallos, e.programa === "", "el estado no queda marcado como programa");
    simAfirmar(fallos, e.swap[0] === 0, "un error no escribe el swap");
  });

  caso("2 fallo al cruzar página de 32", function () {
    var e = simEstadoInicial();
    var r = simCargarTexto(e, "ORG 1FH\nMOV AX, 01H\nHLT\n", "cruce");
    simAfirmar(fallos, r.ok === true, "el cruce ensambla " + (r.errores || []).join("; "));
    simHastaFin(e);
    simAfirmar(fallos, e.fase === "HALT", "termina en HALT y está en " + e.fase + " " + e.error);
    simAfirmar(fallos, e.ax === 1, "AX queda 01H y es " + e.ax);
    simAfirmar(fallos, e.registroFallos.join(",") === "0,1", "fallos VPN 0 y 1, vino " + e.registroFallos.join(","));
    simAfirmar(fallos, e.pc === 0x23, "PC después de HLT es 023H y es " + e.pc);
  });

  caso("3 miss y hit de L1I", function () {
    var e = simEstadoInicial();
    e.paginas[0] = { p: 1, pfn: 0, dirty: 0, ref: 0, orden: 1, uso: 1, fija: 0 };
    var a = simCacheLeer(e, 0, "I");
    var b = simCacheLeer(e, 1, "I");
    simAfirmar(fallos, a === 0 && b === 0, "lee ceros");
    simAfirmar(fallos, e.cont.l1iM === 1 && e.cont.l1iH === 1, "un miss y un hit de L1I");
    simAfirmar(fallos, e.cont.l2M === 1 && e.cont.l2H === 0, "el primer fallo consulta L2 y falla");
  });

  caso("4 hit de L1D en escritura", function () {
    var e = simEstadoInicial();
    e.paginas[0].p = 1;
    e.paginas[0].pfn = 0;
    e.paginas[0].orden = 1;
    simCacheLeer(e, 0, "D");
    simCacheEscribir(e, 1, 0x3C);
    simAfirmar(fallos, e.cont.l1dWH === 1 && e.cont.l1dWM === 0, "la segunda escritura de la línea es hit");
    simAfirmar(fallos, e.ram[1] === 0x3C && e.l1d.b[1] === 0x3C, "write-through deja RAM y L1D iguales");
    simAfirmar(fallos, e.cont.mant === 1, "el write-through de L2 va al mantenimiento");
    simAfirmar(fallos, e.cont.l2H === 0, "ese mantenimiento no es un hit de L2");
  });

  caso("5 hit de L2 tras desalojar L1", function () {
    var e = simEstadoInicial();
    simCacheLeer(e, 0, "I");
    simCacheLeer(e, 8, "I");
    simCacheLeer(e, 0, "I");
    simAfirmar(fallos, e.cont.l1iM === 3 && e.cont.l1iH === 0, "tres fallos de L1I de una sola línea");
    simAfirmar(fallos, e.cont.l2M === 2 && e.cont.l2H === 1, "el regreso a la primera línea es hit de L2");
  });

  caso("6 contención de tri-estado", function () {
    var e = simEstadoInicial();
    e.mdr = 0x55;
    var r = simContencion(e);
    simAfirmar(fallos, r.ok === false, "dos emisores no son válidos");
    simAfirmar(fallos, r.mdr === 0x55, "MDR no cambia: quedó " + r.mdr);
    simAfirmar(fallos, r.error.indexOf("Contención") === 0, "el mensaje nombra la contención");
  });

  caso("7 teclado vacío", function () {
    var e = simEstadoInicial();
    simCargarTexto(e, "IN AX, [KBD]\nHLT\n", "vacio");
    var cabeza = e.kbdHead;
    simHastaFin(e);
    simAfirmar(fallos, e.ax === 0, "IN vacío deja AX en 00H");
    simAfirmar(fallos, e.kbdHead === cabeza && e.kbdCount === 0, "la cabeza no se mueve");
    simAfirmar(fallos, e.cont.l1dRH + e.cont.l1dRM + e.cont.l1dWH + e.cont.l1dWM === 0, "IN no cuenta L1D");
  });

  caso("8 desborde de cola", function () {
    var e = simEstadoInicial();
    var i;
    for (i = 0; i < 8; i++) {
      var ok = simTeclear(e, "A");
      simAfirmar(fallos, ok.ok === true, "la tecla " + i + " entra");
    }
    var novena = simTeclear(e, "B");
    simAfirmar(fallos, novena.ok === false, "la novena se rechaza");
    simAfirmar(fallos, e.kbdCount === 8, "la cola sigue en 8");
    simAfirmar(fallos, simKbdByte(e, 0) === 0x41 && simKbdByte(e, 7) === 0x41, "los 8 bytes de la cola conservan A");
    var texto = simEstadoInicial();
    var hola = simTeclear(texto, "HOLA");
    simAfirmar(fallos, hola.ok === true && hola.n === 4, "HOLA entra completa");
    simAfirmar(fallos, texto.kbdCount === 4 && simKbdByte(texto, 0) === 0x48 && simKbdByte(texto, 3) === 0x41, "HOLA queda en los puertos F0-F3");
    var sobra = simTeclear(texto, "12345");
    simAfirmar(fallos, sobra.ok === false && texto.kbdCount === 4, "un texto que no cabe se rechaza entero");
    var lcd = simEstadoInicial();
    simCargarTexto(lcd, "MOV AX, 41H\nOUT [LCD], AX\nOUT [LCD], AX\nOUT [LCD], AX\nOUT [LCD], AX\nOUT [LCD], AX\nOUT [LCD], AX\nOUT [LCD], AX\nOUT [LCD], AX\nOUT [LCD], AX\nHLT\n", "lcd");
    simHastaFin(lcd);
    simAfirmar(fallos, lcd.lcdCursor === 8, "el cursor queda en 8");
    simAfirmar(fallos, simLcdByte(lcd, 7) === 0x41 && lcd.fase === "HALT", "el noveno OUT no pasa de FFH");
  });

  caso("9 banderas FF+1", function () {
    var e = simEstadoInicial();
    simCargarTexto(e, "MOV AX, FFH\nADD AX, 01H\nAND AX, FFH\nMOV BX, 01H\nHLT\n", "flags");
    simHastaFin(e);
    simAfirmar(fallos, e.ax === 0 && e.bx === 1, "AX 00H y BX 01H, vino " + e.ax + " " + e.bx);
    simAfirmar(fallos, e.zf === 1 && e.cf === 1 && e.sf === 0, "ZF 1 CF 1 SF 0 tras AND, vino " + e.zf + e.cf + e.sf);
    var d = simEstadoInicial();
    simCargarTexto(d, "MOV AX, 00H\nDEC AX\nHLT\n", "dec");
    simHastaFin(d);
    simAfirmar(fallos, d.ax === 0xFF && d.cf === 1 && d.sf === 1 && d.zf === 0, "DEC de 00H es FFH con CF y SF");
  });

  caso("10 reset determinista", function () {
    var e = simEstadoInicial();
    simCargarCatalogo(e, "P1");
    var swap = e.swap.slice();
    simCorrer(e, { maxPasos: 12, ahora: function () { return 0; } });
    simAfirmar(fallos, e.pasos === 12, "avanzó 12 micro-pasos");
    simReset(e);
    var limpio = simEstadoInicial();
    simAfirmar(fallos, e.pc === 0 && e.ax === 0 && e.fase === "F1", "registros y fase iniciales");
    simAfirmar(fallos, e.fallos === 0 && e.trace.length === 0, "fallos y traza limpios");
    simAfirmar(fallos, e.l1i.v === 0 && e.l2[0].v === 0 && e.cont.l1iM === 0, "la caché queda inválida");
    simAfirmar(fallos, e.palabra === "0000000H" && e.buses.dirInt.emisor === "", "palabra y buses en reposo");
    simAfirmar(fallos, e.swap.join(",") === swap.join(","), "el swap del programa se conserva");
    simAfirmar(fallos, e.paginas[15].p === 1 && e.paginas[15].fija === 1 && e.paginas[15].pfn === -1 && e.paginas[0].p === 0, "VPN 15 = E/S sin marco y el resto ausente");
    simAfirmar(fallos, e.ram.join(",") === limpio.ram.join(","), "la RAM vuelve a cero");
  });

  caso("11 micro-palabra hex", function () {
    var e = simEstadoInicial();
    e.paginas[0] = { p: 1, pfn: 0, dirty: 0, ref: 0, orden: 1, uso: 1, fija: 0 };
    e.ram[0] = 0x00;
    e.ram[1] = 0x00;
    simMicroPaso(e);
    simAfirmar(fallos, e.palabra === "C000000H", "F1 es C000000H y dio " + e.palabra);
    simAfirmar(fallos, e.bits.indexOf("11") === 0, "En_PC y Ld_MAR son los dos bits altos");
    simMicroPaso(e);
    simAfirmar(fallos, e.palabra === "28000C0H", "F2 es 28000C0H y dio " + e.palabra);
    simAfirmar(fallos, e.senales.Mem_R === 1 && e.senales.INC_PC === 1 && e.senales.En_MAR === 1 && e.senales.Ld_MDR === 1, "F2 enciende Mem_R, INC_PC, En_MAR y Ld_MDR");
    simAfirmar(fallos, e.buses.ck === 1 && e.buses.rd === 1, "el reloj y Read acompañan la lectura");
  });

  caso("12 demo P1", function () {
    var pack = simPrograma("P1");
    simAfirmar(fallos, pack.r.ok === true, "P1 ensambla");
    simAfirmar(fallos, pack.e.swap[0] === 0x10 && pack.e.swap[1] === 0x00, "MOV AX, 00H es 10H 00H");
    simHastaFin(pack.e);
    var e = pack.e;
    simAfirmar(fallos, e.fase === "HALT", "P1 llega a HLT " + e.fase + " " + e.error);
    simAfirmar(fallos, e.ax === 0x0C && e.bx === 0x04 && e.cx === 0x00 && e.dx === 0x04, "AX 0CH BX 04H CX 00H DX 04H, vino " + e.ax + "," + e.bx + "," + e.cx + "," + e.dx);
    simAfirmar(fallos, e.zf === 1 && e.cf === 0 && e.sf === 0, "ZF 1 y CF 0 al salir del bucle");
    simAfirmar(fallos, e.registroFallos.join(",") === "0", "un solo fallo, el de la página de código");
    simAfirmar(fallos, e.cont.l1iM === 2 && e.cont.l1iH === 26, "L1I 2 miss y 26 hit, vino " + e.cont.l1iM + "/" + e.cont.l1iH);
    simAfirmar(fallos, e.cont.l2M === 2 && e.cont.l2H === 0, "L2 dos miss de demanda");
    simAfirmar(fallos, e.cont.l1dRH + e.cont.l1dRM + e.cont.l1dWH + e.cont.l1dWM === 0, "P1 no toca L1D");
  });

  caso("13 demo P2", function () {
    var pack = simPrograma("P2");
    simAfirmar(fallos, pack.r.ok === true, "P2 ensambla");
    var e = pack.e;
    simTeclear(e, "H");
    simTeclear(e, "O");
    simTeclear(e, "L");
    simTeclear(e, "A");
    simHastaFin(e);
    // #94: con 4 teclas, el quinto IN espera (no lee 00H ni avanza).
    simAfirmar(fallos, e.fase === "EX" && e.espera === 1 && e.cx === 4, "P2 espera la quinta tecla en IN (fase " + e.fase + ", CX " + e.cx + ")");
    simAfirmar(fallos, simLcdByte(e, 0) === 0x48 && simLcdByte(e, 1) === 0x4F && simLcdByte(e, 2) === 0x4C && simLcdByte(e, 3) === 0x41, "LCD muestra HOLA");
    simAfirmar(fallos, simLcdByte(e, 4) === 0 && simLcdByte(e, 7) === 0, "el resto del LCD queda en cero mientras espera");
    simTeclear(e, "1234");
    simHastaFin(e);
    simAfirmar(fallos, e.fase === "HALT", "P2 llega a HLT tras teclear durante la espera " + e.error);
    simAfirmar(fallos, e.cx === 0 && e.zf === 1 && e.ax === 0x34 && e.espera === 0, "ocho vueltas; el último IN leyó '4'");
    simAfirmar(fallos, simLcdByte(e, 4) === 0x31 && simLcdByte(e, 7) === 0x34, "LCD muestra HOLA1234");
    simAfirmar(fallos, e.kbdCount === 0, "la cola se vació");
    simAfirmar(fallos, e.paginas[15].p === 1 && e.paginas[15].fija === 1, "la VM sigue encendida y la VPN 15 es E/S");
    simAfirmar(fallos, e.cont.l1dRH + e.cont.l1dWH === 0 && e.cont.mant === 0, "IN/OUT no alimentan la tasa de L1D");
  });

  caso("14 demo P3", function () {
    var pack = simPrograma("P3");
    simAfirmar(fallos, pack.r.ok === true, "P3 ensambla " + (pack.r.errores || []).join("; "));
    var e = pack.e;
    simHastaFin(e);
    simAfirmar(fallos, e.fase === "HALT", "P3 llega a HLT " + e.fase + " " + e.error);
    simAfirmar(fallos, e.ax === 0x0A && e.bx === 0x02 && e.cx === 0x03 && e.dx === 0x04, "AX 0AH BX 02H CX 03H DX 04H, vino " + [e.ax, e.bx, e.cx, e.dx].join(","));
    // #92: con 8 marcos, la octava página (VPN 11) entra en el marco 7.
    simAfirmar(fallos, e.registroFallos.join(",") === "0,2,5,9,14,3,7,11,12,0,4", "secuencia FIFO con 8 marcos " + e.registroFallos.join(","));
    simAfirmar(fallos, e.paginas[11].p === 1 && e.paginas[11].pfn === 7, "la VPN 11 ocupa el marco 7 (octavo marco paginable)");
    simAfirmar(fallos, e.writebacks === 0, "la VPN 9 sucia no llega a salir: sin write-back, hubo " + e.writebacks);
    simAfirmar(fallos, e.paginas[9].p === 1 && e.paginas[9].dirty === 1 && e.ram[e.paginas[9].pfn * 32] === 0x03, "la VPN 9 sigue en RAM, sucia, con el 03H escrito");
    simAfirmar(fallos, e.registroFallos.indexOf(15) < 0, "P3 no falla en la VPN 15");
    simAfirmar(fallos, e.paginas[15].fija === 1 && e.paginas[15].pfn === -1, "la VPN 15 (E/S) no ocupa marco");
  });

  caso("24 #92 ocho marcos paginables y E/S sin marco", function () {
    simAfirmar(fallos, SIM_MARCOS_PAGINABLES === 8, "8 marcos paginables");
    var e = simEstadoInicial();
    var i;
    // 8 páginas de usuario (VPN 0-7) llenan los marcos 0-7 sin reemplazo.
    var texto = "";
    for (i = 1; i < 8; i++) texto += "LD AX, [" + simHex(i * 32, 3) + "H]\n";
    texto += "HLT\n";
    var c = simCargarTexto(e, texto, "ocho");
    simAfirmar(fallos, c.ok, "programa de 8 páginas ensambla");
    simHastaFin(e);
    var marcos = [];
    for (i = 0; i < 8; i++) marcos.push(e.paginas[i].pfn);
    simAfirmar(fallos, e.fase === "HALT" && e.fallos === 8 && marcos.join(",") === "0,1,2,3,4,5,6,7", "VPN 0-7 en los marcos 0-7 sin víctima: " + marcos.join(","));
    // La novena página ya reemplaza (FIFO saca la VPN 0, marco 0).
    var f = simEstadoInicial();
    var t2 = "";
    for (i = 1; i < 9; i++) t2 += "LD AX, [" + simHex(i * 32, 3) + "H]\n";
    t2 += "HLT\n";
    simCargarTexto(f, t2, "nueve");
    simHastaFin(f);
    simAfirmar(fallos, f.fase === "HALT" && f.registroFallos.join(",") === "0,1,2,3,4,5,6,7,8,0" && f.paginas[8].pfn === 0 && f.paginas[0].pfn === 1, "la novena página saca a la VPN 0 del marco 0 y el código vuelve al marco 1: " + f.registroFallos.join(","));
    // Write-back desde el marco 7.
    var w = simEstadoInicial();
    var t3 = "MOV BX, 77H\nST [0E0H], BX\n";
    for (i = 1; i < 7; i++) t3 += "LD AX, [" + simHex(i * 32, 3) + "H]\n";
    t3 += "LD AX, [100H]\nLD AX, [120H]\nLD AX, [140H]\nHLT\n";
    simCargarTexto(w, t3, "wb7");
    simHastaFin(w);
    simAfirmar(fallos, w.fase === "HALT" && w.writebacks >= 1 && w.swap[7 * 32] === 0x77, "la VPN 7 sucia sale del marco 7 con write-back (" + w.writebacks + ")");
    // La E/S no toca la RAM: OUT y la cola usan los bytes del dispositivo.
    var io = simEstadoInicial();
    simCargarTexto(io, "MOV AX, 4BH\nOUT [LCD], AX\nHLT\n", "io");
    simTeclear(io, "Q");
    var ram0 = io.ram.slice(0xE0).join(",");
    simHastaFin(io);
    simAfirmar(fallos, simLcdByte(io, 0) === 0x4B && simKbdByte(io, 0) === 0x51 && io.ram.slice(0xE0).join(",") === ram0, "OUT y KBD no escriben en la RAM del marco 7");
    var copia = simEstadoInicial();
    simImportar(copia, simExportar(io));
    simAfirmar(fallos, simLcdByte(copia, 0) === 0x4B && simKbdByte(copia, 0) === 0x51, "los bytes de E/S sobreviven a guardar y leer _ESTADO");
    simAfirmar(fallos, simLeerVisible(io, 0x1F8) === 0x4B && simLeerVisible(io, 0x1F0) === 0x51, "la VA 1F8H/1F0H se ve como LCD/KBD");
    var st = simEstadoInicial();
    simCargarTexto(st, "MOV AX, 01H\nHLT\n", "x");
    st.dec = null;
    simAfirmar(fallos, simAccesoOFallo(st, 0x1F0, true, "D", "EX") === null && String(st.error).indexOf("ventana de E/S") >= 0, "LD/ST a la VPN 15 sigue prohibido");
  });

  caso("15 topes, stop, LRU, ida y vuelta y coherencia", function () {
    var e = simEstadoInicial();
    simCargarCatalogo(e, "P1");
    var ticks = 0;
    simCorrer(e, {
      maxPasos: 100,
      maxMs: 2500,
      ahora: function () { ticks += 1000; return ticks; }
    });
    simAfirmar(fallos, e.evento === "TOPE_TIEMPO" && e.corridos < 100, "el tope de tiempo corta la corrida");
    var s = simEstadoInicial();
    simCargarTexto(s, "MOV AX, 01H\nHLT\n", "stop");
    var pcTras = 0;
    simCorrer(s, {
      maxPasos: 30,
      ahora: function () { return 0; },
      cada: function (est, n) { if (n === 3) { pcTras = est.pc; est.stop = 1; } }
    });
    var fasePausa = s.fase;
    var trazaPausa = s.trace.length;
    simAfirmar(fallos, s.stop === 1 && s.fase !== "STOP" && s.pc === pcTras, "Stop conserva la microfase y el PC");
    simCorrer(s, { maxPasos: 10, ahora: function () { return 0; } });
    simAfirmar(fallos, s.fase === fasePausa && s.pc === pcTras && s.trace.length === trazaPausa, "otra corrida con la pausa puesta no avanza");
    var lru = simEstadoInicial();
    lru.politica = "LRU";
    simCargarTexto(lru, "LD AX, [20H]\nLD AX, [40H]\nLD AX, [60H]\nLD AX, [80H]\nLD AX, [A0H]\nLD AX, [C0H]\nLD AX, [20H]\nLD AX, [100H]\nHLT\n", "lru");
    simHastaFin(lru);
    simAfirmar(fallos, lru.registroFallos[lru.registroFallos.length - 1] === 8, "el último fallo es la página nueva");
    simAfirmar(fallos, lru.registroFallos.indexOf(1) >= 0, "LRU vuelve a traer o conserva la página tocada de nuevo");
    var base = simEstadoInicial();
    base.ax = 7;
    base.ram[4] = 9;
    var ida = simExportar(base);
    var vuelta = simEstadoInicial();
    simImportar(vuelta, ida);
    simAfirmar(fallos, vuelta.ax === 7 && vuelta.ram[4] === 9, "el bloque de estado se importa igual");
    var coh = simEstadoInicial();
    coh.paginas[0].p = 1;
    coh.paginas[0].pfn = 0;
    coh.paginas[0].orden = 1;
    simCacheLeer(coh, 0, "I");
    simAfirmar(fallos, coh.l1i.v === 1, "L1I tiene la línea");
    simCacheEscribir(coh, 0, 0x99);
    simAfirmar(fallos, coh.l1i.v === 0, "escribir datos invalida L1I de la misma línea");
    simCacheLeer(coh, 0, "I");
    simAfirmar(fallos, coh.cont.l1iM === 2, "el fetch siguiente vuelve a fallar en L1I");
    var wb = simEstadoInicial();
    simCargarTexto(wb, "MOV AX, 11H\nST [20H], AX\nLD BX, [40H]\nLD BX, [60H]\nLD BX, [80H]\nLD BX, [A0H]\nLD BX, [C0H]\nLD BX, [100H]\nLD BX, [120H]\nHLT\n", "wb");
    simHastaFin(wb);
    simAfirmar(fallos, wb.writebacks === 1 && wb.swap[32] === 0x11, "la víctima sucia de 020H vuelve al swap");
    var vista = simVistaFilas(simEstadoInicial());
    simAfirmar(fallos, vista[4][1] === "00H", "AX en cero se muestra 00H");
    simAfirmar(fallos, simCeldaVista("axHex") !== "A1", "la vista de AX tiene celda propia");
    simAfirmar(fallos, simExigirIds(SIM_HOJA_COPIA, SIM_SCRIPT_COPIA) === true, "la copia conocida pasa la guarda");
    var rechazo = false;
    try { simExigirIds(SIM_HOJA_ORIGINAL, SIM_SCRIPT_COPIA); } catch (errH) { rechazo = true; }
    simAfirmar(fallos, rechazo, "la hoja original se rechaza");
    rechazo = false;
    try { simExigirIds(SIM_HOJA_COPIA, SIM_SCRIPT_ORIGINAL); } catch (errS) { rechazo = true; }
    simAfirmar(fallos, rechazo, "el script original se rechaza");
  });

  caso("17 pausa entre grupos y reanuda", function () {
    var e = simEstadoInicial();
    simCargarTexto(e, "MOV AX, 01H\nMOV BX, 02H\nHLT\n", "grupos");
    var marca = null;
    var grupos = 0;
    while (grupos < 30 && e.fase !== "HALT" && e.fase !== "ERROR") {
      if (e.stop && e.fase !== "STOP") break;
      var i = 0;
      while (i < 4 && e.fase !== "HALT" && e.fase !== "ERROR" && e.fase !== "STOP") {
        simMicroPaso(e);
        i++;
      }
      grupos++;
      if (grupos === 1) marca = { fase: e.fase, pc: e.pc, ax: e.ax, n: e.trace.length, sub: e.sub };
      if (grupos === 1) e.stop = 1;
    }
    simAfirmar(fallos, !!marca && e.stop === 1 && e.fase === marca.fase && e.pc === marca.pc && e.ax === marca.ax && e.trace.length === marca.n, "el grupo siguiente no ejecuta ni borra la fase");
    e.stop = 0;
    simMicroPaso(e);
    simAfirmar(fallos, e.fase !== "STOP" && e.trace.length === marca.n + 1, "Step reanuda un micro-paso real");
    simHastaFin(e);
    simAfirmar(fallos, e.fase === "HALT" && e.ax === 1 && e.bx === 2, "Run reanuda hasta HLT");

    var vieja = simEstadoInicial();
    simCargarTexto(vieja, "MOV AX, 01H\nHLT\n", "vieja");
    simMicroPaso(vieja);
    vieja.fase = "STOP";
    vieja.evento = "STOP";
    vieja.stop = 1;
    simAnotar(vieja, "STOP");
    var ax = vieja.ax;
    var rec = simRecuperarFasePausa_(vieja);
    simAfirmar(fallos, rec.ok === true && vieja.fase === "F2" && vieja.ax === ax, "una pausa F1 se recupera como F2 sin tocar AX");
    vieja.stop = 0;
    simHastaFin(vieja);
    simAfirmar(fallos, vieja.fase === "HALT" && vieja.ax === 1, "la pausa recuperada llega a HLT");

    var ex = simEstadoInicial();
    simCargarTexto(ex, "MOV AX, 01H\nHLT\n", "ex");
    var p = 0;
    while (p < 40 && (!ex.trace.length || ex.trace[ex.trace.length - 1][1] !== "EX")) {
      simMicroPaso(ex);
      p++;
    }
    simAfirmar(fallos, ex.trace.length && ex.trace[ex.trace.length - 1][1] === "EX", "hay un EX completado en la traza");
    var axEx = ex.ax;
    var pcEx = ex.pc;
    ex.fase = "STOP";
    ex.evento = "STOP";
    simAnotar(ex, "STOP");
    simMicroPaso(ex);
    simAfirmar(fallos, ex.fase === "STOP" && ex.ax === axEx && ex.pc === pcEx, "EX no se reemplaza por una fase inventada");
    simAfirmar(fallos, String(ex.evento).indexOf("sin microfase recuperable") >= 0, "el aviso dice que el CPU no se modificó");
  });

  caso("16 P1 reanuda tras guardar cada micro-paso", function () {
    var e = simEstadoInicial();
    simAfirmar(fallos, simCargarCatalogo(e, "P1").ok === true, "P1 carga");
    var n = 0;
    var vioFallo = false;
    var proboHojaVieja = false;
    while (e.fase !== "HALT" && e.fase !== "ERROR" && n < 800) {
      var bloque = simExportar(e);
      if (e.fase === "PF3" && !proboHojaVieja) {
        var i;
        for (i = 0; i < bloque.escalares.length; i++) {
          if (bloque.escalares[i][0] === "continuacion") bloque.escalares[i][1] = "";
        }
        proboHojaVieja = true;
      }
      var siguiente = simEstadoInicial();
      simImportar(siguiente, bloque);
      if (siguiente.fase === "PF2" || siguiente.fase === "PF3" || siguiente.fase === "PF4") vioFallo = true;
      simMicroPaso(siguiente);
      e = siguiente;
      n++;
    }
    simAfirmar(fallos, vioFallo, "el fallo de página queda entre dos guardados");
    simAfirmar(fallos, proboHojaVieja, "se vació la continuación como en la hoja ya preparada");
    simAfirmar(fallos, e.fase === "HALT", "P1 llega a HLT tras recargar (" + e.fase + " " + e.error + ")");
    simAfirmar(fallos, e.ax === 0x0C && e.bx === 0x04 && e.cx === 0 && e.dx === 0x04 && e.zf === 1, "los registros de P1 sobreviven al guardado");
  });

  caso("18 cables siguen el paso real", function () {
    var quieto = simEventoVisual(simEstadoInicial());
    simAfirmar(fallos, quieto.buses.internoDir.estado === "High-Z" && quieto.buses.internoDat.estado === "High-Z", "en reposo los buses internos están en High-Z");
    simAfirmar(fallos, quieto.enables.En_PC === 0 && quieto.enables.Ld_MAR === 0, "en reposo nadie habilita PC ni MAR");
    var e = simEstadoInicial();
    simMicroPaso(e);
    var ev = simEventoVisual(e);
    simAfirmar(fallos, ev.buses.internoDir.estado === "EN" && ev.buses.internoDir.emisor === "PC", "F1 conduce la dirección interna desde PC");
    simAfirmar(fallos, ev.buses.internoDat.estado === "High-Z" && ev.enables.En_PC === 1 && ev.enables.Ld_MAR === 1 && ev.enables.En_AX === 0, "F1 no enciende el bus de datos ni AX");
    var copia = simEstadoInicial();
    simImportar(copia, simExportar(e));
    var otra = simEventoVisual(copia);
    simAfirmar(fallos, otra.buses.internoDir.estado === "EN" && otra.buses.internoDir.emisor === "PC" && otra.enables.En_PC === 1, "el mismo cable sigue EN después de guardar el estado");
    var pagina = simPaginaLab_(ev);
    simAfirmar(fallos, pagina.indexOf("EN PC") >= 0 && pagina.indexOf("High-Z") >= 0 && pagina.indexOf("setInterval") < 0, "el laboratorio pinta el evento real y no anima un ciclo propio");
  });

  caso("19 transferencia y teclado real", function () {
    var e = simEstadoInicial();
    simMicroPaso(e);
    simAfirmar(fallos, e.visSeq === 1 && e.recs.length === 1 && e.recs[0].bus === "dirInt" && e.recs[0].emisor === "PC", "F1 registra el bus interno y el emisor PC");
    var copia = simEstadoInicial();
    simImportar(copia, simExportar(e));
    simAfirmar(fallos, copia.visSeq === 1 && copia.recs[0].fase === "F1", "la transferencia sobrevive al guardado");
    var lcd = simEstadoInicial();
    simCargarTexto(lcd, "MOV AX, 41H\nOUT [LCD], AX\nHLT\n", "lcdlab");
    simTeclear(lcd, "H");
    simAfirmar(fallos, simKbdByte(lcd, 0) === 0x48 && lcd.kbdCount === 1, "H entra en la cola real");
    simBorrarTecla(lcd);
    simAfirmar(fallos, lcd.kbdCount === 0 && simKbdByte(lcd, 0) === 0, "Borrar saca la última tecla");
    simAfirmar(fallos, simEsTecla_("Espacio") && simEsTecla_("Borrar") && !simEsTecla_("HOLA"), "el teclado físico acepta una tecla, no un texto");
  });

  caso("20 foto del laboratorio", function () {
    var e = simEstadoInicial();
    simCargarCatalogo(e, "P3");
    simHastaFin(e);
    var foto = simSnapshotLab(e);
    simAfirmar(fallos, foto.ram.length === 256 && foto.swap.length === 512, "la foto trae 256 y 512 bytes");
    simAfirmar(fallos, foto.pt.length === 16 && foto.l1i.bytes.length === 8 && foto.l1d.bytes.length === 8 && foto.l2.length === 4 && foto.l2[0].bytes.length === 8, "tabla, L1 y L2 tienen su tamaño");
    simAfirmar(fallos, foto.kbd.length === 8 && foto.lcd.length === 8, "cola y LCD ocupan 8");
    var vioPF = false;
    var vioWB = false;
    var i;
    for (i = 0; i < e.recs.length; i++) {
      if (e.recs[i].ruta && (e.recs[i].ruta.id === "RAM-VM" || e.recs[i].ruta.id === "VM-RAM")) vioPF = true;
      if (e.recs[i].fase === "PF2") vioWB = true;
    }
    simAfirmar(fallos, vioPF, "un fallo de página mueve un bloque entre RAM y VM");
    simAfirmar(fallos, e.ax === 0x0A, "P3 termina con AX 0AH, vino " + e.ax);
    var p1 = simCatalogo()[0];
    var p2 = simCatalogo()[1];
    simAfirmar(fallos, p1.lineas.length >= 8 && p2.lineas.join(" ").indexOf("IN") >= 0 && simCatalogo()[2].lineas.join("\n").indexOf("DB") >= 0, "P1 P2 y P3 traen código y datos");
    var eco = simEstadoInicial();
    simCargarCatalogo(eco, "P2");
    simTeclear(eco, "A");
    simHastaFin(eco);
    var lcd = simSnapshotLab(eco);
    simAfirmar(fallos, simKbdByte(eco, 0) === 0 && lcd.lcd.indexOf("A") === 0, "IN lee la cola real y OUT la pinta en el LCD");
    simAfirmar(fallos, e.writebacks === 0 && e.fallos === 11, "P3 con 8 marcos: 11 fallos y sin write-back");
  });

  caso("21 #91 retardo y cuadros de Step", function () {
    if (typeof simCuadrosStep_ !== "function") return;
    var r50 = simCuadrosStep_(50);
    var r1000 = simCuadrosStep_(1000);
    simAfirmar(fallos, r50.n === 0 && r50.ms === 0, "con 50 ms el Step no anima ni espera");
    simAfirmar(fallos, r1000.n === 2 && r1000.ms === 333, "con 1000 ms, 2 cuadros de 333 ms");
    simAfirmar(fallos, simCuadrosStep_(5000).ms <= 800, "un cuadro nunca pasa de 800 ms");
  });

  caso("22 #94 IN espera una tecla", function () {
    var e = simEstadoInicial();
    var c = simCargarTexto(e, "MOV AX, 55H\nIN AX, [KBD]\nHLT\n", "esp");
    simAfirmar(fallos, c.ok, "programa de espera ensambla");
    simHastaFin(e);
    var pc = e.pc;
    simAfirmar(fallos, e.fase === "EX" && e.espera === 1 && e.ax === 0x55, "cola vacía: IN espera sin escribir 00H (fase " + e.fase + ", AX " + e.ax + ")");
    simAfirmar(fallos, String(e.evento) === "ESPERA_TECLA" && simEsperandoTecla(e), "simCorrer se detiene y avisa ESPERA_TECLA");
    var pasos = e.pasos;
    simMicroPaso(e);
    simAfirmar(fallos, e.fase === "EX" && e.espera === 1 && e.pc === pc && e.pasos === pasos + 1 && e.ax === 0x55, "un Step durante la espera no avanza el PC ni toca AX");
    var ex = simExportar(e);
    var copia = simEstadoInicial();
    simImportar(copia, ex);
    simAfirmar(fallos, copia.espera === 1, "la espera sobrevive a guardar y leer _ESTADO (Pause)");
    simTeclear(e, "Z");
    simMicroPaso(e);
    simAfirmar(fallos, e.ax === 0x5A && e.espera === 0 && e.fase === "F1" && e.kbdCount === 0, "la tecla llega: IN carga Z y sigue");
    simHastaFin(e);
    simAfirmar(fallos, e.fase === "HALT", "termina en HLT");
    var r = simEstadoInicial();
    simCargarTexto(r, "IN AX, [KBD]\nHLT\n", "esp2");
    simHastaFin(r);
    simReset(r);
    simAfirmar(fallos, r.espera === 0 && r.fase === "F1", "Reset cancela la espera");
  });

  caso("23 #94 política Reloj (segunda oportunidad)", function () {
    simAfirmar(fallos, simNormalizarPolitica("clock") === "RELOJ" && simNormalizarPolitica("Reloj") === "RELOJ" && simNormalizarPolitica("x") === "FIFO", "nombres de política");
    function lleno(politica) {
      var e = simEstadoInicial();
      e.politica = politica;
      e.manecilla = 0;
      var i;
      for (i = 0; i < SIM_MARCOS_PAGINABLES; i++) {
        e.paginas[i] = { p: 1, pfn: i, dirty: 0, ref: 1, orden: i + 1, uso: 20 + i, fija: 0 };
      }
      e.paginas[1].uso = 2;
      e.paginas[2].ref = 0;
      return e;
    }
    var f = simElegirMarco(lleno("FIFO"));
    var l = simElegirMarco(lleno("LRU"));
    var eR = lleno("RELOJ");
    var r = simElegirMarco(eR);
    simAfirmar(fallos, f.victima === 0, "FIFO saca la más antigua (VPN 0), vino " + f.victima);
    simAfirmar(fallos, l.victima === 1, "LRU saca la menos usada (VPN 1), vino " + l.victima);
    simAfirmar(fallos, r.victima === 2 && r.pfn === 2, "RELOJ da segunda oportunidad a VPN 0 y 1 y saca VPN 2, vino " + r.victima);
    simAfirmar(fallos, eR.paginas[0].ref === 0 && eR.paginas[1].ref === 0 && eR.paginas[3].ref === 1 && eR.manecilla === 3, "RELOJ borra Ref de las salvadas y deja la manecilla en el marco 3");
    var todas = lleno("RELOJ");
    var j;
    for (j = 0; j < SIM_MARCOS_PAGINABLES; j++) todas.paginas[j].ref = 1;
    todas.manecilla = 4;
    var v = simElegirMarco(todas);
    simAfirmar(fallos, v.victima === 4 && todas.manecilla === 5, "con todas en Ref = 1, da la vuelta y saca la de la manecilla");
    var p3 = simPrograma("P3").e;
    p3.politica = "RELOJ";
    simHastaFin(p3);
    simAfirmar(fallos, p3.fase === "HALT" && p3.ax === 0x0A && p3.fallos > 0, "P3 con RELOJ llega a HLT con AX 0AH (" + p3.fallos + " fallos)");
  });

  caso("25 #93 direccionamiento indirecto [BX]", function () {
    var a = simEnsamblar("MOV AX, [BX]\nMOV [BX], CX\nMOV DX, [BX+100H]\nLD AX, [BX]\nST [BX+100H], AX\nHLT\n");
    simAfirmar(fallos, a.ok, "el ensamblador acepta MOV/LD/ST con [BX] y [BX+100H] " + (a.errores || []).join("; "));
    if (a.ok) {
      var b = a.listado;
      simAfirmar(fallos, b[0].bytes.join(",") === "192,0" && b[1].bytes.join(",") === "204,0" && b[2].bytes.join(",") === "199,0", "codificación: opcode 24/25, reg en bits 2-1 y +100H en el bit 0 (" + b[0].bytes + " | " + b[1].bytes + " | " + b[2].bytes + ")");
      simAfirmar(fallos, simV3Desensamblar ? simV3Desensamblar(192, 0).join(" ") === "MOV AX [BX]" : true, "el PANEL desensambla MOV AX, [BX]");
    }
    var malos = ["MOV AX, [CX]", "MOV AX, [BX+50H]", "MOV [BX], [BX]", "MOV EX, [BX]", "LD [BX], AX"];
    var i;
    for (i = 0; i < malos.length; i++) {
      var m = simEnsamblar(malos[i] + "\nHLT\n");
      simAfirmar(fallos, m.ok === false && m.errores.length >= 1, "rechaza '" + malos[i] + "': " + (m.errores || []).join("; "));
    }
    // Lectura y escritura reales a través de la MMU.
    var e = simEstadoInicial();
    var c = simCargarTexto(e, "MOV BX, 40H\nMOV AX, [BX]\nMOV CX, 7EH\nMOV BX, 41H\nMOV [BX], CX\nMOV BX, 20H\nMOV DX, [BX+100H]\nHLT\nORG 40H\nDB 5AH\nORG 120H\nDB 33H\n", "bx");
    simAfirmar(fallos, c.ok, "programa [BX] ensambla " + (c.errores || []).join("; "));
    simHastaFin(e);
    simAfirmar(fallos, e.fase === "HALT", "llega a HLT " + e.error);
    simAfirmar(fallos, e.ax === 0x5A, "MOV AX, [BX] lee 5AH de 040H, vino " + e.ax);
    simAfirmar(fallos, simLeerVisible(e, 0x41) === 0x7E, "MOV [BX], CX escribe 7EH en 041H");
    simAfirmar(fallos, e.dx === 0x33, "MOV DX, [BX+100H] lee 33H de 120H, vino " + e.dx);
    var ld = 0;
    var j;
    for (j = 0; j < e.trace.length; j++) if (String(e.trace[j][18]).indexOf("[BX] direccion") >= 0) ld++;
    simAfirmar(fallos, ld === 3, "3 micro-pasos BX a MAR en la traza, hubo " + ld);
    var w = simEstadoInicial();
    simCargarTexto(w, "MOV BX, 30H\nMOV AX, 0AH\nMOV [BX], AX\nHLT\n", "bx2");
    simMicroPaso(w);
    var vioBX = false;
    while (w.fase !== "HALT" && w.fase !== "ERROR" && w.pasos < 200) {
      simMicroPaso(w);
      if (w.buses.dirInt.emisor === "BX" && w.senales.En_BX === 1 && w.senales.Ld_MAR === 1 && w.mar === 0x30) vioBX = true;
    }
    simAfirmar(fallos, vioBX, "micro-palabra: En_BX y Ld_MAR con BX en el bus de direcciones interno");
    // Ventana de E/S: misma regla que LD/ST.
    var io = simEstadoInicial();
    simCargarTexto(io, "MOV BX, F0H\nMOV AX, [BX+100H]\nHLT\n", "bxio");
    simHastaFin(io);
    simAfirmar(fallos, io.fase === "ERROR" && String(io.error).indexOf("ventana de E/S") >= 0, "[BX+100H] = 1F0H cae en la VPN 15: ERROR, no entra por la puerta de atrás (" + io.error + ")");
    var io2 = simEstadoInicial();
    simCargarTexto(io2, "MOV BX, F8H\nMOV AX, 41H\nMOV [BX+100H], AX\nHLT\n", "bxio2");
    simHastaFin(io2);
    simAfirmar(fallos, io2.fase === "ERROR" && io2.lcdCursor === 0, "escribir en 1F8H por [BX] no toca el LCD");
  });

  // Casos de mejoras posteriores: se suman arriba de esta línea.
  if (total < 23) fallos.push("se esperaban al menos 23 casos y se ejecutaron " + total);
  var lineas = simInformePruebas_(total, fallos);
  if (fallos.length) throw new Error(lineas.join("\n"));
  return { ok: true, total: total, fallos: fallos };
}
