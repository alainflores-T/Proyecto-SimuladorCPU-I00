/* 16 video slots (8 theory + practice pairs). Split per issue #107.
 * Para publicar un video, completa `url` (YouTube/Vimeo embed o archivo .mp4 del repo)
 * y, si es un archivo local, `vtt: { es: "...vtt", en: "...vtt" }` para los subtítulos CC.
 * Ejemplo YouTube: url: "https://www.youtube-nocookie.com/embed/VIDEO_ID"
 * To publish a video, fill in `url`; for local files add WebVTT tracks in `vtt`.
 */
window.VIDEOS = [
  { pair:1, type:"t", owner:"alainflores-T", title:{es:"Von Neumann, registros y ciclo canónico: teoría", en:"Von Neumann, registers and the canonical cycle: theory"} },
  { pair:1, type:"p", owner:"ChryzzMT",      title:{es:"Ejecución paso a paso de una instrucción aritmética", en:"Step-by-step execution of an arithmetic instruction"} },
  { pair:2, type:"t", owner:"alainflores-T", title:{es:"Buses, buffers tri-estado y micro-palabra: teoría", en:"Buses, tri-state buffers and the micro-word: theory"} },
  { pair:2, type:"p", owner:"alainflores-T", title:{es:"Transferencias, High-Z y micro-palabra en acción", en:"Transfers, High-Z and the micro-word in action"} },
  { pair:3, type:"t", owner:"Gunter310",     title:{es:"Caché multinivel L1I, L1D y L2: teoría", en:"Multilevel cache L1I, L1D and L2: theory"} },
  { pair:3, type:"p", owner:"Gunter310",     title:{es:"Un bucle con Miss, recarga, Hits y Hit Rate", en:"A loop with Miss, refill, Hits and Hit Rate"} },
  { pair:4, type:"t", owner:"Gunter310",     title:{es:"Memoria física vs virtual y Page Fault: teoría", en:"Physical vs virtual memory and Page Fault: theory"} },
  { pair:4, type:"p", owner:"Gunter310",     title:{es:"Page Fault, desalojo a disco y recarga en RAM", en:"Page Fault, eviction to disk and reload into RAM"} },
  { pair:5, type:"t", owner:"ChryzzMT",      title:{es:"E/S mapeada: teclado y LCD, teoría", en:"Memory-mapped I/O: keyboard and LCD, theory"} },
  { pair:5, type:"p", owner:"ChryzzMT",      title:{es:"Ingreso por teclado, cola y LCD 8×1", en:"Keyboard input, queue and 8×1 LCD"} },
  { pair:6, type:"t", owner:"ChryzzMT",      title:{es:"Directorio de programas y editor CRUD: teoría", en:"Program directory and CRUD editor: theory"} },
  { pair:6, type:"p", owner:"ChryzzMT",      title:{es:"Crear, editar, guardar, borrar y ejecutar un programa", en:"Create, edit, save, delete and run a program"} },
  { pair:7, type:"t", owner:"alainflores-T", title:{es:"Kanban y Gitflow: teoría", en:"Kanban and Gitflow: theory"} },
  { pair:7, type:"p", owner:"alainflores-T", title:{es:"Tablero en GitHub Projects, ramas feature, PR y merge", en:"GitHub Projects board, feature branches, PR and merge"} },
  { pair:8, type:"t", owner:"Gunter310",     title:{es:"Computación cuántica: teoría y hardware", en:"Quantum computing: theory and hardware"} },
  { pair:8, type:"p", owner:"alainflores-T", title:{es:"Qiskit: circuito, AerSimulator e histograma", en:"Qiskit: circuit, AerSimulator and histogram"} }
].map(function (v) { v.url = ""; v.vtt = null; return v; });
