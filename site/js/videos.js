/* 16 video slots (8 theory + practice pairs). Order and owners follow videos/README.md.
 * 16 espacios de video (8 pares de teoría y práctica). Orden y responsables según videos/README.md.
 *
 * Para publicar un video basta con pegar el enlace de YouTube (o solo su ID) en `url`, en la misma línea:
 *   url: "https://youtu.be/VIDEO_ID"   url: "https://www.youtube.com/watch?v=VIDEO_ID"   url: "VIDEO_ID"
 * El portal lo muestra con youtube-nocookie y pide los subtítulos CC en el idioma activo (cc_load_policy=1).
 * Mientras `url` esté vacío, la tarjeta muestra "Próximamente / Coming soon".
 * Para un .mp4 propio, pon su ruta en `url` y las pistas WebVTT en `vtt: { es: "...", en: "..." }`.
 *
 * To publish a video, paste its YouTube link (or just its ID) into `url` on the same line.
 * While `url` is empty the card shows "Próximamente / Coming soon".
 */
var SRT_BASE = "https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/raw/develop/videos/";

window.VIDEOS = [
  { n:"01", pair:1, type:"t", owner:"alainflores-T", url:"https://www.youtube.com/watch?v=mds15J_WsaU", dir:"01-von-neumann-registros-ciclo",        title:{es:"Von Neumann, registros y ciclo canónico: teoría", en:"Von Neumann, registers and the canonical cycle: theory"} },
  { n:"02", pair:1, type:"p", owner:"Gunter310",    url:"https://www.youtube.com/watch?v=5CHkB3ClsEI", dir:"02-instruccion-aritmetica-practica",     title:{es:"Ejecución paso a paso de una instrucción aritmética", en:"Step-by-step execution of an arithmetic instruction"} },
  { n:"03", pair:2, type:"t", owner:"alainflores-T", url:"https://www.youtube.com/watch?v=E9MKiRvUWIo", dir:"03-buses-tristate-micropalabra-teoria", title:{es:"Buses, buffers tri-estado y micro-palabra: teoría", en:"Buses, tri-state buffers and the micro-word: theory"} },
  { n:"04", pair:2, type:"p", owner:"alainflores-T", url:"https://www.youtube.com/watch?v=Yn4pGfrfkHs", dir:"04-buses-tristate-micropalabra-practica", title:{es:"Transferencias, High-Z y micro-palabra en acción", en:"Transfers, High-Z and the micro-word in action"} },
  { n:"05", pair:3, type:"t", owner:"Gunter310",    url:"https://www.youtube.com/watch?v=8hpTKXUAr9U", dir:"05-cache-multinivel-teoria",             title:{es:"Caché multinivel L1I, L1D y L2: teoría", en:"Multilevel cache L1I, L1D and L2: theory"} },
  { n:"06", pair:3, type:"p", owner:"Gunter310",    url:"https://www.youtube.com/watch?v=45k1TuZKHNY", dir:"06-cache-multinivel-practica",           title:{es:"Un bucle con Miss, recarga, Hits y Hit Rate", en:"A loop with Miss, refill, Hits and Hit Rate"} },
  { n:"07", pair:4, type:"t", owner:"Gunter310",    url:"https://www.youtube.com/watch?v=q3kNkskzhFw", dir:"07-memoria-virtual-teoria",              title:{es:"Memoria física vs virtual y Page Fault: teoría", en:"Physical vs virtual memory and Page Fault: theory"} },
  { n:"08", pair:4, type:"p", owner:"Gunter310",    url:"https://www.youtube.com/watch?v=Xu7m2MoIbzA", dir:"08-memoria-virtual-practica-page-fault", title:{es:"Page Fault, desalojo a disco y recarga en RAM", en:"Page Fault, eviction to disk and reload into RAM"} },
  { n:"09", pair:5, type:"t", owner:"ChryzzMT",     url:"https://www.youtube.com/watch?v=GAbtY19LNhg", dir:"09-es-mapeada-teoria",                   title:{es:"E/S mapeada: teclado y LCD, teoría", en:"Memory-mapped I/O: keyboard and LCD, theory"} },
  { n:"10", pair:5, type:"p", owner:"ChryzzMT",     url:"https://www.youtube.com/watch?v=1PRCt6er5Fg", dir:"10-teclado-lcd-practica",                title:{es:"Ingreso por teclado, cola y LCD 8×1", en:"Keyboard input, queue and 8×1 LCD"} },
  { n:"11", pair:6, type:"t", owner:"ChryzzMT",     url:"https://www.youtube.com/watch?v=xQCcpHuhlPo", dir:"11-directorio-programas-teoria",         title:{es:"Directorio de programas y editor CRUD: teoría", en:"Program directory and CRUD editor: theory"} },
  { n:"12", pair:6, type:"p", owner:"ChryzzMT",     url:"https://www.youtube.com/watch?v=rpRIh4jdFek", dir:"12-editor-crud-practica",                title:{es:"Crear, editar, guardar, borrar y ejecutar un programa", en:"Create, edit, save, delete and run a program"} },
  { n:"13", pair:7, type:"t", owner:"alainflores-T", url:"https://www.youtube.com/watch?v=drBozXSm6iM", dir:"13-kanban-gitflow-teoria",              title:{es:"Kanban y Gitflow: teoría", en:"Kanban and Gitflow: theory"} },
  { n:"14", pair:7, type:"p", owner:"alainflores-T", url:"https://www.youtube.com/watch?v=Gcv3o_itgmw", dir:"14-kanban-gitflow-practica",            title:{es:"Tablero en GitHub Projects, ramas feature, PR y merge", en:"GitHub Projects board, feature branches, PR and merge"} },
  { n:"15", pair:8, type:"t", owner:"ChryzzMT",     url:"https://www.youtube.com/watch?v=b2r00ObmaE4", dir:"15-computacion-cuantica-teoria",         title:{es:"Computación cuántica: teoría y hardware", en:"Quantum computing: theory and hardware"} },
  { n:"16", pair:8, type:"p", owner:"alainflores-T", url:"https://www.youtube.com/watch?v=o6ZXjDtAy4s", dir:"16-quantum-qiskit-bell-practica",       title:{es:"Qiskit: circuito, AerSimulator e histograma", en:"Qiskit: circuit, AerSimulator and histogram"} }
].map(function (v) {
  v.vtt = null;
  v.srt = { es: SRT_BASE + v.dir + "/subtitulos_es.srt", en: SRT_BASE + v.dir + "/subtitulos_en.srt" };
  return v;
});
