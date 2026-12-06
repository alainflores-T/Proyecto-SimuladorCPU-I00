// Mock mínimo de SpreadsheetApp para probar el PANEL v3 fuera de Google.
"use strict";
const vm = require("vm");
const fs = require("fs");

function colNum(l) { let n = 0; for (const ch of l) n = n * 26 + (ch.charCodeAt(0) - 64); return n; }
function a1(a) { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(a); if (!m) throw new Error("A1 " + a); return { r: +m[2], c: colNum(m[1]) }; }

class Sheet {
  constructor(ss, name, rows, cols) {
    this.ss = ss; this.name = name; this.maxR = rows || 1000; this.maxC = cols || 26;
    this.cells = new Map(); this.fmt = new Map(); this.merges = []; this.validations = new Map();
    this.checkboxes = new Set(); this.notes = new Map(); this.id = ++ss.nextId; this.hidden = false; this.cf = []; this.colsHidden = new Set();
    this.writes = 0;
  }
  key(r, c) { return r + "," + c; }
  get(r, c) { const v = this.cells.get(this.key(r, c)); return v === undefined ? "" : v; }
  set(r, c, v) {
    if (r < 1 || c < 1 || r > this.maxR || c > this.maxC) throw new Error(`Fuera de rango ${this.name} R${r}C${c} (max ${this.maxR}x${this.maxC})`);
    this.cells.set(this.key(r, c), v);
  }
  getName() { return this.name; } setName(n) { this.name = n; }
  getLastRow() { let m = 0; for (const [k, v] of this.cells) { if (v === "" || v === null || v === undefined) continue; const r = Number(k.split(",")[0]); if (r > m) m = r; } return m; }
  getSheetId() { return this.id; } getParent() { return this.ss; }
  getMaxRows() { return this.maxR; } getMaxColumns() { return this.maxC; }
  insertColumnsAfter(c, n) { this.maxC += n; } insertRowsAfter(r, n) { this.maxR += n; }
  getRange(r, c, nr, nc) {
    if (typeof r === "string") { const p = a1(r); return new Range(this, p.r, p.c, 1, 1); }
    return new Range(this, r, c, nr || 1, nc || 1);
  }
  clear() { this.cells.clear(); this.fmt.clear(); this.validations.clear(); this.checkboxes.clear(); }
  setColumnWidth(c, w) { (this.anchos = this.anchos || {})[c] = w; } setRowHeight(r, h) { (this.altos = this.altos || {})[r] = h; } hideColumns(c, n) { for (let i = 0; i < n; i++) this.colsHidden.add(c + i); }
  showColumns(c, n) { for (let i = 0; i < n; i++) this.colsHidden.delete(c + i); }
  hideSheet() { this.hidden = true; } setFrozenRows() {} setHiddenGridlines() {}
  getProtections() { return []; }
  protect() { const p = { setDescription() { return p; }, setWarningOnly() { return p; }, setUnprotectedRanges(x) { p.libres = x; return p; }, removeEditors() {}, getEditors() { return []; } }; this.prot = p; return p; }
  setConditionalFormatRules(r) { this.cf = r; } getConditionalFormatRules() { return this.cf.slice(); }
}

class Range {
  constructor(sh, r, c, nr, nc) {
    if (nr < 1 || nc < 1) throw new Error("Rango vacío");
    if (r + nr - 1 > sh.maxR || c + nc - 1 > sh.maxC) throw new Error(`Rango fuera de hoja ${sh.name} R${r}C${c} ${nr}x${nc} (max ${sh.maxR}x${sh.maxC})`);
    this.sh = sh; this.r = r; this.c = c; this.nr = nr; this.nc = nc;
    const p = new Proxy(this, { get: (t, k) => (k in t ? t[k] : (typeof k === "string" ? (...a) => { t.otros(k, a); return t._p; } : undefined)) });
    this._p = p;
    return p;
  }
  otros(k, a) { /* setBackground, setFontColor, ... */
    if (/^set[A-Z].*s$/.test(k) && Array.isArray(a[0]) && Array.isArray(a[0][0])) this.dim(a[0], k);
    this.sh.writes++;
    if (k === "setBackground" || k === "setBackgrounds") this.fmtSet("bg", a[0]);
    if (k === "setFontColor" || k === "setFontColors") this.fmtSet("fc", a[0]);
    if (k === "setFontSize" || k === "setFontSizes") this.fmtSet("fs", a[0]);
    if (k === "setFontWeight" || k === "setFontWeights") this.fmtSet("fw", a[0]);
    if (k === "setHorizontalAlignment" || k === "setHorizontalAlignments") this.fmtSet("ha", a[0]);
    if (k === "setFontFamily" || k === "setFontFamilies") this.fmtSet("ff", a[0]);
    if (k === "setBorder") this.borde(a);
  }
  borde(a) { // registra el contorno (top,left,bottom,right) para el render
    const [t, l, b, r, v, h, color, estilo] = a;
    const w = estilo === "SOLID_THICK" ? 3 : (estilo === "SOLID_MEDIUM" ? 2 : 1);
    const poner = (rr, cc, lado) => { const k = this.sh.key(rr, cc); const f = this.sh.fmt.get(k) || {}; f[lado] = w + "px solid " + (color || "#000"); this.sh.fmt.set(k, f); };
    for (let j = 0; j < this.nc; j++) { if (t) poner(this.r, this.c + j, "bt"); if (b) poner(this.r + this.nr - 1, this.c + j, "bb"); }
    for (let i = 0; i < this.nr; i++) { if (l) poner(this.r + i, this.c, "bl"); if (r) poner(this.r + i, this.c + this.nc - 1, "br"); }
    if (v) for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) { if (j > 0) poner(this.r + i, this.c + j, "bl"); if (j < this.nc - 1) poner(this.r + i, this.c + j, "br"); }
    if (h) for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) { if (i > 0) poner(this.r + i, this.c + j, "bt"); if (i < this.nr - 1) poner(this.r + i, this.c + j, "bb"); }
  }
  fmtSet(campo, v) {
    for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) {
      const k = this.sh.key(this.r + i, this.c + j);
      const f = this.sh.fmt.get(k) || {}; f[campo] = Array.isArray(v) ? v[i][j] : v; this.sh.fmt.set(k, f);
    }
  }
  dim(m, k) {
    if (m.length !== this.nr || m.some(f => f.length !== this.nc)) throw new Error(`${k}: matriz ${m.length}x${m[0] && m[0].length} en rango ${this.nr}x${this.nc} (${this.sh.name} R${this.r}C${this.c})`);
  }
  getSheet() { return this.sh; } getRow() { return this.r; } getColumn() { return this.c; }
  getNumRows() { return this.nr; } getNumColumns() { return this.nc; }
  getA1Notation() { let s = "", x = this.c; while (x > 0) { const m = (x - 1) % 26; s = String.fromCharCode(65 + m) + s; x = Math.floor((x - 1) / 26); } return s + this.r; }
  getValue() { return this.sh.get(this.r, this.c); }
  getValues() { const o = []; for (let i = 0; i < this.nr; i++) { const f = []; for (let j = 0; j < this.nc; j++) f.push(this.sh.get(this.r + i, this.c + j)); o.push(f); } return o; }
  setValue(v) { this.sh.writes++; for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) this.sh.set(this.r + i, this.c + j, i === 0 && j === 0 ? norm(v) : this.sh.get(this.r + i, this.c + j)); return this; }
  setValues(m) { this.dim(m, "setValues"); this.sh.writes++; for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) this.sh.set(this.r + i, this.c + j, norm(m[i][j])); return this; }
  clearContent() { for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) this.sh.cells.delete(this.sh.key(this.r + i, this.c + j)); return this; }
  merge() {
    for (const m of this.sh.merges) {
      if (!(this.r + this.nr - 1 < m.r || m.r + m.nr - 1 < this.r || this.c + this.nc - 1 < m.c || m.c + m.nc - 1 < this.c)) throw new Error(`Uniones solapadas ${this.getA1Notation()} ${this.nr}x${this.nc}`);
    }
    for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) if ((i || j) && this.sh.get(this.r + i, this.c + j) !== "") throw new Error(`Unión pierde valor en R${this.r + i}C${this.c + j}: ${this.sh.get(this.r + i, this.c + j)}`);
    this.sh.merges.push({ r: this.r, c: this.c, nr: this.nr, nc: this.nc }); return this;
  }
  getMergedRanges() { const sh = this.sh; return sh.merges.map(m => ({ breakApart() { sh.merges = sh.merges.filter(x => x !== m); } })); }
  breakApart() { return this; }
  insertCheckboxes() { for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) { this.sh.checkboxes.add(this.sh.key(this.r + i, this.c + j)); this.sh.set(this.r + i, this.c + j, false); } return this; }
  setNote(t) { this.sh.notes.set(this.sh.key(this.r, this.c), String(t || "")); return this; }
  getNote() { return this.sh.notes.get(this.sh.key(this.r, this.c)) || ""; }
  removeCheckboxes() { return this; }
  setDataValidation(v) { this.sh.validations.set(this.sh.key(this.r, this.c), v); return this; }
  clearDataValidations() { return this; }
}
function norm(v) { return v === undefined || v === null ? "" : v; }

class Spreadsheet {
  constructor(id) { this.id = id; this.nextId = 100; this.sheets = []; this.active = null; }
  getId() { return this.id; }
  getSheetByName(n) { const k = String(n || '').toLowerCase(); return this.sheets.find(s => String(s.name).toLowerCase() === k) || null; }
  getSheets() { return this.sheets.slice(); }
  insertSheet(n) { const s = new Sheet(this, n); this.sheets.push(s); return s; }
  setActiveSheet(s) { this.active = s; return s; } moveActiveSheet() {}
}

function builder() { const b = new Proxy({}, { get: (t, k) => (k === "build" ? () => ({ regla: 1 }) : () => b) }); return b; }

function crearEntorno(archivos) {
  const ss = new Spreadsheet("COPIA-V3");
  const ctx = {
    console, Date, Math, JSON, Object, String, Number, Array, Error, isNaN, parseInt, RegExp,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ss, flush: () => { ctx.__flushes++; },
      newDataValidation: builder, newConditionalFormatRule: builder,
      BorderStyle: { SOLID: "SOLID", SOLID_MEDIUM: "SOLID_MEDIUM", SOLID_THICK: "SOLID_THICK" }, ProtectionType: { SHEET: "SHEET" },
      getUi: () => ({
        createMenu: () => { const m = { addItem: (a, f) => { ctx.__menu.push(f); return m; }, addSeparator: () => m, addSubMenu: () => m, addToUi: () => m }; return m; },
        ButtonSet: { YES_NO: "YES_NO", OK: "OK" }, Button: { YES: "YES", NO: "NO", OK: "OK" },
        alert: (t, m, b) => { ctx.__dialogos.push({ t, m, b }); if (b === "YES_NO") return ctx.__respuestas.length ? ctx.__respuestas.shift() : "NO"; return "OK"; }
      })
    },
    ScriptApp: { getScriptId: () => "SCRIPT-V3" },
    LockService: { getDocumentLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    Utilities: { sleep: (ms) => { ctx.__sleep += ms; } },
    PropertiesService: { getDocumentProperties: () => ({ getProperty: (k) => (k in ctx.__props ? ctx.__props[k] : null), setProperty: (k, v) => { ctx.__props[k] = String(v); }, deleteProperty: (k) => { delete ctx.__props[k]; } }) },
    __flushes: 0, __sleep: 0, __menu: [], __dialogos: [], __respuestas: [], __props: {}
  };
  vm.createContext(ctx);
  const codigo = archivos.map(f => fs.readFileSync(f, "utf8")).join("\n");
  vm.runInContext(codigo, ctx, { filename: "proyecto.gs" });
  return { ctx, ss };
}

// Evaluador pequeño de las fórmulas que usa el PANEL (IF, BASE, SWITCH, N, LEN, HYPERLINK, &, =).
function evaluar(ss, hojaNombre, formula, prof) {
  prof = prof || 0;
  if (prof > 5) throw new Error("profundidad");
  let src = String(formula).slice(1);
  const toks = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"') { let j = i + 1, s = ""; while (j < src.length) { if (src[j] === '"' && src[j + 1] === '"') { s += '"'; j += 2; continue; } if (src[j] === '"') break; s += src[j++]; } toks.push(JSON.stringify(s)); i = j + 1; continue; }
    let m = /^(_ESTADO|PANEL)!\$?([A-Z]+)\$?(\d+)/.exec(src.slice(i));
    if (m) { toks.push(`REF(${JSON.stringify(m[1])},${JSON.stringify(m[2] + m[3])})`); i += m[0].length; continue; }
    m = /^\$([A-Z]+)\$(\d+)/.exec(src.slice(i));
    if (m) { toks.push(`REF(${JSON.stringify(hojaNombre)},${JSON.stringify(m[1] + m[2])})`); i += m[0].length; continue; }
    m = /^[A-Z]+(?=\()/.exec(src.slice(i));
    if (m) { toks.push("F_" + m[0]); i += m[0].length; continue; }
    if (ch === "&") { toks.push("+''+"); i++; continue; }
    if (ch === "=") { toks.push("==="); i++; continue; }
    if (ch === ">") { toks.push(">"); i++; continue; }
    toks.push(ch); i++;
  }
  const js = toks.join("");
  const REF = (h, a) => { const p = a1(a); const v = ss.getSheetByName(h).get(p.r, p.c); return typeof v === "string" && v[0] === "=" ? evaluar(ss, h, v, prof + 1) : v; };
  const F_IF = (c, a, b) => (c && c !== "FALSE" ? a : (b === undefined ? false : b));
  const F_BASE = (v, base, ancho) => { const n = Number(v); if (v === "" || isNaN(n) || n < 0) return "#NUM!"; let s = Math.floor(n).toString(base).toUpperCase(); while (s.length < ancho) s = "0" + s; return s; };
  const F_SWITCH = (v, ...r) => { for (let k = 0; k + 1 < r.length; k += 2) if (r[k] == v) return r[k + 1]; return r.length % 2 ? r[r.length - 1] : "#N/A"; };
  const F_N = (v) => (typeof v === "number" ? v : 0);
  const F_LEN = (v) => String(v).length;
  const F_HYPERLINK = (u, t) => t;
  return Function("REF", "F_IF", "F_BASE", "F_SWITCH", "F_N", "F_LEN", "F_HYPERLINK", "return (" + js + ");")(REF, F_IF, F_BASE, F_SWITCH, F_N, F_LEN, F_HYPERLINK);
}
function valorVisible(ss, hoja, a) { const p = a1(a); const v = ss.getSheetByName(hoja).get(p.r, p.c); return typeof v === "string" && v[0] === "=" ? evaluar(ss, hoja, v) : v; }

module.exports = { crearEntorno, evaluar, valorVisible, a1 };
