# 09 · E/S mapeada: teclado y LCD, teoría

**Par 5 · Teoría · Responsable: ChryzzMT** · Volver al [índice de videos](../README.md) · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107)

| Duración objetivo | Narración | Subtítulos |
| --- | --- | --- |
| 4:30 (máximo 5:00) | 469 palabras (límite ~600) | `subtitulos_es.srt` y `subtitulos_en.srt`: **borrador** con tiempos estimados, a resincronizar tras grabar |

> Guion solo en español. El video se narra en español; los subtítulos CC están en español e inglés.

## Objetivo

Explicar cómo el simulador conecta la CPU con un teclado y una LCD 8×1 mediante una ventana de E/S en el espacio virtual (VPN 15): la cola de 8 teclas, el LCD de 8 caracteres, las instrucciones `IN` y `OUT`, la línea `IO`, la espera con la cola vacía y la protección de la ventana.

## Antes de grabar

1. No hace falta ejecutar nada. Abrir en pestañas: la hoja **PANEL** (bloque «E/S · LCD 8×1 y cola del teclado», filas 38–44, y la **TABLA DE PÁGINAS** desde la fila 47), `docs/ISA.md` (secciones «Modos de direccionamiento» y «Reglas de direcciones») y `docs/control-word.md` (tabla «Las señales de EX instrucción por instrucción») en GitHub.
2. Opcional: una diapositiva con el mapa de direcciones de abajo; las diapositivas del equipo están en pausa (#111), así que el guion se puede grabar con las pestañas anteriores.
3. Estado de la hoja recomendado: **LOAD** de `P2` ya hecho (cola vacía, LCD vacío) para que el bloque de E/S se vea limpio.

Expositor visible: webcam en una esquina de la pantalla durante todo el video (ver el [índice](../README.md#lista-de-verificación-de-grabación)).

## Escenas y narración literal

| Tiempo | En pantalla | Narración |
| --- | --- | --- |
| 0:00–0:25 | Webcam + PANEL, bloque «E/S · LCD 8×1 y cola del teclado» (filas 38–41). | Hola, soy Christian. En esta cápsula vemos cómo el simulador conecta la CPU con un teclado y con una pantalla LCD de ocho caracteres. Es la entrada y salida mapeada: los dispositivos tienen direcciones propias, igual que la memoria. |
| 0:25–1:20 | PANEL, TABLA DE PÁGINAS (desde fila 47): señalar la VPN 15 como «E/S (sin marco)». Mostrar un diagrama simple (diapositiva o `docs/ISA.md`, «Reglas de direcciones») con 000H–1DFH memoria, 1E0H–1FFH ventana de E/S, 1F0H–1F7H KBD, 1F8H–1FFH LCD. | El espacio virtual tiene 512 bytes, de 000H a 1FFH, repartidos en 16 páginas de 32 bytes. La última, la página 15, de 1E0H a 1FFH, está reservada para entrada y salida. No ocupa ningún marco de RAM: en la tabla de páginas aparece como E/S, sin marco, así que el teclado y la LCD no le quitan memoria a los programas. Los dispositivos tienen sus propios 16 bytes. El teclado usa los puertos F0 a F7, en las direcciones virtuales 1F0H a 1F7H, y la LCD usa F8 a FF, en 1F8H a 1FFH. |
| 1:20–2:20 | PANEL: línea «Cola» (F0-F7), «Cabeza», «Cola», «Cuenta» (fila 40–41). Pasar a la pestaña PERIFERICOS (filas QWERTY, Espacio, Borrar) y señalar F0–F7 y Cuenta. | El teclado es una cola circular de ocho entradas, con tres datos: cabeza, cola y cuenta. Cada tecla de la pestaña PERIFERICOS entra por la cola. La novena no entra: el simulador responde Cola llena. Borrar saca la última tecla que todavía no se leyó. Cuando la CPU ejecuta IN, lee la tecla de la cabeza, la cabeza avanza y la cuenta baja en uno. Por ejemplo, si tecleas H, O, L y A, la cola guarda 48, 4F, 4C y 41, con la cabeza en 0, la cola en 4 y la cuenta en 4. Después de leer la H, la cabeza vale 1 y la cuenta vale 3. |
| 2:20–3:10 | PANEL: casilla LCD (fila 39, `[ ]`). Opcional: `src/ES.gs` en GitHub (comentario de cabecera y `simLcdByte`). | La LCD es una sola línea de ocho caracteres. Cada OUT escribe un carácter en la posición siguiente y un cursor avanza. Si ya hay ocho, el simulador muestra LCD llena y no escribe el noveno. Lo que se guarda es el código ASCII: la letra H es 48 en hexadecimal. El cursor empieza en 0, y después de escribir HOLA queda en 4; al llegar a 8 la pantalla está llena. |
| 3:10–4:00 | `docs/ISA.md`, tabla de la ISA, filas `IN reg, [KBD]` (opcode 16, `B0 00`) y `OUT [LCD], reg` (opcode 17, `B8 00`); luego `docs/control-word.md`, filas `IN AX, [KBD]` y `OUT [LCD], AX` (palabras `4000020H`, `28200B0H`, `0810000H`, `54000A8H`). | Las instrucciones son IN AX, [KBD], con opcode 16 hexadecimal y bytes B0 00, y OUT [LCD], AX, con opcode 17 y bytes B8 00. Cada una tiene dos micro-pasos de EX y enciende la línea IO, que avisa que el acceso es a un puerto y no a la RAM; en el PANEL se ve como EN I/O en el bus de control. Por eso no pasan por la caché. Las palabras de control son 4000020H y 28200B0H para IN, y 0810000H y 54000A8H para OUT. |
| 4:00–4:30 | `docs/ISA.md`, sección «Reglas de direcciones» (ventana `1E0`–`1FF`) y, si se quiere, PANEL banner B4 con «ESPERANDO TECLA» (captura `docs/img/in-espera-tecla.png`). | Dos reglas más. Si IN encuentra la cola vacía, la CPU espera en EX, sin cambiar el PC ni el registro, y el banner dice ESPERANDO TECLA hasta que alguien teclee. Y LD, ST y los saltos no pueden apuntar a la ventana 1E0H–1FFH: el ensamblador lo rechaza, y un acceso por [BX] la deja en ERROR. En el siguiente video lo vemos en la hoja. |

## Verificación contra el código real

- `src/ES.gs` (cabecera y funciones: 16 bytes de dispositivos `e.es`, puertos `F0H`–`F7H` = cola KBD y `F8H`–`FFH` = LCD, VA `1F0H`–`1FFH`; cola de 8 con `kbdHead`, `kbdTail`, `kbdCount`; «Cola llena»; `simBorrarTecla`).
- `src/CPU.gs`: `simExIN` (EX1 `IN puntero de cola`, VA `1F0H` + cabeza; EX2 lee la tecla; con la cola vacía `espera = 1` y banner «ESPERANDO TECLA», PC y registro sin cambios) y `simExOUT` (EX1 registro a MDR; EX2 escribe en la celda de la LCD; con 8 caracteres «LCD llena»); ambos con `cacheNota = "BYPASS"`.
- `docs/ISA.md` (IN opcode 16 `B0 00`, OUT opcode 17 `B8 00`; «Reglas de direcciones»: `LD`, `ST`, saltos y `DB` rechazan `1E0`–`1FF`; `[BX]` en esa ventana da ERROR) y `docs/control-word.md` (palabras de IN y OUT).
- Cifra reproducida con el motor: la novena tecla de la cola devuelve `{ok:false, error:"Cola llena"}`.
- No se probó en la hoja real de Google Sheets (el material se preparó sin acceso a ella): al ensayar, confirmar las celdas y los textos de la tabla. Si algún valor no coincide, avisar y ajustar este guion y los subtítulos.

## Notas de tiempo

Cada STEP tarda unos segundos en la hoja real; si una toma se alarga, acelerarla en edición y mantener el total bajo 5:00. Los subtítulos se generaron a ~2,5 palabras por segundo y hay que resincronizarlos con el audio final.
