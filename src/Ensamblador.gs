// Ensamblador.gs — una sola copia del catálogo, ISA fija de 2 bytes.
// Byte 0 = opcode[4:0] en bits 7:3, registro en bits 2:1, A8 en bit 0.
// Byte 1 = inmediato, dirección baja o registro fuente.
// LD, ST, saltos y DB rechazan la VPN 15 (1E0H-1FFH).
// EN: Ensamblador.gs — a single copy of the catalog, fixed 2-byte ISA.
//    Byte 0 = opcode[4:0] in bits 7:3, register in bits 2:1, A8 in bit 0.
//    Byte 1 = immediate, low address or source register.
//    LD, ST, jumps and DB reject VPN 15 (1E0H-1FFH).

var SIM_OPCOD = {
  NOP: 0, HLT: 1, MOV_I: 2, MOV_R: 3, LD: 4, ST: 5,
  ADD_I: 6, ADD_R: 7, SUB_I: 8, SUB_R: 9, AND_I: 10, AND_R: 11,
  OR_I: 12, OR_R: 13, CMP_I: 14, CMP_R: 15, INC: 16, DEC: 17,
  JMP: 18, JZ: 19, JNZ: 20, JC: 21, IN: 22, OUT: 23,
  // #93: direccionamiento indirecto por BX (opcodes libres 24 y 25).
  // EN: #93: indirect addressing through BX (free opcodes 24 and 25).
  MOV_LX: 24, MOV_SX: 25
};

// ES: Empaqueta una instrucción en 2 bytes: byte 0 = opcode(5) | registro(2) | A8(1); byte 1 = operando.
// EN: Packs an instruction into 2 bytes: byte 0 = opcode(5) | register(2) | A8(1); byte 1 = operand.
function simEmpaquetar(op, reg, a8, b1) {
  var b0 = ((op & 31) << 3) | ((reg & 3) << 1) | (a8 & 1);
  return [b0 & 255, b1 & 255];
}

// ES: Lee un número: decimal, 0x.., ..H (hex) o ..B (binario). Devuelve NaN si no lo es (registros y KBD/LCD incluidos).
// EN: Parses a number: decimal, 0x.., ..H (hex) or ..B (binary). Returns NaN if it is not one (registers and KBD/LCD included).
function simParseNumero(texto) {
  var t = String(texto || "").trim().toUpperCase();
  if (!t) return NaN;
  if (t === "AX" || t === "BX" || t === "CX" || t === "DX" || t === "KBD" || t === "LCD") return NaN;
  if (/^[0-9A-F]+H$/.test(t)) return parseInt(t.slice(0, -1), 16);
  if (/^[01]+B$/.test(t)) return parseInt(t.slice(0, -1), 2);
  if (/^0X[0-9A-F]+$/.test(t)) return parseInt(t.slice(2), 16);
  if (/^[0-9]+$/.test(t)) return parseInt(t, 10);
  return NaN;
}

// ES: Divide una línea en etiqueta, mnemónico y operandos; ignora comentarios con ; o //.
// EN: Splits a line into label, mnemonic and operands; ignores comments starting with ; or //.
function simParseLinea(raw) {
  var texto = String(raw === null || typeof raw === "undefined" ? "" : raw);
  var corte = texto.split(";")[0].split("//")[0].trim();
  if (!corte) return { vacia: 1, etiqueta: "", mnemonico: "", resto: "" };
  var etiqueta = "";
  var m = corte.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
  if (m) {
    etiqueta = m[1].toUpperCase();
    corte = (m[2] || "").trim();
  }
  if (!corte) return { vacia: 0, etiqueta: etiqueta, mnemonico: "", resto: "" };
  var partes = corte.split(/\s+/);
  var mn = (partes[0] || "").toUpperCase();
  var resto = corte.substring(partes[0].length).trim();
  return { vacia: 0, etiqueta: etiqueta, mnemonico: mn, resto: resto };
}

// ES: Separa los operandos por comas.
// EN: Splits the operands by commas.
function simPartirOperandos(resto) {
  if (!resto) return [];
  if (resto.indexOf(",") < 0) return [resto.trim()];
  var trozos = resto.split(",");
  var out = [];
  var i;
  for (i = 0; i < trozos.length; i++) {
    var t = trozos[i].trim();
    if (t) out.push(t);
  }
  return out;
}

// ES: Quita corchetes y espacios y pasa a mayúsculas.
// EN: Strips brackets and spaces and upper-cases.
function simLimpiarToken(tok) {
  return String(tok || "").replace(/[\[\]]/g, "").trim().toUpperCase();
}

// ES: Catálogo de programas de ejemplo (P1…): una sola copia, en texto ensamblador.
// EN: Catalog of sample programs (P1…): a single copy, as assembly text.
function simCatalogo() {
  return [
    {
      id: "P1",
      nombre: "Aritmetica AX BX CX DX",
      lineas: [
        "; P1. AX = BX * CX por sumas. DX conserva BX.",
        "MOV AX, 00H",
        "MOV BX, 04H",
        "MOV CX, 03H",
        "MOV DX, BX",
        "loop:",
        "ADD AX, DX",
        "DEC CX",
        "JNZ loop",
        "HLT"
      ]
    },
    {
      id: "P2",
      nombre: "Eco teclado LCD",
      lineas: [
        "; P2. Ocho IN/OUT con la memoria virtual encendida.",
        "; La cola vacia entrega 00H y no mueve la cabeza.",
        "MOV CX, 08H",
        "echo:",
        "IN AX, [KBD]",
        "OUT [LCD], AX",
        "DEC CX",
        "JNZ echo",
        "HLT"
      ]
    },
    {
      id: "P3",
      nombre: "Accesos dispersos",
      lineas: [
        "; P3. Nueve paginas distintas sin usar la VPN 15.",
        "; Los 8 marcos (0-7) son paginables; la E/S no ocupa marco.",
        "; Con 9 paginas y 8 marcos, FIFO llega a desalojar el codigo.",
        "LD AX, [40H]",
        "LD BX, [A0H]",
        "ADD AX, BX",
        "ST [120H], AX",
        "ST [1C0H], BX",
        "LD CX, [60H]",
        "ST [E0H], CX",
        "LD DX, [160H]",
        "ST [180H], DX",
        "LD AX, [80H]",
        "HLT",
        "ORG 40H",
        "DB 01H",
        "ORG 60H",
        "DB 03H",
        "ORG 80H",
        "DB 0AH",
        "ORG A0H",
        "DB 02H",
        "ORG E0H",
        "DB 05H",
        "ORG 120H",
        "DB 06H",
        "ORG 160H",
        "DB 04H",
        "ORG 180H",
        "DB 09H",
        "ORG 1C0H",
        "DB 07H"
      ]
    }
  ];
}

// ES: Busca un programa del catálogo por id o por nombre.
// EN: Looks up a catalog program by id or name.
function simBuscarPrograma(id) {
  var cat = simCatalogo();
  var i;
  var clave = String(id || "").trim().toUpperCase();
  for (i = 0; i < cat.length; i++) {
    if (cat[i].id === clave || cat[i].nombre.toUpperCase() === clave) return cat[i];
  }
  return null;
}

// ES: Resuelve un operando: número o etiqueta; en la primera pasada una etiqueta pendiente vale 0.
// EN: Resolves an operand: number or label; in the first pass a pending label is 0.
function simResolverNumero(token, simbolos, linea, errores, permitirPendiente) {
  var limpio = simLimpiarToken(token);
  var n = simParseNumero(limpio);
  if (!isNaN(n)) return n;
  if (/^[A-Z_][A-Z0-9_]*$/.test(limpio)) {
    if (simbolos && Object.prototype.hasOwnProperty.call(simbolos, limpio)) return simbolos[limpio];
    if (permitirPendiente) return 0;
    errores.push("Linea " + linea + ": etiqueta no encontrada '" + limpio + "'");
    return 0;
  }
  errores.push("Linea " + linea + ": operando invalido '" + String(token).trim() + "'");
  return 0;
}

// ES: Rechaza direcciones de la VPN 15 (1E0H-1FFH): son E/S y se usan con IN y OUT.
// EN: Rejects VPN 15 addresses (1E0H-1FFH): they are I/O and must use IN and OUT.
function simVentanaES(dir, linea, errores) {
  if ((dir & 0x1FF) >= 0x1E0) {
    errores.push("Linea " + linea + ": la VPN 15 (1E0H-1FFH) es E/S. Use IN u OUT.");
    return true;
  }
  return false;
}

// ES: Codifica una instrucción (mnemónico + operandos) en 2 bytes y acumula errores con su número de línea.
// EN: Encodes one instruction (mnemonic + operands) into 2 bytes and collects errors with their line number.
function simEmitirInstr(mn, ops, simbolos, linea, errores, pendiente) {
  var reg = 0;
  var a8 = 0;
  var b1 = 0;
  var op = -1;
  function regDe(tok) {
    var i = simIndiceReg(simLimpiarToken(tok));
    if (i < 0) errores.push("Linea " + linea + ": registro invalido '" + String(tok || "").trim() + "' (se esperaba AX, BX, CX o DX)");
    return i < 0 ? 0 : i;
  }
  // Direcciones: 9 bits. Antes se enmascaraban con & 1FFH sin aviso.
  // EN: Addresses: 9 bits. They used to be masked with & 1FFH without warning.
  function dirDe(tok) {
    var d = simResolverNumero(tok || "0", simbolos, linea, errores, pendiente);
    if (d < 0 || d > 0x1FF) {
      errores.push("Linea " + linea + ": direccion " + simHex(d, 3) + "H fuera de rango (000H-1FFH)");
      return 0;
    }
    return d & 0x1FF;
  }
  // #93: operando [BX] o [BX+100H]. Devuelve null si no es un operando
  // indirecto por BX; si lo es, { a8 } (bit alto de la dirección efectiva).
  // EN: #93: operand [BX] or [BX+100H]. Returns null if it is not a BX-indirect operand;
  //    otherwise { a8 } (high bit of the effective address).
  function indirectoBX(tok) {
    var crudo = String(tok || "").trim();
    if (crudo.charAt(0) !== "[") return null;
    var dentro = simLimpiarToken(crudo).replace(/\s+/g, "");
    if (dentro.indexOf("BX") !== 0) {
      if (/^(AX|CX|DX)/.test(dentro)) {
        errores.push("Linea " + linea + ": solo BX sirve de base: use [BX] o [BX+100H], no '" + crudo + "'");
        return { a8: 0, malo: 1 };
      }
      return null;
    }
    if (dentro === "BX") return { a8: 0 };
    if (/^BX\+(100H|256|0X100)$/.test(dentro)) return { a8: 1 };
    errores.push("Linea " + linea + ": operando indirecto invalido '" + crudo + "' (use [BX] o [BX+100H])");
    return { a8: 0, malo: 1 };
  }
  if ((mn === "MOV" || mn === "LD" || mn === "ST") && ops.length === 2 && (indirectoBX(ops[0]) || indirectoBX(ops[1]))) {
    var fuenteInd = indirectoBX(ops[1]);
    var destinoInd = indirectoBX(ops[0]);
    // indirectoBX se llamó dos veces arriba: quitar los errores repetidos.
    // EN: indirectoBX was called twice above: drop the repeated errors.
    var vistos = {};
    var k;
    var unicos = [];
    for (k = 0; k < errores.length; k++) if (!vistos[errores[k]]) { vistos[errores[k]] = 1; unicos.push(errores[k]); }
    errores.length = 0;
    for (k = 0; k < unicos.length; k++) errores.push(unicos[k]);
    if (fuenteInd && destinoInd) {
      errores.push("Linea " + linea + ": " + mn + " no admite memoria a memoria");
      return null;
    }
    if (fuenteInd) {
      if (mn === "ST") errores.push("Linea " + linea + ": la forma es ST [BX], reg");
      reg = regDe(ops[0] || "");
      a8 = fuenteInd.a8;
      op = SIM_OPCOD.MOV_LX;
    } else {
      if (mn === "LD") errores.push("Linea " + linea + ": la forma es LD reg, [BX]");
      reg = regDe(ops[1] || "");
      a8 = destinoInd.a8;
      op = SIM_OPCOD.MOV_SX;
    }
    return simEmpaquetar(op, reg, a8, 0);
  }
  if (mn === "NOP" || mn === "HLT") {
    op = SIM_OPCOD[mn];
  } else if (mn === "INC" || mn === "DEC") {
    if (ops.length !== 1) errores.push("Linea " + linea + ": " + mn + " pide un registro");
    reg = regDe(ops[0] || "");
    op = SIM_OPCOD[mn];
  } else if (mn === "JMP" || mn === "JZ" || mn === "JNZ" || mn === "JC") {
    if (ops.length !== 1) errores.push("Linea " + linea + ": " + mn + " pide una direccion");
    var dirJ = dirDe(ops[0]);
    simVentanaES(dirJ, linea, errores);
    reg = 0;
    a8 = (dirJ >> 8) & 1;
    b1 = dirJ & 255;
    op = SIM_OPCOD[mn];
  } else if (mn === "IN") {
    if (ops.length !== 2 || simLimpiarToken(ops[1]) !== "KBD") {
      errores.push("Linea " + linea + ": la forma es IN reg, [KBD]");
    }
    reg = regDe(ops[0] || "");
    op = SIM_OPCOD.IN;
  } else if (mn === "OUT") {
    if (ops.length !== 2 || simLimpiarToken(ops[0]) !== "LCD") {
      errores.push("Linea " + linea + ": la forma es OUT [LCD], reg");
    }
    reg = regDe(ops[1] || "");
    op = SIM_OPCOD.OUT;
  } else if (mn === "LD") {
    if (ops.length !== 2) errores.push("Linea " + linea + ": LD reg, [dir]");
    reg = regDe(ops[0] || "");
    var dirL = dirDe(ops[1]);
    simVentanaES(dirL, linea, errores);
    a8 = (dirL >> 8) & 1;
    b1 = dirL & 255;
    op = SIM_OPCOD.LD;
  } else if (mn === "ST") {
    if (ops.length !== 2) errores.push("Linea " + linea + ": ST [dir], reg");
    reg = regDe(ops[1] || "");
    var dirS = dirDe(ops[0]);
    simVentanaES(dirS, linea, errores);
    a8 = (dirS >> 8) & 1;
    b1 = dirS & 255;
    op = SIM_OPCOD.ST;
  } else if (mn === "MOV" || mn === "ADD" || mn === "SUB" || mn === "AND" || mn === "OR" || mn === "CMP") {
    if (ops.length !== 2) errores.push("Linea " + linea + ": " + mn + " pide destino y origen");
    reg = regDe(ops[0] || "");
    var origen = simLimpiarToken(ops[1] || "");
    if (simIndiceReg(origen) >= 0) {
      b1 = simIndiceReg(origen);
      op = SIM_OPCOD[mn + "_R"];
    } else {
      var imm = simResolverNumero(ops[1] || "0", simbolos, linea, errores, pendiente);
      if (imm < 0 || imm > 255) errores.push("Linea " + linea + ": inmediato " + (imm >= 0 ? simHex(imm, 2) + "H (" + imm + ")" : imm) + " fuera de rango (00H-FFH)");
      b1 = imm & 255;
      op = SIM_OPCOD[mn + "_I"];
    }
  } else if (mn) {
    errores.push("Linea " + linea + ": mnemonico desconocido '" + mn + "'");
    return null;
  } else return null;
  if (op < 0) return null;
  return simEmpaquetar(op, reg, a8, b1);
}

// ES: Ensamblador de dos pasadas. Pasada 1: etiquetas y direcciones (ORG, DB). Pasada 2: genera la imagen de 512 B y el listado.
// EN: Two-pass assembler. Pass 1: labels and addresses (ORG, DB). Pass 2: builds the 512 B image and the listing.
function simEnsamblar(texto) {
  var lineas = String(texto || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  var errores = [];
  var simbolos = {};
  var pc = 0;
  var i;
  for (i = 0; i < lineas.length; i++) {
    var p = simParseLinea(lineas[i]);
    var nro = i + 1;
    if (p.etiqueta) {
      if (Object.prototype.hasOwnProperty.call(simbolos, p.etiqueta)) errores.push("Linea " + nro + ": etiqueta repetida");
      else simbolos[p.etiqueta] = pc;
    }
    if (p.vacia || !p.mnemonico) continue;
    if (p.mnemonico === "ORG") {
      var dest = simParseNumero(simLimpiarToken(simPartirOperandos(p.resto)[0] || ""));
      if (isNaN(dest) || dest < 0 || dest > 0x1FF) errores.push("Linea " + nro + ": ORG invalido");
      else pc = dest & 0x1FF;
      continue;
    }
    if (p.mnemonico === "DB") {
      var bytes = simEmitirDb(p.resto, nro, errores);
      pc = (pc + bytes.length) & 0x3FF;
      if (pc > 0x1FF) errores.push("Linea " + nro + ": el programa pasa de 1FFH");
      continue;
    }
    pc = (pc + 2) & 0x3FF;
    if (pc > 0x1FF && pc !== 0) errores.push("Linea " + nro + ": instruccion fuera del espacio virtual");
  }
  // ES: Pasada 2: emite los bytes en la imagen de 512 B y arma el listado.
  // EN: Pass 2: emit bytes into the 512 B image and build the listing.
  var imagen = simCeros(512);
  var listado = [];
  pc = 0;
  for (i = 0; i < lineas.length; i++) {
    var q = simParseLinea(lineas[i]);
    var num = i + 1;
    if (q.vacia || !q.mnemonico) continue;
    if (q.mnemonico === "ORG") {
      pc = simParseNumero(simLimpiarToken(simPartirOperandos(q.resto)[0] || "")) & 0x1FF;
      continue;
    }
    if (q.mnemonico === "DB") {
      var datos = simEmitirDb(q.resto, num, errores);
      var k;
      for (k = 0; k < datos.length; k++) {
        if (pc >= 0x1E0 && pc <= 0x1FF) errores.push("Linea " + num + ": DB dentro de la VPN 15");
        if (pc <= 0x1FF) imagen[pc] = datos[k] & 255;
        listado.push({ linea: num, va: pc, bytes: [datos[k] & 255], texto: lineas[i].trim() });
        pc++;
      }
      continue;
    }
    var ops = simPartirOperandos(q.resto);
    var antes = errores.length;
    var par = simEmitirInstr(q.mnemonico, ops, simbolos, num, errores, false);
    if (par && pc <= 0x1FE) {
      imagen[pc] = par[0];
      imagen[pc + 1] = par[1];
      listado.push({ linea: num, va: pc, bytes: par.slice(), texto: lineas[i].trim() });
    } else if (errores.length === antes) {
      errores.push("Linea " + num + ": no cabe la instruccion");
    }
    pc += 2;
  }
  var vistos = {};
  var unicos = [];
  for (i = 0; i < errores.length; i++) {
    if (!vistos[errores[i]]) { vistos[errores[i]] = 1; unicos.push(errores[i]); }
  }
  return { ok: unicos.length === 0, errores: unicos, imagen: imagen, listado: listado, simbolos: simbolos };
}

// ES: Directiva DB: lista de bytes (0-255) separados por comas.
// EN: DB directive: comma-separated list of bytes (0-255).
function simEmitirDb(resto, linea, errores) {
  var partes = String(resto || "").split(",");
  var out = [];
  var i;
  if (!resto || !String(resto).trim()) {
    errores.push("Linea " + linea + ": DB vacio");
    return out;
  }
  for (i = 0; i < partes.length; i++) {
    var n = simParseNumero(simLimpiarToken(partes[i]));
    if (isNaN(n) || n < 0 || n > 255) errores.push("Linea " + linea + ": byte DB invalido");
    else out.push(n & 255);
  }
  return out;
}

// ES: Ensambla y carga el programa en el swap de un estado nuevo (la CPU empieza en la primera instrucción).
// EN: Assembles and loads the program into the swap of a fresh state (the CPU starts at the first instruction).
function simCargarTexto(e, texto, nombre) {
  var asm = simEnsamblar(texto);
  if (!asm.ok) return { ok: false, errores: asm.errores, listado: asm.listado };
  var nuevo = simEstadoInicial();
  nuevo.politica = e.politica || "FIFO";
  nuevo.programa = nombre || "";
  var i;
  for (i = 0; i < 512; i++) nuevo.swap[i] = asm.imagen[i] & 255;
  for (i = 0; i < asm.listado.length; i++) {
    if (asm.listado[i].bytes && asm.listado[i].bytes.length === 2) {
      nuevo.pc = asm.listado[i].va & 0x1FF;
      break;
    }
  }
  simReemplazarEstado(e, nuevo);
  return { ok: true, errores: [], listado: asm.listado, programa: e.programa };
}

// ES: Carga un programa del catálogo por id.
// EN: Loads a catalog program by id.
function simCargarCatalogo(e, id) {
  var prog = simBuscarPrograma(id);
  if (!prog) return { ok: false, errores: ["Programa desconocido"], listado: [] };
  return simCargarTexto(e, prog.lineas.join("\n"), prog.id);
}
