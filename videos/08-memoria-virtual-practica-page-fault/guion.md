# Video 08 · Page Fault en la hoja: desalojo de una página sucia al disco y recarga en RAM

> Cápsula 8 de 16 · Par 4 · Práctica · Responsable: Gunter310 · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107) (G3)

| Dato | Valor |
| --- | --- |
| Título del video | Page Fault en la hoja: desalojo de una página sucia al disco y recarga en RAM |
| Duración objetivo | 4:00 a 4:40 (máximo absoluto 5:00) |
| Duración estimada del borrador | 4:08 (506 palabras de narración a 2,5 palabras/s, más las pausas de pantalla) |
| Formato | Pantalla completa con el **expositor visible en una esquina** (inferior derecha, cerca de un cuarto del ancho). Resolución 1080p. |
| Idioma de la narración | Español |
| Subtítulos | `subtitulos_es.srt` y `subtitulos_en.srt` (mismos tiempos, texto traducido cue a cue) |

> **Borrador de subtítulos.** Los tiempos de los `.srt` se calcularon a 2,5 palabras por segundo, sin haber grabado. **Hay que resincronizarlos después de grabar** (por ejemplo en YouTube Studio, Subtitle Edit o el editor de video): se conserva el texto y se ajustan los tiempos a la voz real. El inglés comparte los mismos cues que el español, así que basta ajustar un archivo y copiar los tiempos al otro. Revisar a mano ambos textos; no publicar una pista automática sin corregir.

## Objetivo

Con un programa propio (PF1) y la política LRU, provocar en la hoja de trabajo los primeros Page Faults, llenar los 8 marcos, ver a la política LRU elegir como víctima una página sucia, observar el write-back de 32 B al Swap (PF2), la carga (PF3), la actualización de la tabla (PF4) y la recarga posterior de esa página con su dato intacto.

## Antes de grabar

1. Abrir la hoja de trabajo (enlace en `docs/manual.md`): <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>. Tener a mano `programa_PF1.asm` (en esta carpeta) para copiarlo.
1. Pestaña **PROGRAMAS**: marcar **NUEVO** (casilla **I8**). Seleccionar **B7:B66**, borrar su contenido y pegar el contenido de `programa_PF1.asm` en **B7** (cada línea queda en una fila, 14 filas). Opcional: **B2** = `PF1`, **B3** = un nombre. Comprobar que la columna **C** no marca errores. No marcar GUARDAR.
1. Marcar **ENSAMBLAR Y CARGAR** (casilla **I12**); la hoja vuelve al **PANEL**.
1. En el PANEL: **Delay (ms)** **Q3** = `50`; **Reemplazo** **J47** = `LRU`. **V3** («Evento») debe decir `Política de reemplazo: LRU`. **AB3** («En CPU») = `PF1`, **T3** = `F1`.
1. Abrir **Simulador ▸ Run continuo (Consola de ejecución)**. Zoom del PANEL para ver la tabla de páginas (B47:L64) y la memoria virtual (N47:AD81) a la vez.
1. Para teclear: pestaña **PERIFERICOS** (una tecla cualquiera, por ejemplo `A`) o **Simulador ▸ Teclear**. Las dos instrucciones `IN` del programa esperan una tecla; son los puntos de pausa.
1. Ensayar completo antes de grabar. El motor es determinista: los números de este guion se repiten.

## Pasos exactos en la hoja (verificados contra el código real)

1. **STEP** (**B3**) ×4. Micro-paso 2: **V3** = `PAGE FAULT VPN 0 marco libre 0` (**T3** = `PF3`). Micro-paso 3: `PAGE FAULT carga VPN 0 marco 0` (PF4). Micro-paso 4: `PAGE FAULT VPN 0 PFN 0`. Tabla: VPN 0 con P=1, Marco 0, estado «en RAM».
1. **RUN** (**C3**) con la Consola abierta. Se detiene sola en el micro-paso 112: banner «ESPERANDO TECLA» (`IN CX, [KBD]`). Tabla: VPN 0 a 7 en los marcos 0 a 7; **VPN 1 con Dirty = 1**; VPN 8–14 «en swap». RAM en `20H` vale `55H`; en la memoria virtual, VA `020h` columna `+00` todavía vale `00`.
1. Teclear una tecla. **STEP** hasta que **T3** («Próx. fase») diga `PF2` (10 STEP desde la tecla). **V3** = `PAGE FAULT VPN 8 víctima VPN 1 marco 1`.
1. **STEP**: PF2, `PAGE FAULT write-back VPN 1 marco 1`; ahora la VA `020h` (+00) del swap vale `55`. **STEP**: PF3, `PAGE FAULT carga VPN 8 marco 1`. **STEP**: PF4, `PAGE FAULT VPN 8 PFN 1`. Tabla: VPN 1 «en swap»; VPN 8 en el marco 1, Dirty 0.
1. **RUN**. Se detiene en el micro-paso 136 (segundo `IN`, «ESPERANDO TECLA»); ya se leyó la VPN 8 (9 Page Faults). Teclear otra tecla: **RUN** continúa.
1. Último acceso: `LD DX, [20H]` lee la VPN 1. **V3**: `PAGE FAULT VPN 1 víctima VPN 2 marco 2` (limpia, sin write-back); PF3 carga la VPN 1 desde el swap al marco 2. Termina en `HLT` en el micro-paso 158: **DX** = `55H`, **PC** `01AH`, **10 Page Faults**, **1 write-back**. Tabla final: VPN 1 en el marco 2, VPN 2 «en swap».

Las escenas de abajo siguen este mismo orden. Si algún clic tarda (cada llamada a Apps Script tarda unos segundos), se espera en silencio y se acorta en edición.

## Escenas

| # | Tiempo | En pantalla / acción | Narración (literal) |
| --- | --- | --- | --- |
| 1 · Apertura | 0:00 – 0:12 | PANEL completo. Expositor en la esquina inferior derecha. | Hola. En esta cápsula provocamos un Page Fault real en el simulador. Veremos cómo una página sucia sale de la RAM al disco, y luego vuelve. |
| 2 · Cargar el programa PF1 | 0:12 – 0:51 | Pestaña PROGRAMAS: NUEVO (I8), pegar el código en B7, ENSAMBLAR Y CARGAR (I12). En el PANEL: J47 = LRU, Q3 = 50, AB3 = PF1. | Primero cargamos un programa propio, PF1. En la pestaña PROGRAMAS marcamos NUEVO, borramos las filas y pegamos el código. PF1 escribe 55 hexadecimal en la página 1. Luego lee otras seis páginas hasta llenar los ocho marcos. Después lee la página 8, y vuelve a leer la página 1. Las dos instrucciones IN son pausas: la CPU espera una tecla, y así detenemos la ejecución justo donde queremos. Marcamos ENSAMBLAR Y CARGAR. En el PANEL elegimos LRU en la celda J47 y dejamos el Delay en 50. |
| 3 · Estado inicial | 0:51 – 1:09 | PANEL: acercar a la tabla de páginas (B47:L64) y a la memoria virtual de 512 B a la derecha (N47:AD81). | Esta es la tabla de páginas: las 16 VPN. Ninguna está en RAM, salvo la VPN 15, la ventana de entrada y salida, que no usa marco. A la derecha, la memoria virtual de 512 bytes: el disco. |
| 4 · El primer Page Fault | 1:09 – 1:38 | Pulsar STEP (B3) cuatro veces. Acercar a V3 (Evento), T3 (Próx. fase) y a la fila VPN 0 de la tabla. | Pulsamos STEP. En el micro-paso 2, la MMU ve que la VPN 0 no está presente: Page Fault. Hay un marco libre, el 0. En la fase PF3, la página de 32 bytes pasa del Swap a la RAM. En PF4 se actualiza la tabla: VPN 0, presente, marco 0, en RAM. Después, la instrucción se reintenta. |
| 5 · Llenar los 8 marcos | 1:38 – 2:18 | Pulsar RUN (C3) con la Consola abierta. Esperar el banner ESPERANDO TECLA (micro-paso 112). Acercar a la tabla (VPN 0 a 7 en RAM, VPN 1 con Dirty = 1) y a la fila 020h de la memoria virtual (00). | Ahora RUN, con la Consola abierta. Cada página nueva provoca otro Page Fault, y todos usan un marco libre. En el micro-paso 112 la CPU se detiene: ESPERANDO TECLA. Las VPN 0 a 7 ocupan los ocho marcos: la RAM está llena. La VPN 1 tiene Dirty en 1: es la que escribimos. La RAM tiene el 55 en la dirección 20, pero el Swap, en la dirección virtual 020, todavía tiene 00. |
| 6 · La víctima sucia y el write-back | 2:18 – 3:13 | Teclear una tecla (PERIFERICOS o Simulador ▸ Teclear). STEP hasta que T3 diga PF2. Acercar a V3 y luego, en cada STEP, a la tabla y a la fila 020h de la memoria virtual. | Tecleamos una letra y damos STEP hasta que Próx. fase diga PF2. La siguiente instrucción lee la VPN 8, y ya no hay marcos libres. La política LRU elige la página menos usada: la VPN 1, marco 1. La celda Evento lo dice: víctima VPN 1. Como está sucia, debe ir al disco antes de salir. STEP: fase PF2, write-back. 32 bytes salen de la RAM al Swap. En la memoria virtual, fila 020, columna más 00, ahora aparece 55. STEP: PF3 carga la VPN 8 en el marco 1. STEP: PF4 actualiza la tabla. La VPN 1 pasa a swap, y la VPN 8 queda en el marco 1, con Dirty en 0. |
| 7 · La recarga | 3:13 – 3:50 | RUN hasta el segundo ESPERANDO TECLA (micro-paso 136); teclear otra tecla; la Consola continúa hasta HLT. Acercar a V3 (`PAGE FAULT VPN 1 víctima VPN 2 marco 2`), a la tabla, a DX y a PC. | Seguimos: RUN hasta la segunda pausa, otra tecla, y la ejecución sigue. La última instrucción lee la VPN 1, que ya no está en la RAM: otro Page Fault. Ahora LRU saca la VPN 2, que está limpia, así que no hay write-back. La VPN 1 se carga desde el Swap al marco 2. El dato volvió: DX vale 55, y el programa termina en HLT. |
| 8 · Resumen | 3:50 – 4:08 | PANEL en HALT con la tabla final. Expositor en la esquina. | En total fueron 10 Page Faults y un write-back. El 55 viajó de la RAM al disco y regresó intacto. Prueben cambiar J47 a FIFO: con FIFO, la primera víctima ya no es la VPN 1, es el código, la VPN 0. Gracias por ver. |

Total estimado: **4:08**. Las pausas dentro de cada escena son tiempo de pantalla sin narración; el narrador puede hablar un poco más rápido o más lento mientras no pase de 5:00.

## Verificación del contenido

- `node videos/08-memoria-virtual-practica-page-fault/verificar.js` ejecuta el motor real con `programa_PF1.asm` y comprueba: LRU, micro-paso 112 en espera de tecla con VPN 1 sucia y swap `020h` = `00`; 10 micro-pasos hasta PF2 con víctima VPN 1 marco 1; write-back que deja `55H` en el swap; PF3 y PF4 de la VPN 8; micro-paso 136 en la segunda espera; víctima VPN 2 marco 2 en la recarga; fin en HLT en el micro-paso 158 con DX `55H`, PC `01AH`, 10 Page Faults y 1 write-back. También comprueba que con FIFO la primera víctima es la VPN 0.
- `src/Memoria.gs`: `simElegirMarco` (LRU = menor `uso`), `simIniciarFallo` (evento «PAGE FAULT VPN n víctima VPN v marco m»), `simPasoPF2` (write-back de 32 B a swap, suma `writebacks`), `simPasoPF3`, `simPasoPF4` (tabla e invalidación del marco en caché).
- `src/CPU.gs`: `simEsperandoTecla` y `simCorrer`: `IN` con la cola vacía deja la CPU en EX con «ESPERANDO TECLA» y Run se detiene hasta que se teclee; al teclear, Run continúa (`docs/manual.md`, sección Teclado y LCD).
- `docs/program-traces.md`: P3 no hace write-back con ninguna política, por eso este video usa un programa propio. El write-back también se prueba en los casos 15 y 24 de `src/Pruebas.gs`.
- Celdas: `src/Main.gs` (`simMapaPanel_`) y `src/Interfaz.gs`: tabla de páginas B47:L64 (VPN, P, Marco, Dirty, Ref, Estado), selector J47, memoria virtual N47:AD81 (fila = VA base: `020h` es la fila 50, columna +00 = O).
