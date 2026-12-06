# 02 · Ejecución paso a paso de una instrucción aritmética

**Par 1 · Práctica · Responsable: ChryzzMT** · Volver al [índice de videos](../README.md) · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107)

| Duración objetivo | Narración | Subtítulos |
| --- | --- | --- |
| 4:20 (máximo 5:00) | 446 palabras (límite ~600) | `subtitulos_es.srt` y `subtitulos_en.srt`: **borrador** con tiempos estimados, a resincronizar tras grabar |

> Guion solo en español. El video se narra en español; los subtítulos CC están en español e inglés.

## Objetivo

Mostrar en la hoja cómo la CPU ejecuta `ADD AX, DX` (la primera suma del bucle de P1) en nueve micro-pasos: fetch de los dos bytes (F1–F6), decodificación y ejecución en la ALU, con el flujo de PC, IR, ALU y registros visible en cada STEP.

## Antes de grabar

1. Abrir la hoja de trabajo (enlace en `docs/manual.md`), pestaña **PANEL**. En el selector **Programa (N3)** elegir `P1` y marcar **LOAD (K3)**.
2. Poner **Delay (Q3)** en `50` y marcar **STEP (B3)** **39 veces** (con 50 ms no anima). Es el recorrido de `MOV AX`, `MOV BX`, `MOV CX`, `MOV DX, BX` más el page fault inicial. Se puede grabar y recortar en edición.
3. Comprobar el estado de partida (columna C): **PC (C8) `008`**, **AX (C9) `00`**, **BX (C10) `04`**, **CX (C11) `03`**, **DX (C12) `04`**, **Próx. (C16) `F1`**, **Instr. (C17) `MOV DX, BX`**. Si no coincide, marcar **RESET (I3)** (o LOAD) y repetir los 39 STEP.
4. Cambiar **Delay (Q3)** a `1000` para que cada micro-paso se anime. Webcam en una esquina que no tape la columna C ni la ALU (columnas G–L).

Expositor visible: webcam en una esquina de la pantalla durante todo el video (ver el [índice](../README.md#lista-de-verificación-de-grabación)).

## Escenas y narración literal

| Tiempo | En pantalla | Narración |
| --- | --- | --- |
| 0:00–0:20 | Webcam + PANEL completo. Señalar con el cursor la zona REGISTROS (B7:C17) y la ALU (G5:L17). | Hola, soy Christian. En este video vemos cómo la CPU ejecuta una sola instrucción aritmética, ADD AX, DX, paso a paso en la hoja de Google Sheets. Vamos a seguir el PC, el registro de instrucción, la ALU y los registros durante nueve micro-pasos. |
| 0:20–0:55 | PANEL: Programa (N3) = P1. Encuadrar C8:C12 (PC 008, AX 00, BX 04, CX 03, DX 04), Próx. (C16) = F1 y Instr. (C17). | Usamos el programa P1, que calcula AX igual a BX por CX con sumas repetidas. La instrucción está en la dirección 008, y sus bytes son 38 y 03. Antes de empezar, AX vale 00, DX vale 04, el PC vale 008 y la próxima fase es F1. |
| 0:55–1:40 | Marcar STEP (B3) tres veces: F1, F2, F3. Tras cada uno mostrar PC (C8), MAR (C13), MDR (C14), IR (C15), Palabra (C18) y la línea «Señales activas» (fila 19). En F2 mostrar «L1I MISS L2 MISS» en el evento/caché. | Paso uno, fase F1: el PC pone 008 en el bus interno y MAR lo carga. La palabra de control es C000000H, con En_PC y Ld_MAR. Paso dos, F2: se lee la memoria. Es la primera vez que se toca esa línea, así que hay fallo en L1I y en L2, y llega el byte 38. El PC sube a 009. Paso tres, F3: MDR pasa al byte alto del IR, que queda en 3800. |
| 1:40–2:20 | STEP tres veces más: F4, F5, F6. Mostrar PC 009 → 00A y el evento «L1I HIT» en F5. Cerrar con IR (C15) = 3803. | Los pasos cuatro, cinco y seis repiten lo mismo con el segundo byte. F4 lleva el PC, ahora 009, a MAR. F5 lee el byte 03; esta vez es un acierto en L1I, porque está en la misma línea, y el PC pasa a 00A. F6 lo guarda en el byte bajo del IR, y el IR completo vale 3803. |
| 2:20–3:00 | STEP (paso 7, DECODE). Mostrar Palabra (C18) = 0000000H, Instr. (C17) = «ADD AX, DX» y la fila de señales activas vacía («ninguna»). | Paso siete: DECODE. No se enciende ninguna señal; la palabra es todo ceros. La unidad de control separa los campos del IR. El byte 38 en binario es 00111, 00, 0: el opcode es 7, que es ADD de registro con registro, y el registro destino es 0, o sea AX. El byte 03 indica la fuente: DX. La fila Instr. ya muestra ADD AX, DX. |
| 3:00–3:45 | STEP (paso 8) y STEP (paso 9). En la ALU (G5:L17) mostrar A = 00, B = 04, operación ADD, resultado 04 y banderas ZF/CF/SF (fila 17) en 0. Mostrar Palabra (C18) = 0040401H y luego 00A0000H, y AX (C9) = 04. | Paso ocho, primer micro-paso de EX. La palabra es 0040401H: Ld_ALU, En_DX y ALU0, el código de la suma. DX, que vale 04, sale al bus de datos y la ALU toma A igual a 00 y B igual a 04. Paso nueve: la palabra es 00A0000H, con En_ALU y Ld_AX. El resultado, 04, pasa de la ALU a AX, y las banderas ZF, CF y SF quedan en cero. |
| 3:45–4:20 | Plano de PC (C8) = 00A y AX (C9) = 04. Opcional: subir Delay (Q3) a 50 y marcar RUN (C3) hasta HLT para mostrar AX = 0C, PC = 010 (sobreimpresión «125 micro-pasos»). | En resumen: nueve micro-pasos, seis de fetch, uno de decode y dos de execute. El PC avanzó de 008 a 00A porque cada instrucción mide dos bytes, y el resultado se escribió en AX en el último micro-paso: ese es el store del ciclo canónico. Si seguimos con DEC CX y JNZ, el bucle repite esta suma tres veces y P1 termina en HLT con AX igual a 0C, que es 12, cuatro por tres, tras 125 micro-pasos. Gracias por ver el video. |

## Los 9 micro-pasos esperados

| STEP | Fase | Palabra de control | Señales activas | Qué debe verse |
| ---: | --- | --- | --- | --- |
| 1 | F1 | `C000000H` | En_PC, Ld_MAR | MAR = 008 (PC por el bus interno) |
| 2 | F2 | `28000C0H` | Mem_R, Ld_MDR, En_MAR, INC_PC | MDR = 38, PC = 009; `L1I MISS L2 MISS` |
| 3 | F3 | `0600000H` | En_MDR, Ld_IRH | IR = 3800 |
| 4 | F4 | `C000000H` | En_PC, Ld_MAR | MAR = 009 |
| 5 | F5 | `28000C0H` | Mem_R, Ld_MDR, En_MAR, INC_PC | MDR = 03, PC = 00A; `L1I HIT` |
| 6 | F6 | `0500000H` | En_MDR, Ld_IRL | IR = 3803 |
| 7 | DECODE | `0000000H` | ninguna | Instr. = `ADD AX, DX` |
| 8 | EX 1 | `0040401H` | Ld_ALU, En_DX, ALU0 | ALU: A = 00, B = 04, ADD |
| 9 | EX 2 | `00A0000H` | En_ALU, Ld_AX | AX = 04; ZF 0, CF 0, SF 0 |

## Verificación contra el código real

- `docs/control-word.md`, «Ejemplo anotado: `ADD AX, DX` en P1» (los 9 micro-pasos, palabras `C000000H`, `28000C0H`, `0600000H`, `0500000H`, `0040401H`, `00A0000H`).
- `docs/ISA.md` (formato: `b0 = (opcode << 3) | (registro << 1) | A8`; `ADD reg, reg` = opcode 7; `38 03`) y `docs/program-traces.md` (P1: PC `010`, AX `0C`).
- `src/Ensamblador.gs` (`simCatalogo`, programa P1) y `src/Interfaz.gs` (filas de REGISTROS y columnas de la ALU: `SIMV3.regFila`, `aluC0`).
- Traza propia con el motor real: `node docs/tools/micropalabra.js "MOV AX, 00H" "MOV BX, 04H" "MOV CX, 03H" "MOV DX, BX" "ADD AX, DX" --n=4` (F2 de esta instrucción da `L1I MISS L2 MISS`, F5 da `L1I HIT`). Recorrido completo de P1: 125 micro-pasos; los 39 primeros dejan PC `008`, AX `00`, BX `04`, CX `03`, DX `04`.
- No se probó en la hoja real de Google Sheets (el material se preparó sin acceso a ella): al ensayar, confirmar las celdas y los textos de la tabla. Si algún valor no coincide, avisar y ajustar este guion y los subtítulos.

## Notas de tiempo

Cada STEP tarda unos segundos en la hoja real; si una toma se alarga, acelerarla en edición y mantener el total bajo 5:00. Los subtítulos se generaron a ~2,5 palabras por segundo y hay que resincronizarlos con el audio final.
