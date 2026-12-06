"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var raiz = path.resolve(__dirname, "..");
var archivos = [
  "src/Estado.gs",
  "src/Cache.gs",
  "src/Memoria.gs",
  "src/ES.gs",
  "src/CPU.gs",
  "src/Ensamblador.gs",
  "src/Interfaz.gs",
  "src/Editor.gs",
  "src/Pruebas.gs",
  "src/Main.gs"
];

var prohibido = /openById|UrlFetchApp|DriveApp|newTrigger|doGet\s*\(|doPost\s*\(|ScriptApp\.getOAuthToken|Class\s+/;
var i;
for (i = 0; i < archivos.length; i++) {
  var texto = fs.readFileSync(path.join(raiz, archivos[i]), "utf8");
  if (prohibido.test(texto)) {
    console.error("API o construcción prohibida en " + archivos[i]);
    process.exit(1);
  }
}

var manifiesto = JSON.parse(fs.readFileSync(path.join(raiz, "appsscript.json"), "utf8"));
var ambitos = manifiesto.oauthScopes || [];
var esperados = [
  "https://www.googleapis.com/auth/spreadsheets.currentonly",
  "https://www.googleapis.com/auth/script.container.ui"
];
if (ambitos.length !== esperados.length || esperados.some(function (s) { return ambitos.indexOf(s) < 0; })) {
  console.error("El manifiesto no queda en la hoja actual y el diálogo del contenedor.");
  process.exit(1);
}
if (manifiesto.webapp || manifiesto.urlFetchWhitelist || manifiesto.executionApi) {
  console.error("El manifiesto abre web app, UrlFetch o execution API.");
  process.exit(1);
}

var contexto = {
  console: console,
  Math: Math,
  parseInt: parseInt,
  isNaN: isNaN,
  Object: Object,
  Array: Array,
  String: String,
  Number: Number,
  Error: Error,
  JSON: JSON,
  RegExp: RegExp
};
vm.createContext(contexto);
for (i = 0; i < archivos.length; i++) {
  var codigo = fs.readFileSync(path.join(raiz, archivos[i]), "utf8");
  vm.runInContext(codigo, contexto, { filename: archivos[i] });
}

var resultado = contexto.simProbarTodo();
console.log("casos=" + resultado.total + " fallos=" + resultado.fallos.length);
if (resultado.fallos.length) {
  console.log(resultado.fallos.join("\n"));
  process.exit(1);
}
// PANEL v3d, editor y alertas: mock de SpreadsheetApp en test/hoja/.
// (El antiguo test/setup-hoja.js probaba el panel anterior a v3d.)
var hijo = require("child_process");
var guiones = ["test/hoja/probar.js", "test/hoja/probar-editor.js"];
for (i = 0; i < guiones.length; i++) {
  var r = hijo.spawnSync(process.execPath, [path.join(raiz, guiones[i])], { encoding: "utf8" });
  var lineas = String(r.stdout || "").split("\n").filter(function (l) { return /^FALLO|^TOTAL|^INTERFAZ|^PRUEBAS|^EDITOR/.test(l); });
  console.log(guiones[i] + ": " + lineas.join(" | "));
  if (r.status !== 0) {
    console.log(r.stdout);
    console.error(r.stderr);
    process.exit(1);
  }
}
console.log("ok");
