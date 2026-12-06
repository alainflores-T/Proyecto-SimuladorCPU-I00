"use strict";
// Carga el motor real (src/*.gs) en un contexto de Node, igual que test/run.js.
var fs = require("fs");
var path = require("path");
var vm = require("vm");
var raiz = path.resolve(__dirname, "..", "..");
var archivos = ["Estado", "Cache", "Memoria", "ES", "CPU", "Ensamblador"];
var ctx = { console: console, Math: Math, parseInt: parseInt, isNaN: isNaN, Object: Object, Array: Array, String: String, Number: Number, Error: Error, JSON: JSON, RegExp: RegExp };
vm.createContext(ctx);
archivos.forEach(function (a) {
  vm.runInContext(fs.readFileSync(path.join(raiz, "src", a + ".gs"), "utf8"), ctx, { filename: a + ".gs" });
});
module.exports = ctx;
