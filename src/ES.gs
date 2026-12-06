// ES.gs — cola de teclado y LCD 8×1 en la ventana de E/S (VPN 15).
// #92: los dispositivos tienen sus propios 16 bytes (e.es): puertos
// F0H-F7H = cola KBD y F8H-FFH = LCD, en VA 1F0H-1FFH. No ocupan un marco
// de RAM. IN y OUT no pasan por la caché. Con la cola vacía, IN espera
// (#94). La novena tecla no entra.

function simEsBytes_(e) {
  if (!e.es || e.es.length !== 16) e.es = simCeros(16);
  return e.es;
}

function simKbdByte(e, i) { return simEsBytes_(e)[i & 7] & 255; }
function simLcdByte(e, i) { return simEsBytes_(e)[8 + (i & 7)] & 255; }

function simCodigoTecla(texto) {
  var raw = String(texto === null || typeof texto === "undefined" ? "" : texto);
  if (raw === "") return { ok: false, error: "Tecla vacía" };
  if (raw.toUpperCase() === "ENTER") return { ok: true, byte: 0x0D };
  if (raw.length !== 1) return { ok: false, error: "Una tecla o ENTER" };
  var code = raw.charCodeAt(0);
  if (code < 0 || code > 255) return { ok: false, error: "Fuera de un byte" };
  return { ok: true, byte: code };
}

function simMeterTecla_(e, byte) {
  if (e.kbdCount >= 8) return { ok: false, error: "Cola llena" };
  simEsBytes_(e)[e.kbdTail & 7] = byte & 255;
  e.kbdTail = (e.kbdTail + 1) & 7;
  e.kbdCount++;
  return { ok: true, byte: byte & 255 };
}

function simTeclear(e, texto) {
  var raw = String(texto === null || typeof texto === "undefined" ? "" : texto);
  if (raw === "") return { ok: false, error: "Tecla vacía" };
  if (raw.toUpperCase() === "ENTER") return simMeterTecla_(e, 0x0D);
  if (raw.length === 1) {
    var codigo = simCodigoTecla(raw);
    if (!codigo.ok) return codigo;
    return simMeterTecla_(e, codigo.byte);
  }
  if (e.kbdCount + raw.length > 8) {
    return { ok: false, error: "Cola de 8. Quedan " + (8 - e.kbdCount) + " huecos." };
  }
  var i;
  for (i = 0; i < raw.length; i++) {
    if (raw.charCodeAt(i) > 255) return { ok: false, error: "Fuera de un byte" };
  }
  var ultimo = 0;
  for (i = 0; i < raw.length; i++) ultimo = simMeterTecla_(e, raw.charCodeAt(i)).byte;
  return { ok: true, byte: ultimo, n: raw.length };
}

function simBorrarTecla(e) {
  if (!e.kbdCount) return { ok: false, error: "Cola vacía" };
  e.kbdTail = (e.kbdTail + 7) & 7;
  e.kbdCount--;
  simEsBytes_(e)[e.kbdTail & 7] = 0;
  return { ok: true, byte: 0 };
}

function simEsTecla_(texto) {
  var t = String(texto || "");
  if (t.length === 1 && t >= "A" && t <= "Z") return true;
  if (t.length === 1 && t >= "0" && t <= "9") return true;
  if (t === "Espacio" || t === "Borrar") return true;
  return false;
}

function simLimpiarCola(e) {
  var i;
  for (i = 0; i < 8; i++) simEsBytes_(e)[i] = 0;
  e.kbdHead = 0;
  e.kbdTail = 0;
  e.kbdCount = 0;
  return e;
}

function simLimpiarLcd(e) {
  var i;
  for (i = 0; i < 8; i++) simEsBytes_(e)[8 + i] = 0;
  e.lcdCursor = 0;
  return e;
}

function simGlifo(n) {
  n = n & 255;
  if (n >= 32 && n <= 126) return String.fromCharCode(n);
  if (n === 0) return "";
  return ".";
}
