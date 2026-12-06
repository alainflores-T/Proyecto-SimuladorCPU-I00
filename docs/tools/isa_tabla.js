"use strict";
// Genera, a partir del motor real (src/*.gs), la tabla de la ISA en
// hexadecimal y, por instrucción, las señales de cada micro-paso de EX.
// Uso: node docs/tools/isa_tabla.js [es|en]
var c = require("./_cargar.js");
var lang = process.argv[2] === "en" ? "en" : "es";

// Un ejemplo por opcode. Las direcciones de LD/ST caen en la VPN 0 (la misma
// página del código) para que no haya fallo de página dentro de EX.
var EJ = [
  [0, "NOP", "NOP"], [1, "HLT", "HLT"],
  [2, "MOV_I", "MOV CX, 05H"], [3, "MOV_R", "MOV DX, BX"],
  [4, "LD", "LD AX, [10H]"], [5, "ST", "ST [10H], BX"],
  [6, "ADD_I", "ADD AX, 03H"], [7, "ADD_R", "ADD AX, DX"],
  [8, "SUB_I", "SUB BX, 01H"], [9, "SUB_R", "SUB CX, BX"],
  [10, "AND_I", "AND AX, 0FH"], [11, "AND_R", "AND AX, BX"],
  [12, "OR_I", "OR DX, 80H"], [13, "OR_R", "OR AX, CX"],
  [14, "CMP_I", "CMP CX, 00H"], [15, "CMP_R", "CMP AX, BX"],
  [16, "INC", "INC DX"], [17, "DEC", "DEC CX"],
  [18, "JMP", "JMP 004H"], [19, "JZ", "JZ 004H"], [20, "JNZ", "JNZ 004H"], [21, "JC", "JC 004H"],
  [22, "IN", "IN AX, [KBD]"], [23, "OUT", "OUT [LCD], AX"],
  [24, "MOV_LX", "MOV AX, [BX]"], [25, "MOV_SX", "MOV [BX], CX"]
];

var EFECTO = {
  NOP: ["No hace nada.", "Does nothing."],
  HLT: ["Detiene la CPU (fase HALT).", "Halts the CPU (HALT phase)."],
  MOV_I: ["reg ← imm.", "reg ← imm."],
  MOV_R: ["reg ← reg fuente.", "reg ← source reg."],
  LD: ["reg ← MEM[dir] (9 bits, por MMU y caché).", "reg ← MEM[addr] (9 bits, via MMU and cache)."],
  ST: ["MEM[dir] ← reg.", "MEM[addr] ← reg."],
  ADD_I: ["reg ← reg + imm.", "reg ← reg + imm."],
  ADD_R: ["reg ← reg + reg fuente.", "reg ← reg + source reg."],
  SUB_I: ["reg ← reg − imm.", "reg ← reg − imm."],
  SUB_R: ["reg ← reg − reg fuente.", "reg ← reg − source reg."],
  AND_I: ["reg ← reg AND imm.", "reg ← reg AND imm."],
  AND_R: ["reg ← reg AND reg fuente.", "reg ← reg AND source reg."],
  OR_I: ["reg ← reg OR imm.", "reg ← reg OR imm."],
  OR_R: ["reg ← reg OR reg fuente.", "reg ← reg OR source reg."],
  CMP_I: ["reg − imm solo para banderas; no escribe reg.", "reg − imm for flags only; reg is not written."],
  CMP_R: ["reg − reg fuente solo para banderas; no escribe reg.", "reg − source reg for flags only; reg is not written."],
  INC: ["reg ← reg + 1.", "reg ← reg + 1."],
  DEC: ["reg ← reg − 1.", "reg ← reg − 1."],
  JMP: ["PC ← dir.", "PC ← addr."],
  JZ: ["Si ZF = 1, PC ← dir.", "If ZF = 1, PC ← addr."],
  JNZ: ["Si ZF = 0, PC ← dir.", "If ZF = 0, PC ← addr."],
  JC: ["Si CF = 1, PC ← dir.", "If CF = 1, PC ← addr."],
  IN: ["reg ← siguiente tecla de la cola KBD. Con la cola vacía espera (EX, PC y reg sin cambios).", "reg ← next key of the KBD queue. With an empty queue it waits (EX, PC and reg unchanged)."],
  OUT: ["Escribe reg en el siguiente carácter del LCD (hasta 8).", "Writes reg to the next LCD character (up to 8)."],
  MOV_LX: ["reg ← MEM[(A8 << 8) \\| BX].", "reg ← MEM[(A8 << 8) \\| BX]."],
  MOV_SX: ["MEM[(A8 << 8) \\| BX] ← reg.", "MEM[(A8 << 8) \\| BX] ← reg."]
};

var BANDERAS = {
  ADD_I: "ZF CF SF", ADD_R: "ZF CF SF", SUB_I: "ZF CF SF", SUB_R: "ZF CF SF",
  CMP_I: "ZF CF SF", CMP_R: "ZF CF SF", INC: "ZF CF SF", DEC: "ZF CF SF",
  AND_I: "ZF SF", AND_R: "ZF SF", OR_I: "ZF SF", OR_R: "ZF SF"
};

var MODO = {
  es: { impl: "implícito", imm: "inmediato", reg: "registro", dir: "directo", ind: "indirecto [BX]", port: "puerto", rel: "directo (salto)" },
  en: { impl: "implied", imm: "immediate", reg: "register", dir: "direct", ind: "indirect [BX]", port: "port", rel: "direct (jump)" }
};
function modo(n) {
  var m = MODO[lang];
  if (n === "NOP" || n === "HLT") return m.impl;
  if (n === "INC" || n === "DEC") return m.reg;
  if (/_I$/.test(n)) return m.imm;
  if (/_R$/.test(n)) return m.reg;
  if (n === "LD" || n === "ST") return m.dir;
  if (n === "MOV_LX" || n === "MOV_SX") return m.ind;
  if (/^J/.test(n)) return m.rel;
  return m.port;
}
function hex(n, w) { var s = n.toString(16).toUpperCase(); while (s.length < w) s = "0" + s; return s; }
function bin(n, w) { var s = n.toString(2); while (s.length < w) s = "0" + s; return s; }

var PREFIJO = { JZ: ["CMP AX, 00H"], JC: ["SUB AX, 01H"] };
var filas = [];
EJ.forEach(function (x) {
  var op = x[0], n = x[1], txt = x[2];
  var pre = PREFIJO[n] || [];
  var e = c.simEstadoInicial();
  var r = c.simCargarTexto(e, pre.concat([txt, "HLT"]).join("\n"), "T");
  if (!r.ok) throw new Error(txt + ": " + r.errores.join("; "));
  var objetivo = r.listado[pre.length];
  if (n === "IN") c.simTeclear(e, "A");
  var ex = [];
  var guard = 0;
  var dentro = false;
  while (guard++ < 400 && e.fase !== "HALT" && e.fase !== "ERROR") {
    var antes = e.fase;
    if (antes === "F1" && e.pc === objetivo.va) dentro = true;
    else if (antes === "F1" && dentro) break;
    c.simMicroPaso(e);
    if (dentro && antes === "EX") ex.push({ sen: Object.keys(e.senales).filter(function (k) { return e.senales[k]; }), palabra: e.palabra, evento: e.evento });
    if (dentro && antes === "EX" && n === "HLT") break;
  }
  if (e.fase === "ERROR") throw new Error(txt + " dio ERROR: " + e.error);
  filas.push({ op: op, n: n, txt: txt, par: objetivo.bytes, ex: ex });
});

if (process.argv[3] === "ex") {
  console.log(lang === "es" ? "| Instrucción | Paso de EX | Palabra | Señales activas |" : "| Instruction | EX step | Word | Active signals |");
  console.log("| --- | ---: | --- | --- |");
  filas.forEach(function (f) {
    f.ex.forEach(function (p, i) {
      console.log("| " + (i === 0 ? "`" + f.txt + "`" : "") + " | " + (i + 1) + " | `" + p.palabra + "` | " + (p.sen.length ? p.sen.map(function (z) { return "`" + z + "`"; }).join(" ") : (lang === "es" ? "ninguna" : "none")) + " |");
    });
  });
  process.exit(0);
}
if (process.argv[3] === "json") { console.log(JSON.stringify(filas, null, 1)); process.exit(0); }

var enc = lang === "es"
  ? "| Opcode (dec) | Opcode (hex) | Opcode (bin) | Mnemónico y forma | Modo | Banderas | Efecto | Ejemplo | Bytes (hex) | Micro-pasos de EX |"
  : "| Opcode (dec) | Opcode (hex) | Opcode (bin) | Mnemonic and form | Mode | Flags | Effect | Example | Bytes (hex) | EX micro-steps |";
console.log(enc);
console.log("| ---: | ---: | --- | --- | --- | --- | --- | --- | --- | ---: |");
var FORMA = {
  NOP: "`NOP`", HLT: "`HLT`", MOV_I: "`MOV reg, imm`", MOV_R: "`MOV reg, reg`", LD: "`LD reg, [dir]`", ST: "`ST [dir], reg`",
  ADD_I: "`ADD reg, imm`", ADD_R: "`ADD reg, reg`", SUB_I: "`SUB reg, imm`", SUB_R: "`SUB reg, reg`",
  AND_I: "`AND reg, imm`", AND_R: "`AND reg, reg`", OR_I: "`OR reg, imm`", OR_R: "`OR reg, reg`",
  CMP_I: "`CMP reg, imm`", CMP_R: "`CMP reg, reg`", INC: "`INC reg`", DEC: "`DEC reg`",
  JMP: "`JMP dir`", JZ: "`JZ dir`", JNZ: "`JNZ dir`", JC: "`JC dir`", IN: "`IN reg, [KBD]`", OUT: "`OUT [LCD], reg`",
  MOV_LX: "`MOV reg, [BX]` / `[BX+100H]`", MOV_SX: "`MOV [BX], reg` / `[BX+100H], reg`"
};
if (lang === "en") { FORMA.LD = "`LD reg, [addr]`"; FORMA.ST = "`ST [addr], reg`"; FORMA.JMP = "`JMP addr`"; FORMA.JZ = "`JZ addr`"; FORMA.JNZ = "`JNZ addr`"; FORMA.JC = "`JC addr`"; }
filas.forEach(function (f) {
  var fl = BANDERAS[f.n] || (lang === "es" ? "ninguna" : "none");
  if (f.n === "AND_I" || f.n === "AND_R" || f.n === "OR_I" || f.n === "OR_R") fl += lang === "es" ? " (CF igual)" : " (CF unchanged)";
  console.log("| " + f.op + " | `" + hex(f.op, 2) + "` | `" + bin(f.op, 5) + "` | " + FORMA[f.n] + " | " + modo(f.n) + " | " + fl + " | " + EFECTO[f.n][lang === "es" ? 0 : 1] + " | `" + f.txt + "` | `" + hex(f.par[0], 2) + " " + hex(f.par[1], 2) + "` | " + f.ex.length + " |");
});
