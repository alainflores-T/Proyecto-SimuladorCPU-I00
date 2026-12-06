// ES.gs — cola de teclado y LCD 8×1 en la ventana de E/S (VPN 15).
// #92: los dispositivos tienen sus propios 16 bytes (e.es): puertos
// F0H-F7H = cola KBD y F8H-FFH = LCD, en VA 1F0H-1FFH. No ocupan un marco
// de RAM. IN y OUT no pasan por la caché. Con la cola vacía, IN espera
// (#94). La novena tecla no entra.
// EN: ES.gs — keyboard queue and 8×1 LCD in the I/O window (VPN 15).
//    #92: devices have their own 16 bytes (e.es): ports F0H-F7H = KBD queue and
//    F8H-FFH = LCD, at VA 1F0H-1FFH. They take no RAM frame. IN and OUT bypass
//    the cache. With an empty queue, IN waits (#94). The ninth key is rejected.

// ES: Los 16 bytes de dispositivos (e.es); los crea si faltan.
// EN: The 16 device bytes (e.es); creates them if missing.
function simEsBytes_(e) {
  if (!e.es || e.es.length !== 16) e.es = simCeros(16);
  return e.es;
}

// ES: Byte i de la cola del teclado (F0H-F7H).
// EN: Byte i of the keyboard queue (F0H-F7H).
function simKbdByte(e, i) { return simEsBytes_(e)[i & 7] & 255; }
// ES: Byte i de la LCD 8×1 (F8H-FFH).
// EN: Byte i of the 8×1 LCD (F8H-FFH).
function simLcdByte(e, i) { return simEsBytes_(e)[8 + (i & 7)] & 255; }

// ES: Convierte una tecla (un carácter o ENTER = 0DH) en su byte.
// EN: Converts a key (one character or ENTER = 0DH) into its byte.
function simCodigoTecla(texto) {
  var raw = String(texto === null || typeof texto === "undefined" ? "" : texto);
  if (raw === "") return { ok: false, error: "Tecla vacía" };
  if (raw.toUpperCase() === "ENTER") return { ok: true, byte: 0x0D };
  if (raw.length !== 1) return { ok: false, error: "Una tecla o ENTER" };
  var code = raw.charCodeAt(0);
  if (code < 0 || code > 255) return { ok: false, error: "Fuera de un byte" };
  return { ok: true, byte: code };
}

// ES: Encola un byte en el teclado; falla si la cola de 8 está llena.
// EN: Enqueues a byte on the keyboard; fails if the 8-entry queue is full.
function simMeterTecla_(e, byte) {
  if (e.kbdCount >= 8) return { ok: false, error: "Cola llena" };
  simEsBytes_(e)[e.kbdTail & 7] = byte & 255;
  e.kbdTail = (e.kbdTail + 1) & 7;
  e.kbdCount++;
  return { ok: true, byte: byte & 255 };
}

// ES: Teclea un carácter, ENTER o un texto completo si cabe en la cola.
// EN: Types a character, ENTER or a whole string if it fits in the queue.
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

// ES: Quita la última tecla encolada.
// EN: Removes the most recently queued key.
function simBorrarTecla(e) {
  if (!e.kbdCount) return { ok: false, error: "Cola vacía" };
  e.kbdTail = (e.kbdTail + 7) & 7;
  e.kbdCount--;
  simEsBytes_(e)[e.kbdTail & 7] = 0;
  return { ok: true, byte: 0 };
}

// ES: Indica si el texto es una tecla del teclado de pantalla (A-Z, 0-9, Espacio, Borrar).
// EN: Tells whether the text is an on-screen keyboard key (A-Z, 0-9, Espacio, Borrar).
function simEsTecla_(texto) {
  var t = String(texto || "");
  if (t.length === 1 && t >= "A" && t <= "Z") return true;
  if (t.length === 1 && t >= "0" && t <= "9") return true;
  if (t === "Espacio" || t === "Borrar") return true;
  return false;
}

// ES: Vacía la cola del teclado y reinicia cabeza, cola y cuenta.
// EN: Empties the keyboard queue and resets head, tail and count.
function simLimpiarCola(e) {
  var i;
  for (i = 0; i < 8; i++) simEsBytes_(e)[i] = 0;
  e.kbdHead = 0;
  e.kbdTail = 0;
  e.kbdCount = 0;
  return e;
}

// ES: Borra la LCD y reinicia el cursor.
// EN: Clears the LCD and resets the cursor.
function simLimpiarLcd(e) {
  var i;
  for (i = 0; i < 8; i++) simEsBytes_(e)[8 + i] = 0;
  e.lcdCursor = 0;
  return e;
}

// ES: Byte → carácter imprimible (ASCII 32-126); 0 es vacío y lo demás se muestra como «.».
// EN: Byte → printable character (ASCII 32-126); 0 is blank and anything else shows as ".".
function simGlifo(n) {
  n = n & 255;
  if (n >= 32 && n <= 126) return String.fromCharCode(n);
  if (n === 0) return "";
  return ".";
}
