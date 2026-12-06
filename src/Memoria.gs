// Memoria.gs — MMU, fallo de página y políticas FIFO / LRU / RELOJ.
// VA 9 bits: VPN = VA[8:5], offset = VA[4:0].
// PA = PFN * 32 + offset, 8 bits.
// #92: los 8 marcos (0..7) son paginables. La VPN 15 es la ventana de E/S
// (teclado y LCD, ES.gs): siempre presente, sin marco de RAM y nunca víctima.
// EN: Memoria.gs — MMU, page fault and FIFO / LRU / RELOJ policies.
//    9-bit VA: VPN = VA[8:5], offset = VA[4:0]. PA = PFN * 32 + offset, 8 bits.
//    #92: all 8 frames (0..7) are pageable. VPN 15 is the I/O window (keyboard and
//    LCD, ES.gs): always present, no RAM frame, never a victim.

// ES: MMU: VA de 9 bits → VPN y offset; devuelve fallo si la página no está, io si es la ventana de E/S, o PFN y PA.
// EN: MMU: 9-bit VA → VPN and offset; returns a fault if the page is absent, io for the I/O window, or the PFN and PA.
function simTraducir(e, va) {
  va = va & 0x1FF;
  var vpn = va >> 5;
  var off = va & 31;
  var p = e.paginas[vpn];
  if (!p.p) return { fallo: 1, va: va, vpn: vpn, offset: off };
  if (p.fija) return { fallo: 0, va: va, vpn: vpn, offset: off, pfn: -1, pa: -1, io: 1 };
  return { fallo: 0, va: va, vpn: vpn, offset: off, pfn: p.pfn, pa: p.pfn * 32 + off, io: 0 };
}

// ES: Marca la página como referenciada (Ref), actualiza el uso para LRU y el bit sucio si fue escritura.
// EN: Marks the page as referenced (Ref), updates use for LRU and the dirty bit on a write.
function simMarcarAcceso(e, vpn, escritura) {
  var p = e.paginas[vpn];
  p.ref = 1;
  if (p.fija) return;
  e.relojUso++;
  p.uso = e.relojUso;
  if (escritura) p.dirty = 1;
}

// Marcos que puede usar la paginación.
// EN: Frames the paging system may use.
var SIM_MARCOS_PAGINABLES = 8;

// FIFO, LRU o RELOJ (segunda oportunidad). «CLOCK» se acepta como RELOJ.
// No confundir con la línea Clock del bus de control (e.buses.ck).
// EN: FIFO, LRU or RELOJ (second chance). "CLOCK" is accepted as RELOJ.
//    Not to be confused with the Clock line of the control bus (e.buses.ck).
// ES: Normaliza el texto de la política: LRU, RELOJ o FIFO por defecto.
// EN: Normalizes the policy text: LRU, RELOJ or FIFO by default.
function simNormalizarPolitica(texto) {
  var t = String(texto || "").toUpperCase();
  if (t === "LRU") return "LRU";
  if (t === "RELOJ" || t === "CLOCK") return "RELOJ";
  return "FIFO";
}

// Reloj: la manecilla recorre los marcos; si la página tiene Ref = 1 se le
// borra el bit (segunda oportunidad) y sigue; la primera con Ref = 0 sale.
// EN: Clock: the hand walks the frames; if the page has Ref = 1 the bit is cleared
//    (second chance) and the hand moves on; the first page with Ref = 0 is evicted.
// ES: Recorre los marcos con la manecilla aplicando la segunda oportunidad; devuelve el marco víctima.
// EN: Walks the frames with the hand applying the second chance; returns the victim frame.
function simElegirReloj_(e, usado) {
  var n = SIM_MARCOS_PAGINABLES;
  var mano = (Number(e.manecilla) || 0) % n;
  var vueltas;
  for (vueltas = 0; vueltas < 2 * n + 1; vueltas++) {
    var vpn = usado[mano];
    var sig = (mano + 1) % n;
    if (typeof vpn !== "undefined") {
      var p = e.paginas[vpn];
      if (p.ref) {
        p.ref = 0;
      } else {
        e.manecilla = sig;
        return { pfn: mano, victima: vpn, dirty: p.dirty ? 1 : 0 };
      }
    }
    mano = sig;
  }
  return null;
}

// ES: Elige el marco para una página nueva: uno libre, o la víctima según FIFO (orden), LRU (uso) o RELOJ.
// EN: Picks the frame for a new page: a free one, or the victim by FIFO (order), LRU (use) or RELOJ.
function simElegirMarco(e) {
  var usado = {};
  var i;
  for (i = 0; i < 15; i++) {
    var p = e.paginas[i];
    if (p.p && !p.fija && p.pfn >= 0) usado[p.pfn] = i;
  }
  for (i = 0; i < SIM_MARCOS_PAGINABLES; i++) {
    if (typeof usado[i] === "undefined") return { pfn: i, victima: -1, dirty: 0 };
  }
  if (simNormalizarPolitica(e.politica) === "RELOJ") return simElegirReloj_(e, usado);
  var mejor = -1;
  for (i = 0; i < 15; i++) {
    var q = e.paginas[i];
    if (!q.p || q.fija) continue;
    if (mejor < 0) { mejor = i; continue; }
    var a = e.paginas[mejor];
    var clave = simNormalizarPolitica(e.politica) === "LRU" ? "uso" : "orden";
    if (q[clave] < a[clave] || (q[clave] === a[clave] && q.pfn < a.pfn)) mejor = i;
  }
  if (mejor < 0) return null;
  return { pfn: e.paginas[mejor].pfn, victima: mejor, dirty: e.paginas[mejor].dirty ? 1 : 0 };
}

// ES: Inicia un fallo de página: elige marco y víctima y devuelve PF2 (write-back si está sucia) o PF3 (carga).
// EN: Starts a page fault: picks frame and victim and returns PF2 (write-back if dirty) or PF3 (load).
function simIniciarFallo(e, va, reanudar, escritura, tipo) {
  va = va & 0x1FF;
  var vpn = va >> 5;
  if (vpn === 15) {
    e.error = "La VPN 15 es E/S fija y no admite fallo de página.";
    e.faseError = 1;
    return "ERROR";
  }
  var elec = simElegirMarco(e);
  if (!elec) {
    e.error = "No hay marco paginable para la VPN " + vpn + ".";
    e.faseError = 1;
    return "ERROR";
  }
  e.reanudar = reanudar;
  e.pf = {
    va: va, vpn: vpn, escritura: escritura ? 1 : 0, tipo: tipo,
    pfn: elec.pfn, victima: elec.victima, dirty: elec.dirty
  };
  e.banner = "PAGE FAULT VPN " + vpn;
  e.evento = e.banner + (elec.victima < 0 ? " marco libre " + elec.pfn : " víctima VPN " + elec.victima + " marco " + elec.pfn);
  e.reclasificar = "PF1";
  e.ultimaVA = va;
  e.ultimaPA = "";
  return elec.dirty ? "PF2" : "PF3";
}

// ES: Garantiza el contexto del fallo (e.pf); si falta, intenta reconstruirlo desde el texto del evento.
// EN: Ensures the fault context (e.pf); if missing, tries to rebuild it from the event text.
function simAsegurarPf(e) {
  if (e.pf && typeof e.pf.vpn === "number") return true;
  var texto = String(e.evento || e.banner || "");
  var mVpn = texto.match(/VPN\s+(\d+)/);
  if (!mVpn) {
    e.error = "Falta el contexto del fallo de página. Pulse Reset, cargue el programa y ejecute de nuevo.";
    e.faseError = 1;
    return false;
  }
  var mVict = texto.match(/v[ií]ctima VPN\s+(\d+)/);
  var mLibre = texto.match(/marco libre\s+(\d+)/);
  var mMarco = texto.match(/marco\s+(\d+)\s*$/);
  var reanudar = "F2";
  if (e.textoIR) reanudar = "EX";
  else if (e.ir) reanudar = "F5";
  e.pf = {
    va: (Number(e.mar) || 0) & 0x1FF,
    vpn: Number(mVpn[1]),
    escritura: reanudar === "EX" && e.sub >= 3 ? 1 : 0,
    tipo: reanudar === "EX" ? "D" : "I",
    pfn: mLibre ? Number(mLibre[1]) : (mMarco ? Number(mMarco[1]) : 0),
    victima: mVict ? Number(mVict[1]) : -1,
    dirty: 0
  };
  if (!e.reanudar || e.reanudar === "F1") e.reanudar = reanudar;
  return true;
}

// ES: PF2: write-back de la página víctima sucia, de RAM al swap.
// EN: PF2: write-back of the dirty victim page, from RAM to swap.
function simPasoPF2(e) {
  if (!simAsegurarPf(e)) return "ERROR";
  var vpn = e.pf.victima;
  var pfn = e.pf.pfn;
  var i;
  for (i = 0; i < 32; i++) e.swap[vpn * 32 + i] = e.ram[pfn * 32 + i] & 255;
  e.writebacks++;
  e.evento = "PAGE FAULT write-back VPN " + vpn + " marco " + pfn;
  e.banner = e.evento;
  e.ultimaVA = e.pf.va;
  return "PF3";
}

// ES: PF3: carga la página pedida desde el swap al marco.
// EN: PF3: loads the requested page from swap into the frame.
function simPasoPF3(e) {
  if (!simAsegurarPf(e)) return "ERROR";
  var vpn = e.pf.vpn;
  var pfn = e.pf.pfn;
  var i;
  for (i = 0; i < 32; i++) e.ram[pfn * 32 + i] = e.swap[vpn * 32 + i] & 255;
  e.evento = "PAGE FAULT carga VPN " + vpn + " marco " + pfn;
  e.banner = "PAGE FAULT VPN " + vpn;
  e.ultimaVA = e.pf.va;
  e.ultimaPA = pfn * 32;
  return "PF4";
}

// ES: PF4: actualiza la tabla de páginas (víctima fuera, nueva presente), invalida caché y reanuda la fase.
// EN: PF4: updates the page table (victim out, new page in), invalidates the cache and resumes the phase.
function simPasoPF4(e) {
  if (!simAsegurarPf(e)) return "ERROR";
  if (e.pf.victima >= 0) {
    var vieja = e.paginas[e.pf.victima];
    vieja.p = 0;
    vieja.pfn = -1;
    vieja.dirty = 0;
    vieja.ref = 0;
    vieja.orden = 0;
    vieja.uso = 0;
  }
  e.relojFifo++;
  var nueva = e.paginas[e.pf.vpn];
  nueva.p = 1;
  nueva.pfn = e.pf.pfn;
  nueva.dirty = 0;
  nueva.ref = 0;
  nueva.orden = e.relojFifo;
  nueva.uso = e.relojFifo;
  nueva.fija = 0;
  simInvalidarMarco(e, e.pf.pfn);
  e.fallos++;
  if (!e.registroFallos) e.registroFallos = [];
  e.registroFallos.push(e.pf.vpn);
  e.banner = "PAGE FAULT VPN " + e.pf.vpn + " PFN " + e.pf.pfn;
  e.evento = e.banner;
  e.ultimaVA = e.pf.va;
  var sigue = e.reanudar;
  return sigue;
}

// ES: Lee un byte para los paneles sin tocar contadores: E/S, swap o RAM según la traducción.
// EN: Reads a byte for the panels without touching counters: I/O, swap or RAM depending on the translation.
function simLeerVisible(e, va) {
  var t = simTraducir(e, va);
  if (t.io) return (va & 31) >= 16 ? simEsBytes_(e)[(va & 31) - 16] & 255 : 0;
  if (t.fallo) return e.swap[(va >> 5) * 32 + (va & 31)] & 255;
  return e.ram[t.pa] & 255;
}

// ES: Edita un byte desde la interfaz: E/S (solo LCD), swap o RAM (e invalida la caché del marco).
// EN: Edits a byte from the UI: I/O (LCD only), swap or RAM (and invalidates the frame's cache).
function simEditarDireccion(e, va, valor) {
  va = va & 0x1FF;
  valor = valor & 255;
  if ((va >> 5) === 15) {
    // Ventana de E/S: 1F0H-1FFH son los 16 bytes de los dispositivos.
    // EN: I/O window: 1F0H-1FFH are the 16 device bytes.
    var off = va & 31;
    if (off < 16) return { ok: false, donde: "E/S sin dispositivo", pa: "" };
    simEsBytes_(e)[off - 16] = valor;
    return { ok: true, donde: "E/S", pa: "" };
  }
  var t = simTraducir(e, va);
  if (t.fallo) {
    e.swap[(va >> 5) * 32 + (va & 31)] = valor;
    return { ok: true, donde: "swap", pa: "" };
  }
  e.ram[t.pa] = valor;
  simInvalidarMarco(e, t.pfn);
  return { ok: true, donde: "RAM", pa: t.pa };
}
