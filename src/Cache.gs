// Cache.gs — L1I 1×8, L1D 1×8, L2 directa 4×8.
// Etiquetas físicas, después de la MMU.
// Write-through y write-allocate. Sin dirty de línea.
// L2 solo cuenta demanda (fallo de L1). El write-through con acierto
// de L1D actualiza L2 en un contador de mantenimiento, fuera de la tasa.
// EN: Cache.gs — L1I 1×8, L1D 1×8, direct-mapped L2 4×8.
//    Physical tags, after the MMU. Write-through and write-allocate. No line dirty bit.
//    L2 counts demand only (L1 misses). A write-through with an L1D hit updates L2
//    in a maintenance counter, outside the hit rate.

// #92: la E/S ya no vive en la RAM (marco 7 paginable). Ninguna PA es E/S;
// IN y OUT no llaman a la caché.
// EN: #92: I/O no longer lives in RAM (frame 7 is pageable). No PA is I/O;
//    IN and OUT do not call the cache.
function simCacheEsIO(pa) {
  return false;
}

// ES: Cuenta acierto/fallo de L1 (I o D, lectura o escritura) y deja la nota de caché.
// EN: Counts an L1 hit/miss (I or D, read or write) and sets the cache note.
function simContarL1(e, nivel, hit, escritura) {
  if (nivel === "I") {
    if (hit) e.cont.l1iH++;
    else e.cont.l1iM++;
    e.cacheNota = hit ? "L1I HIT" : "L1I MISS";
    return;
  }
  if (escritura) {
    if (hit) e.cont.l1dWH++;
    else e.cont.l1dWM++;
  } else if (hit) e.cont.l1dRH++;
  else e.cont.l1dRM++;
  e.cacheNota = hit ? "L1D HIT" : "L1D MISS";
}

// ES: Cuenta acierto/fallo de L2 (solo demanda) y lo agrega a la nota.
// EN: Counts an L2 hit/miss (demand only) and appends it to the note.
function simContarL2(e, hit) {
  if (hit) e.cont.l2H++;
  else e.cont.l2M++;
  e.cacheNota = e.cacheNota + (hit ? " L2 HIT" : " L2 MISS");
}

// ES: Copia 8 bytes a una línea y la marca válida con su base y etiqueta.
// EN: Copies 8 bytes into a line and marks it valid with its base and tag.
function simCopiarLinea(dst, src, base, tag) {
  dst.v = 1;
  dst.tag = tag;
  dst.base = base;
  var i;
  for (i = 0; i < 8; i++) dst.b[i] = src[i];
}

// ES: Trae una línea de 8 bytes desde la RAM a la línea dada (relleno de L2).
// EN: Fetches an 8-byte line from RAM into the given line (L2 fill).
function simLlenarDesdeRam(e, linea, base, tag) {
  var bytes = [];
  var i;
  for (i = 0; i < 8; i++) bytes.push(e.ram[base + i] & 255);
  simCopiarLinea(linea, bytes, base, tag);
  return bytes;
}

// ES: Deja una línea inválida y a cero.
// EN: Makes a line invalid and zeroed.
function simInvalidarLinea(linea) {
  linea.v = 0;
  linea.tag = 0;
  linea.base = -1;
  var i;
  for (i = 0; i < 8; i++) linea.b[i] = 0;
}

// ES: Invalida las líneas de L1I, L1D y L2 que caen en un marco (al reemplazar o editar la página).
// EN: Invalidates the L1I, L1D and L2 lines that fall inside a frame (on page replacement or edit).
function simInvalidarMarco(e, pfn) {
  var inicio = pfn * 32;
  var fin = inicio + 32;
  function toca(linea) {
    return linea.v && linea.base >= inicio && linea.base < fin;
  }
  if (toca(e.l1i)) simInvalidarLinea(e.l1i);
  if (toca(e.l1d)) simInvalidarLinea(e.l1d);
  var i;
  for (i = 0; i < 4; i++) if (toca(e.l2[i])) simInvalidarLinea(e.l2[i]);
}

// ES: Invalida toda la jerarquía de caché.
// EN: Invalidates the whole cache hierarchy.
function simInvalidarTodo(e) {
  simInvalidarLinea(e.l1i);
  simInvalidarLinea(e.l1d);
  var i;
  for (i = 0; i < 4; i++) simInvalidarLinea(e.l2[i]);
}

// ES: Coherencia simple: tras escribir en L1D, invalida la misma línea en L1I.
// EN: Simple coherence: after a write to L1D, invalidates the same line in L1I.
function simInvalidarOtraL1(e, base) {
  if (e.l1i.v && e.l1i.base === base) simInvalidarLinea(e.l1i);
}

// ES: Lectura por la jerarquía: L1 (I o D) → L2 directa de 4 líneas → RAM. Una PA de E/S va directa (BYPASS).
// EN: Read through the hierarchy: L1 (I or D) → 4-line direct-mapped L2 → RAM. An I/O PA goes straight through (BYPASS).
function simCacheLeer(e, pa, tipo) {
  pa = pa & 255;
  if (simCacheEsIO(pa)) {
    e.cacheNota = "BYPASS";
    return e.ram[pa] & 255;
  }
  var base = pa & ~7;
  var off = pa & 7;
  var l1 = tipo === "I" ? e.l1i : e.l1d;
  if (l1.v && l1.base === base) {
    simContarL1(e, tipo, true, false);
    return l1.b[off] & 255;
  }
  simContarL1(e, tipo, false, false);
  var idx = (pa >> 3) & 3;
  var tag = pa >> 5;
  var l2 = e.l2[idx];
  var hitL2 = l2.v && l2.base === base && l2.tag === tag;
  var bytes;
  if (hitL2) {
    simContarL2(e, true);
    bytes = l2.b.slice();
  } else {
    simContarL2(e, false);
    bytes = simLlenarDesdeRam(e, l2, base, tag);
  }
  simCopiarLinea(l1, bytes, base, base >> 3);
  return l1.b[off] & 255;
}

// ES: Escritura write-through y write-allocate: siempre actualiza la RAM; en fallo trae la línea a L2 y L1D.
// EN: Write-through and write-allocate: always updates RAM; on a miss it brings the line into L2 and L1D.
function simCacheEscribir(e, pa, valor) {
  pa = pa & 255;
  valor = valor & 255;
  if (simCacheEsIO(pa)) {
    e.ram[pa] = valor;
    e.cacheNota = "BYPASS";
    return valor;
  }
  var base = pa & ~7;
  var off = pa & 7;
  var idx = (pa >> 3) & 3;
  var tag = pa >> 5;
  var l2 = e.l2[idx];
  if (e.l1d.v && e.l1d.base === base) {
    simContarL1(e, "D", true, true);
    e.l1d.b[off] = valor;
    e.ram[pa] = valor;
    if (l2.v && l2.base === base && l2.tag === tag) {
      l2.b[off] = valor;
      e.cont.mant++;
      e.cacheNota = e.cacheNota + " MANT";
    }
    simInvalidarOtraL1(e, base);
    return valor;
  }
  simContarL1(e, "D", false, true);
  var hitL2 = l2.v && l2.base === base && l2.tag === tag;
  if (!hitL2) {
    simContarL2(e, false);
    simLlenarDesdeRam(e, l2, base, tag);
  } else simContarL2(e, true);
  l2.b[off] = valor;
  e.ram[pa] = valor;
  simCopiarLinea(e.l1d, l2.b, base, base >> 3);
  simInvalidarOtraL1(e, base);
  return valor;
}
