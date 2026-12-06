# Video 04 · Buses, High-Z y micro-palabra paso a paso en la hoja

> **Borrador para grabar.** El guion y los subtítulos los preparó el equipo con base en el código y los docs reales de `main`. Los tiempos son **estimados** (~2,5 palabras por segundo más pausas de acción). **Los subtítulos `.srt` son un borrador generado desde la narración y hay que resincronizarlos después de grabar** (por ejemplo, con el editor de subtítulos de YouTube o Aegisub), y revisar el inglés.

| Dato | Valor |
| --- | --- |
| Par | 2 · Práctica |
| Responsable | alainflores-T |
| Issue | #107 (G3), sub-issue #124 |
| Duración objetivo | 4:00–4:40 (límite de la rúbrica: 5:00) |
| Duración estimada de este guion | **4:22** (426 palabras de narración ≈ 2:50, más pausas de acción) |
| Idioma | Narración en español. Subtítulos CC en español (`subtitulos_es.srt`) y en inglés (`subtitulos_en.srt`) |

## Objetivo

Mostrar en la hoja del simulador cómo, en cada micro-paso, un solo componente maneja cada bus, el resto queda en High-Z, y la palabra de 28 bits resume las señales encendidas. Se sigue la instrucción `MOV BX, 04H` de P1 de F1 a EX 2 (STEP 13 a 21).

## Expositor en pantalla

El expositor **debe verse en una esquina** (recuadro de cámara en la esquina inferior derecha) durante todo el video, sin tapar la zona de la hoja, la terminal o el tablero que se está explicando.

## Antes de grabar

1. Abrir la hoja de trabajo: https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802 (pestaña PANEL).
2. **C6** (Formato) = `HEX`. **Q3** (Delay) = `1000` para ver la animación de cada micro-paso.
3. **N3** (Programa) = `P1`; marcar **LOAD (K3)**. Estado esperado, verificado con el motor: PC `000H`, palabra `0000000H`, todos los buses en `High-Z`, línea RESET encendida y, en la fila 29, la leyenda «RESET · CPU en estado inicial · todos los buffers en Z (alta impedancia)». **Este es el primer plano del video.**
4. Los **12 primeros STEP** (casilla **B3**) se dan en cámara pero comentados solo los cuatro primeros; se pueden acelerar en edición. Tras el STEP 12 el PC vale `002H` y la próxima fase es `F1`.
5. Verificar que, tras el STEP 21, BX = `04H` y PC = `004H`. Si algo no coincide con la tabla de «Valores esperados», pulsar **RESET (I3)** o volver a marcar LOAD y repetir.
6. Vista de la pantalla: PANEL a pantalla completa, bajar hasta la fila 23 para tener a la vez REGISTROS (B7:C18) a la izquierda y las bandas de las filas 23 a 36. Si no cabe, hacer zoom del navegador al 80 %.
7. Cámara del expositor en la **esquina inferior derecha**, sin tapar las filas 31 a 36.

## Escenas

| # | Tiempo | Escena | Qué se ve en pantalla |
| ---: | --- | --- | --- |
| 1 | 0:00–0:30 | Introducción y estado inicial | PANEL recién cargado con P1 (sin dar STEP). Mostrar: fila 29 con la leyenda de RESET; banda MICRO-PALABRA (G31:AD33) con las `En_…` en `Z` y las `Ld_…` en `0`; franja BUFFERS TRIESTADO (G34:AD36) con los cuatro buses en `High-Z`; BUS DE CONTROL (B31:E36) con RESET en 1. |
| 2 | 0:30–1:12 | Primeros STEP: un fallo de página | Dar **STEP** (B3) una vez: palabra `C000000H`, bus interno de direcciones `PC 000H`, los otros tres en `High-Z`. Dar STEP tres veces más (pasos 2 a 4): palabra `0000000H` y todo en `High-Z`; el Evento (V3) dice `PAGE FAULT…`. Luego dar los STEP 5 a 12 sin comentar (acelerar en edición) hasta PC `002H`, próxima fase `F1`. |
| 3 | 1:12–1:58 | Fetch, byte alto (STEP 13 a 15) | STEP 13: palabra `C000000H`, buffer `PC 002H`. STEP 14: palabra `28000C0H`, buses `MAR 02H` y `RAM 12H`, READ en 1, PC `003H`. STEP 15: palabra `0600000H`, buffer `MDR 12H`, IR `1200H`. En cada uno señalar la banda: solo las celdas encendidas pasan de `Z`/`0` a `1` (verde). |
| 4 | 1:58–2:25 | Fetch, byte bajo (STEP 16 a 18) | STEP 16: `C000000H`, `PC 003H`. STEP 17: `28000C0H`, `MAR 03H` y `RAM 04H`, PC `004H`. STEP 18: `0500000H`, `MDR 04H`, IR `1204H`. |
| 5 | 2:25–2:45 | Decode: todo en High-Z | STEP 19: palabra `0000000H`; los cuatro buffers en `High-Z`; la fila Instr. (C17) cambia a `MOV BX, 04H`. |
| 6 | 2:45–3:30 | Execute y Store | STEP 20: palabra `0040100H`; buffer de datos interno `IR 04H`; banda MICRO-PALABRA sin celdas en 1; la fila de señales activas (U35:U36) dice `Ld_ALU En_IR`. STEP 21: palabra `0088000H`; buffer `ALU 04H`; en la banda se encienden `En_ALU` y `Ld_BX`; BX (C10) pasa a `04H`. |
| 7 | 3:30–4:03 | Leer la palabra bit a bit | Con el estado del STEP 21: señalar la celda Palabra (C18) `0088000H` y los 28 bits (G18). Sobreponer en edición (o dibujar con el cursor) los dígitos: `0 0 8 8 0 0 0`; el 3.er dígito `8` = `1000` marca el bit 19 (`En_ALU`) y el 4.º dígito `8` marca el bit 15 (`Ld_BX`). |
| 8 | 4:03–4:22 | Cierre | Vista general del PANEL en el estado del STEP 21. |

## Narración literal

### Escena 1 · Introducción y estado inicial (0:00–0:30)

> En este video usamos la hoja del simulador para ver los buses, los buffers tri-estado y la micro-palabra en acción. Cargamos el programa P1. Ahora la CPU está en su estado inicial: la palabra es todo ceros y los cuatro buses están en High-Z, la Z gris. Nadie los maneja.

### Escena 2 · Primeros STEP: un fallo de página (0:30–1:12)

> Damos el primer STEP. La palabra es C000000H: el PC pone 000 en el bus interno de direcciones y los otros buses siguen en High-Z. Los tres pasos siguientes son un fallo de página: la página 0 aún no está en RAM. No enciende ninguna señal, la palabra es cero y todo vuelve a High-Z. Avanzamos hasta la segunda instrucción: MOV BX, 04H.

### Escena 3 · Fetch, byte alto (STEP 13 a 15) (1:12–1:58)

> STEP 13, F1: palabra C000000H, En_PC y Ld_MAR. En el bus interno de direcciones aparece PC 002H, y el MAR lo carga. STEP 14, F2: palabra 28000C0H, con Mem_R, Ld_MDR, En_MAR e INC_PC. Ahora el bus de direcciones del sistema lleva MAR 02H, el de datos lleva RAM 12H, la línea READ se enciende y el PC avanza a 003H. STEP 15, F3: palabra 0600000H. El MDR pone 12H en el bus interno de datos y el IR carga su byte alto.

### Escena 4 · Fetch, byte bajo (STEP 16 a 18) (1:58–2:25)

> Los pasos 16, 17 y 18 repiten lo mismo para el byte bajo. F4 pone PC 003H en el bus. F5 lee 04H de la RAM y el PC pasa a 004H. En F6, la palabra es 0500000H: En_MDR y Ld_IRL. El IR queda en 1204H.

### Escena 5 · Decode: todo en High-Z (2:25–2:45)

> STEP 19, Decode. La palabra es cero y los cuatro buses vuelven a High-Z, porque no se mueve ningún registro. Solo cambia el texto de la instrucción: MOV BX, 04H.

### Escena 6 · Execute y Store (2:45–3:30)

> STEP 20, EX 1: palabra 0040100H, Ld_ALU y En_IR. El valor inmediato 04H viaja por el bus interno de datos, con emisor IR. Ojo: en la banda no se ve ninguna celda encendida, porque Ld_ALU y En_IR no están entre las 19 señales de esa vista. Sí aparecen en la fila de señales activas. STEP 21, EX 2: palabra 0088000H, En_ALU y Ld_BX. La ALU pone 04H en el bus de datos y BX lo carga. Ahora BX vale 04H.

### Escena 7 · Leer la palabra bit a bit (3:30–4:03)

> Leamos la palabra 0088000H. Son siete dígitos hexadecimales. El tercero es 8, o 1000 en binario: enciende el bit 19, En_ALU. El cuarto también es 8: enciende el bit 15, Ld_BX. Los otros 26 bits valen cero. Sumando las máscaras, 0080000H más 0008000H, da 0088000H.

### Escena 8 · Cierre (4:03–4:22)

> Esto es lo que vimos: en cada micro-paso solo un componente maneja cada bus, los demás quedan en High-Z, y la palabra de 28 bits resume qué señales están encendidas.

## Valores esperados (verificados con el motor real, P1 desde LOAD)

Son los valores que muestra la hoja después de cada STEP (el panel enseña el micro-paso que acaba de ejecutarse).

| STEP nº | Fase | Palabra (fila «Palabra» C18) | Dir. interno | Datos interno | Dir. sistema | Datos sistema | CLOCK | Señales activas | Evento (V3) |
| ---: | --- | --- | --- | --- | --- | --- | :-: | --- | --- |
| 13 | F1 | `C000000H` | PC 002H | High-Z | High-Z | High-Z | 1 | En_PC, Ld_MAR | F1 PC a MAR |
| 14 | F2 | `28000C0H` | High-Z | High-Z | MAR 02H | RAM 12H | 0 | Mem_R, Ld_MDR, En_MAR, INC_PC | F2 L1I HIT |
| 15 | F3 | `0600000H` | High-Z | MDR 12H | High-Z | High-Z | 1 | En_MDR, Ld_IRH | F3 MDR a IR_H |
| 16 | F4 | `C000000H` | PC 003H | High-Z | High-Z | High-Z | 0 | En_PC, Ld_MAR | F4 PC a MAR |
| 17 | F5 | `28000C0H` | High-Z | High-Z | MAR 03H | RAM 04H | 1 | Mem_R, Ld_MDR, En_MAR, INC_PC | F5 L1I HIT |
| 18 | F6 | `0500000H` | High-Z | MDR 04H | High-Z | High-Z | 0 | En_MDR, Ld_IRL | F6 MDR a IR_L |
| 19 | DECODE | `0000000H` | High-Z | High-Z | High-Z | High-Z | 1 | ninguna | DECODE MOV BX, 04H |
| 20 | EX 1 | `0040100H` | High-Z | IR 04H | High-Z | High-Z | 0 | Ld_ALU, En_IR | ALU MOV |
| 21 | EX 2 | `0088000H` | High-Z | ALU 04H | High-Z | High-Z | 1 | En_ALU, Ld_BX | ALU a BX |

Tras el STEP 21: BX = `04H`, PC = `004H`, IR = `1204H`. Los STEP 1 a 12 corresponden a `MOV AX, 00H`: el STEP 1 da `C000000H` con `PC 000H`; los STEP 2 a 4 son el fallo de página de la VPN 0 con palabra `0000000H`; los STEP 5 a 12 dan `28000C0H`, `0600000H`, `C000000H`, `28000C0H`, `0500000H`, `0000000H`, `0040100H` y `00A0000H`.

## Cómo se verificó

- Los 21 micro-pasos se ejecutaron con el motor real (`docs/tools/_cargar.js`, programa P1 cargado con `simCargarTexto`) y los textos de los buffers, las señales activas y las líneas de control se calcularon con las funciones del propio panel (`simV3TextoBuffer_`, `simV3SenalesActivas_`, `simV3LineasControl_` de `src/Interfaz.gs`). Los valores coinciden con la tabla de «Valores esperados».
- Posiciones de la hoja tomadas de `src/Interfaz.gs` (`SIMV3`, `simV3Banda_`) y `src/Main.gs` (`simMapaPanel_`: STEP B3, RUN C3, PAUSE G3, RESET I3, LOAD K3, Programa N3, Delay Q3). Ver `docs/manual.md`.
- Pendiente de comprobar en la hoja real al grabar: que las celdas indicadas (C6, K3, N3, Q3, filas 29 a 36) coincidan con lo que se ve en pantalla; no se pudo abrir la hoja desde este entorno.

## Subtítulos

- `subtitulos_es.srt` (37 bloques) y `subtitulos_en.srt` (35 bloques): generados desde la narración, máximo 2 líneas de 42 caracteres por bloque. El inglés es la traducción de la misma narración y usa los mismos tiempos.
- Son un **borrador con tiempos estimados**: después de grabar, ajustar el inicio y el fin de cada bloque al audio real y comprobar que ningún bloque pase de unos 7 s ni de ~20 caracteres por segundo.
- Al subir el video, cargar las dos pistas como subtítulos (CC) en español e inglés.
