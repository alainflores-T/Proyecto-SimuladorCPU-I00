# 10 · Ingreso por teclado, cola y LCD 8×1

**Par 5 · Práctica · Responsable: ChryzzMT** · Volver al [índice de videos](../README.md) · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107)

| Duración objetivo | Narración | Subtítulos |
| --- | --- | --- |
| 4:35 (máximo 5:00) | 370 palabras (límite ~600) | `subtitulos_es.srt` y `subtitulos_en.srt`: **borrador** con tiempos estimados, a resincronizar tras grabar |

> Guion solo en español. El video se narra en español; los subtítulos CC están en español e inglés.

## Objetivo

Mostrar en la hoja cómo el programa P2 (eco) lleva las teclas de la cola KBD al LCD: encolar teclas en PERIFERICOS, corregir con Borrar, ver un `IN` y un `OUT` micro-paso a micro-paso, y comprobar la espera «ESPERANDO TECLA» cuando la cola se vacía.

## Antes de grabar

1. PANEL: en **Programa (N3)** elegir `P2` (se abre en el editor) y marcar **LOAD (K3)**. Debe quedar PC `000`, Cuenta (fila 41) en `0` y el LCD (fila 39) vacío.
2. Abrir **Simulador ▸ Run continuo (Consola de ejecución)** para usar la barra lateral más adelante (se puede cerrar mientras se graba el STEP).
3. Ensayar una vez: en **PERIFERICOS** (ver tabla de celdas abajo) encolar `H`, `O`, `L`, `X`, marcar **Borrar** y encolar `A`; la cola del PANEL (fila 40) debe decir `F0-F7: 48 4F 4C 41 00 00 00 00` y Cuenta `4`. Luego **Simulador ▸ Limpiar cola** y volver a empezar la toma.
4. Después de encolar (en la toma), marcar **STEP (B3)** **19 veces** con **Delay (Q3)** en `50`: es el recorrido hasta el DECODE de `IN AX, [KBD]` (3 micro-pasos del page fault inicial, `MOV CX, 08H` y el fetch de IN). Es fuera de cámara o con corte. Después poner **Delay (Q3)** en `1000`.
5. Si se pasa de STEP: **RESET (I3)** (o LOAD), volver a encolar las teclas y repetir.
6. Aviso: el segundo comentario del catálogo de P2 («La cola vacia entrega 00H y no mueve la cabeza.») está desactualizado: hoy `IN` con la cola vacía **espera**. Al mostrar el código de P2, encuadrar solo las filas de instrucciones (B9:B15) o aclararlo a cámara.

Expositor visible: webcam en una esquina de la pantalla durante todo el video (ver el [índice](../README.md#lista-de-verificación-de-grabación)).

## Escenas y narración literal

| Tiempo | En pantalla | Narración |
| --- | --- | --- |
| 0:00–0:25 | Webcam + PANEL con P2 cargado. Señalar el bloque E/S (filas 38–41): LCD vacío, Cola vacía, Cuenta 0. | Hola, soy Christian. En esta práctica usamos el programa P2, que repite ocho veces leer una tecla del teclado y escribirla en la LCD. Vamos a teclear, a ver cómo se mueve la cola, a seguir un IN y un OUT paso a paso, y a ver qué pasa cuando la cola se vacía. |
| 0:25–0:55 | Hoja PROGRAMAS con P2 abierto (B7:B15): `MOV CX, 08H`, `echo:`, `IN AX, [KBD]`, `OUT [LCD], AX`, `DEC CX`, `JNZ echo`, `HLT`. Resaltar las dos líneas de E/S. | Este es P2. CX cuenta ocho vueltas. En cada una, IN AX, [KBD] toma una tecla de la cola y la deja en AX, OUT [LCD], AX la escribe en la LCD, DEC CX baja el contador y JNZ vuelve a echo mientras CX no sea cero. |
| 0:55–1:45 | Pestaña PERIFERICOS: pulsar H (M9/M10), O (S6/S7), L (S9/S10), X (G12/G13), Borrar (Q15/Q16) y A (C9/C10) [etiqueta en la fila superior, casilla debajo]. Volver al PANEL y mostrar la línea Cola `F0-F7: 48 4F 4C 41 00 00 00 00` y Cuenta = 4. | Primero tecleamos en la pestaña PERIFERICOS: H, O, L y, por error, una X. Borrar saca la última tecla que todavía no se leyó, así que la X desaparece, y después tecleamos la A. En el PANEL la cola muestra 48, 4F, 4C, 41: son las letras H, O, L y A en ASCII, y la cuenta vale 4. |
| 1:45–2:40 | STEP (B3) ×2 (ya con Delay 1000). EX 1: Palabra (C18) = 4000020H, MAR (C13) = 1F0, Instr. «IN AX, [KBD]». EX 2: Palabra = 28200B0H, AX (C9) = 48, Cuenta = 3, Cabeza = 1, cola `00 4F 4C 41 …`. Señalar la línea de bus de control «EN I/O». | Ahora un IN en detalle. En el primer micro-paso de EX, la palabra es 4000020H: Ld_MAR e IO. MAR apunta a 1F0H, la cabeza de la cola. En el segundo, 28200B0H: se activan Mem_R, En_KBD, IO y Ld_AX. AX recibe 48, la letra H. La cabeza pasa a 1, la cuenta baja a 3 y la primera posición de la cola queda en cero. |
| 2:40–3:20 | STEP ×7 con corte de edición hasta el DECODE de `OUT [LCD], AX` (pasos 22–28). Luego STEP ×2: EX 1 Palabra = 0810000H (Ld_MDR, En_AX; MDR = 48), EX 2 Palabra = 54000A8H; el LCD (fila 39) pasa a `[H]`. | Avanzamos hasta el OUT. En su primer micro-paso, 0810000H, AX pasa a MDR. En el segundo, 54000A8H, MDR se escribe en la primera celda de la LCD, con IO y Ld_LCD encendidos, y el cursor avanza. La pantalla ya muestra una H. Ni IN ni OUT pasaron por la caché. |
| 3:20–4:00 | Poner Delay (Q3) en 50; con la Consola abierta, marcar RUN (C3 o barra lateral). Mostrar el LCD llenándose (H, HO, HOL, HOLA) y, al final, el banner B4 naranja «ESPERANDO TECLA · IN AX, [KBD]…», fase EX, y el aviso en la Consola. | Ahora Run continuo. La CPU consume las otras tres teclas y la LCD completa HOLA. Pero P2 pide ocho teclas y solo había cuatro. En el quinto IN la cola está vacía: la CPU se queda en EX, el PC y AX no cambian, y el banner naranja dice ESPERANDO TECLA. |
| 4:00–4:35 | PERIFERICOS: pulsar 1, 2, 3, 4 (A3/A4, C3/C4, E3/E4, G3/G4). Volver al PANEL: Run sigue solo hasta HLT; el LCD muestra `[HOLA1234]`. | Tecleamos 1, 2, 3 y 4 en PERIFERICOS. En cuanto llega la primera tecla, la CPU sigue sola, y cuando se agotan las ocho vueltas el programa llega a HLT. La LCD queda en HOLA1234: ocho caracteres, la pantalla llena. Gracias por ver el video. |

## Celdas de PERIFERICOS

La etiqueta de cada tecla está en una fila y su casilla en la fila de abajo (también se puede pulsar la etiqueta). Valores tomados de `simPintarPerifericos_`:

| Tecla | Etiqueta | Casilla |
| --- | --- | --- |
| H | M9 | M10 |
| O | S6 | S7 |
| L | S9 | S10 |
| X (el error) | G12 | G13 |
| Borrar | Q15 | Q16 |
| A | C9 | C10 |
| 1 | A3 | A4 |
| 2 | C3 | C4 |
| 3 | E3 | E4 |
| 4 | G3 | G4 |

## Verificación contra el código real

- `docs/program-traces.md`, sección P2: cola `72 79 76 65` (H O L A), LCD `48 4F 4C 41 00 00 00 00`, el quinto `IN` queda esperando («ESPERANDO TECLA») y con `1234` el LCD termina en `HOLA1234`; `docs/manual.md`, «Teclado y LCD».
- `src/CPU.gs` (`simExIN`, `simExOUT`) y `src/ES.gs` (cola de 8; `simBorrarTecla`). Palabras de EX: `4000020H` y `28200B0H` (IN), `0810000H` y `54000A8H` (OUT), de `docs/control-word.md`.
- Celdas de PERIFERICOS: `simPintarPerifericos_` en `src/Main.gs` (etiquetas en las filas 3, 6, 9 y 12 y la casilla en la fila siguiente; `Espacio` y `Borrar` en la fila 15/16). Cada casilla llama a `simPulsarDesdeLab` en `onEdit`.
- Recorrido reproducido con el motor real (Node, `docs/tools/_cargar.js`): tras 19 micro-pasos la CPU está en `EX` con `IN AX, [KBD]`; EX1 da `4000020H` y MAR `1F0`; EX2 da `28200B0H`, AX `48`, Cuenta 3, cola `00 4F 4C 41`; tras 28 micro-pasos está en el DECODE de OUT; EX1 `0810000H`, EX2 `54000A8H`, LCD `48 00 …`. Con HOLA la CPU se detiene esperando con CX `04`, PC `004`; al teclear `1234` termina en HLT con LCD `48 4F 4C 41 31 32 33 34`. La tecla 9 devuelve «Cola llena».
- No se probó en la hoja real de Google Sheets (el material se preparó sin acceso a ella): al ensayar, confirmar las celdas y los textos de la tabla. Si algún valor no coincide, avisar y ajustar este guion y los subtítulos.

## Notas de tiempo

Cada STEP tarda unos segundos en la hoja real; si una toma se alarga, acelerarla en edición y mantener el total bajo 5:00. Los subtítulos se generaron a ~2,5 palabras por segundo y hay que resincronizarlos con el audio final.
