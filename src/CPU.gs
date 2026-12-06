// CPU.gs — un micro-paso por llamada. ISA de 2 bytes.
// Buses: dirección interna 9 b, datos internos 8 b,
// dirección externa física 8 b, datos externos 8 b,
// control Read, Write, Clock, IO.
// Un emisor por bus. Dos emisores: ERROR y el destino no se escribe.
// La micro-palabra se publica en cada paso.
// EN: CPU.gs — one micro-step per call. 2-byte ISA.
//    Buses: internal address 9 b, internal data 8 b, external physical address 8 b,
//    external data 8 b, control Read, Write, Clock, IO.
//    One driver per bus. Two drivers: ERROR and the destination is not written.
//    The micro-word is published at every step.

var SIM_OPNOMBRE = {
  0: "NOP", 1: "HLT",
  2: "MOV_I", 3: "MOV_R",
  4: "LD", 5: "ST",
  6: "ADD_I", 7: "ADD_R",
  8: "SUB_I", 9: "SUB_R",
  10: "AND_I", 11: "AND_R",
  12: "OR_I", 13: "OR_R",
  14: "CMP_I", 15: "CMP_R",
  16: "INC", 17: "DEC",
  18: "JMP", 19: "JZ", 20: "JNZ", 21: "JC",
  22: "IN", 23: "OUT",
  24: "MOV_LX", 25: "MOV_SX"
};

var SIM_ALU_COD = { MOV: 0, ADD: 1, SUB: 2, AND: 3, OR: 4, CMP: 5, INC: 6, DEC: 7 };

// ES: Limpia señales, buffers, buses y notas antes de cada micro-paso.
// EN: Clears signals, buffers, buses and notes before every micro-step.
function simPrepararPaso(e) {
  e.senales = simSenalesVacias();
  e.buffers = {};
  e.buses.dirInt = { emisor: "", valor: "" };
  e.buses.datInt = { emisor: "", valor: "" };
  e.buses.dirExt = { emisor: "", valor: "" };
  e.buses.datExt = { emisor: "", valor: "" };
  e.buses.rd = 0;
  e.buses.wr = 0;
  e.buses.ck = 0;
  e.buses.io = 0;
  e.cacheNota = "";
  e.ultimaVA = "";
  e.ultimaPA = "";
  e.reclasificar = "";
  e.faseError = 0;
  e.evento = "";
}

// ES: Activa (1) o apaga (0) las señales de control indicadas en el mapa.
// EN: Sets the listed control signals to 1 or 0 from the map.
function simPoner(e, mapa) {
  var k;
  for (k in mapa) {
    if (Object.prototype.hasOwnProperty.call(mapa, k)) e.senales[k] = mapa[k] ? 1 : 0;
  }
}

// ES: Reparte el código de operación de la ALU en las señales ALU2, ALU1 y ALU0.
// EN: Splits the ALU operation code into the ALU2, ALU1 and ALU0 signals.
function simAluBits(e, codigo) {
  e.senales.ALU2 = (codigo >> 2) & 1;
  e.senales.ALU1 = (codigo >> 1) & 1;
  e.senales.ALU0 = codigo & 1;
}

// ES: Árbitro de bus: pone el valor de la única fuente en el bus. Con 2 o más fuentes
//    hay contención: se marca ERROR y el destino no se escribe.
// EN: Bus arbiter: drives the single source onto the bus. With two or more sources
//    there is contention: ERROR is flagged and the destination is not written.
function simEmitir(e, bus, fuentes) {
  if (!fuentes || !fuentes.length) {
    e.buses[bus] = { emisor: "", valor: "" };
    return true;
  }
  if (fuentes.length > 1) {
    var nombres = [];
    var i;
    for (i = 0; i < fuentes.length; i++) nombres.push(fuentes[i].nombre);
    e.error = "Contención en " + bus + ": " + nombres.join(" y ");
    e.faseError = 1;
    e.buses[bus] = { emisor: "CONTENCION", valor: "" };
    return false;
  }
  e.buses[bus] = { emisor: fuentes[0].nombre, valor: fuentes[0].valor };
  e.buffers[fuentes[0].nombre] = { en: 1, ld: 0 };
  return true;
}

// ES: Marca la carga (Ld) del buffer o registro destino en este paso.
// EN: Marks the load (Ld) of the destination buffer or register in this step.
function simCargarBuf(e, nombre) {
  if (!e.buffers[nombre]) e.buffers[nombre] = { en: 0, ld: 0 };
  e.buffers[nombre].ld = 1;
}

// ES: Cierra el micro-paso: calcula Clock, Read, Write e IO y publica la micro-palabra.
// EN: Closes the micro-step: derives Clock, Read, Write and IO and publishes the micro-word.
function simPulso(e) {
  var s = e.senales;
  var carga = s.Ld_MAR || s.Ld_MDR || s.Ld_IRH || s.Ld_IRL || s.Ld_AX || s.Ld_BX || s.Ld_CX || s.Ld_DX || s.Ld_PC || s.Ld_ALU || s.Ld_LCD || s.INC_PC || s.Mem_R || s.Mem_W;
  e.buses.ck = carga ? 1 : 0;
  e.buses.rd = s.Mem_R ? 1 : 0;
  e.buses.wr = s.Mem_W ? 1 : 0;
  e.buses.io = s.IO ? 1 : 0;
  e.palabra = simPalabraHex(e.senales);
  e.bits = simBitsTexto(e.senales);
}

// ES: ALU de 8 bits. Devuelve resultado y banderas ZF, CF, SF; MOV no cambia banderas
//    y AND/OR conservan CF.
// EN: 8-bit ALU. Returns the result and flags ZF, CF, SF; MOV leaves flags alone
//    and AND/OR keep CF.
function simAlu(kind, a, b, flags) {
  a = a & 255;
  b = b & 255;
  var r = 0;
  var cf = flags.cf ? 1 : 0;
  var zf = flags.zf ? 1 : 0;
  var sf = flags.sf ? 1 : 0;
  if (kind === "MOV") r = b;
  else if (kind === "ADD") {
    var s = a + b;
    r = s & 255;
    cf = s > 255 ? 1 : 0;
  } else if (kind === "SUB" || kind === "CMP") {
    var d = a - b;
    r = d & 255;
    cf = d < 0 ? 1 : 0;
  } else if (kind === "AND") r = a & b;
  else if (kind === "OR") r = a | b;
  else if (kind === "INC") {
    var s2 = a + 1;
    r = s2 & 255;
    cf = s2 > 255 ? 1 : 0;
  } else if (kind === "DEC") {
    var d2 = a - 1;
    r = d2 & 255;
    cf = d2 < 0 ? 1 : 0;
  }
  r = r & 255;
  if (kind !== "MOV") {
    zf = r === 0 ? 1 : 0;
    sf = (r & 0x80) ? 1 : 0;
    if (kind === "AND" || kind === "OR") cf = flags.cf ? 1 : 0;
  }
  return { r: r, zf: zf, cf: cf, sf: sf };
}

// ES: Texto ensamblador de una instrucción decodificada, para la traza y el panel.
// EN: Assembly text of a decoded instruction, for the trace and the panel.
function simTextoDec(d) {
  var rd = simNombreReg(d.reg);
  var rs = simNombreReg(d.fuente);
  var dir = simHex(d.addr & 0x1FF, 3) + "H";
  var imm = simHex(d.imm & 255, 2) + "H";
  var n = d.nombre;
  if (n === "NOP" || n === "HLT") return n;
  if (n === "MOV_I") return "MOV " + rd + ", " + imm;
  if (n === "MOV_R") return "MOV " + rd + ", " + rs;
  if (n === "LD") return "LD " + rd + ", [" + dir + "]";
  if (n === "ST") return "ST [" + dir + "], " + rd;
  if (n === "ADD_I") return "ADD " + rd + ", " + imm;
  if (n === "ADD_R") return "ADD " + rd + ", " + rs;
  if (n === "SUB_I") return "SUB " + rd + ", " + imm;
  if (n === "SUB_R") return "SUB " + rd + ", " + rs;
  if (n === "AND_I") return "AND " + rd + ", " + imm;
  if (n === "AND_R") return "AND " + rd + ", " + rs;
  if (n === "OR_I") return "OR " + rd + ", " + imm;
  if (n === "OR_R") return "OR " + rd + ", " + rs;
  if (n === "CMP_I") return "CMP " + rd + ", " + imm;
  if (n === "CMP_R") return "CMP " + rd + ", " + rs;
  if (n === "INC") return "INC " + rd;
  if (n === "DEC") return "DEC " + rd;
  if (n === "JMP" || n === "JZ" || n === "JNZ" || n === "JC") return n + " " + dir;
  if (n === "MOV_LX") return "MOV " + rd + ", [BX" + (d.a8 ? "+100H" : "") + "]";
  if (n === "MOV_SX") return "MOV [BX" + (d.a8 ? "+100H" : "") + "], " + rd;
  if (n === "IN") return "IN " + rd + ", [KBD]";
  if (n === "OUT") return "OUT [LCD], " + rd;
  return n;
}

// ES: Valida VA y PA, traduce con la MMU y, si la página no está, inicia la falla de página.
//    Devuelve la traducción, la cadena de fase si hay falla, o null si hay error.
// EN: Validates VA and PA, translates with the MMU and, if the page is absent, starts a page fault.
//    Returns the translation, a phase string on a fault, or null on error.
function simAccesoOFallo(e, va, escritura, tipo, reanudar) {
  // Alerta de límites (2.7.3): el espacio virtual es 000H-1FFH (9 bits).
  // Con la ISA de 9 bits no se llega aquí; sí con un MAR inyectado o un
  // _ESTADO alterado. Antes se enmascaraba en silencio.
  // EN: Bounds alert (2.7.3): virtual space is 000H-1FFH (9 bits). The 9-bit ISA never
  //    reaches this, but an injected MAR or a tampered _ESTADO can. It used to be masked silently.
  var vaNum = Number(va);
  if (!(vaNum >= 0 && vaNum <= 0x1FF)) {
    e.error = "VA fuera de rango: " + simHex(vaNum > 0 ? vaNum : 0, 3) + "H > 1FFH (espacio virtual de 512 B). CPU detenida.";
    e.faseError = 1;
    e.ultimaVA = vaNum;
    return null;
  }
  va = vaNum & 0x1FF;
  if ((va >> 5) === 15 && tipo !== "IO") {
    e.error = "Acceso de CPU a la ventana de E/S (VPN 15). Use IN u OUT.";
    e.faseError = 1;
    return null;
  }
  var t = simTraducir(e, va);
  if (t.fallo) return simIniciarFallo(e, va, reanudar, escritura, tipo);
  if (!(t.pa >= 0 && t.pa <= 0xFF)) {
    e.error = "PA fuera de rango: " + simHex(t.pa > 0 ? t.pa : 0, 3) + "H > FFH (RAM física de 256 B). VA " + simHex(va, 3) + "H, VPN " + t.vpn + " apunta al marco " + t.pfn + ". CPU detenida.";
    e.faseError = 1;
    e.ultimaVA = va;
    return null;
  }
  e.ultimaVA = va;
  e.ultimaPA = t.pa;
  return t;
}

// ES: F1: PC al MAR por el bus interno de direcciones.
// EN: F1: PC to MAR over the internal address bus.
function simPasoF1(e) {
  simPoner(e, { En_PC: 1, Ld_MAR: 1 });
  if (!simEmitir(e, "dirInt", [{ nombre: "PC", valor: e.pc & 0x1FF }])) return "ERROR";
  simCargarBuf(e, "MAR");
  e.mar = e.pc & 0x1FF;
  e.evento = "F1 PC a MAR";
  return "F2";
}

// ES: F2/F5: lee un byte de código (MMU, caché L1I) por los buses externos al MDR e incrementa PC.
// EN: F2/F5: reads one code byte (MMU, L1I cache) over the external buses into MDR and increments PC.
function simLecturaCodigo(e, reanudar, siguiente) {
  var acc = simAccesoOFallo(e, e.mar, false, "I", reanudar);
  if (typeof acc === "string") return acc;
  if (!acc) return "ERROR";
  var byte = simCacheLeer(e, acc.pa, "I");
  simPoner(e, { Mem_R: 1, En_MAR: 1, Ld_MDR: 1, INC_PC: 1 });
  if (!simEmitir(e, "dirExt", [{ nombre: "MAR", valor: acc.pa }])) return "ERROR";
  if (!simEmitir(e, "datExt", [{ nombre: "RAM", valor: byte }])) return "ERROR";
  simCargarBuf(e, "MDR");
  e.mdr = byte & 255;
  e.pc = (e.pc + 1) & 0x1FF;
  simMarcarAcceso(e, acc.vpn, false);
  e.evento = reanudar + " " + e.cacheNota;
  return siguiente;
}

// ES: F2: lee el byte alto de la instrucción.
// EN: F2: reads the high byte of the instruction.
function simPasoF2(e) { return simLecturaCodigo(e, "F2", "F3"); }

// ES: F3: MDR al IR alto por el bus interno de datos.
// EN: F3: MDR to the high byte of IR over the internal data bus.
function simPasoF3(e) {
  simPoner(e, { En_MDR: 1, Ld_IRH: 1 });
  if (!simEmitir(e, "datInt", [{ nombre: "MDR", valor: e.mdr & 255 }])) return "ERROR";
  simCargarBuf(e, "IR");
  e.ir = (e.mdr & 255) << 8;
  e.evento = "F3 MDR a IR_H";
  return "F4";
}

// ES: F4: PC al MAR para el segundo byte.
// EN: F4: PC to MAR for the second byte.
function simPasoF4(e) {
  simPoner(e, { En_PC: 1, Ld_MAR: 1 });
  if (!simEmitir(e, "dirInt", [{ nombre: "PC", valor: e.pc & 0x1FF }])) return "ERROR";
  simCargarBuf(e, "MAR");
  e.mar = e.pc & 0x1FF;
  e.evento = "F4 PC a MAR";
  return "F5";
}

// ES: F5: lee el byte bajo de la instrucción.
// EN: F5: reads the low byte of the instruction.
function simPasoF5(e) { return simLecturaCodigo(e, "F5", "F6"); }

// ES: F6: MDR al IR bajo.
// EN: F6: MDR to the low byte of IR.
function simPasoF6(e) {
  simPoner(e, { En_MDR: 1, Ld_IRL: 1 });
  if (!simEmitir(e, "datInt", [{ nombre: "MDR", valor: e.mdr & 255 }])) return "ERROR";
  simCargarBuf(e, "IR");
  e.ir = (e.ir & 0xFF00) | (e.mdr & 255);
  e.evento = "F6 MDR a IR_L";
  return "DECODE";
}

// ES: Separa el IR: opcode (5 b), registro (2 b), bit a8 y byte inmediato o dirección. Devuelve null si el opcode no existe.
// EN: Splits IR: opcode (5 b), register (2 b), a8 bit and immediate or address byte. Returns null for an unknown opcode.
function simConstruirDec(e) {
  var b0 = (Number(e.ir) >> 8) & 255;
  var op = b0 >> 3;
  var nombre = SIM_OPNOMBRE[op];
  if (!nombre) return null;
  var b1 = Number(e.ir) & 255;
  return {
    op: op, nombre: nombre,
    reg: (b0 >> 1) & 3,
    a8: b0 & 1,
    imm: b1,
    fuente: b1 & 3,
    addr: ((b0 & 1) << 8) | b1
  };
}

// ES: DECODE: construye la instrucción o detiene la CPU con ERROR si el opcode es inválido.
// EN: DECODE: builds the instruction or halts the CPU with ERROR on an invalid opcode.
function simPasoDECODE(e) {
  var dec = simConstruirDec(e);
  if (!dec) {
    var b0 = (Number(e.ir) >> 8) & 255;
    e.error = "Opcode desconocido " + (b0 >> 3) + " (byte " + simHex(b0, 2) + "H) en VA " + simHex((Number(e.pc) - 2) & 0x1FF, 3) + "H. La ISA define 0-25. CPU detenida.";
    e.faseError = 1;
    return "ERROR";
  }
  e.dec = dec;
  e.textoIR = simTextoDec(e.dec);
  e.evento = "DECODE " + e.textoIR;
  e.sub = 1;
  return "EX";
}

// ES: EX de las instrucciones de ALU: sub 1 opera y fija banderas, sub 2 escribe el resultado (CMP no escribe).
// EN: EX of ALU instructions: sub 1 computes and sets flags, sub 2 writes the result (CMP does not write).
function simExAlu(e) {
  var d = e.dec;
  var kind = d.nombre.indexOf("_") > 0 ? d.nombre.split("_")[0] : d.nombre;
  if (e.sub === 1) {
    var a = simLeerReg(e, d.reg);
    var b = 0;
    var fuente = null;
    if (kind === "INC") b = 1;
    else if (kind === "DEC") b = 1;
    else if (d.nombre.indexOf("_R") > 0) {
      b = simLeerReg(e, d.fuente);
      fuente = { nombre: simNombreReg(d.fuente), valor: b };
    } else {
      b = d.imm & 255;
      fuente = { nombre: "IR", valor: b };
    }
    simAluBits(e, SIM_ALU_COD[kind]);
    simPoner(e, { Ld_ALU: 1 });
    if (fuente) {
      if (fuente.nombre === "IR") simPoner(e, { En_IR: 1 });
      else e.senales["En_" + fuente.nombre] = 1;
      if (!simEmitir(e, "datInt", [fuente])) return "ERROR";
    }
    simCargarBuf(e, "ALU");
    var res = simAlu(kind, a, kind === "INC" || kind === "DEC" ? 0 : b, e);
    if (kind === "INC") res = simAlu("INC", a, 0, e);
    if (kind === "DEC") res = simAlu("DEC", a, 0, e);
    e.aluA = a;
    e.aluB = (kind === "INC" || kind === "DEC") ? 1 : b;
    e.aluOp = kind;
    e.aluR = res.r;
    e.zf = res.zf;
    e.cf = res.cf;
    e.sf = res.sf;
    e.evento = "ALU " + kind;
    if (kind === "CMP") return "F1";
    e.sub = 2;
    return "EX";
  }
  var dest = simNombreReg(d.reg);
  simPoner(e, { En_ALU: 1 });
  e.senales["Ld_" + dest] = 1;
  if (!simEmitir(e, "datInt", [{ nombre: "ALU", valor: e.aluR & 255 }])) return "ERROR";
  simCargarBuf(e, dest);
  simEscribirReg(e, d.reg, e.aluR);
  e.evento = "ALU a " + dest;
  return "F1";
}

// ES: EX de LD: sub 1 dirección al MAR, sub 2 lectura (MMU + L1D), sub 3 MDR al registro.
// EN: EX of LD: sub 1 address to MAR, sub 2 read (MMU + L1D), sub 3 MDR to the register.
function simExLD(e) {
  var d = e.dec;
  if (e.sub === 1) {
    simPoner(e, { En_IR: 1, Ld_MAR: 1 });
    if (!simEmitir(e, "dirInt", [{ nombre: "IR", valor: d.addr & 0x1FF }])) return "ERROR";
    simCargarBuf(e, "MAR");
    e.mar = d.addr & 0x1FF;
    e.evento = "LD direccion";
    e.sub = 2;
    return "EX";
  }
  if (e.sub === 2) {
    var acc = simAccesoOFallo(e, e.mar, false, "D", "EX");
    if (typeof acc === "string") return acc;
    if (!acc) return "ERROR";
    var byte = simCacheLeer(e, acc.pa, "D");
    simPoner(e, { Mem_R: 1, En_MAR: 1, Ld_MDR: 1 });
    if (!simEmitir(e, "dirExt", [{ nombre: "MAR", valor: acc.pa }])) return "ERROR";
    if (!simEmitir(e, "datExt", [{ nombre: "RAM", valor: byte }])) return "ERROR";
    simCargarBuf(e, "MDR");
    e.mdr = byte & 255;
    simMarcarAcceso(e, acc.vpn, false);
    e.evento = "LD dato " + e.cacheNota;
    e.sub = 3;
    return "EX";
  }
  var dest = simNombreReg(d.reg);
  simPoner(e, { En_MDR: 1 });
  e.senales["Ld_" + dest] = 1;
  if (!simEmitir(e, "datInt", [{ nombre: "MDR", valor: e.mdr & 255 }])) return "ERROR";
  simCargarBuf(e, dest);
  simEscribirReg(e, d.reg, e.mdr);
  e.evento = "LD " + dest;
  return "F1";
}

// ES: EX de ST: sub 1 dirección al MAR, sub 2 registro al MDR, sub 3 escritura (MMU + write-through).
// EN: EX of ST: sub 1 address to MAR, sub 2 register to MDR, sub 3 write (MMU + write-through).
function simExST(e) {
  var d = e.dec;
  if (e.sub === 1) {
    simPoner(e, { En_IR: 1, Ld_MAR: 1 });
    if (!simEmitir(e, "dirInt", [{ nombre: "IR", valor: d.addr & 0x1FF }])) return "ERROR";
    simCargarBuf(e, "MAR");
    e.mar = d.addr & 0x1FF;
    e.evento = "ST direccion";
    e.sub = 2;
    return "EX";
  }
  if (e.sub === 2) {
    var valor = simLeerReg(e, d.reg);
    var nombre = simNombreReg(d.reg);
    e.senales["En_" + nombre] = 1;
    simPoner(e, { Ld_MDR: 1 });
    if (!simEmitir(e, "datInt", [{ nombre: nombre, valor: valor }])) return "ERROR";
    simCargarBuf(e, "MDR");
    e.mdr = valor & 255;
    e.evento = "ST " + nombre + " a MDR";
    e.sub = 3;
    return "EX";
  }
  var acc = simAccesoOFallo(e, e.mar, true, "D", "EX");
  if (typeof acc === "string") return acc;
  if (!acc) return "ERROR";
  simPoner(e, { Mem_W: 1, En_MAR: 1, En_MDR: 1 });
  if (!simEmitir(e, "dirExt", [{ nombre: "MAR", valor: acc.pa }])) return "ERROR";
  if (!simEmitir(e, "datExt", [{ nombre: "MDR", valor: e.mdr & 255 }])) return "ERROR";
  simCacheEscribir(e, acc.pa, e.mdr);
  simMarcarAcceso(e, acc.vpn, true);
  e.evento = "ST RAM " + e.cacheNota;
  return "F1";
}

// #93: direccionamiento indirecto. EA = (a8 << 8) | BX: [BX] cubre 000H-0FFH
// y [BX+100H] cubre 100H-1FFH (BX es de 8 bits). Primer micro-paso: BX (por
// el bus interno de direcciones) a MAR; el resto es igual que LD / ST, con
// la misma MMU, caché y regla de la ventana de E/S.
// EN: #93: indirect addressing. EA = (a8 << 8) | BX: [BX] covers 000H-0FFH and
//    [BX+100H] covers 100H-1FFH (BX is 8 bits). First micro-step: BX (over the internal
//    address bus) to MAR; the rest is the same as LD / ST, with the same MMU, cache
//    and I/O window rule.
function simDirBX_(e) {
  return (((e.dec.a8 & 1) << 8) | (e.bx & 255)) & 0x1FF;
}

function simExIndBX_(e, texto) {
  var ea = simDirBX_(e);
  simPoner(e, { En_BX: 1, Ld_MAR: 1 });
  if (!simEmitir(e, "dirInt", [{ nombre: "BX", valor: ea }])) return "ERROR";
  simCargarBuf(e, "MAR");
  e.mar = ea;
  e.evento = texto + " [BX] direccion " + simHex(ea, 3) + "H";
  e.sub = 2;
  return "EX";
}

// ES: MOV reg, [BX]: sub 1 calcula la dirección efectiva; luego igual que LD.
// EN: MOV reg, [BX]: sub 1 computes the effective address; then the same as LD.
function simExMovLX(e) {
  if (e.sub === 1) return simExIndBX_(e, "LD");
  return simExLD(e);
}

// ES: MOV [BX], reg: sub 1 calcula la dirección efectiva; luego igual que ST.
// EN: MOV [BX], reg: sub 1 computes the effective address; then the same as ST.
function simExMovSX(e) {
  if (e.sub === 1) return simExIndBX_(e, "ST");
  return simExST(e);
}

// ES: EX de JMP, JZ, JNZ y JC: evalúa la condición y carga PC; rechaza saltos a la ventana de E/S.
// EN: EX of JMP, JZ, JNZ and JC: evaluates the condition and loads PC; rejects jumps into the I/O window.
function simExSalto(e) {
  var d = e.dec;
  var toma = d.nombre === "JMP" ||
    (d.nombre === "JZ" && e.zf === 1) ||
    (d.nombre === "JNZ" && e.zf === 0) ||
    (d.nombre === "JC" && e.cf === 1);
  if (!toma) {
    e.evento = d.nombre + " no tomado";
    return "F1";
  }
  if ((d.addr & 0x1FF) >= 0x1E0) {
    e.error = "Salto dentro de la ventana de E/S.";
    e.faseError = 1;
    return "ERROR";
  }
  simPoner(e, { En_IR: 1, Ld_PC: 1 });
  if (!simEmitir(e, "dirInt", [{ nombre: "IR", valor: d.addr & 0x1FF }])) return "ERROR";
  simCargarBuf(e, "PC");
  e.pc = d.addr & 0x1FF;
  e.evento = d.nombre + " tomado";
  return "F1";
}

// ES: EX de IN: sub 1 apunta al byte de la cola KBD; sub 2 lo lee por el puerto de E/S (IO = 1, sin caché).
// EN: EX of IN: sub 1 points at the KBD queue byte; sub 2 reads it through the I/O port (IO = 1, no cache).
function simExIN(e) {
  var d = e.dec;
  if (e.sub === 1) {
    var va = 0x1F0 + (e.kbdHead & 7);
    simPoner(e, { Ld_MAR: 1, IO: 1 });
    if (!simEmitir(e, "dirInt", [{ nombre: "KBD", valor: va }])) return "ERROR";
    simCargarBuf(e, "MAR");
    e.mar = va;
    e.evento = "IN puntero de cola";
    e.sub = 2;
    return "EX";
  }
  var vacia = e.kbdCount <= 0;
  // #92: dirección de puerto (IO = 1), no una PA de RAM.
  // EN: #92: port address (IO = 1), not a RAM PA.
  var pa = 0xF0 + (e.kbdHead & 7);
  var dest = simNombreReg(d.reg);
  if (vacia) {
    // #94: cola vacía = estado de espera. No se escribe 00H ni avanza el PC;
    // la CPU se queda en EX (sub 2) hasta que haya una tecla en KBD.
    // EN: #94: empty queue = wait state. 00H is not written and PC does not advance;
    //    the CPU stays in EX (sub 2) until a key arrives in KBD.
    e.espera = 1;
    e.ultimaVA = e.mar & 0x1FF;
    e.ultimaPA = "";
    simPoner(e, { IO: 1, En_MAR: 1 });
    if (!simEmitir(e, "dirExt", [{ nombre: "MAR", valor: pa }])) return "ERROR";
    e.evento = "IN espera tecla: cola KBD vacía (" + dest + " sin cambios)";
    e.banner = "ESPERANDO TECLA";
    return "EX";
  }
  e.espera = 0;
  if (e.banner === "ESPERANDO TECLA") e.banner = "";
  var byte = simKbdByte(e, e.kbdHead);
  e.ultimaVA = e.mar & 0x1FF;
  e.ultimaPA = "";
  e.cacheNota = "BYPASS";
  simPoner(e, { IO: 1, Mem_R: 1, En_KBD: 1, En_MAR: 1 });
  e.senales["Ld_" + dest] = 1;
  simPoner(e, { Ld_MDR: 1 });
  if (!simEmitir(e, "dirExt", [{ nombre: "MAR", valor: pa }])) return "ERROR";
  if (!simEmitir(e, "datExt", [{ nombre: "KBD", valor: byte }])) return "ERROR";
  if (!simEmitir(e, "datInt", [{ nombre: "KBD", valor: byte }])) return "ERROR";
  simEsBytes_(e)[e.kbdHead & 7] = 0;
  e.kbdHead = (e.kbdHead + 1) & 7;
  e.kbdCount--;
  simCargarBuf(e, dest);
  simCargarBuf(e, "MDR");
  e.mdr = byte & 255;
  simEscribirReg(e, d.reg, byte);
  simMarcarAcceso(e, 15, false);
  e.evento = "IN " + dest;
  return "F1";
}

// ES: EX de OUT: sub 1 registro al MDR; sub 2 escribe en la celda de la LCD (IO = 1, sin caché).
// EN: EX of OUT: sub 1 register to MDR; sub 2 writes to the LCD cell (IO = 1, no cache).
function simExOUT(e) {
  var d = e.dec;
  if (e.sub === 1) {
    var valor = simLeerReg(e, d.reg);
    var nombre = simNombreReg(d.reg);
    e.senales["En_" + nombre] = 1;
    simPoner(e, { Ld_MDR: 1 });
    if (!simEmitir(e, "datInt", [{ nombre: nombre, valor: valor }])) return "ERROR";
    simCargarBuf(e, "MDR");
    e.mdr = valor & 255;
    e.evento = "OUT " + nombre + " a MDR";
    e.sub = 2;
    return "EX";
  }
  if (e.lcdCursor >= 8) {
    e.evento = "LCD llena";
    e.banner = "LCD llena";
    return "F1";
  }
  var va = 0x1F8 + e.lcdCursor;
  var pa = 0xF8 + e.lcdCursor;
  e.ultimaVA = va;
  e.ultimaPA = "";
  e.cacheNota = "BYPASS";
  simPoner(e, { IO: 1, Mem_W: 1, En_MDR: 1, En_MAR: 1, Ld_LCD: 1, Ld_MAR: 1 });
  if (!simEmitir(e, "dirInt", [{ nombre: "LCD", valor: va }])) return "ERROR";
  if (!simEmitir(e, "dirExt", [{ nombre: "MAR", valor: pa }])) return "ERROR";
  if (!simEmitir(e, "datExt", [{ nombre: "MDR", valor: e.mdr & 255 }])) return "ERROR";
  simEsBytes_(e)[8 + e.lcdCursor] = e.mdr & 255;
  e.lcdCursor++;
  simCargarBuf(e, "MAR");
  simCargarBuf(e, "LCD");
  e.mar = va;
  simMarcarAcceso(e, 15, false);
  e.evento = "OUT LCD";
  return "F1";
}

// ES: Despacha la fase EX según la instrucción decodificada.
// EN: Dispatches the EX phase according to the decoded instruction.
function simPasoEX(e) {
  if (!e.dec || !e.dec.nombre) e.dec = simConstruirDec(e);
  var n = e.dec ? e.dec.nombre : "";
  if (n === "NOP") { e.evento = "NOP"; return "F1"; }
  if (n === "HLT") { e.evento = "HLT"; return "HALT"; }
  if (n === "LD") return simExLD(e);
  if (n === "MOV_LX") return simExMovLX(e);
  if (n === "MOV_SX") return simExMovSX(e);
  if (n === "ST") return simExST(e);
  if (n === "JMP" || n === "JZ" || n === "JNZ" || n === "JC") return simExSalto(e);
  if (n === "IN") return simExIN(e);
  if (n === "OUT") return simExOUT(e);
  return simExAlu(e);
}

// ES: Agrega una fila a la traza (limitada a SIM_TRAZA_MAX filas).
// EN: Appends a row to the trace (capped at SIM_TRAZA_MAX rows).
function simAnotar(e, etiqueta) {
  var fila = [
    e.trace.length + 1, etiqueta, e.pc, e.ir, e.mar, e.mdr,
    e.ax, e.bx, e.cx, e.dx, e.zf, e.cf, e.sf, e.palabra,
    e.ultimaVA, e.ultimaPA,
    String(etiqueta).indexOf("PF") === 0 ? "Si" : "No",
    e.cacheNota, e.evento
  ];
  e.trace.push(fila);
  if (e.trace.length > SIM_TRAZA_MAX) e.trace.shift();
}

// ES: Dada la última fase completada, devuelve la siguiente (para reanudar tras una pausa).
// EN: Given the last completed phase, returns the next one (used to resume after a pause).
function simFaseTras_(hecha, e) {
  if (hecha === "F1") return "F2";
  if (hecha === "F2") return "F3";
  if (hecha === "F3") return "F4";
  if (hecha === "F4") return "F5";
  if (hecha === "F5") return "F6";
  if (hecha === "F6") return "DECODE";
  if (hecha === "DECODE") return "EX";
  if (hecha === "PF2") return "PF3";
  if (hecha === "PF3") return "PF4";
  if (hecha === "PF1") {
    if (!e.pf || typeof e.pf.vpn !== "number" || typeof e.pf.dirty === "undefined") return "";
    return e.pf.dirty ? "PF2" : "PF3";
  }
  if (hecha === "PF4") {
    if (e.reanudar === "F2" || e.reanudar === "F5" || e.reanudar === "EX") return e.reanudar;
  }
  return "";
}

// ES: Si la CPU está en STOP, busca en la traza la fase siguiente; si no se puede, no modifica la CPU.
// EN: If the CPU is in STOP, finds the next phase from the trace; if impossible, leaves the CPU untouched.
function simRecuperarFasePausa_(e) {
  if (e.fase !== "STOP") return { ok: true, fase: e.fase };
  var i = e.trace.length - 1;
  var hecha = "";
  while (i >= 0) {
    var et = String(e.trace[i][1] || "");
    if (et !== "STOP" && et !== "PAUSA") { hecha = et; break; }
    i--;
  }
  var siguiente = simFaseTras_(hecha, e);
  if (!siguiente) {
    return {
      ok: false,
      error: "Pausa antigua sin microfase recuperable. Última completada: " + (hecha || "ninguna") + ". El CPU no se modificó. Cargar de cero solo si quiere reiniciar la prueba."
    };
  }
  e.fase = siguiente;
  e.evento = "Reanuda en " + siguiente;
  return { ok: true, fase: siguiente };
}

// ES: Ejecuta un micro-paso: elige la función de la fase, la publica en la traza y avanza la fase.
// EN: Runs one micro-step: picks the phase function, logs it to the trace and advances the phase.
function simMicroPaso(e) {
  if (e.fase === "HALT" || e.fase === "ERROR") return e;
  if (e.fase === "STOP") {
    var rec = simRecuperarFasePausa_(e);
    if (!rec.ok) {
      e.evento = rec.error;
      return e;
    }
  }
  simPrepararPaso(e);
  var etiqueta = e.fase;
  var fn = null;
  if (etiqueta === "F1") fn = simPasoF1;
  else if (etiqueta === "F2") fn = simPasoF2;
  else if (etiqueta === "F3") fn = simPasoF3;
  else if (etiqueta === "F4") fn = simPasoF4;
  else if (etiqueta === "F5") fn = simPasoF5;
  else if (etiqueta === "F6") fn = simPasoF6;
  else if (etiqueta === "DECODE") fn = simPasoDECODE;
  else if (etiqueta === "EX") fn = simPasoEX;
  else if (etiqueta === "PF2") fn = simPasoPF2;
  else if (etiqueta === "PF3") fn = simPasoPF3;
  else if (etiqueta === "PF4") fn = simPasoPF4;
  if (!fn) {
    e.error = "Fase desconocida " + etiqueta;
    e.fase = "ERROR";
    simPulso(e);
    simAnotar(e, etiqueta);
    simRegistrarVista_(e, etiqueta);
    return e;
  }
  var siguiente = fn(e);
  if (e.faseError || siguiente === "ERROR") {
    e.fase = "ERROR";
    if (!e.evento) e.evento = e.error;
    simPulso(e);
    simAnotar(e, e.reclasificar || etiqueta);
    simRegistrarVista_(e, e.reclasificar || etiqueta);
    return e;
  }
  simPulso(e);
  simAnotar(e, e.reclasificar || etiqueta);
  simRegistrarVista_(e, e.reclasificar || etiqueta);
  e.fase = siguiente;
  e.pasos++;
  return e;
}

// ES: Run: encadena micro-pasos hasta HALT, ERROR, STOP, espera de tecla o tope de pasos/tiempo.
// EN: Run: chains micro-steps until HALT, ERROR, STOP, key wait, or the step/time limit.
function simCorrer(e, opts) {
  opts = opts || {};
  var maxP = typeof opts.maxPasos === "number" ? opts.maxPasos : 400;
  var maxMs = typeof opts.maxMs === "number" ? opts.maxMs : 20000;
  var ahora = opts.ahora || function () { return 0; };
  var t0 = ahora();
  var n = 0;
  while (n < maxP) {
    if (ahora() - t0 >= maxMs) {
      e.evento = "TOPE_TIEMPO";
      break;
    }
    if (e.stop && e.fase !== "STOP") break;
    if (e.fase === "HALT" || e.fase === "ERROR") break;
    if (simEsperandoTecla(e)) {
      e.evento = "ESPERA_TECLA";
      break;
    }
    simMicroPaso(e);
    n++;
    if (opts.cada) opts.cada(e, n);
    if (e.fase === "HALT" || e.fase === "ERROR" || e.fase === "STOP") break;
  }
  e.corridos = n;
  if (n >= maxP && e.fase !== "HALT" && e.fase !== "ERROR" && e.fase !== "STOP") {
    if (!e.evento) e.evento = "TOPE_PASOS";
  }
  return e;
}

// IN pendiente y la cola sigue vacía: no tiene sentido dar otro micro-paso.
function simEsperandoTecla(e) {
  return e.espera && e.fase === "EX" && e.kbdCount <= 0 ? true : false;
}

// ES: Reinicia la CPU conservando swap, programa y política de reemplazo.
// EN: Resets the CPU keeping swap, program and replacement policy.
function simReset(e) {
  var gen = (Number(e.visGen) || 0) + 1;
  var swap = e.swap.slice();
  var programa = e.programa;
  var politica = e.politica || "FIFO";
  var nuevo = simEstadoInicial();
  nuevo.swap = swap;
  nuevo.programa = programa;
  nuevo.politica = politica;
  nuevo.visGen = gen;
  simReemplazarEstado(e, nuevo);
  return e;
}

// ES: Prueba de contención: AX y BX sobre el bus de datos interno; debe dar error y no tocar MDR.
// EN: Contention test: AX and BX on the internal data bus; it must error and leave MDR untouched.
function simContencion(e) {
  var antes = e.mdr;
  simPrepararPaso(e);
  var ok = simEmitir(e, "datInt", [
    { nombre: "AX", valor: 1 },
    { nombre: "BX", valor: 2 }
  ]);
  if (!ok) e.mdr = antes;
  return { ok: ok, mdr: e.mdr, error: e.error };
}
