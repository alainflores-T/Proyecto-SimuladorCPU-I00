# Video 06 · Caché en la hoja: primer Miss, recarga de línea, Hits y Hit Rate con el programa P1

> Cápsula 6 de 16 · Par 3 · Práctica · Responsable: Gunter310 · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107) (G3)

| Dato | Valor |
| --- | --- |
| Título del video | Caché en la hoja: primer Miss, recarga de línea, Hits y Hit Rate con el programa P1 |
| Duración objetivo | 4:00 a 4:40 (máximo absoluto 5:00) |
| Duración estimada del borrador | 4:08 (507 palabras de narración a 2,5 palabras/s, más las pausas de pantalla) |
| Formato | Pantalla completa con el **expositor visible en una esquina** (inferior derecha, cerca de un cuarto del ancho). Resolución 1080p. |
| Idioma de la narración | Español |
| Subtítulos | `subtitulos_es.srt` y `subtitulos_en.srt` (mismos tiempos, texto traducido cue a cue) |

> **Borrador de subtítulos.** Los tiempos de los `.srt` se calcularon a 2,5 palabras por segundo, sin haber grabado. **Hay que resincronizarlos después de grabar** (por ejemplo en YouTube Studio, Subtitle Edit o el editor de video): se conserva el texto y se ajustan los tiempos a la voz real. El inglés comparte los mismos cues que el español, así que basta ajustar un archivo y copiar los tiempos al otro. Revisar a mano ambos textos; no publicar una pista automática sin corregir.

## Objetivo

Ejecutar P1 (un bucle) paso a paso en la hoja de trabajo y observar el primer Miss de L1I, la recarga desde RAM a L2 y L1, los Hits, el segundo Miss al entrar al bucle y el Hit Rate final de 92,9 %. Cerrar con una variante de 10 vueltas (97,1 %).

## Antes de grabar

1. Abrir la hoja de trabajo (enlace en `docs/manual.md`): <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>, pestaña **PANEL**. Acercar el zoom para que se lean la fila 3 y la tabla de caché (filas 38–45, columnas N–AD).
1. Selector **Programa**, celda **N3** = `P1` (lo abre en el editor, no carga la CPU). Celda **Delay (ms)**, **Q3** = `50` (con 50 ms Step no anima y responde de inmediato).
1. Marcar **LOAD** (casilla **K3**). Comprobar: **AB3** («En CPU») dice `P1`, **T3** («Próx. fase») dice `F1`, la tabla de caché está vacía y todos los contadores en 0.
1. Selector **Bytes** de la caché (**W38**) en `HEX`.
1. Menú **Simulador ▸ Run continuo (Consola de ejecución)** para tener la barra lateral abierta antes de pulsar RUN.
1. Comprobar en la pestaña **PROGRAMAS** que **B10** dice `MOV CX, 03H` (P1 no debe estar modificado). No marcar GUARDAR en ningún momento.
1. Ensayar una vez completo y volver a empezar con LOAD: el motor es determinista, siempre dan los mismos números.

## Pasos exactos en la hoja (verificados contra el código real)

1. **STEP** (casilla **B3**) ×4. Micro-pasos 1–4: F1, y después un Page Fault de la VPN 0 (PF3 carga la página, PF4 actualiza la tabla). La caché sigue vacía.
1. **STEP** ×1 (micro-paso 5, fase F2). **V3** («Evento») = `F2 L1I MISS L2 MISS`; **C20** («Caché») = `L1I MISS L2 MISS`. Tabla: **L1I** (fila 40) V=1, Tag 0, Base 0, bytes `10 00 12 04 14 03 1E 01`; **L2.0** (fila 42) con el mismo bloque. Contadores: **Z40/AA40** = 0 / 1; L2 (**Z42/AA42**) = 0 / 1.
1. **STEP** ×3 (micro-pasos 6–8). En el 8 (fase F5) **V3** = `F5 L1I HIT`. Contadores L1I = 1 / 1, **AB40** = 50 %.
1. **RUN** (casilla **C3**) con la Consola abierta, hasta `HLT` (**T3** = `HALT`).
1. Leer el resultado: **AX** = `0CH` (12), **BX** `04H`, **CX** `00H`, **DX** `04H`, **PC** `010H`. L1I: **Z40** = 26, **AA40** = 2, **AB40** = 92.9 %. L1I ahora Base 8, Tag 1, bytes `38 03 8C 00 A0 08 08 00`; **L2.0** Base 0 y **L2.1** Base 8. L2: 0 / 2, 0 %. L1D: 0 / 0 (sin accesos a datos).
1. Pestaña **TRACE**: fila 6 (# 5) Caché = `L1I MISS L2 MISS`; fila 9 (# 8) = `L1I HIT`; fila 42 (# 41) = `L1I MISS L2 MISS`. Total del programa: 125 micro-pasos.
1. Variante: pestaña **PROGRAMAS**, **B10** = `MOV CX, 0AH` (sin guardar); marcar **ENSAMBLAR Y CARGAR** (casilla **I12**, vuelve al PANEL); **RUN**. Resultado: L1I **68 / 2 = 97.1 %**, AX `28H`, 307 micro-pasos.

Las escenas de abajo siguen este mismo orden. Si algún clic tarda (cada llamada a Apps Script tarda unos segundos), se espera en silencio y se acorta en edición.

## Escenas

| # | Tiempo | En pantalla / acción | Narración (literal) |
| --- | --- | --- | --- |
| 1 · Apertura | 0:00 – 0:15 | PANEL completo. Expositor en la esquina inferior derecha. | Hola. En esta cápsula vemos la caché funcionando en la hoja de cálculo. Ejecutamos el programa P1 y miramos el primer Miss, la recarga de la línea, los Hits y el Hit Rate. |
| 2 · Preparar P1 | 0:15 – 0:42 | PANEL, fila 3: acercar a N3 (Programa), Q3 (Delay), K3 (LOAD), AB3 (En CPU) y T3 (Próx. fase). Mostrar la tabla de caché vacía (N38:AD45). | Elegimos P1 en el selector Programa, celda N3. P1 multiplica 4 por 3 con sumas repetidas, dentro de un bucle. Dejamos el Delay, celda Q3, en 50 milisegundos, y marcamos LOAD en K3. La CPU queda con P1, el contador de programa en cero, y la tabla de caché vacía, con todos los contadores en cero. |
| 3 · El primer Miss | 0:42 – 1:29 | Pulsar STEP (B3) cuatro veces y luego una quinta. Tras la quinta, acercar a V3 (Evento), a C20 (Caché), a la tabla de caché (filas 40–42) y a los contadores Z40:AA42. | Pulsamos STEP, la casilla B3. Los primeros cuatro micro-pasos no tocan la caché: la MMU provoca un Page Fault y trae la página 0 a la RAM. En el quinto micro-paso, la fase F2, la CPU lee el primer byte de código. La celda Evento dice L1I MISS, L2 MISS. Miren la tabla: L1I ya es válida, con base 0 y los bytes 10 00 12 04 14 03 1E 01. L2 punto 0 trae el mismo bloque de 8 bytes. Los contadores marcan L1I: 0 Hits y 1 Miss. Y L2: 0 y 1. |
| 4 · Los primeros Hits | 1:29 – 1:56 | STEP tres veces más. Acercar a V3 (`F5 L1I HIT`) y a Z40:AB40 (1 / 1 / 50 %). | Seguimos con tres STEP más. En el micro-paso 8, la CPU lee el segundo byte de la instrucción, y ahora el evento dice L1I HIT. Es localidad espacial: ese byte ya estaba en la línea que se trajo. El contador queda en 1 Hit y 1 Miss, y el Hit Rate marca 50 por ciento. |
| 5 · Run hasta HLT | 1:56 – 2:29 | Barra lateral «Consola de ejecución» abierta; pulsar RUN (C3). Dejar correr hasta que T3 diga HALT (se puede acelerar en edición). | Ahora pulsamos RUN en C3, con la Consola de ejecución abierta. La CPU ejecuta el bucle hasta HLT. Durante la corrida, L1I se recarga una sola vez más: cuando la ejecución pasa a los bytes 8 a 15, hay un segundo Miss y la línea cambia a base 8, etiqueta 1. L2 conserva las dos líneas, en L2 punto 0 y L2 punto 1. |
| 6 · El resultado | 2:29 – 3:03 | PANEL en HALT: acercar a los registros (AX 0CH), a la tabla de caché final y a Z40:AB45. | La CPU llegó a HLT. AX vale 0C, es decir 12: cuatro por tres. L1I tiene 26 Hits y 2 Misses. El Hit Rate es 26 entre 28: 92,9 por ciento. El bucle, de los bytes 8 a 15, cabe en una sola línea, por eso casi todo son Hits. L2 tiene 0 Hits y 2 Misses, porque solo ve los fallos de L1. Y L1D está en cero, porque P1 no lee ni escribe datos. |
| 7 · Comprobar en TRACE | 3:03 – 3:24 | Pestaña TRACE: columna R «Caché». Señalar la fila 6, la fila 9 y la fila 42. | En la pestaña TRACE queda cada micro-paso. En la columna Caché, fila 6: el primer Miss. Fila 9: el primer Hit. Y la fila 42 es el segundo Miss, el micro-paso 41, cuando la CPU lee el primer byte del bucle. Los otros 26 accesos son Hits. |
| 8 · Variante: más vueltas | 3:24 – 3:57 | Pestaña PROGRAMAS: B10 → `MOV CX, 0AH`; marcar I12 (ENSAMBLAR Y CARGAR); en el PANEL pulsar RUN. Mostrar Z40:AB40 = 68 / 2 / 97.1 %. | Una prueba más. En la pestaña PROGRAMAS cambiamos la fila B10 a MOV CX, 0A: diez vueltas en lugar de tres. Marcamos ENSAMBLAR Y CARGAR, sin guardar, y volvemos a correr. Ahora hay 68 Hits y 2 Misses: 97,1 por ciento. Los dos Misses no cambian, pero hay más Hits. Más vueltas, mejor Hit Rate. |
| 9 · Cierre | 3:57 – 4:08 | PANEL. Expositor en la esquina. | Eso es la caché en acción: un Miss que carga la línea, muchos Hits por localidad, y un Hit Rate que lo resume. Gracias por ver. |

Total estimado: **4:08**. Las pausas dentro de cada escena son tiempo de pantalla sin narración; el narrador puede hablar un poco más rápido o más lento mientras no pase de 5:00.

## Verificación del contenido

- `node videos/06-cache-multinivel-practica/verificar.js` ejecuta el motor real (`src/*.gs`) con P1 y comprueba todas las cifras de este guion: micro-pasos 5, 8 y 41, contadores 26/2, L2 0/2, AX `0C`, PC `010`, 125 micro-pasos, y la variante de 10 vueltas (68/2, AX `28`, 307 micro-pasos).
- Celdas del PANEL según `src/Main.gs` (`simMapaPanel_`) y `src/Interfaz.gs`: STEP B3, RUN C3, LOAD K3, Programa N3, Delay Q3, Próx. fase T3, Evento V3, En CPU AB3, fila «Caché» C20, selector Bytes W38, tabla de caché N40:AD45 (L1I, L1D, L2.0–L2.3; HIT/MISS en Z/AA; RATE en AB:AD).
- TRACE: `simAnotar` (`src/CPU.gs`) guarda la columna Caché (R) y se llena desde la fila 2; el micro-paso *n* está en la fila *n* + 1. La traza guarda 200 micro-pasos como máximo; P1 usa 125.
- `docs/program-traces.md` confirma P1: L1I 26 aciertos y 2 fallos; AX `0C`, PC `010`.
- Editor: `src/Editor.gs` (`SIMED`): B7:B66 código, casilla I12 = ENSAMBLAR Y CARGAR; LOAD usa el texto visible aunque no esté guardado.
