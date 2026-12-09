# Video 01 · Modelo Von Neumann: registros y ciclo Fetch, Decode, Execute, Store

> **Borrador para grabar.** El guion y los subtítulos los preparó el equipo con base en el código y los docs reales de `main`. Los tiempos son **estimados** (~2,5 palabras por segundo más pausas de acción). **Los subtítulos `.srt` son un borrador generado desde la narración y hay que resincronizarlos después de grabar** (por ejemplo, con el editor de subtítulos de YouTube o Aegisub), y revisar el inglés.

| Dato | Valor |
| --- | --- |
| Par | 1 · Teoría |
| Responsable | alainflores-T |
| Issue | #107 (G3), sub-issue #124 |
| Duración objetivo | 4:00–4:40 (límite de la rúbrica: 5:00) |
| Duración estimada de este guion | **4:22** (502 palabras de narración ≈ 3:21, más pausas de acción) |
| Idioma | Narración en español. Subtítulos CC en español (`subtitulos_es.srt`) y en inglés (`subtitulos_en.srt`) |

## Objetivo

Explicar el modelo Von Neumann (una sola memoria para instrucciones y datos), los registros AX, BX, CX, DX, PC, MAR, MDR, IR y las banderas ZF, CF, SF, y recorrer el ciclo canónico con una instrucción real del simulador: `ADD AX, DX`.

## Expositor en pantalla

El expositor **debe verse en una esquina** (recuadro de cámara en la esquina inferior derecha) durante todo el video, sin tapar la zona de la hoja, la terminal o el tablero que se está explicando.

## Antes de grabar

1. Abrir la hoja de trabajo: https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802 (pestaña PANEL).
2. En PANEL, celda **C6** (Formato) = `HEX`. Celda **Q3** (Delay) = `50` para que los STEP previos no animen.
3. Programa **P1**: en **N3** elegir `P1` y marcar **LOAD (K3)**; comprobar que PC = `000H` y la fase siguiente es `F1`.
4. Dar **46 STEP** (casilla **B3**) fuera de cámara. Estado esperado, verificado con el motor: PC `00AH`, IR `3803H`, Instr. `ADD AX, DX`, Próx. `EX`, AX `00H`, BX `04H`, CX `03H`, DX `04H`, banderas ZF/CF/SF = 0. Después poner **Q3** = `1000` para que los dos STEP en cámara se animen.
5. Tener abiertas en otra pestaña: https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/blob/main/docs/arquitectura.md (diagrama de arquitectura y diagrama del ciclo) y https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/blob/main/docs/control-word.md (tabla «Ejemplo anotado: ADD AX, DX en P1»).
6. Cámara del expositor en la **esquina inferior derecha**, sin tapar los registros (B7:C18) ni el diagrama.

## Escenas

| # | Tiempo | Escena | Qué se ve en pantalla |
| ---: | --- | --- | --- |
| 1 | 0:00–0:20 | Introducción | Título del video a pantalla completa 3 s y luego la hoja PANEL, vista general. Expositor en la esquina. |
| 2 | 0:20–1:01 | El modelo Von Neumann | GitHub: `docs/arquitectura.md`, primer diagrama (subgrafos «CPU», «Memoria» y «Cache fisica»). Señalar con el cursor `REG`, `ALU`, `UC`, `MMU`, `RAM`. |
| 3 | 1:01–1:39 | Los registros | PANEL, tarjeta REGISTROS (B5:C15). Resaltar con el cursor cada fila al nombrarla: AX, BX, CX, DX (C9:C12), PC (C8), MAR (C13), MDR (C14), IR (C15). |
| 4 | 1:39–2:07 | Las banderas | PANEL, fila 17 junto a la ALU: ZF (G17:H17), CF (I17:J17), SF (K17:L17). |
| 5 | 2:07–2:35 | Fetch: traer la instrucción | GitHub: `docs/arquitectura.md`, diagrama «Ciclo» (F1 a F6, DECODE, EX). Recorrer F1→F6 con el cursor. |
| 6 | 2:35–3:05 | Decode, Execute y Store | Volver al diagrama del ciclo: señalar DECODE y EX. Mencionar que Execute y Store son los micro-pasos que el panel muestra como `EX`. |
| 7 | 3:05–3:59 | Ejemplo real: ADD AX, DX | PANEL con el estado preparado (46 STEP): señalar PC `00AH` (C8), IR `3803H` (C15), Instr. `ADD AX, DX` (C17), AX `00H`, DX `04H`. Luego dar **STEP** (B3) dos veces: 1.º STEP, palabra `0040401H` y ALU en ADD; 2.º STEP, AX pasa a `04H` y la palabra es `00A0000H`. Mostrar ZF/CF/SF en 0. |
| 8 | 3:59–4:22 | Cierre | PANEL completo; el expositor puede pasar a pantalla casi completa para despedirse. |

## Narración literal

### Escena 1 · Introducción (0:00–0:20)

> Hola. En este video vemos cómo funciona una computadora con arquitectura Von Neumann, usando nuestro simulador de CPU de 8 bits en Google Sheets. Repasamos los registros y el ciclo Fetch, Decode, Execute y Store, con una instrucción real.

### Escena 2 · El modelo Von Neumann (0:20–1:01)

> La idea central de Von Neumann es que las instrucciones y los datos viven en la misma memoria. La CPU se conecta a ella por buses. Dentro hay una unidad de control, que da las órdenes, una ALU, que calcula, y registros, que guardan valores. En nuestro simulador la RAM física es de 256 bytes, la dirección virtual tiene 9 bits, y el programa y sus datos comparten el mismo espacio de direcciones. Las cachés L1 de instrucciones y de datos están separadas, pero hay una sola memoria principal.

### Escena 3 · Los registros (1:01–1:39)

> Los registros. AX, BX, CX y DX son de propósito general y guardan 8 bits cada uno. El PC, o contador de programa, guarda la dirección de la próxima instrucción y tiene 9 bits. El MAR guarda la dirección que se va a leer o escribir. El MDR guarda el dato que viaja desde o hacia la memoria. Y el IR guarda la instrucción actual. Como cada instrucción mide dos bytes, el IR tiene 16 bits.

### Escena 4 · Las banderas (1:39–2:07)

> Las banderas son tres. ZF, de cero, vale 1 cuando el resultado fue cero. CF, de acarreo, vale 1 si la suma se pasó de 255 o la resta pidió prestado. SF, de signo, copia el bit más alto del resultado. Los saltos JZ, JNZ y JC consultan ZF y CF para decidir si saltan.

### Escena 5 · Fetch: traer la instrucción (2:07–2:35)

> El ciclo canónico tiene cuatro etapas. Primero, Fetch: traer la instrucción. En el simulador son seis micro-pasos. F1 copia el PC al MAR. F2 lee el byte alto y suma uno al PC. F3 lo guarda en el IR alto. Y F4, F5 y F6 repiten lo mismo para el byte bajo.

### Escena 6 · Decode, Execute y Store (2:35–3:05)

> Segundo, Decode: la unidad de control interpreta el IR. Aquí no se mueve ningún registro. Tercero, Execute: la ALU o la memoria hacen el trabajo. Y cuarto, Store: el resultado se guarda en un registro o en la memoria. En el simulador, Execute y Store son los micro-pasos que el panel muestra como EX; el Store es el último de ellos.

### Escena 7 · Ejemplo real: ADD AX, DX (3:05–3:59)

> Veamos ADD AX, DX, con AX en 00 y DX en 04. Su código de máquina es 38 03. Tras el fetch, el IR vale 3803 hexadecimal, y el PC pasó de 008 a 00A, porque se leyeron dos bytes. En Decode, el opcode es 7, suma entre registros; el destino es AX y la fuente es DX. En Execute, DX pasa por el bus de datos y la ALU suma. En Store, el resultado, 04, pasa de la ALU a AX. Las banderas quedan en cero.

### Escena 8 · Cierre (3:59–4:22)

> En resumen: una sola memoria para instrucciones y datos, registros que guardan el estado de la CPU, y un ciclo que se repite: traer, decodificar, ejecutar y guardar. En el video 2, ChryzzMT ejecuta una instrucción aritmética paso a paso en la hoja.

## Cómo se verificó

- Registros, anchos y fases: `src/CPU.gs` (`simPasoF1`…`simPasoF6`, `simPasoDECODE`, `simExAlu`), `src/Interfaz.gs` (`SIMV3.regFila`, filas del panel) y `docs/arquitectura.md`.
- Banderas: `simAlu` en `src/CPU.gs` (ZF = resultado 0; CF = acarreo en ADD/INC y préstamo en SUB/CMP/DEC; SF = bit 7; MOV no cambia banderas).
- Ejemplo `ADD AX, DX`: ejecutado con el motor real (`node` con `docs/tools/_cargar.js`, programa P1). Micro-pasos 40 a 48: PC `008H` → `00AH`, IR `3803H`, palabras `C000000H`, `28000C0H`, `0600000H`, `C000000H`, `28000C0H`, `0500000H`, `0000000H`, `0040401H`, `00A0000H`; AX `00H` → `04H`; ZF = CF = SF = 0. Coincide con `docs/control-word.md`.
- Estado tras 46 STEP de P1 desde LOAD: PC `00AH`, IR `3803H`, Instr. `ADD AX, DX`, AX `00H`, BX `04H`, CX `03H`, DX `04H` (corrida con el motor real).

## Subtítulos

- `subtitulos_es.srt` (45 bloques) y `subtitulos_en.srt` (43 bloques): generados desde la narración, máximo 2 líneas de 42 caracteres por bloque. El inglés es la traducción de la misma narración y usa los mismos tiempos.
- Son un **borrador con tiempos estimados**: después de grabar, ajustar el inicio y el fin de cada bloque al audio real y comprobar que ningún bloque pase de unos 7 s ni de ~20 caracteres por segundo.
- Al subir el video, cargar las dos pistas como subtítulos (CC) en español e inglés.
