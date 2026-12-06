# Guía de defensa final (45 min)

Volver a [README.md](../README.md). Versión en inglés, alineada sección por sección: [GUIA_DEFENSA_EN.md](GUIA_DEFENSA_EN.md). Cifras de los programas: [program-traces.md](program-traces.md). Arquitectura: [arquitectura.md](arquitectura.md). Palabra de control: [control-word.md](control-word.md). Manual: [manual.md](manual.md).

Esta guía es la del **examen final** (rúbrica SIS-131, criterio **I2**, 15 pts). Sustituye a la del parcial (presentación de 20 min y defensa individual de 10 min), que ya no aplica.

> **Cómo citar el código.** `archivo:línea` se refiere a la rama `develop` en el commit `6bd54d1`. Si alguien edita esos archivos, las líneas se mueven: antes de ensayar, abra el archivo y compruebe que la línea sigue diciendo lo mismo. Las referencias marcadas **[PR #115]**, **[PR #116]** y **[PR #117]** apuntan a archivos que todavía no están en `develop` (portal, script de Qiskit y teoría cuántica); existirán con esa ruta cuando esos PR se integren.

## 1. Protocolo del examen final

La sesión dura **45 minutos estrictos**. Es **abierta e interactiva**: no es una exposición pasiva. El tribunal puede interrumpir, pedir que se repita un paso, que se abra un archivo o que se cambie una línea. Se responde **haciéndolo** en la hoja o en la terminal, no solo hablando.

| Minutos | Parte | Qué se hace |
| --- | --- | --- |
| 0 a 15 | Demostración práctica abierta (grupal) | Portal bilingüe en GitHub Pages, videos con subtítulos CC en ES y EN, editor CRUD (crear, editar, guardar, borrar y ejecutar programas) con buses y cachés, y el script de Qiskit. Guion en la sección 3. |
| 15 a 45 | Defensa abierta individual de código y teoría | Interrogación individual. Cada estudiante justifica líneas exactas (Apps Script y Python), explica la micro-palabra y la gestión de memoria, y hace una **modificación de código en vivo**. Secciones 5 a 7. |

**Indumentaria.** El examen exige indumentaria **formal de equipo**: los tres integrantes se presentan con atuendo formal y coherente entre sí. Es un requisito de la sesión, no un detalle opcional. (Ponerse de acuerdo en un criterio común, por ejemplo el mismo color, es una sugerencia del equipo, no una exigencia que figure en la rúbrica.)

## 2. Antes de entrar (lista de preparación)

Hacerla 30 minutos antes. Cada punto lo verifica quien aparece entre paréntesis.

1. (ChryzzMT) Abrir en pestañas ya cargadas: el portal publicado (`https://alainflores-t.github.io/Proyecto-SimuladorCPU-I00/`, cuando Pages esté activo; ver sección 9), la hoja del simulador, PROGRAMAS, PERIFERICOS y el repositorio. La hoja de trabajo es <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>. No se modifican los originales.
2. (ChryzzMT) En la hoja: ejecutar RESET, política **FIFO** en `PANEL!J47` (`src/Main.gs:421`, `src/Main.gs:1091-1106`) y la Consola de ejecución cerrada hasta que haga falta (`src/Main.gs:1013-1025`).
3. (alainflores-T) Terminal en `quantum/` con el entorno virtual creado y `pip install -r requirements.txt` hecho. Ensayar `python bell_phi_plus.py` y `pytest test_bell_phi_plus.py` una vez **[PR #116]**. Sin red, sin sorpresas: las dependencias están fijadas en `quantum/requirements.txt`.
4. (Gunter310) Tener a mano `docs/cuantica/teoria.md` (secciones 8, 9 y 13) y `docs/arquitectura.md` con los diagramas de paginación y de caché **[PR #117]**.
5. (todos) Los tres videos que se van a mostrar, ya cargados en el portal y con CC probado en ES y EN. **Pendiente:** hoy `site/js/videos.js` tiene `url` vacío y `vtt: null` en los 16 espacios; se llenan con el issue #107 **[PR #115]**.
6. (todos) Sin notificaciones, con el volumen probado y con el mismo atuendo formal.
7. (todos) Saber que **el Step de la hoja es lento** (del orden de segundos por micro-paso con Apps Script; lo medimos con la v4). Por eso la demo no recorre un programa entero paso a paso: se hacen unos pocos Step para mostrar el mecanismo y el resto se corre con Run y la Consola (`src/Main.gs:845-857`, `src/Main.gs:1018-1025`; cada tramo dura `SIM_RUN_MS = 25000`, `src/Estado.gs:13`).

## 3. Guion minuto a minuto de la demostración (0 a 15)

Los tiempos son objetivos de ensayo. Quien tiene el teclado habla; los otros dos miran el reloj y la pantalla del tribunal.

| Minuto | Quién | Qué se muestra y qué se dice | Cómo se comprueba |
| --- | --- | --- | --- |
| 0:00 a 0:45 | Gunter310 | Apertura. Se presentan los tres, se dice qué es el proyecto (una CPU de 8 bits en Google Sheets y Apps Script), el orden de la demo y que el tribunal puede interrumpir. | Reloj en marcha. |
| 0:45 a 2:15 | ChryzzMT | **Portal en GitHub Pages.** Abrir la URL publicada. Cambiar ES/EN con los botones del encabezado y ver cómo cambia todo el texto. Recorrer las secciones: proyecto, equipo, videos, documentación y enlaces. Filtrar los videos por integrante y por teoría o práctica. Abrir el simulador desde el botón. | `site/index.html:63` (proyecto), `:81` (equipo), `:90` (videos), `:99` (documentación), `:117` (enlaces); idioma en `site/js/main.js:83-92`; filtros en `site/js/main.js:38-48` **[PR #115]**. |
| 2:15 a 4:15 | Los tres, 40 s cada uno | **Videos con CC.** Cada quien reproduce uno suyo (sugerencia: ChryzzMT la pareja 5 práctica, Gunter310 la 4 práctica, alainflores-T la 2 práctica), activa los subtítulos en ES y luego en EN. | Pistas `<track kind="captions">` en ES y EN en `site/js/main.js:56-58`; parámetros `cc_load_policy=1` y `cc_lang_pref` en `site/js/main.js:62` **[PR #115]**. Datos de los 16 espacios: `site/js/videos.js`. |
| 4:15 a 7:00 | ChryzzMT | **Editor CRUD.** En PROGRAMAS: **ABRIR** `P1`; **NUEVO** (queda `NUEVO1`); escribir `MOV AX, 05H`, `ADD AX, 03H`, `HLT`; **ENSAMBLAR** y mostrar los bytes; introducir una errata a propósito (por ejemplo `MOV AZ, 05H`), mostrar el error marcado en la columna C («registro invalido 'AZ'») y corregirla; **GUARDAR** (aparece en `PANEL ▸ Programa`); **LOAD**; ir al PANEL y correr con Run. Cierre: **BORRAR** `NUEVO1` y volver a marcar BORRAR dentro de 15 s para confirmar. | Al final AX = `08`, ZF 0 (el motor da `AX 8`, 29 micro-pasos, PC `006`). `src/Editor.gs:418` (abrir), `:444` (nuevo), `:463` (guardar), `:493` (borrar), `:555` (ensamblar), `:574` (cargar). Regla: LOAD ensambla lo que se ve (`src/Editor.gs:4-7`). |
| 7:00 a 9:00 | alainflores-T | **Buses, buffers tri-estado y micro-palabra.** Con `P1` cargada, dar 3 a 5 Step (F1, F2, F3…). En cada uno señalar: quién emite en el bus interno y en el externo, qué buffers `En_*` están encendidos, que los demás quedan en **High-Z**, y la micro-palabra de 28 bits y su valor hexadecimal de 7 dígitos. Explicar que PC va a MAR por el bus interno de direcciones y que en F2 sale la dirección física por el externo y vuelve el dato de la RAM. | F1: `En_PC`, `Ld_MAR` (`src/CPU.gs:189-196`). F2: `Mem_R`, `En_MAR`, `Ld_MDR`, `INC_PC` (`src/CPU.gs:198-212`). Emisor único por bus: `src/CPU.gs:57-74`. High-Z: `src/Estado.gs:284-289`. Palabra: `src/Estado.gs:37-42` y `:268-275`. |
| 9:00 a 11:30 | Gunter310 | **Memoria virtual y caché.** Load de `P3`, política FIFO. Dar 4 Step: el primero falla en la VPN 0 y se ve el banner `PAGE FAULT VPN 0` y la ruta PF3, PF4. Pasar a Run (Consola) y, en `HLT`, leer la tabla de páginas, los 11 fallos y las tasas de caché. Cambiar el selector a **LRU**, Reset, Load y Run: 10 fallos en vez de 11. | Cifras de la sección 8. Fallo: `src/Memoria.gs:85-110` y `:140-195`. Caché: `src/Cache.gs:81-147`. Política: `src/Memoria.gs:61-83`. Prueba que respalda la secuencia: `src/Pruebas.gs:222-236`. |
| 11:30 a 12:30 | ChryzzMT | **E/S: teclado y LCD.** Load de `P2`. En PERIFERICOS pulsar H, O, L, A y mostrar la cola 72, 79, 76, 65. Run: el LCD queda `48 4F 4C 41 00 00 00 00` y la CPU se queda en «ESPERANDO TECLA» en el quinto `IN`. Teclear `1234`: termina `HOLA1234`. | `src/CPU.gs:448-498` (`IN`), `:500-536` (`OUT`), `:685-687` (espera). Dispositivos en `src/ES.gs:1-5`. |
| 12:30 a 14:10 | alainflores-T | **Qiskit.** En la terminal: `python bell_phi_plus.py`. Señalar: circuito H y CNOT, statevector verificado antes de medir, 1024 disparos y semilla 42, y conteos `00` ≈ 512 y `11` ≈ 512, con `01` y `10` en cero. Abrir `histogram.png`. Correr `pytest test_bell_phi_plus.py` (4 pruebas). | Con la semilla 42 el script imprime `00: 521`, `11: 503`. `quantum/bell_phi_plus.py:63-82` (circuito), `:99-119` (simulación), `:216-224` (verificación) **[PR #116]**. |
| 14:10 a 14:30 | Gunter310 | **Enlace con la teoría.** En 20 s: por qué sale 50 % y 50 %, por qué no aparecen `01` y `10`, y qué cambiaría en una QPU real. | `docs/cuantica/teoria.md:239-304` (derivación), `:306-333` (histograma), `:335-352` (ruido) **[PR #117]**. |
| 14:30 a 15:00 | Los tres | Cierre. Se dice que ahora empieza la defensa individual, que cada uno responde por todo el proyecto y que están listos para cualquier modificación. | — |

**Si algo falla en vivo.** (1) Portal sin red: abrir `site/index.html` desde el repositorio clonado o con `python3 -m http.server` dentro de `site/` **[PR #115]**. (2) Video sin cargar: mostrar el archivo local y decir que el CC se prueba con las pistas VTT. (3) Hoja lenta o sin respuesta: no volver a ejecutar; mostrar la copia que ya está en `HLT` y citar la tabla de la sección 8. (4) Qiskit no arranca: mostrar `histogram.png` y `circuit.png` ya versionados y la salida de `pytest` guardada. Decirlo con calma: el tribunal evalúa que se sepa explicar, no que nunca falle nada.

## 4. Reparto entre los tres integrantes

El reparto sigue lo que cada uno construyó (ramas y tareas del tablero):

| Integrante | Área principal | Evidencia en el repositorio | Bloques de la demo |
| --- | --- | --- | --- |
| **ChryzzMT** | Portal, editor CRUD y catálogo de programas, E/S (teclado y LCD), interfaz (PANEL) | Ramas `feature/chryzzmt/programs-editor`, `io-keyboard`, `io-lcd`, `ui`, `portal-pages`; PR #95; issue #98 | Portal, editor CRUD, E/S |
| **Gunter310** | Memoria virtual (marcos, swap, MMU, reemplazo), caché L1I, L1D y L2, teoría cuántica | Ramas `feature/gunter310/22-vm-ram-frames` a `26-vm-replacement`, `28-cache-logica`, `29-cache-visual`, `marcos-paginables`, `teoria-cuantica`; PR #96, #117 | Apertura, memoria y caché, teoría del histograma |
| **alainflores-T** | Buses, buffers tri-estado, palabra de control, registros, `[BX]`, script de Qiskit, Gitflow | Ramas `feature/alainflores-T/30-buses`, `31-tristate`, `32-control-word`, `14-all-registers`, `direccionamiento-bx`, `qiskit-bell`; PR #97, #116 | Buses y micro-palabra, Qiskit |

Reglas de equipo:

- Cada uno debe poder **cubrir cualquier bloque**. El tribunal puede preguntarle a cualquiera sobre cualquier parte, y en la defensa individual cada uno responde por todo el proyecto, no solo por su rama.
- El tiempo de habla ronda 4 a 6 minutos por persona. ChryzzMT lleva más tiempo porque tiene tres bloques con la hoja abierta; Gunter310 abre y cierra.
- Los 16 videos se reparten así (`site/js/videos.js` **[PR #115]**, issue #107): alainflores-T 6, ChryzzMT 5, Gunter310 5.

## 5. Defensa individual (minutos 15 a 45)

Son 30 minutos para tres personas: unos **10 minutos por estudiante**. Una distribución de ensayo:

1. 0 a 3 min: preguntas de **teoría y arquitectura** del banco de la sección 6 (el tribunal elige el tema).
2. 3 a 5 min: **justificar líneas exactas**. El tribunal señala un fragmento y se explica qué hace, por qué y qué pasaría si se quita.
3. 5 a 10 min: **modificación en vivo** (sección 7): el tribunal pide un cambio, se hace, se prueba y se explica el resultado.

Cómo contestar: primero la idea en una frase, después el archivo y las líneas, después la comprobación en la hoja. Si no se sabe, decirlo y razonar a partir del código; no inventar cifras.

## 6. Banco de preguntas con respuesta de referencia

Cada respuesta es un esqueleto para hablar, no un texto para leer. **Cita** es el archivo y las líneas que conviene abrir.

### 6.1 Micro-palabra y ciclo de instrucción

**¿Cuántas señales tiene la micro-palabra y cómo se lee?** Son 28, en el orden de `SIM_SENALES`; el bit de la izquierda es `En_PC`. El panel las muestra como 28 bits y como 7 dígitos hexadecimales (28 bits ÷ 4). Cita: `src/Estado.gs:37-42`, `src/Estado.gs:268-282`, [control-word.md](control-word.md).

**¿Qué señales enciende cada fase fija?** F1 y F4: `En_PC` y `Ld_MAR`. F2 y F5: `Mem_R`, `En_MAR`, `Ld_MDR`, `INC_PC`. F3: `En_MDR`, `Ld_IRH`. F6: `En_MDR`, `Ld_IRL`. DECODE no transfiere nada. Cita: `src/CPU.gs:189-243`.

**¿Por qué el panel enseña 19 focos y la palabra tiene 28 bits?** Los focos son las 19 casillas que pide la rúbrica, y `Ld_IR` agrupa los bits `Ld_IRH` y `Ld_IRL`. Quedan sin foco propio `Ld_ALU`, `Ld_PC`, `En_IR`, `INC_PC`, `IO` y `ALU2`, `ALU1`, `ALU0`, pero siguen en los 28 bits de la palabra. Cita: `src/Interfaz.gs:757-767`.

**¿Cómo se codifica y decodifica una instrucción?** Son 2 bytes: el primero tiene 5 bits de opcode, 2 de registro y 1 de bit alto de la dirección (`a8`); el segundo es el inmediato o la parte baja de la dirección. Ejemplos: `LD AX, [40H]` es `20 40`; `ST [120H], AX` es `29 20` (opcode 5, `a8` = 1); `MOV BX, 04H` es `12 04`; `MOV AX, [BX]` es `C0 00`. Cita: `src/Ensamblador.gs:15-18` (empaquetar), `src/CPU.gs:245-259` (decodificar), `src/CPU.gs:8-21` (opcodes 0 a 25).

**¿Qué hace la ALU y cómo se eligen las operaciones?** Tres bits `ALU2`, `ALU1`, `ALU0`: MOV 0, ADD 1, SUB 2, AND 3, OR 4, CMP 5, INC 6, DEC 7. CMP calcula y no guarda el resultado. Cita: `src/CPU.gs:23`, `:51-55`, `:92-126`, `:276-323`.

**¿Cuándo se actualizan ZF, CF y SF?** Toda operación salvo MOV recalcula ZF y SF; CF lo fijan ADD, SUB, CMP, INC y DEC; AND y OR conservan CF. Cita: `src/CPU.gs:92-126`.

**¿Cuántos micro-pasos tiene una instrucción?** F1 a F6 y DECODE son 7 micro-pasos; Execute suma 1 a 3 según la instrucción (ALU: 2, y CMP: 1; LD, ST y `[BX]`: 3; IN y OUT: 2, y `IN` se queda esperando si la cola está vacía; saltos, NOP y HLT: 1). Cada fallo de página añade PF3 y PF4, y PF2 si la víctima está sucia. Cita: `src/CPU.gs:276-536`, `src/CPU.gs:606-652`.

### 6.2 Buses

**¿Qué buses hay y de qué ancho?** Dirección interna de 9 bits, datos interno de 8, dirección externa física de 8, datos externo de 8, más las líneas de control Read, Write, Clock e IO. Cita: `src/CPU.gs:1-6`, `src/CPU.gs:25-42`.

**¿Por qué la dirección interna es de 9 bits y la externa de 8?** Por dentro la CPU usa direcciones virtuales (512 B, 9 bits). La MMU las traduce a físicas: la RAM es de 256 B (8 marcos de 32 B), o sea 8 bits. Cita: `src/Memoria.gs:1-3`, `src/Memoria.gs:7-15`, `src/CPU.gs:159-187`.

**¿Qué pasa si dos módulos quieren escribir el mismo bus?** Es una **contención**: el motor pone el mensaje «Contención en …» con los nombres de los dos emisores, pasa a fase ERROR y no escribe el destino. Cita: `src/CPU.gs:57-74` (`simEmitir`), `src/CPU.gs:703-712` (`simContencion`), prueba en `src/Pruebas.gs:98-105`. La contención solo se provoca desde la prueba; en la interfaz se explica con el código.

**En F2, ¿quién habla en cada bus?** Bus interno: nadie (PC ya fue a MAR en F1). Dirección externa: MAR, con la dirección física. Datos externo: la RAM. Control: Read y Clock en 1. Cita: `src/CPU.gs:198-212`, `src/CPU.gs:81-90`.

**¿Qué hace la línea Clock del bus de control?** Se pone en 1 cuando el micro-paso carga algún registro o accede a memoria. No es la política RELOJ de reemplazo: son cosas distintas. Cita: `src/CPU.gs:81-90`, `src/Memoria.gs:29-30`.

### 6.3 Buffers tri-estado

**¿Qué es un buffer tri-estado y cómo está modelado?** Un buffer que o conduce 0 o 1 al bus, o se desconecta (alta impedancia, Z). En el código, un bus sin emisor queda `{ emisor: "" }`, que se muestra como **High-Z**; con un emisor se marca `en: 1` en ese buffer; con dos hay contención. Cita: `src/CPU.gs:57-74`, `src/Estado.gs:284-289`.

**¿Por qué en reposo es Z y no 0?** Un 0 es un valor impuesto: dos buffers en 0 y 1 a la vez cortocircuitan. La Z no impone nada, y por eso muchos módulos pueden compartir un bus mientras solo uno lo conduce. Cita: `src/Interfaz.gs:756-757`.

**En el último micro-paso de `ST [120H], AX`, ¿qué buffers están habilitados?** `En_MAR` (dirección física en el bus externo), `En_MDR` (dato en el bus externo) y `Mem_W` (escritura). Cita: `src/CPU.gs:384-393`.

**¿Qué diferencia hay entre `Ld_*` y `En_*`?** `Ld_X` carga el registro X con lo que haya en el bus (flanco de captura); `En_X` habilita el buffer de X para conducir el bus. Cita: `src/CPU.gs:76-79` (`simCargarBuf`), `src/CPU.gs:57-74`.

### 6.4 Caché

**¿Cuál es la geometría?** L1I de 1 línea de 8 B, L1D de 1 línea de 8 B y L2 de mapeo directo con 4 líneas de 8 B. Etiquetas físicas, después de la MMU. Cita: `src/Cache.gs:1-2`.

**¿Qué política de escritura usa?** Write-through y write-allocate, sin bit sucio de línea. Un ST con acierto en L1D escribe en L1D y en la RAM, y mantiene L2 al día. Cita: `src/Cache.gs:3`, `src/Cache.gs:111-147`.

**¿Cómo se calculan índice y etiqueta en L2?** Índice `(pa >> 3) & 3`, etiqueta `pa >> 5`. Cita: `src/Cache.gs:95-96`, `src/Cache.gs:121-122`.

**¿Qué es el contador «mant»?** Cuando un ST acierta en L1D y la línea también está en L2, L2 se actualiza para mantener coherencia. Eso es mantenimiento, no demanda, así que queda fuera de la tasa de L2. Cita: `src/Cache.gs:4-5`, `src/Cache.gs:128-132`.

**¿Qué se invalida en un fallo de página?** Las líneas de L1I, L1D y L2 que pertenecen al marco que se reemplaza: `simInvalidarMarco`. También al editar una dirección. Cita: `src/Cache.gs:58-68`, `src/Memoria.gs:186`, `src/Memoria.gs:220`.

**¿Cómo se mantiene coherente L1I con L1D?** Si un ST toca una línea que también está en L1I, esa línea de L1I se invalida. Cita: `src/Cache.gs:77-79`, `src/Cache.gs:133`.

**¿Pasan IN y OUT por la caché?** No. La E/S no tiene dirección física de RAM; IN y OUT no llaman a la caché y la traza lo marca como `BYPASS`. Cita: `src/Cache.gs:7-11`, `src/CPU.gs:481`, `src/CPU.gs:523`.

**Dé las tasas de P1 y de P3.** P1: L1I 26 aciertos y 2 fallos (92,9 %), L2 0 y 2. P3 con FIFO: L1I 18 y 4 (81,8 %), L1D 0 y 9, L2 0 y 13. Son cifras del motor de `develop`; ver sección 8.

### 6.5 Memoria virtual

**¿Cómo se traduce una dirección?** VA de 9 bits: VPN = `VA[8:5]` (4 bits, 16 páginas), desplazamiento = `VA[4:0]`. PA = PFN × 32 + desplazamiento. Cita: `src/Memoria.gs:1-3`, `src/Memoria.gs:7-15`.

**¿Cuántos marcos y páginas hay?** 16 páginas virtuales de 32 B (512 B) y 8 marcos físicos de 32 B (256 B). Las VPN 0 a 14 son paginables; la VPN 15 es la ventana de E/S: siempre presente, sin marco y nunca víctima. El swap guarda 512 B. Cita: `src/Estado.gs:69-80`, `src/Memoria.gs:4-6`, `src/Memoria.gs:27`.

**Explique un fallo de página fase por fase.** La fase que detecta que la VPN no está presente la marca como **PF1** y elige marco o víctima. **PF2** (solo si la víctima está sucia) copia sus 32 B al swap: write-back. **PF3** copia de swap a RAM la página pedida. **PF4** actualiza la tabla (presente, marco, orden), invalida la caché del marco, cuenta el fallo y reanuda la fase interrumpida (F2, F5 o EX). Cita: `src/Memoria.gs:85-110`, `:140-151`, `:153-164`, `:166-195`.

**¿Qué diferencia hay entre FIFO, LRU y RELOJ?** FIFO saca la presente con menor `orden` (la más antigua en llegar). LRU saca la de menor `uso` (la menos recientemente usada). RELOJ (segunda oportunidad): la manecilla recorre los marcos; si Ref = 1 se limpia y sigue; la primera con Ref = 0 sale. Cita: `src/Memoria.gs:40-59` (reloj), `:61-83` (elección), `:17-24` (bits ref, uso, dirty). Selector en `PANEL!J47`: `src/Main.gs:1091-1106`.

**¿Por qué P3 da 11 fallos con FIFO y 10 con LRU?** P3 usa 9 páginas de datos y la del código (VPN 0): 10 páginas para 8 marcos. Con FIFO el fallo de la VPN 12 desaloja la VPN 0, la más antigua, que es justo el código; hay que traerla de nuevo (secuencia `0,2,5,9,14,3,7,11,12,0,4`). Con LRU la VPN 0 se usó hace poco y sale otra: `0,2,5,9,14,3,7,11,12,4`. Cita: `src/Ensamblador.gs:98-137` (P3), `src/Pruebas.gs:222-236`.

**¿Hay write-back en P3 con 8 marcos?** No: con FIFO las páginas desalojadas (VPN 0 y VPN 2) están limpias. Con solo 4 marcos y FIFO habría 12 fallos y 3 write-backs (comprobado en el motor; ejercicio 7.3). Cita: `src/Pruebas.gs:463-489`.

**¿Un fallo de página es un error?** No. Es el camino PF1 a PF4. `ERROR` es otra fase (opcode desconocido, contención, VA fuera de rango, acceso a la VPN 15). Cita: `src/CPU.gs:159-187`, `src/CPU.gs:261-268`.

**¿Qué ocurre si la CPU accede a la VPN 15 con `LD` o `ST`?** Error: «Acceso de CPU a la ventana de E/S (VPN 15). Use IN u OUT.» El ensamblador ya rechaza esa dirección. Cita: `src/CPU.gs:171-175`, `src/Ensamblador.gs:163-169`.

### 6.6 Entrada y salida

**¿Cómo está mapeada la E/S?** La VPN 15 (`1E0H` a `1FFH`) es la ventana de E/S. Los 16 dispositivos ocupan `1F0H` a `1FFH` en VA: cola de teclado en los puertos `F0H` a `F7H` y LCD en `F8H` a `FFH`. No ocupan marco de RAM. Cita: `src/ES.gs:1-5`, `src/CPU.gs:451`, `src/CPU.gs:519-520`.

**Describa `IN AX, [KBD]` micro-paso a micro-paso.** Sub-paso 1: el puntero de la cola (`1F0H` + cabeza) va a MAR con `IO` en 1. Sub-paso 2: si la cola tiene dato, KBD conduce el byte por el bus externo y por el interno, AX lo carga, la cabeza avanza y la cuenta baja. Cita: `src/CPU.gs:448-498`.

**¿Qué pasa con `IN` si la cola está vacía?** La CPU **espera**: no escribe AX, no avanza el PC, se queda en EX con el banner «ESPERANDO TECLA». Run se detiene hasta que haya una tecla. Cita: `src/CPU.gs:464-475`, `src/CPU.gs:685-687`.

**¿Cómo funciona la cola de teclado?** Cola circular de 8 bytes con cabeza, cola y cuenta; la novena tecla no entra («Cola llena»). `ENTER` es `0DH`. Cita: `src/ES.gs:25-31`, `src/ES.gs:33-52`.

**¿Qué pasa con `OUT` cuando la LCD está llena?** La LCD tiene 8 posiciones y un cursor; con el cursor en 8 el `OUT` no escribe y el banner dice «LCD llena». Cita: `src/CPU.gs:514-518`.

**¿Qué ocurre si un salto apunta a `1E0H` o más?** Error: «Salto dentro de la ventana de E/S». Cita: `src/CPU.gs:435-439`.

### 6.7 Editor y ensamblador

**¿Qué hojas intervienen y cómo se guarda un programa?** PROGRAMAS es el editor (columna B, filas 7 a 66, hasta 60 líneas) y CATALOGO es el catálogo persistente, una fila por programa. P1, P2 y P3 son filas como cualquier otra. Cita: `src/Editor.gs:1-11`, `src/Editor.gs:12-37`.

**¿Qué hace cada operación del CRUD y dónde está?** Crear: `simEdNuevo`, plantilla con un `HLT` y un ID libre (`NUEVO1`, …). Leer: `simEdAbrir`, trae al editor el programa del ID. Actualizar: `simEdGuardar`, valida el ID y guarda en el catálogo. Borrar: `simEdBorrar`, pide confirmación (otra marca en 15 s) y avisa si el programa está cargado en la CPU. Cita: `src/Editor.gs:444`, `:418`, `:463`, `:493`; confirmación en hoja `src/Editor.gs:133`.

**¿Qué carga LOAD: el texto del editor o el catálogo?** Siempre **exactamente el texto que se ve en el editor**, aunque no esté guardado. Si hay errores, no toca la CPU y los marca en la columna C. Cita: `src/Editor.gs:4-7`, `src/Editor.gs:574-609`.

**¿Cómo ensambla el ensamblador?** En dos pasadas. La primera calcula direcciones y guarda las etiquetas; la segunda emite los bytes y resuelve saltos. Soporta `ORG`, `DB`, etiquetas, `[BX]` y `[BX+100H]`. Valida registros, rango `000H` a `1FFH` y la ventana de E/S. Cita: `src/Ensamblador.gs:298-367`, `src/Ensamblador.gs:171-296`.

**¿Qué hace RESTAURAR EJEMPLOS?** Repone P1, P2 y P3 en el catálogo desde `simCatalogo`; no inyecta nada en la CPU. Cita: `src/Editor.gs:617-652`, `src/Ensamblador.gs:65-137`.

### 6.8 Gitflow, Kanban y entrega

**¿Qué flujo de ramas usamos?** `main` guarda lo entregado, `develop` integra y cada tarea vive en `feature/<usuario>/<tema>`, creada desde `develop`. Se abre un pull request hacia `develop` y lo integra el responsable del repositorio. Nadie hace commit directo a `main` ni a `develop`. Ejemplos reales: PR #95, #96 y #97 (feature a `develop`) y PR #90 (`develop` a `main`).

**¿Qué hace `Closes #N` en un PR?** Cierra el issue cuando el PR llega a la rama por defecto, que es `main`. Un PR hacia `develop` lo enlaza pero no lo cierra todavía.

**¿Qué convención de commits usamos?** Commits semánticos (Conventional Commits): `tipo(ámbito): descripción`, por ejemplo `feat(isa): direccionamiento indirecto con [BX] (#93)` (commit `e25ba41`) y `feat(memoria): 8 marcos paginables de 32 B y E/S sin marco (#92)` (commit `05c0b97`). Si el repositorio ya publica `CONTRIBUTING.md` (issue #114), citar su sección de commits.

**¿Cómo se usa el tablero Kanban?** El Tablero Cuántico (<https://github.com/users/alainflores-T/projects/5>) tiene las columnas Backlog, Ready, In progress, In review y Done. Una tarjeta pasa a In progress al empezar, a In review al abrir el PR y a Done al integrarse. La evidencia de avance va en comentarios del issue: ver #91 a #94.

**¿Cómo se prueba el motor sin la hoja?** Con `node test/run.js`: carga los `.gs` en un contexto de Node, comprueba que no usan APIs prohibidas ni ámbitos de más y corre los 25 casos del motor, los 218 de la interfaz y los del editor con una hoja simulada. Cita: `test/run.js`, `src/Pruebas.gs`, `test/hoja/`.

### 6.9 Módulo cuántico

**¿Qué circuito construye `bell_phi_plus.py`?** `H` en `q0`, barrera, `CNOT` de `q0` a `q1`, barrera y medición de los dos cúbits. Las barreras solo ordenan el dibujo. Cita: `quantum/bell_phi_plus.py:63-82` **[PR #116]**.

**Derive \(|\Phi^+\rangle\).** \(H|0\rangle=(|0\rangle+|1\rangle)/\sqrt2\); luego \((H\otimes I)|00\rangle=(|00\rangle+|10\rangle)/\sqrt2\) y el CNOT lleva \(|10\rangle\) a \(|11\rangle\): queda \((|00\rangle+|11\rangle)/\sqrt2\). Cita: `docs/cuantica/teoria.md:239-304` **[PR #117]**.

**¿Por qué los conteos usan la clave `q1 q0`?** Qiskit es *little-endian*: el cúbit 0 es el bit menos significativo y se escribe a la derecha. Cita: `quantum/bell_phi_plus.py:79-81`, `docs/cuantica/teoria.md:63` **[PR #116, #117]**.

**¿Qué resultado espera con 1024 disparos y por qué?** Unos 512 en `00` y 512 en `11` y 0 en `01` y `10`. La fluctuación binomial es √(1024·¼) = 16, o sea ±1,56 %. Con la semilla 42 salió `00: 521` y `11: 503`. Cita: `quantum/bell_phi_plus.py:46-60`, `:99-119`; prueba con tolerancia 512 ± 60 en `quantum/test_bell_phi_plus.py:19-22` y `:54-60` **[PR #116]**.

**¿Para qué verifica el statevector antes de medir?** Porque el histograma no distingue fases: \(|\Phi^+\rangle\) y \(|\Phi^-\rangle\) dan los mismos conteos. El vector se compara con `Statevector.equiv`, que ignora una fase global. Cita: `quantum/bell_phi_plus.py:85-96` **[PR #116]**.

**¿Por qué \(|\Phi^+\rangle\) no es un estado producto?** Si lo fuera, los coeficientes serían productos \(\alpha\gamma\), \(\alpha\delta\), \(\beta\gamma\), \(\beta\delta\). No se puede tener \(\alpha\delta=\beta\gamma=0\) y a la vez \(\alpha\gamma=\beta\delta=1/\sqrt2\). Cita: `docs/cuantica/teoria.md:220-238` y la pregunta 7 de `:426-460` **[PR #117]**.

**¿Qué cambia en una QPU real?** Aparecen `01` y `10` por relajación (T1), desfase (T2), error del CNOT y de lectura; por eso el chip trabaja a 10–15 mK. `AerSimulator` sin ruido es ideal. Cita: `docs/cuantica/teoria.md:335-352` y `:354-368` **[PR #117]**.

**¿En qué se parece y en qué no la arquitectura híbrida CPU + QPU a nuestra máquina?** En el simulador el programa está en memoria y el PC hace fetch. En la QPU el programa no vive en los cúbits: la CPU anfitrión lo traduce a pulsos, la QPU evoluciona y solo devuelve bits. Cita: `docs/cuantica/teoria.md:386-411` **[PR #117]**. Las diez preguntas del módulo, con una de reserva, están en `docs/cuantica/teoria.md:426-460`.

## 7. Ejercicios de modificación en vivo

Cada uno dice qué cambiar, dónde y cómo comprobarlo. Los resultados «antes» y «después» se obtuvieron ejecutando el motor de `develop` en Node con el cambio aplicado (no en la hoja). **En la hoja hay que pegar el archivo editado en el proyecto de Apps Script de la copia y guardar** (pasos del [manual](manual.md)). Después de cada ejercicio, deshacer el cambio y comprobar con `node test/run.js` o con `simProbarTodo`.

### 7.1 La ALU: INC no debe tocar CF

- **Dónde:** `src/CPU.gs:113`, dentro de la rama `INC` (`:110-113`). Quitar la línea `cf = s2 > 255 ? 1 : 0;`.
- **Cómo comprobar:** programa `MOV AX, FFH`, `INC AX`, `HLT`. Antes: AX `00`, ZF 1, **CF 1**. Después: AX `00`, ZF 1, **CF 0**.
- **Qué explicar:** INC y DEC no tienen por qué ser iguales a ADD y SUB en acarreo; así se diferencia el contador de bucle del cálculo aritmético. Observación: las 25 pruebas siguen en verde porque ninguna cubre el CF de INC; el cambio no lo detectan, y ese hueco se puede nombrar.

### 7.2 La caché: L1I siempre falla

- **Dónde:** `src/Cache.gs:90`. Cambiar `if (l1.v && l1.base === base) {` por `if (tipo !== "I" && l1.v && l1.base === base) {`.
- **Cómo comprobar:** `P1`. Antes: L1I 26 aciertos y 2 fallos, L2 0 y 2. Después: L1I **0 y 28**, L2 **26 y 2**. Los micro-pasos no cambian (125) porque el simulador no modela latencia, solo cuenta.
- **Qué explicar:** con L1I siempre fallando, cada fetch consulta L2 y L2 absorbe lo que L1I dejó pasar; por eso L2 sube a 26 aciertos. Las pruebas 3 y 12 de `Pruebas.gs` fallan (4 fallos), lo que confirma que cubren este comportamiento.

### 7.3 Memoria: menos marcos

- **Dónde:** `src/Memoria.gs:27`. Cambiar `SIM_MARCOS_PAGINABLES = 8` por `4`.
- **Cómo comprobar:** `P3`. Antes con FIFO: 11 fallos, 0 write-backs. Después: FIFO **12 fallos y 3 write-backs** (secuencia `0,2,5,9,14,0,3,7,11,12,0,4`), LRU 10 fallos y 3 write-backs, RELOJ 11 y 3. AX, BX, CX y DX no cambian (`0A`, `02`, `03`, `04`).
- **Qué explicar:** con menos marcos se desalojan páginas sucias y aparece PF2. Las pruebas del motor fallan (9 fallos, entre ellos `Pruebas.gs:239` que exige 8 marcos); es esperado y se dice. Para ver PF2 sin tocar el código: `MOV BX, 77H`, `ST [0E0H], BX` y después leer varias páginas más (`LD AX, [20H]` … `[140H]`) hasta desalojar la VPN 7, como en `src/Pruebas.gs:260-268`.

### 7.4 E/S: LCD circular

- **Dónde:** `src/CPU.gs:514-518`. Reemplazar el bloque `if (e.lcdCursor >= 8) { … return "F1"; }` por `if (e.lcdCursor >= 8) e.lcdCursor = 0;`.
- **Cómo comprobar:** programa con nueve pares `MOV AX, <letra>H` y `OUT [LCD], AX` con las letras A a I. Antes: LCD `41 42 43 44 45 46 47 48` y banner «LCD llena». Después: LCD `49 42 43 44 45 46 47 48` (la `I` pisa la `A`).
- **Qué explicar:** el cursor es un contador de 0 a 7; la nueva regla lo reinicia. La prueba «desborde de cola» de `Pruebas.gs` falla porque exige cursor 8: es el comportamiento anterior.

### 7.5 Editor: P1 con otros operandos

- **Dónde:** sin tocar código. En PROGRAMAS abrir `P1`, cambiar `MOV CX, 03H` por `MOV CX, 05H`, LOAD y Run.
- **Cómo comprobar:** AX = `14` (4 × 5 = 20), CX `00`, ZF 1, 177 micro-pasos, L1I 38 y 2. Con `MOV BX, FFH` y `MOV CX, 02H`, AX = `FE`: 2 × 255 = 510 y el registro es de 8 bits (510 mod 256 = 254).
- **Qué explicar:** LOAD ensambla el texto visible aunque no esté guardado (`src/Editor.gs:4-7`).

### 7.6 Política de reemplazo

- **Dónde:** sin tocar código. `PANEL!J47`, de FIFO a LRU, Reset, Load de `P3`, Run.
- **Cómo comprobar:** FIFO: 11 fallos, 140 micro-pasos, L1I 18 y 4, L2 0 y 13. LRU: **10 fallos, 137 micro-pasos**, L1I 19 y 3, L2 0 y 12. RELOJ: igual que FIFO en este programa.
- **Qué explicar:** la VPN 0 es el código y FIFO la desaloja aunque se siga usando; LRU no.

### 7.7 Qiskit: de \(|\Phi^+\rangle\) a \(|\Psi^+\rangle\)

- **Dónde:** `quantum/bell_phi_plus.py:76`, después de `qc.cx(0, 1)` añadir `qc.x(1)`.
- **Cómo comprobar:** al correr el script, falla la verificación (`ERROR: el statevector no es |Φ⁺⟩`) porque el vector pasó a \((|01\rangle+|10\rangle)/\sqrt2\). Para ver los conteos hay que cambiar también `PHI_PLUS_AMPLITUDES` (`:53-56`) a `[0, 1/√2, 1/√2, 0]`: con la semilla 42 salen `01: 503` y `10: 521`, y `00` y `11` valen 0. Ojo: el texto «verified … (|00⟩ + |11⟩)/√2» de `:224` está escrito a mano y seguirá diciendo lo mismo; hay que advertirlo. `pytest` da 3 fallos y 1 acierto: `test_statevector_is_phi_plus`, `test_circuit_has_h_cnot_barriers_and_measure` (porque la `X` queda entre el CNOT y la segunda barrera) y `test_counts_only_00_and_11_within_tolerance`.
- **Qué explicar:** X sobre `q1` intercambia las ramas \(|00\rangle\leftrightarrow|01\rangle\) y \(|11\rangle\leftrightarrow|10\rangle\).

### 7.8 Qiskit: de \(|\Phi^+\rangle\) a \(|\Phi^-\rangle\)

- **Dónde:** `quantum/bell_phi_plus.py:73`, después de `qc.h(0)` añadir `qc.z(0)`.
- **Cómo comprobar:** el statevector pasa a \((|00\rangle-|11\rangle)/\sqrt2\) y la verificación falla. Si se cambia el signo en `PHI_PLUS_AMPLITUDES` (`:53-56`), pasa, y el histograma **no cambia**: `00: 521`, `11: 503`.
- **Qué explicar:** el histograma no ve la fase relativa; por eso el script mira el statevector antes de medir.

### 7.9 Qiskit: más disparos

- **Dónde:** sin tocar código: `python bell_phi_plus.py --shots 4096` (`:184-188`).
- **Cómo comprobar:** con la semilla 42 salen `00: 2009` y `11: 2087`. La línea «statistical error» sigue diciendo N = 1024 porque usa la constante `STAT_ERROR_PCT` (`:60`, `:169-170`); con N = 4096 el error sería ≈ ±0,78 %. La prueba de tolerancia 512 ± 60 solo vale para 1024 disparos.
- **Qué explicar:** el error baja como 1/√N; conviene reconocer esa línea fija del reporte como una limitación del script.

## 8. Cifras de referencia

Medidas con el motor de `develop` (`6bd54d1`), cargando cada programa del catálogo en Node con `simCargarCatalogo` y `simCorrer`, sin la hoja. Las 25 pruebas del motor pasan (`node test/run.js`). **Antes de la defensa hay que releerlas en la hoja de trabajo después de Load y Run**: esta guía no las midió en la hoja.

| Programa | Resultado | Micro-pasos | Fallos de página | Caché |
| --- | --- | --- | --- | --- |
| P1 | PC `010`, AX `0C`, BX `04`, CX `00`, DX `04`, ZF 1 | 125 | 1 (VPN 0), 0 write-backs | L1I 26 y 2 (92,9 %); L1D 0 y 0; L2 0 y 2 |
| P2, `HOLA1234` en la cola antes de Run | HLT, PC `00C`, LCD `48 4F 4C 41 31 32 33 34`, ZF 1 | 300 | 1 | L1I 52 y 16; L2 14 y 2 |
| P2, solo `HOLA` | se detiene en EX esperando tecla; LCD `48 4F 4C 41 00 00 00 00`, cola vacía | 161 | 1 | L1I 27 y 9; L2 7 y 2 |
| P3, FIFO | HLT, PC `016`, AX `0A`, BX `02`, CX `03`, DX `04`, MAR `015`, IR `0800`, banderas 0 | 140 | 11: `0,2,5,9,14,3,7,11,12,0,4`; 0 write-backs | L1I 18 y 4 (81,8 %); L1D 0 y 9; L2 0 y 13 |
| P3, LRU | igual estado final | 137 | 10: `0,2,5,9,14,3,7,11,12,4` | L1I 19 y 3 (86,4 %); L1D 0 y 9; L2 0 y 12 |
| P3, RELOJ | igual estado final | 140 | 11 (igual que FIFO) | igual que FIFO |

Para «aciertos y fallos» de L1D en P3: lecturas 0 y 5, escrituras 0 y 4. `AX 0A` en P3 es la última carga (`LD AX, [80H]`), no la suma. `IR 0800` es el `HLT` (`08 00`); PC ya avanzó a `016` durante el fetch y MAR queda en `015`.

**Aviso de coherencia.** [program-traces.md](program-traces.md) y la sección «Frame 7» del glosario de [manual.md](manual.md) todavía describen el motor de 7 marcos (141 micro-pasos y un write-back en P3). El motor actual tiene 8 marcos paginables (`src/Memoria.gs:27`), y la prueba `src/Pruebas.gs:489` fija 11 fallos y 0 write-backs. En la defensa valen las cifras de esta tabla; la actualización de esos documentos corresponde al trabajo de documentación (issue #110).

## 9. Pendientes y límites conocidos

- **Portal publicado.** Para que la URL de Pages exista hay que mover `site/deploy/pages.yml` a `.github/workflows/pages.yml` y activar Pages con Source en GitHub Actions; lo puede hacer alainflores-T como dueño del repositorio **[PR #115]**.
- **Videos y subtítulos.** Los 16 espacios de `site/js/videos.js` siguen vacíos; falta subir los videos y las pistas VTT en ES y EN (issue #107) **[PR #115]**.
- **Datos del equipo.** Fotos, nombres, roles y bios en `site/js/team.js` están como PENDIENTE y los completa cada integrante **[PR #115]**.
- **Cifras en la hoja.** Las de la sección 8 salen del motor en Node; relearlas en la hoja de trabajo antes del examen.
- **Step lento.** Es una limitación de Apps Script y de la hoja, no un fallo del motor; se mitiga con Run y la Consola.
- **Stop de la hoja durante Run** y el diálogo HTML como réplica exacta del panel no forman parte de lo validado; ver [matriz.md](matriz.md).
