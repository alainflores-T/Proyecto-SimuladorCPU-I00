// Editor.gs — editor CRUD de programas (rúbrica 2.6, G4).
// Hoja PROGRAMAS = editor visible. Hoja CATALOGO = catálogo persistente
// (una fila por programa, fuente en ensamblador). P1, P2 y P3 son filas
// del catálogo como cualquier otro programa: solo texto fuente.
// Regla: LOAD y "Ensamblar y cargar" ensamblan SIEMPRE el texto que se ve
// en el editor en ese momento. Ningún camino de la hoja inyecta bytes,
// imágenes de memoria ni el catálogo interno (simCatalogo) en la CPU;
// simCatalogo solo siembra CATALOGO y sirve a "Restaurar ejemplos".
// EN: Editor.gs — CRUD program editor (rubric 2.6, G4).
//    PROGRAMAS sheet = visible editor. CATALOGO sheet = persistent catalog (one row per
//    program, assembly source). P1, P2 and P3 are catalog rows like any other program:
//    source text only.
//    Rule: LOAD and "Ensamblar y cargar" ALWAYS assemble the text visible in the editor
//    at that moment. No sheet path injects bytes, memory images or the internal catalog
//    (simCatalogo) into the CPU; simCatalogo only seeds CATALOGO and serves "Restaurar ejemplos".

var SIMED_MARCA = "SIM-EDITOR-v2";
var SIMED = {
  hoja: "PROGRAMAS",
  cat: "CATALOGO",
  fId: 2,
  fNombre: 3,
  fEstado: 4,
  fCab: 6,
  f0: 7,
  n: 60,
  colLinea: 1,
  colCod: 2,
  colErr: 3,
  colVA: 5,
  colBytes: 6,
  colLst: 7,
  colChk: 9,
  colAcc: 10,
  acciones: [
    ["ABRIR", "📂 ABRIR · trae al editor el programa del ID (B2)", "simEdAbrir"],
    ["NUEVO", "✚ NUEVO · editor en blanco con un ID nuevo", "simEdNuevo"],
    ["GUARDAR", "💾 GUARDAR · guarda el editor en el catálogo", "simEdGuardar"],
    ["BORRAR", "🗑 BORRAR · quita el ID del catálogo (márquela otra vez en 15 s para confirmar)", "simEdBorrar"],
    ["ENSAMBLAR", "⚙ ENSAMBLAR · revisa la sintaxis y muestra el código máquina", "simEdEnsamblar"],
    ["CARGAR", "▶ ENSAMBLAR Y CARGAR (LOAD) · lo que ve el editor, a la CPU", "simEdCargarYPanel"],
    ["RESTAURAR", "↺ RESTAURAR EJEMPLOS · repone P1, P2 y P3 (márquela otra vez en 15 s)", "simEdRestaurar"],
    ["PANEL", "⇢ IR AL PANEL · para Step / Run", "simEdIrPanel"]
  ]
};
var SIMED_CAB = ["ID", "Nombre", "Fuente (ensamblador)", "Tipo", "Guardado", "Bytes"];

// ---------------------------------------------------------------- utilidades
// EN: utilities

// ES: Normaliza el ID de programa: mayúsculas, letra inicial, máx. 12 caracteres [A-Z0-9_]; vacío si es inválido.
// EN: Normalizes a program ID: upper-case, leading letter, max 12 chars [A-Z0-9_]; empty if invalid.
function simEdNormId_(valor) {
  var id = String(valor === null || typeof valor === "undefined" ? "" : valor).trim().toUpperCase();
  if (id === "TRUE" || id === "FALSE") return "";
  return /^[A-Z][A-Z0-9_]{0,11}$/.test(id) ? id : "";
}

// ES: Fecha y hora actuales como texto, en la zona horaria de la hoja.
// EN: Current date and time as text, in the spreadsheet's time zone.
function simEdAhora_(ss) {
  var d = new Date();
  try {
    if (typeof Utilities !== "undefined" && Utilities.formatDate) {
      var zona = ss && ss.getSpreadsheetTimeZone ? ss.getSpreadsheetTimeZone() : "America/La_Paz";
      return Utilities.formatDate(d, zona, "yyyy-MM-dd HH:mm:ss");
    }
  } catch (err) {}
  function dos(n) { return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()) + " " + dos(d.getHours()) + ":" + dos(d.getMinutes()) + ":" + dos(d.getSeconds());
}

// ES: Devuelve la interfaz de la hoja o null si no hay (activador simple, pruebas).
// EN: Returns the spreadsheet UI, or null when there is none (simple trigger, tests).
function simEdUi_() {
  try {
    if (typeof SpreadsheetApp === "undefined" || !SpreadsheetApp.getUi) return null;
    var ui = SpreadsheetApp.getUi();
    return ui && ui.alert ? ui : null;
  } catch (err) {
    return null;
  }
}

// true = Sí, false = No, null = no hay diálogo disponible.
// EN: true = Yes, false = No, null = no dialog available.
function simEdConfirmar_(titulo, mensaje) {
  var ui = simEdUi_();
  if (!ui || !ui.ButtonSet || !ui.Button) return null;
  try {
    return ui.alert(titulo, mensaje, ui.ButtonSet.YES_NO) === ui.Button.YES;
  } catch (err) {
    return null;
  }
}

// ES: Muestra un aviso con OK; false si no hay diálogo.
// EN: Shows an OK alert; false if no dialog is available.
function simEdAviso_(titulo, mensaje) {
  var ui = simEdUi_();
  if (!ui) return false;
  try {
    if (ui.ButtonSet) ui.alert(titulo, mensaje, ui.ButtonSet.OK);
    else ui.alert(mensaje);
    return true;
  } catch (err) {
    return false;
  }
}

// Confirmación en la hoja (casillas / activador simple, sin getUi).
// Primer pulso arma; el segundo, en menos de 15 s y sobre el mismo ID, confirma.
// EN: On-sheet confirmation (checkboxes / simple trigger, no getUi).
//    First press arms it; the second, within 15 s and on the same ID, confirms.
var SIMED_PENDIENTE = "simEdPendiente";
var SIMED_CONF_MS = 15000;

// ES: Lee la confirmación pendiente (propiedades del documento o nota de la celda J2).
// EN: Reads the pending confirmation (document properties or the note on cell J2).
function simEdLeerPendiente_(ss) {
  var raw = "";
  try {
    if (typeof PropertiesService !== "undefined" && PropertiesService.getDocumentProperties) {
      raw = String(PropertiesService.getDocumentProperties().getProperty(SIMED_PENDIENTE) || "");
    }
  } catch (err) {}
  if (!raw) {
    try {
      var hoja = ss.getSheetByName(SIMED.hoja) || (typeof simBuscarHoja_ === "function" ? simBuscarHoja_(ss, SIMED.hoja) : null);
      if (hoja && hoja.getRange(2, 10).getNote) raw = String(hoja.getRange(2, 10).getNote() || "");
    } catch (err2) {}
  }
  if (!raw) return null;
  var p = raw.split("|");
  if (p.length < 3) return null;
  return { clave: p[0], id: p[1], t: Number(p[2]) };
}

// ES: Guarda o borra la confirmación pendiente (clave|id|tiempo).
// EN: Stores or clears the pending confirmation (key|id|time).
function simEdEscribirPendiente_(ss, rec) {
  var raw = rec ? (rec.clave + "|" + rec.id + "|" + rec.t) : "";
  try {
    if (typeof PropertiesService !== "undefined" && PropertiesService.getDocumentProperties) {
      var props = PropertiesService.getDocumentProperties();
      if (raw) props.setProperty(SIMED_PENDIENTE, raw);
      else props.deleteProperty(SIMED_PENDIENTE);
    }
  } catch (err) {}
  try {
    var hoja = ss.getSheetByName(SIMED.hoja) || (typeof simBuscarHoja_ === "function" ? simBuscarHoja_(ss, SIMED.hoja) : null);
    if (hoja && hoja.getRange(2, 10).setNote) hoja.getRange(2, 10).setNote(raw);
  } catch (err2) {}
}

// ES: Doble pulso de confirmación: el primero arma y avisa; el segundo, a tiempo y con el mismo ID, confirma.
// EN: Double-press confirmation: the first arms and warns; the second, in time and on the same ID, confirms.
function simEdConfirmarEnHoja_(ss, clave, id, mensaje) {
  var ahora = new Date().getTime();
  var prev = simEdLeerPendiente_(ss);
  if (prev && prev.clave === clave && prev.id === id && ahora - prev.t <= SIMED_CONF_MS) {
    simEdEscribirPendiente_(ss, null);
    return true;
  }
  simEdEscribirPendiente_(ss, { clave: clave, id: id, t: ahora });
  var caduco = prev && prev.clave === clave && prev.id === id;
  simEdEstado_(ss, (caduco ? "⚠ La confirmación anterior caducó. " : "⚠ ") + mensaje, "aviso");
  return false;
}

// ES: Normaliza saltos de línea y quita espacios y líneas vacías sobrantes al final.
// EN: Normalizes line breaks and trims trailing spaces and trailing blank lines.
function simEdLimpiarTexto_(texto) {
  var lineas = String(texto || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  var i;
  for (i = 0; i < lineas.length; i++) lineas[i] = lineas[i].replace(/\s+$/, "");
  while (lineas.length && !lineas[lineas.length - 1]) lineas.pop();
  return lineas.join("\n");
}

// ---------------------------------------------------------------- catálogo persistente
// EN: persistent catalog

// ES: Devuelve la hoja CATALOGO, creándola con su cabecera si falta.
// EN: Returns the CATALOGO sheet, creating it with its header if missing.
function simEdHojaCat_(ss) {
  var hoja = ss.getSheetByName(SIMED.cat);
  if (!hoja) {
    hoja = ss.insertSheet(SIMED.cat);
  }
  if (String(hoja.getRange(1, 1).getValue()) !== SIMED_CAB[0] || String(hoja.getRange(1, 3).getValue()) !== SIMED_CAB[2]) {
    hoja.getRange(1, 1, 1, SIMED_CAB.length).setValues([SIMED_CAB]);
    hoja.getRange(1, 1, 1, SIMED_CAB.length).setBackground("#1F4E78").setFontColor("#FFFFFF").setFontWeight("bold");
    hoja.setColumnWidth(1, 90);
    hoja.setColumnWidth(2, 200);
    hoja.setColumnWidth(3, 420);
    hoja.setColumnWidth(4, 130);
    hoja.setColumnWidth(5, 150);
    hoja.setColumnWidth(6, 90);
    if (hoja.setFrozenRows) hoja.setFrozenRows(1);
  }
  return hoja;
}

// ES: Lee el catálogo completo como lista de programas {id, nombre, fuente, tipo, guardado, bytes}.
// EN: Reads the whole catalog as a list of programs {id, nombre, fuente, tipo, guardado, bytes}.
function simEdLeerCat_(ss) {
  var hoja = simEdHojaCat_(ss);
  var ultima = hoja.getLastRow();
  var lista = [];
  if (ultima < 2) return lista;
  var vals = hoja.getRange(2, 1, ultima - 1, SIMED_CAB.length).getValues();
  var i;
  for (i = 0; i < vals.length; i++) {
    var id = simEdNormId_(vals[i][0]);
    if (!id) continue;
    lista.push({ id: id, nombre: String(vals[i][1] || ""), fuente: simEdLimpiarTexto_(vals[i][2]), tipo: String(vals[i][3] || ""), guardado: String(vals[i][4] || ""), bytes: vals[i][5] });
  }
  return lista;
}

// ES: Reescribe el catálogo completo en la hoja CATALOGO.
// EN: Rewrites the whole catalog onto the CATALOGO sheet.
function simEdEscribirCat_(ss, lista) {
  var hoja = simEdHojaCat_(ss);
  var ultima = hoja.getLastRow();
  if (ultima >= 2) hoja.getRange(2, 1, ultima - 1, SIMED_CAB.length).clearContent();
  if (!lista.length) return;
  var filas = [];
  var i;
  for (i = 0; i < lista.length; i++) {
    var p = lista[i];
    filas.push([p.id, p.nombre, p.fuente, p.tipo, p.guardado, p.bytes === null || typeof p.bytes === "undefined" ? "" : p.bytes]);
  }
  var rango = hoja.getRange(2, 1, filas.length, SIMED_CAB.length);
  rango.setNumberFormat("@");
  rango.setValues(filas);
  hoja.getRange(2, 3, filas.length, 1).setWrap(true);
  hoja.getRange(2, 1, filas.length, SIMED_CAB.length).setVerticalAlignment("top");
}

// ES: Programas de ejemplo (P1-P3) tomados del catálogo interno del ensamblador.
// EN: Sample programs (P1-P3) taken from the assembler's built-in catalog.
function simEdEjemplos_() {
  var cat = simCatalogo();
  var out = [];
  var i;
  for (i = 0; i < cat.length; i++) out.push({ id: cat[i].id, nombre: cat[i].nombre, fuente: simEdLimpiarTexto_(cat[i].lineas.join("\n")) });
  return out;
}

// ES: Cuenta los bytes que genera un programa, o «con errores» si no ensambla.
// EN: Counts the bytes a program produces, or "con errores" if it does not assemble.
function simEdBytesDe_(fuente) {
  var asm = simEnsamblar(fuente);
  if (!asm.ok) return "con errores";
  var n = 0;
  var i;
  for (i = 0; i < asm.listado.length; i++) n += asm.listado[i].bytes.length;
  return n;
}

// Siembra P1-P3 si el catálogo está vacío. No pisa programas existentes.
// EN: Seeds P1-P3 if the catalog is empty. Does not overwrite existing programs.
function simEdSembrar_(ss) {
  var lista = simEdLeerCat_(ss);
  if (lista.length) return lista;
  var ej = simEdEjemplos_();
  var ahora = simEdAhora_(ss);
  var i;
  for (i = 0; i < ej.length; i++) lista.push({ id: ej[i].id, nombre: ej[i].nombre, fuente: ej[i].fuente, tipo: "EJEMPLO", guardado: ahora, bytes: simEdBytesDe_(ej[i].fuente) });
  simEdEscribirCat_(ss, lista);
  return lista;
}

// ES: Busca un programa por ID en el catálogo; null si no está.
// EN: Finds a program by ID in the catalog; null if absent.
function simEdBuscar_(ss, id) {
  var lista = simEdLeerCat_(ss);
  var clave = simEdNormId_(id);
  var i;
  for (i = 0; i < lista.length; i++) if (lista[i].id === clave) return lista[i];
  return null;
}

// ES: Lista de IDs del catálogo (al menos P1).
// EN: List of catalog IDs (at least P1).
function simEdIds_(ss) {
  var lista = simEdLeerCat_(ss);
  var ids = [];
  var i;
  for (i = 0; i < lista.length; i++) ids.push(lista[i].id);
  return ids.length ? ids : ["P1"];
}

// ES: Crea o actualiza un programa del catálogo y fija su tipo (USUARIO, EJEMPLO o EJEMPLO EDITADO).
// EN: Creates or updates a catalog program and sets its type (USUARIO, EJEMPLO or EJEMPLO EDITADO).
function simEdGuardarEnCat_(ss, id, nombre, fuente) {
  var lista = simEdLeerCat_(ss);
  var ej = simEdEjemplos_();
  var tipo = "USUARIO";
  var i;
  for (i = 0; i < ej.length; i++) {
    if (ej[i].id === id) tipo = ej[i].fuente === simEdLimpiarTexto_(fuente) ? "EJEMPLO" : "EJEMPLO EDITADO";
  }
  var reg = { id: id, nombre: nombre || id, fuente: simEdLimpiarTexto_(fuente), tipo: tipo, guardado: simEdAhora_(ss), bytes: simEdBytesDe_(fuente) };
  var fila = -1;
  for (i = 0; i < lista.length; i++) if (lista[i].id === id) fila = i;
  if (fila >= 0) lista[fila] = reg;
  else lista.push(reg);
  simEdEscribirCat_(ss, lista);
  simEdActualizarListas_(ss);
  return { reg: reg, nuevo: fila < 0, fila: (fila >= 0 ? fila : lista.length - 1) + 2 };
}

// Listas desplegables: PROGRAMAS!B2 (acepta IDs nuevos) y PANEL!N3.
// EN: Drop-down lists: PROGRAMAS!B2 (accepts new IDs) and PANEL!N3.
function simEdActualizarListas_(ss) {
  var ids = simEdIds_(ss);
  var ed = ss.getSheetByName(SIMED.hoja);
  if (ed && SpreadsheetApp.newDataValidation) {
    var libre = SpreadsheetApp.newDataValidation().requireValueInList(ids, true).setAllowInvalid(true).setHelpText("Elija un programa o escriba un ID nuevo (letra + letras/números, máx. 12).").build();
    ed.getRange(SIMED.fId, SIMED.colCod).setDataValidation(libre);
  }
  var panel = ss.getSheetByName("PANEL");
  if (panel && typeof simMapaPanel_ === "function" && SpreadsheetApp.newDataValidation) {
    var mapa = simMapaPanel_();
    var regla = SpreadsheetApp.newDataValidation().requireValueInList(ids, true).setAllowInvalid(false).build();
    panel.getRange(mapa.prog[0], mapa.prog[1]).setDataValidation(regla);
  }
  return ids;
}

// ---------------------------------------------------------------- editor visible
// EN: visible editor

// ES: Devuelve la hoja PROGRAMAS; falla si la copia no se preparó.
// EN: Returns the PROGRAMAS sheet; throws if the copy was not prepared.
function simEdHoja_(ss) {
  var hoja = ss.getSheetByName(SIMED.hoja);
  if (!hoja || String(hoja.getRange(SIMED.fId, SIMED.colAcc).getValue()) !== SIMED_MARCA) {
    throw new Error("El editor no está preparado. Use Simulador ▸ Preparar esta copia.");
  }
  return hoja;
}

// Texto exacto del editor. Las filas vacías intermedias se conservan para
// que "Línea N" del ensamblador sea la fila N del editor.
// EN: Exact editor text. Blank rows in between are kept so that the assembler's
//    "Línea N" is editor row N.
function simEdTextoEditor_(ss) {
  var hoja = simEdHoja_(ss);
  var vals = hoja.getRange(SIMED.f0, SIMED.colCod, SIMED.n, 1).getValues();
  var lineas = [];
  var i;
  for (i = 0; i < vals.length; i++) lineas.push(String(vals[i][0] === null || typeof vals[i][0] === "undefined" ? "" : vals[i][0]));
  return simEdLimpiarTexto_(lineas.join("\n"));
}

// ES: Escribe el código fuente en las filas del editor (máx. SIMED.n líneas).
// EN: Writes the source code into the editor rows (max SIMED.n lines).
function simEdPonerEditor_(ss, fuente) {
  var hoja = simEdHoja_(ss);
  var lineas = simEdLimpiarTexto_(fuente).split("\n");
  var filas = [];
  var i;
  for (i = 0; i < SIMED.n; i++) filas.push([i < lineas.length ? lineas[i] : ""]);
  var rango = hoja.getRange(SIMED.f0, SIMED.colCod, SIMED.n, 1);
  rango.setNumberFormat("@");
  rango.setValues(filas);
  return lineas.length <= SIMED.n;
}

// ES: Escribe el mensaje de estado y lo colorea según el tipo (ok, error, aviso, info).
// EN: Writes the status message and colors it by type (ok, error, aviso, info).
function simEdEstado_(ss, texto, tipo) {
  var hoja = ss.getSheetByName(SIMED.hoja);
  if (!hoja) return;
  var colores = { ok: ["#1B5E20", "#FFFFFF"], error: ["#B71C1C", "#FFFFFF"], aviso: ["#F9A825", "#1A1A1A"], info: ["#0D47A1", "#FFFFFF"] };
  var c = colores[tipo] || colores.info;
  var celda = hoja.getRange(SIMED.fEstado, SIMED.colCod);
  celda.setValue(String(texto).slice(0, 900));
  celda.setBackground(c[0]);
  celda.setFontColor(c[1]);
}

// ES: Muestra el estado del ID en el catálogo y qué programa hay en la CPU.
// EN: Shows the ID's catalog status and which program is in the CPU.
function simEdInfo_(ss, id) {
  var hoja = ss.getSheetByName(SIMED.hoja);
  if (!hoja) return;
  var p = id ? simEdBuscar_(ss, id) : null;
  var enCpu = "";
  var est = ss.getSheetByName("_ESTADO");
  if (est && String(est.getRange(1, 1).getValue()) === SIM_MAGIA) enCpu = String(est.getRange(simFilaEscalar("programa"), 2).getValue() || "");
  var txt = p ? "En catálogo · tipo " + p.tipo + " · guardado " + p.guardado + " · " + p.bytes + (typeof p.bytes === "number" ? " bytes" : "") : (id ? "ID nuevo, todavía NO está en el catálogo (use GUARDAR)" : "Sin ID");
  hoja.getRange(SIMED.fId, SIMED.colErr).setValue(txt + " · En CPU: " + (enCpu || "—"));
}

// Listado y errores alineados a la fila de cada línea fuente.
// EN: Listing and errors aligned to the row of each source line.
function simEdVolcar_(ss, asm) {
  var hoja = simEdHoja_(ss);
  var n = SIMED.n;
  var errCol = [];
  var bgErr = [];
  var lst = [];
  var i;
  for (i = 0; i < n; i++) {
    errCol.push([""]);
    bgErr.push(["#FFFFFF"]);
    lst.push(["", "", ""]);
  }
  var lista = asm.listado || [];
  for (i = 0; i < lista.length; i++) {
    var f = lista[i].linea - 1;
    if (f < 0 || f >= n) continue;
    var hex = lista[i].bytes.map(function (b) { return simHex(b, 2); }).join(" ");
    if (!lst[f][0]) lst[f] = [simHex(lista[i].va, 3) + "H", hex, lista[i].texto];
    else lst[f][1] += " " + hex;
  }
  var sinLinea = [];
  var errs = asm.errores || [];
  for (i = 0; i < errs.length; i++) {
    var m = /^Linea (\d+): (.*)$/.exec(errs[i]);
    var fe = m ? Number(m[1]) - 1 : -1;
    if (fe >= 0 && fe < n) {
      errCol[fe][0] = (errCol[fe][0] ? errCol[fe][0] + " · " : "⚠ ") + m[2];
      bgErr[fe][0] = "#FFCDD2";
    } else sinLinea.push(errs[i]);
  }
  for (i = 0; i < n; i++) if (errCol[i][0]) lst[i] = ["", "", "(no ensamblada)"];
  var rErr = hoja.getRange(SIMED.f0, SIMED.colErr, n, 1);
  rErr.setValues(errCol);
  rErr.setBackgrounds(bgErr);
  var rLst = hoja.getRange(SIMED.f0, SIMED.colVA, n, 3);
  rLst.setNumberFormat("@");
  rLst.setValues(lst);
  return sinLinea;
}

// ES: Resume los errores de ensamblado (máx. N) para un cuadro de diálogo.
// EN: Summarizes assembler errors (max N) for a dialog box.
function simEdResumenErrores_(errores, max) {
  var out = errores.slice(0, max || 8);
  if (errores.length > out.length) out.push("… y " + (errores.length - out.length) + " más");
  return out.join("\n");
}

// ES: Lee el ID y el nombre del programa de la cabecera del editor.
// EN: Reads the program ID and name from the editor header.
function simEdLeerCabecera_(ss) {
  var hoja = simEdHoja_(ss);
  var v = hoja.getRange(SIMED.fId, SIMED.colCod, 2, 1).getValues();
  return { idCrudo: String(v[0][0] || "").trim(), id: simEdNormId_(v[0][0]), nombre: String(v[1][0] || "").trim() };
}

// ES: Escribe el ID y el nombre en la cabecera del editor.
// EN: Writes the ID and name into the editor header.
function simEdPonerCabecera_(ss, id, nombre) {
  var hoja = simEdHoja_(ss);
  hoja.getRange(SIMED.fId, SIMED.colCod, 2, 1).setValues([[id], [nombre]]);
}

// ES: true si el editor tiene cambios sin guardar respecto al catálogo.
// EN: true if the editor has unsaved changes compared with the catalog.
function simEdSucio_(ss) {
  var cab = simEdLeerCabecera_(ss);
  var p = cab.id ? simEdBuscar_(ss, cab.id) : null;
  var texto = simEdTextoEditor_(ss);
  if (!p) return texto.length > 0;
  return p.fuente !== texto;
}

// ES: Pone el ID en el selector de programa del PANEL si existe en el catálogo.
// EN: Sets the ID in the PANEL program selector if it exists in the catalog.
function simEdSincronizarPanel_(ss, id) {
  var panel = ss.getSheetByName("PANEL");
  if (!panel || typeof simMapaPanel_ !== "function") return;
  var mapa = simMapaPanel_();
  if (simEdBuscar_(ss, id)) panel.getRange(mapa.prog[0], mapa.prog[1]).setValue(id);
}

// ---------------------------------------------------------------- acciones CRUD
// EN: CRUD actions

// ES: ABRIR (Read): trae un programa del catálogo al editor y lo ensambla para mostrar el listado.
// EN: ABRIR (Read): brings a catalog program into the editor and assembles it to show the listing.
function simEdAbrir(idPedido) {
  var ss = simLibro_();
  var id = simEdNormId_(idPedido) || simEdLeerCabecera_(ss).id;
  var p = id ? simEdBuscar_(ss, id) : null;
  if (!p) {
    simEdEstado_(ss, "✖ ABRIR: el ID «" + (id || "vacío") + "» no está en el catálogo. Elija uno de la lista o use NUEVO.", "error");
    return "No existe " + id;
  }
  simEdPonerCabecera_(ss, p.id, p.nombre);
  simEdPonerEditor_(ss, p.fuente);
  var asm = simEnsamblar(p.fuente);
  simEdVolcar_(ss, asm);
  simEdInfo_(ss, p.id);
  simEdSincronizarPanel_(ss, p.id);
  simEdEstado_(ss, "📂 Abierto " + p.id + " desde el catálogo (" + p.tipo + "). Edite el código; LOAD ensambla exactamente lo que ve aquí." + (asm.ok ? "" : " Tiene " + asm.errores.length + " error(es)."), asm.ok ? "info" : "aviso");
  return "Abierto " + p.id;
}

// ES: Primer ID libre de la forma NUEVO1, NUEVO2…
// EN: First free ID of the form NUEVO1, NUEVO2…
function simEdSiguienteId_(ss) {
  var k;
  for (k = 1; k < 1000; k++) {
    if (!simEdBuscar_(ss, "NUEVO" + k)) return "NUEVO" + k;
  }
  return "NUEVO" + new Date().getTime() % 1000;
}

// ES: NUEVO (Create): editor en blanco con una plantilla mínima y un ID nuevo, sin guardar.
// EN: NUEVO (Create): blank editor with a minimal template and a new ID, not yet saved.
function simEdNuevo(idPedido) {
  var ss = simLibro_();
  var cab = simEdLeerCabecera_(ss);
  var id = simEdNormId_(idPedido) || cab.id;
  if (!id || simEdBuscar_(ss, id)) id = simEdSiguienteId_(ss);
  var plantilla = [
    "; " + id + " · programa nuevo. Una instrucción por fila.",
    "; Formato: [etiqueta:] MNEMONICO operandos ; comentario",
    "; Ejemplo: MOV AX, 05H · ADD AX, BX · JNZ bucle · HLT",
    "HLT"
  ].join("\n");
  simEdPonerCabecera_(ss, id, "Programa nuevo " + id);
  simEdPonerEditor_(ss, plantilla);
  simEdVolcar_(ss, simEnsamblar(plantilla));
  simEdInfo_(ss, id);
  simEdEstado_(ss, "✚ Nuevo programa " + id + " (todavía sin guardar). Escriba el código en la columna B y marque GUARDAR.", "info");
  return id;
}

// ES: GUARDAR (Update): guarda el texto del editor en el catálogo, crea o actualiza, y revisa la sintaxis.
// EN: GUARDAR (Update): saves the editor text to the catalog, creating or updating, and checks the syntax.
function simEdGuardar() {
  var ss = simLibro_();
  var cab = simEdLeerCabecera_(ss);
  if (!cab.id) {
    simEdEstado_(ss, "✖ GUARDAR: ID inválido «" + cab.idCrudo + "». Use una letra seguida de letras, números o _ (máx. 12), por ejemplo SUMA o P4.", "error");
    return "ID inválido";
  }
  var texto = simEdTextoEditor_(ss);
  if (!texto.trim()) {
    simEdEstado_(ss, "✖ GUARDAR: el editor está vacío; no se guardó nada.", "error");
    return "vacío";
  }
  var r = simEdGuardarEnCat_(ss, cab.id, cab.nombre, texto);
  var asm = simEnsamblar(texto);
  simEdVolcar_(ss, asm);
  simEdInfo_(ss, cab.id);
  simEdSincronizarPanel_(ss, cab.id);
  var msg = "💾 " + (r.nuevo ? "Creado" : "Guardado") + " " + cab.id + " en CATALOGO (fila " + r.fila + ", " + r.reg.tipo + "). Ya aparece en PANEL ▸ Programa.";
  if (!asm.ok) msg += " Ojo: tiene " + asm.errores.length + " error(es) de sintaxis; no se podrá cargar hasta corregirlos.";
  simEdEstado_(ss, msg, asm.ok ? "ok" : "aviso");
  return msg;
}

// ES: ID del programa que está cargado en la CPU, leído de _ESTADO.
// EN: ID of the program currently loaded in the CPU, read from _ESTADO.
function simEdProgramaEnCpu_(ss) {
  var est = ss.getSheetByName("_ESTADO");
  if (!est || String(est.getRange(1, 1).getValue()) !== SIM_MAGIA) return "";
  return simEdNormId_(est.getRange(simFilaEscalar("programa"), 2).getValue());
}

// confirmaciones: para pruebas sin interfaz, { si: true, siCargado: true }.
// EN: BORRAR (Delete): asks for confirmation (also if the program is loaded in the CPU) and removes it from the catalog.
//    confirmaciones: for UI-less tests, { si: true, siCargado: true }.
function simEdBorrar(confirmaciones) {
  var ss = simLibro_();
  var cab = simEdLeerCabecera_(ss);
  var p = cab.id ? simEdBuscar_(ss, cab.id) : null;
  if (!p) {
    simEdEstado_(ss, "✖ BORRAR: «" + (cab.idCrudo || "vacío") + "» no está en el catálogo.", "error");
    return "no existe";
  }
  var conf = confirmaciones || {};
  var desdeCasilla = !!conf.desdeCasilla;
  var enCpu = simEdProgramaEnCpu_(ss);
  var textoConf = "¿Borrar " + p.id + " («" + p.nombre + "») del catálogo?\nNo se puede deshacer" + (/^P[123]$/.test(p.id) ? " (los ejemplos P1-P3 vuelven con RESTAURAR EJEMPLOS)." : ".") + (enCpu === p.id ? "\n" + p.id + " está cargado ahora en la CPU; la CPU conservará su copia en memoria hasta el próximo LOAD." : "");
  var si;
  if (typeof conf.si === "boolean") si = conf.si;
  else if (desdeCasilla) {
    si = simEdConfirmarEnHoja_(ss, "BORRAR", p.id, "Para borrar " + p.id + " del catálogo, vuelva a marcar BORRAR en los próximos 15 s. No se puede deshacer." + (enCpu === p.id ? " " + p.id + " está cargado en la CPU; esa copia en memoria se conserva." : ""));
  } else {
    si = simEdConfirmar_("Borrar programa", textoConf);
    if (si === null) {
      si = simEdConfirmarEnHoja_(ss, "BORRAR", p.id, "El diálogo no está disponible aquí. Vuelva a marcar BORRAR (o el menú Borrar) en 15 s para confirmar el borrado de " + p.id + "." + (enCpu === p.id ? " Está cargado en la CPU; esa copia se conserva." : ""));
    }
  }
  if (!si) {
    var pendB = simEdLeerPendiente_(ss);
    if (pendB && pendB.clave === "BORRAR" && pendB.id === p.id) return "pendiente";
    simEdEstado_(ss, "Borrado cancelado. " + p.id + " sigue en el catálogo.", "info");
    return "cancelado";
  }
  if (enCpu === p.id && !desdeCasilla && typeof conf.si === "boolean") {
    var si2 = typeof conf.siCargado === "boolean" ? conf.siCargado : simEdConfirmar_("Programa cargado en la CPU", p.id + " está cargado ahora en la CPU.\n¿Borrarlo del catálogo de todos modos? La CPU conserva su copia en memoria hasta el próximo LOAD.");
    if (!si2) {
      simEdEstado_(ss, "✖ No se borró " + p.id + ": está cargado en la CPU y no se confirmó.", "aviso");
      return "rechazado (cargado)";
    }
  } else if (enCpu === p.id && !desdeCasilla && typeof conf.si !== "boolean") {
    // Menú con diálogo: si el primer diálogo ya avisó (textoConf) y contestó Sí, basta.
    // Si se pasó siCargado = false, se respeta.
    // EN: Menu with dialog: if the first dialog already warned (textoConf) and the answer was Yes, that is enough.
    //    If siCargado = false was passed, it is respected.
    if (typeof conf.siCargado === "boolean" && !conf.siCargado) {
      simEdEstado_(ss, "✖ No se borró " + p.id + ": está cargado en la CPU y no se confirmó.", "aviso");
      return "rechazado (cargado)";
    }
    if (typeof conf.siCargado !== "boolean") {
      var si2m = simEdConfirmar_("Programa cargado en la CPU", p.id + " está cargado ahora en la CPU.\n¿Borrarlo del catálogo de todos modos? La CPU conserva su copia en memoria hasta el próximo LOAD.");
      if (!si2m) {
        simEdEstado_(ss, "✖ No se borró " + p.id + ": está cargado en la CPU y no se confirmó.", "aviso");
        return "rechazado (cargado)";
      }
    }
  }
  var lista = simEdLeerCat_(ss).filter(function (q) { return q.id !== p.id; });
  simEdEscribirCat_(ss, lista);
  simEdActualizarListas_(ss);
  if (lista.length) simEdAbrir(lista[0].id);
  else {
    simEdPonerCabecera_(ss, "", "");
    simEdPonerEditor_(ss, "");
    simEdVolcar_(ss, { listado: [], errores: [] });
  }
  simEdEstado_(ss, "🗑 Borrado " + p.id + " del catálogo. Quedan " + lista.length + " programa(s)." + (enCpu === p.id ? " La CPU sigue con su copia en memoria." : ""), "ok");
  return "borrado " + p.id;
}

// ES: ENSAMBLAR: revisa la sintaxis del editor y vuelca el código máquina; la CPU no cambia.
// EN: ENSAMBLAR: checks the editor's syntax and dumps the machine code; the CPU is not changed.
function simEdEnsamblar(silencioso) {
  var ss = simLibro_();
  var cab = simEdLeerCabecera_(ss);
  var texto = simEdTextoEditor_(ss);
  var asm = simEnsamblar(texto);
  simEdVolcar_(ss, asm);
  if (asm.ok) {
    var n = 0;
    var i;
    for (i = 0; i < asm.listado.length; i++) n += asm.listado[i].bytes.length;
    simEdEstado_(ss, "✔ " + (cab.id || "editor") + " ensambla sin errores: " + asm.listado.length + " líneas de código, " + n + " bytes. Columnas E-G = código máquina.", "ok");
  } else {
    simEdEstado_(ss, "✖ " + asm.errores.length + " error(es) de sintaxis. " + asm.errores[0] + (asm.errores.length > 1 ? " (ver columna C)" : ""), "error");
    if (!silencioso) simEdAviso_("Errores de ensamblado", simEdResumenErrores_(asm.errores, 10));
  }
  return asm;
}

// LOAD: ensambla el texto exacto del editor y lo carga en la CPU.
// EN: LOAD: assembles the exact editor text and loads it into the CPU.
function simEdCargar(silencioso) {
  var ss = simLibro_();
  var cab = simEdLeerCabecera_(ss);
  var texto = simEdTextoEditor_(ss);
  if (!texto.trim()) {
    simEdEstado_(ss, "✖ LOAD: el editor está vacío. Abra un programa o use NUEVO.", "error");
    return { ok: false, mensaje: "vacío" };
  }
  var asm = simEnsamblar(texto);
  simEdVolcar_(ss, asm);
  if (!asm.ok) {
    simEdEstado_(ss, "✖ LOAD cancelado: " + asm.errores.length + " error(es). " + asm.errores[0] + ". La CPU no se modificó.", "error");
    if (!silencioso) simEdAviso_("No se cargó: errores de ensamblado", simEdResumenErrores_(asm.errores, 10));
    return { ok: false, errores: asm.errores };
  }
  var nombre = cab.id || "EDITOR";
  // Un Run en marcha se detiene antes de seguir con el programa nuevo.
  // EN: A running Run is stopped before continuing with the new program.
  if (typeof simPedirPausa_ === "function") simPedirPausa_(true);
  var r = simConCandado_(function () {
    var e = simLeerEstado_(ss);
    var res = simCargarTexto(e, texto, nombre);
    // Sin tocar e.evento: el estado tras LOAD es idéntico al del motor 9ab18d4.
    // EN: e.evento is left alone: the state after LOAD is identical to that of engine 9ab18d4.
    if (res.ok) simEscribirEstado_(ss, e);
    return res;
  }, 12000);
  if (!r.ok) {
    simEdEstado_(ss, "✖ LOAD: " + r.errores.join("; "), "error");
    return { ok: false, errores: r.errores };
  }
  simEdSincronizarPanel_(ss, nombre);
  simEdInfo_(ss, cab.id);
  var sucio = false;
  try { sucio = simEdSucio_(ss); } catch (errS) {}
  simEdEstado_(ss, "▶ Cargado " + nombre + " tal como está en el editor" + (sucio ? " (con cambios SIN guardar en el catálogo)" : "") + ". Vaya al PANEL y use STEP o RUN.", "ok");
  return { ok: true, programa: nombre, listado: asm.listado };
}

// ES: Carga en la CPU y, si salió bien, va al PANEL.
// EN: Loads into the CPU and, on success, goes to the PANEL.
function simEdCargarYPanel(silencioso) {
  var r = simEdCargar(!!silencioso);
  if (r.ok) simEdIrPanel();
  return r;
}

// ES: RESTAURAR: repone P1-P3 originales tras confirmar; los programas propios no se tocan.
// EN: RESTAURAR: restores the original P1-P3 after confirmation; user programs are untouched.
function simEdRestaurar(confirmado) {
  var ss = simLibro_();
  var desdeCasilla = confirmado && typeof confirmado === "object" && confirmado.desdeCasilla;
  var si;
  var textoR = "¿Reponer P1, P2 y P3 con su código original? Los cambios hechos a esos tres se pierden. Sus programas propios no se tocan.";
  if (typeof confirmado === "boolean") si = confirmado;
  else if (desdeCasilla) si = simEdConfirmarEnHoja_(ss, "RESTAURAR", "P1-P3", "Para reponer P1, P2 y P3 originales, vuelva a marcar RESTAURAR EJEMPLOS en los próximos 15 s. Los cambios de esos tres se pierden; los programas propios no se tocan.");
  else {
    si = simEdConfirmar_("Restaurar ejemplos", textoR);
    if (si === null) si = simEdConfirmarEnHoja_(ss, "RESTAURAR", "P1-P3", "El diálogo no está disponible aquí. Vuelva a marcar RESTAURAR EJEMPLOS (o el menú) en 15 s para reponer P1-P3.");
  }
  if (si === false) {
    var pendR = simEdLeerPendiente_(ss);
    if (pendR && pendR.clave === "RESTAURAR") return "pendiente";
    simEdEstado_(ss, "Restauración cancelada.", "info");
    return "cancelado";
  }
  var lista = simEdLeerCat_(ss);
  var ej = simEdEjemplos_();
  var ahora = simEdAhora_(ss);
  var i;
  var j;
  for (i = 0; i < ej.length; i++) {
    var reg = { id: ej[i].id, nombre: ej[i].nombre, fuente: ej[i].fuente, tipo: "EJEMPLO", guardado: ahora, bytes: simEdBytesDe_(ej[i].fuente) };
    var pos = -1;
    for (j = 0; j < lista.length; j++) if (lista[j].id === reg.id) pos = j;
    if (pos >= 0) lista[pos] = reg;
    else lista.splice(Math.min(i, lista.length), 0, reg);
  }
  simEdEscribirCat_(ss, lista);
  simEdActualizarListas_(ss);
  var cab = simEdLeerCabecera_(ss);
  if (/^P[123]$/.test(cab.id)) simEdAbrir(cab.id);
  simEdEstado_(ss, "↺ P1, P2 y P3 restaurados en el catálogo. Programas propios intactos: " + (lista.length - 3) + ".", "ok");
  return "restaurado";
}

// ES: Activa la hoja PANEL para Step / Run.
// EN: Activates the PANEL sheet for Step / Run.
function simEdIrPanel() {
  var ss = simLibro_();
  var panel = ss.getSheetByName("PANEL");
  if (panel) ss.setActiveSheet(panel);
  return "PANEL";
}

// ---------------------------------------------------------------- disparadores
// EN: triggers

// ES: Disparador de edición: casillas de acciones, ID del programa y cambios del código fuente.
// EN: Edit trigger: action checkboxes, program ID and source-code changes.
function simEdAlEditar(ev) {
  var hoja, fila, col, ss;
  try {
    hoja = ev.range.getSheet();
    fila = ev.range.getRow();
    col = ev.range.getColumn();
    ss = hoja.getParent ? hoja.getParent() : simLibro_();
    if (col === SIMED.colChk && fila >= SIMED.f0 && fila < SIMED.f0 + SIMED.acciones.length) {
      if (typeof simCasillaMarcada_ === "function" ? !simCasillaMarcada_(ev.value, ev.range) : String(ev.value).toUpperCase() !== "TRUE" && ev.value !== true) return;
      // Desmarcar ya, aunque la acción falle: así no se queda la casilla prendida.
      // EN: Uncheck right away, even if the action fails, so the box is not left ticked.
      try { ev.range.setValue(false); } catch (errChk) {}
      var accion = SIMED.acciones[fila - SIMED.f0][0];
      try {
        // Camino de casilla: nunca llama a getUi (el activador simple no puede).
        // EN: Checkbox path: never calls getUi (a simple trigger cannot).
        if (accion === "ABRIR") simEdAbrir();
        else if (accion === "NUEVO") simEdNuevo();
        else if (accion === "GUARDAR") simEdGuardar();
        else if (accion === "BORRAR") simEdBorrar({ desdeCasilla: true });
        else if (accion === "ENSAMBLAR") simEdEnsamblar(true);
        else if (accion === "CARGAR") simEdCargarYPanel(true);
        else if (accion === "RESTAURAR") simEdRestaurar({ desdeCasilla: true });
        else if (accion === "PANEL") simEdIrPanel();
      } catch (errAcc) {
        simEdEstado_(ss, "✖ " + accion + " falló: " + (errAcc && errAcc.message ? errAcc.message : errAcc), "error");
      }
      return;
    }
    if (fila === SIMED.fId && col === SIMED.colCod) {
      var id = simEdNormId_(ev.value);
      if (!id) {
        simEdEstado_(ss, "✖ ID inválido. Use una letra seguida de letras, números o _ (máx. 12).", "error");
        return;
      }
      if (simEdBuscar_(ss, id)) simEdEstado_(ss, "ID " + id + " existe en el catálogo: marque ABRIR para traerlo (descarta lo que no guardó) o GUARDAR para sobrescribirlo con el editor.", "info");
      else simEdEstado_(ss, "ID nuevo " + id + ": marque NUEVO para empezar en blanco, o GUARDAR para guardar el código actual con este ID.", "info");
      simEdInfo_(ss, id);
      return;
    }
    if ((col === SIMED.colCod && fila >= SIMED.f0 && fila < SIMED.f0 + SIMED.n) || (fila === SIMED.fNombre && col === SIMED.colCod)) {
      var cab = simEdLeerCabecera_(ss);
      simEdEstado_(ss, "✎ Editor modificado" + (cab.id ? " (" + cab.id + ")" : "") + ", cambios sin guardar. Marque ENSAMBLAR para revisar o GUARDAR para persistir. LOAD usa el texto actual.", "info");
    }
  } catch (err) {
    try {
      ss = ss || (typeof simLibro_ === "function" ? simLibro_() : null);
      if (ss) simEdEstado_(ss, "✖ Editor: " + (err && err.message ? err.message : err), "error");
    } catch (err2) {}
  }
}

// PANEL!N3 cambió: abre ese programa en el editor (LOAD carga el editor).
// EN: PANEL!N3 changed: opens that program in the editor (LOAD loads the editor).
function simEdAlCambiarSelector(valor) {
  var ss = simLibro_();
  var id = simEdNormId_(valor);
  if (!id) return;
  var cab = simEdLeerCabecera_(ss);
  if (cab.id === id) return;
  if (simEdSucio_(ss)) {
    simEdEstado_(ss, "⚠ El editor tiene cambios sin guardar de " + (cab.id || "un programa nuevo") + ". No se abrió " + id + ". Guarde o marque ABRIR.", "aviso");
    var panel = ss.getSheetByName("PANEL");
    if (panel && cab.id && simEdBuscar_(ss, cab.id)) {
      var mapa = simMapaPanel_();
      panel.getRange(mapa.prog[0], mapa.prog[1]).setValue(cab.id);
    }
    return;
  }
  simEdAbrir(id);
}

// ---------------------------------------------------------------- dibujo de PROGRAMAS
// EN: drawing the PROGRAMAS sheet

// ES: Lee lo que había en el editor antes de redibujar la hoja, para no perderlo.
// EN: Reads what was in the editor before redrawing the sheet, so it is not lost.
function simEdLeerPrevio_(hoja) {
  var prev = { id: "", nombre: "", texto: "" };
  if (!hoja) return prev;
  try {
    if (String(hoja.getRange(SIMED.fId, SIMED.colAcc).getValue()) === SIMED_MARCA) {
      var v = hoja.getRange(SIMED.fId, SIMED.colCod, 2, 1).getValues();
      prev.id = simEdNormId_(v[0][0]);
      prev.nombre = String(v[1][0] || "");
      var cod = hoja.getRange(SIMED.f0, SIMED.colCod, SIMED.n, 1).getValues();
      prev.texto = simEdLimpiarTexto_(cod.map(function (f) { return String(f[0] || ""); }).join("\n"));
      return prev;
    }
    // Editor antiguo (v1/v3): B1 = programa, B5:D44 = etiqueta | instrucción | comentario.
    if (String(hoja.getRange(4, 1).getValue()) === "Línea") {
      prev.id = simEdNormId_(hoja.getRange(1, 2).getValue());
      var viejas = hoja.getRange(5, 2, 40, 3).getValues();
      var lineas = [];
      var i;
      for (i = 0; i < viejas.length; i++) {
        var et = String(viejas[i][0] || "").trim();
        var ins = String(viejas[i][1] || "").trim();
        var com = String(viejas[i][2] || "").trim();
        var t = "";
        if (et) t += et.replace(/:$/, "") + ":";
        if (ins) t += (t ? " " : "") + ins;
        if (com) t += (t ? " " : "") + "; " + com;
        lineas.push(t);
      }
      prev.texto = simEdLimpiarTexto_(lineas.join("\n"));
    }
  } catch (err) {}
  return prev;
}

// ES: Dibuja la hoja PROGRAMAS (cabecera, editor, acciones, anchos) y siembra el catálogo.
// EN: Draws the PROGRAMAS sheet (header, editor, actions, widths) and seeds the catalog.
function simEdPreparar_(ss) {
  var previa = ss.getSheetByName(SIMED.hoja);
  var prev = simEdLeerPrevio_(previa);
  simEdSembrar_(ss);
  var hoja = simHoja_(ss, SIMED.hoja);
  simLimpiarLienzo_(hoja);
  if (hoja.getMaxRows() < SIMED.f0 + SIMED.n + 2) hoja.insertRowsAfter(hoja.getMaxRows(), SIMED.f0 + SIMED.n + 2 - hoja.getMaxRows());
  if (hoja.getMaxColumns() < 10) hoja.insertColumnsAfter(hoja.getMaxColumns(), 10 - hoja.getMaxColumns());
  var anchos = [64, 330, 320, 12, 54, 74, 210, 12, 30, 380];
  var i;
  for (i = 0; i < anchos.length; i++) hoja.setColumnWidth(i + 1, anchos[i]);
  var filas = SIMED.f0 + SIMED.n - 1;
  var v = [];
  var bg = [];
  var fc = [];
  var fw = [];
  var r;
  var c;
  for (r = 0; r < filas; r++) {
    v.push(["", "", "", "", "", "", "", "", "", ""]);
    bg.push(["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#F5F5F5", "#F5F5F5", "#F5F5F5", "#FFFFFF", "#FFFFFF", "#FFFFFF"]);
    fc.push(["#37474F", "#000000", "#B71C1C", "#000000", "#0D47A1", "#0D47A1", "#424242", "#000000", "#000000", "#000000"]);
    fw.push(["normal", "normal", "bold", "normal", "normal", "bold", "normal", "normal", "normal", "bold"]);
  }
  function pon(fila, col, val, fondo, color, peso) {
    v[fila - 1][col - 1] = val;
    if (fondo) bg[fila - 1][col - 1] = fondo;
    if (color) fc[fila - 1][col - 1] = color;
    if (peso) fw[fila - 1][col - 1] = peso;
  }
  for (c = 1; c <= 10; c++) { bg[0][c - 1] = "#0D1B2E"; fc[0][c - 1] = "#FFFFFF"; }
  pon(1, 1, "EDITOR DE PROGRAMAS · crear · editar · guardar · borrar · ensamblar y cargar (Assemble & Run)", "#0D1B2E", "#FFFFFF", "bold");
  pon(SIMED.fId, 1, "ID", "#E3F2FD", "#0D47A1", "bold");
  pon(SIMED.fId, 2, "", "#FFF9C4", "#000000", "bold");
  pon(SIMED.fId, 3, "", "#FFFFFF", "#455A64", "normal");
  pon(SIMED.fId, SIMED.colAcc, SIMED_MARCA, "#FFFFFF", "#CFD8DC", "normal");
  pon(SIMED.fNombre, 1, "Nombre", "#E3F2FD", "#0D47A1", "bold");
  pon(SIMED.fNombre, 2, "", "#FFF9C4", "#000000", "normal");
  pon(SIMED.fNombre, 3, "B2 = ID (lista o uno nuevo) · B3 = nombre · columna B = código", "#FFFFFF", "#78909C", "normal");
  pon(SIMED.fEstado, 1, "Estado", "#E3F2FD", "#0D47A1", "bold");
  pon(SIMED.fEstado, 2, "Listo.", "#0D47A1", "#FFFFFF", "bold");
  var cab = [[1, "Línea"], [2, "Código fuente (una instrucción por fila)"], [3, "⚠ Error de sintaxis de esa línea"], [5, "VA"], [6, "Bytes"], [7, "Ensamblado"], [9, "✓"], [10, "ACCIONES · marque la casilla"]];
  for (i = 0; i < cab.length; i++) pon(SIMED.fCab, cab[i][0], cab[i][1], "#1F4E78", "#FFFFFF", "bold");
  for (r = 0; r < SIMED.n; r++) {
    pon(SIMED.f0 + r, 1, r + 1, "#ECEFF1", "#607D8B", "normal");
    bg[SIMED.f0 + r - 1][1] = r % 2 ? "#FAFAFA" : "#FFFFFF";
  }
  for (i = 0; i < SIMED.acciones.length; i++) {
    var colorAcc = SIMED.acciones[i][0] === "BORRAR" ? "#FFEBEE" : (SIMED.acciones[i][0] === "CARGAR" ? "#E8F5E9" : "#E3F2FD");
    pon(SIMED.f0 + i, SIMED.colChk, false, colorAcc, null, null);
    pon(SIMED.f0 + i, SIMED.colAcc, SIMED.acciones[i][1], colorAcc, SIMED.acciones[i][0] === "BORRAR" ? "#B71C1C" : "#0D47A1", "bold");
  }
  var demo = [
    "DEMO EN 2 MINUTOS",
    "1. B2: escriba SUMA → marque NUEVO.",
    "2. En B7.. escriba:  MOV AX, 02H / ADD AX, 03H / HLT",
    "3. Marque GUARDAR → queda en CATALOGO y en PANEL ▸ Programa.",
    "4. Cambie 03H por 300H → ENSAMBLAR: error con línea y causa.",
    "5. Corrija → ENSAMBLAR Y CARGAR → PANEL → STEP / RUN hasta HLT.",
    "6. Edite P1 (p. ej. MOV BX, 05H) → LOAD en PANEL carga ESE texto.",
    "7. B2 = SUMA → BORRAR dos veces en 15 s (o el menú, con diálogo).",
    "8. RESTAURAR EJEMPLOS repone P1-P3 originales."
  ];
  for (i = 0; i < demo.length; i++) pon(SIMED.f0 + SIMED.acciones.length + 1 + i, SIMED.colAcc, demo[i], i ? "#FFFDE7" : "#F9A825", "#3E2723", i ? "normal" : "bold");
  var todo = hoja.getRange(1, 1, filas, 10);
  todo.setValues(v);
  todo.setBackgrounds(bg);
  todo.setFontColors(fc);
  todo.setFontWeights(fw);
  todo.setVerticalAlignment("middle");
  hoja.getRange(1, 1, 1, 10).merge();
  hoja.getRange(1, 1).setFontSize(13);
  hoja.getRange(SIMED.fEstado, 2, 1, 6).merge();
  hoja.getRange(SIMED.fEstado, 2).setWrap(true);
  hoja.setRowHeight(SIMED.fEstado, 40);
  hoja.getRange(SIMED.f0, SIMED.colCod, SIMED.n, 1).setFontFamily("Roboto Mono");
  hoja.getRange(SIMED.f0, SIMED.colVA, SIMED.n, 3).setFontFamily("Roboto Mono");
  hoja.getRange(SIMED.f0, SIMED.colErr, SIMED.n, 1).setFontSize(9);
  hoja.getRange(SIMED.fId, SIMED.colAcc).setFontSize(7);
  hoja.getRange(SIMED.f0, SIMED.colChk, SIMED.acciones.length, 1).insertCheckboxes();
  if (hoja.setFrozenRows) hoja.setFrozenRows(SIMED.fCab);
  simBorde_(hoja.getRange(SIMED.fCab, 1, SIMED.n + 1, 3), "#B0BEC5");
  simBorde_(hoja.getRange(SIMED.fCab, SIMED.colVA, SIMED.n + 1, 3), "#B0BEC5");
  simBorde_(hoja.getRange(SIMED.fCab, SIMED.colChk, SIMED.acciones.length + 1, 2), "#90A4AE");
  simProteger_(hoja, [
    hoja.getRange(SIMED.fId, SIMED.colCod, 2, 1),
    hoja.getRange(SIMED.f0, SIMED.colCod, SIMED.n, 1),
    hoja.getRange(SIMED.f0, SIMED.colChk, SIMED.acciones.length, 1)
  ]);
  simEdActualizarListas_(ss);
  // Contenido: el texto previo del editor (aunque no esté guardado) o el programa en CPU.
  var id = prev.id;
  if (prev.texto) {
    var nombre = prev.nombre || (simEdBuscar_(ss, id) ? simEdBuscar_(ss, id).nombre : id);
    simEdPonerCabecera_(ss, id, nombre);
    simEdPonerEditor_(ss, prev.texto);
    simEdVolcar_(ss, simEnsamblar(prev.texto));
    simEdInfo_(ss, id);
    simEdEstado_(ss, "Editor preparado. Se conservó el texto que tenía el editor" + (id ? " (" + id + ")" : "") + ".", "info");
  } else {
    var enCpu = simEdProgramaEnCpu_(ss);
    var abrir = simEdBuscar_(ss, enCpu) ? enCpu : simEdIds_(ss)[0];
    simEdAbrir(abrir);
  }
  return hoja;
}

// ---------------------------------------------------------------- alertas de demostración (menú)
// EN: demo alerts (menu)

// ES: Alerta de demostración: carga en la CPU un programa con un opcode inexistente.
// EN: Demo alert: loads into the CPU a program with a non-existent opcode.
function simEdDemoOpcode() {
  var ss = simLibro_();
  // Carga la demo en la CPU sin tocar el editor ni el selector N3.
  // EN: Loads the demo into the CPU without touching the editor or the N3 selector.
  var fuente = "; Alerta: opcode desconocido. F8H = opcode 31 (la ISA llega a 23).\nMOV AX, 01H\nDB F8H, 00H\nHLT";
  if (typeof simPedirPausa_ === "function") simPedirPausa_(true);
  var r = simConCandado_(function () {
    var e = simLeerEstado_(ss);
    var res = simCargarTexto(e, fuente, "ALERTA_OP");
    if (res.ok) simEscribirEstado_(ss, e);
    return res;
  }, 12000);
  simEdEstado_(ss, "Demo en la CPU: ALERTA_OP (el editor no se modificó). En PANEL haga RUN: al decodificar F8H sale la alerta roja y la CPU se detiene.", "aviso");
  return r;
}

// ES: Aplica una inyección de fallo al estado de la CPU bajo candado.
// EN: Applies a fault injection to the CPU state under lock.
function simEdInyectar_(fn, texto) {
  var ss = simLibro_();
  return simConCandado_(function () {
    var e = simLeerEstado_(ss);
    if (e.fase === "HALT" || e.fase === "ERROR") simReset(e);
    fn(e);
    e.evento = texto;
    simEscribirEstado_(ss, e);
    return texto;
  });
}

// Inyección de fallo: MAR = 200H y la próxima fase lee código en esa VA.
// EN: Fault injection: MAR = 200H and the next phase reads code at that VA.
function simEdDemoVA() {
  return simEdInyectar_(function (e) { e.mar = 0x200; e.fase = "F2"; }, "Inyección: MAR = 200H. Pulse STEP: la MMU rechaza VA > 1FFH.");
}

// Inyección de fallo: la VPN del PC apunta al marco 8, que no existe.
// EN: Fault injection: the PC's VPN points to frame 8, which does not exist.
function simEdDemoPA() {
  return simEdInyectar_(function (e) {
    var vpn = (e.pc >> 5) & 15;
    if (vpn === 15) vpn = 0;
    e.paginas[vpn] = { p: 1, pfn: 8, dirty: 0, ref: 0, orden: 1, uso: 1, fija: 0 };
    e.fase = "F1";
  }, "Inyección: la tabla de páginas apunta al marco 8 (no existe). Pulse STEP dos veces: PA > FFH.");
}

// ---------------------------------------------------------------- pruebas en memoria
// EN: in-memory tests

// ES: Pruebas en memoria del editor CRUD (sin hoja real); devuelve los fallos.
// EN: In-memory tests of the CRUD editor (no real sheet); returns the failures.
function simProbarEditor() {
  var fallos = [];
  var total = 0;
  function caso(nombre, fn) {
    total++;
    try { fn(); } catch (err) { fallos.push(nombre + ": excepción " + (err && err.message ? err.message : err)); }
  }
  function ok(c, m) { if (!c) fallos.push(m); }
  caso("E1 errores con línea y causa", function () {
    var a = simEnsamblar("MOV AX, 01H\nMOVE AX, 02H\nMOV EX, 01H\nLD AX, [200H]\nMOV AX, 300\nJNZ nada\nHLT");
    var t = a.errores.join(" | ");
    ok(!a.ok, "debe fallar");
    ok(t.indexOf("Linea 2: mnemonico desconocido 'MOVE'") >= 0, "mnemónico desconocido con línea: " + t);
    ok(t.indexOf("Linea 3: registro invalido 'EX'") >= 0, "registro inválido con línea: " + t);
    ok(t.indexOf("Linea 4: direccion 200H fuera de rango") >= 0, "dirección fuera de rango: " + t);
    ok(t.indexOf("Linea 5: inmediato 12CH (300) fuera de rango (00H-FFH)") >= 0, "inmediato fuera de rango: " + t);
    ok(t.indexOf("Linea 6: etiqueta no encontrada 'NADA'") >= 0, "etiqueta no encontrada: " + t);
  });
  caso("E2 alerta opcode desconocido", function () {
    var e = simEstadoInicial();
    simCargarTexto(e, "MOV AX, 01H\nDB F8H, 00H\nHLT", "X");
    simHastaFin(e);
    ok(e.fase === "ERROR" && String(e.error).indexOf("Opcode desconocido 31") === 0 && String(e.evento).indexOf("Opcode") === 0, "opcode: " + e.fase + " " + e.error);
  });
  caso("E3 alerta VA > 1FFH", function () {
    var e = simEstadoInicial();
    simCargarTexto(e, "HLT", "X");
    e.mar = 0x200;
    e.fase = "F2";
    simMicroPaso(e);
    ok(e.fase === "ERROR" && String(e.error).indexOf("VA fuera de rango: 200H > 1FFH") === 0, "VA: " + e.error);
  });
  caso("E4 alerta PA > FFH", function () {
    var e = simEstadoInicial();
    simCargarTexto(e, "HLT", "X");
    e.paginas[0] = { p: 1, pfn: 8, dirty: 0, ref: 0, orden: 1, uso: 1, fija: 0 };
    simMicroPaso(e);
    simMicroPaso(e);
    ok(e.fase === "ERROR" && String(e.error).indexOf("PA fuera de rango: 100H > FFH") === 0, "PA: " + e.error);
  });
  caso("E5 programas válidos no disparan alertas", function () {
    var ids = ["P1", "P2", "P3"];
    var i;
    for (i = 0; i < ids.length; i++) {
      var e = simEstadoInicial();
      simCargarTexto(e, simCatalogo()[i].lineas.join("\n"), ids[i]);
      if (ids[i] === "P2") simTeclear(e, "HOLA1234");
      simHastaFin(e);
      ok(e.fase === "HALT" && !e.error, ids[i] + " termina en HALT sin alerta: " + e.fase + " " + e.error);
    }
  });
  caso("E6 micro-palabra con 19 focos y High-Z", function () {
    var e = simEstadoInicial();
    simCargarTexto(e, "MOV AX, 01H\nHLT", "X");
    simMicroPaso(e);
    var f = simV3Focos_(e);
    ok(f.length === 19, "19 focos y hay " + f.length);
    var mapa = {};
    var i;
    for (i = 0; i < f.length; i++) mapa[f[i].nombre] = f[i].valor;
    ok(mapa.En_PC === "1" && mapa.Ld_MAR === "1", "F1 enciende En_PC y Ld_MAR");
    ok(mapa.En_MDR === "Z" && mapa.En_AX === "Z" && mapa.Mem_R === "0", "inactivos: En_* en High-Z, Mem_R en 0");
  });
  caso("E7 bus de control: reloj alterna y reset", function () {
    var e = simEstadoInicial();
    var l0 = simV3LineasControl_(e);
    ok(l0.RESET === 1 && l0.CLOCK === 0, "tras reset: RESET=1, CLOCK=0");
    simCargarTexto(e, "MOV AX, 01H\nHLT", "X");
    simMicroPaso(e);
    var l1 = simV3LineasControl_(e);
    simMicroPaso(e);
    var l2 = simV3LineasControl_(e);
    ok(l1.CLOCK !== l2.CLOCK, "CLOCK cambia en cada micro-paso");
    var lectura = null;
    var k;
    for (k = 0; k < 12 && !lectura; k++) {
      simMicroPaso(e);
      var l = simV3LineasControl_(e);
      if (l.READ) lectura = l;
    }
    ok(lectura && lectura.WRITE === 0 && lectura.RESET === 0 && lectura.IO === 0, "una lectura de código enciende solo READ");
  });
  return { ok: fallos.length === 0, total: total, fallos: fallos };
}
