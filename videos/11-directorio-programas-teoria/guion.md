# 11 · Directorio de programas y editor CRUD: teoría

**Par 6 · Teoría · Responsable: ChryzzMT** · Volver al [índice de videos](../README.md) · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107)

| Duración objetivo | Narración | Subtítulos |
| --- | --- | --- |
| 4:20 (máximo 5:00) | 437 palabras (límite ~600) | `subtitulos_es.srt` y `subtitulos_en.srt`: **borrador** con tiempos estimados, a resincronizar tras grabar |

> Guion solo en español. El video se narra en español; los subtítulos CC están en español e inglés.

## Objetivo

Explicar la ISA de 8 bits del simulador (26 instrucciones de 2 bytes), cómo el ensamblador convierte el texto del editor en código máquina y cómo la hoja CATALOGO hace de directorio de programas con las operaciones crear, leer, actualizar y borrar (CRUD).

## Antes de grabar

1. No hace falta ejecutar nada. Pestañas abiertas: `docs/ISA.md` en GitHub («Formato de la instrucción», «Tabla completa de la ISA» y «Ejemplos reales de codificación»), la hoja **PROGRAMAS** con `P1` abierto (B2 = `P1`, B7:B66 con el código, E–G con el listado) y la hoja **CATALOGO**.
2. En PROGRAMAS, marcar **ENSAMBLAR (I11)** una vez para que las columnas E–G muestren el listado de P1 (`000H 10 00 MOV AX, 00H` … `00EH 08 00 HLT`).
3. Las diapositivas del equipo están en pausa (#111); este guion se graba con las pestañas anteriores.

Expositor visible: webcam en una esquina de la pantalla durante todo el video (ver el [índice](../README.md#lista-de-verificación-de-grabación)).

## Escenas y narración literal

| Tiempo | En pantalla | Narración |
| --- | --- | --- |
| 0:00–0:25 | Webcam + hoja PROGRAMAS con P1 abierto. | Hola, soy Christian. En esta cápsula vemos qué es un programa en el simulador, cómo se traduce a código máquina y cómo se guarda y se gestiona en el directorio de programas. En el siguiente video lo hacemos en la hoja. |
| 0:25–1:35 | `docs/ISA.md`: bloque «Formato de la instrucción» (byte 0: opcode, reg, A8; byte 1: operando) y la tabla de registros AX–DX = 00–11. Después recorrer la «Tabla completa de la ISA» agrupando: control, transferencia, aritmético-lógicas, saltos, E/S, indirecto por BX. | La ISA es de 8 bits: los registros AX, BX, CX y DX, y los datos, son de 8 bits. Tiene 26 instrucciones, con opcodes de 00 a 19 hexadecimal, y todas ocupan 2 bytes. La dirección de LD, ST y los saltos tiene 9 bits, por eso el espacio virtual es de 512 bytes. El byte 0 lleva el opcode en cinco bits, el registro en dos y el bit 8 de la dirección. El byte 1 lleva el inmediato, la parte baja de la dirección o el registro fuente. Hay control, con NOP y HLT; transferencia, con MOV, LD y ST; ADD, SUB, AND, OR, CMP, INC y DEC; saltos; IN y OUT; y el direccionamiento indirecto por BX. |
| 1:35–2:30 | PROGRAMAS con P1: columna B (texto), E (VA), F (bytes), G (instrucción). Señalar `ADD AX, DX` = `38 03` y `JNZ loop` = `A0 08`. Mostrar una línea con error en la columna C si se desea (mnemónico desconocido). | Un programa es texto en ensamblador, una instrucción por fila: etiqueta opcional, mnemónico, operandos y un comentario después de punto y coma. Los números pueden ir en hexadecimal con H, en binario con B, con 0x o en decimal. El ensamblador lo convierte en bytes: ADD AX, DX da 38 03, y JNZ loop da A0 08, porque la etiqueta loop vale la dirección 008. Para colocar datos, como hace P3, existen ORG y DB. Si algo está mal, la columna C marca el error en esa línea: mnemónico desconocido, registro inválido, valor fuera de rango o etiqueta inexistente. |
| 2:30–3:35 | Hoja CATALOGO: encabezado (ID, Nombre, Fuente (ensamblador), Tipo, Guardado, Bytes) y las filas P1, P2, P3. Señalar la columna Tipo (EJEMPLO). Luego PANEL, selector Programa (N3) con la lista de IDs. | El directorio es la hoja CATALOGO, que hace de disco: una fila por programa, con ID, nombre, fuente en ensamblador, tipo, fecha de guardado y tamaño en bytes. Se guarda el texto, no los bytes. P1, P2 y P3 son ejemplos; si los editas pasan a ser EJEMPLO EDITADO, y los tuyos son USUARIO. El ID empieza con letra y tiene hasta 12 caracteres. La lista del selector del PANEL sale de esta hoja, y volver a preparar la copia no borra el catálogo. |
| 3:35–4:20 | PROGRAMAS: señalar las casillas I7:I14 (ABRIR, NUEVO, GUARDAR, BORRAR, ENSAMBLAR, ENSAMBLAR Y CARGAR, RESTAURAR, PANEL) y la celda de estado B4. | Las operaciones CRUD son casillas. Crear es NUEVO y GUARDAR. Leer es ABRIR. Actualizar es GUARDAR sobre un ID que ya existe. Borrar pide confirmar marcando BORRAR otra vez en 15 segundos. RESTAURAR repone P1 a P3 y no toca tus programas. Si borras un programa que está cargado, la CPU conserva su copia en memoria hasta el próximo LOAD. Y una regla clave: LOAD ensambla exactamente el texto que se ve en el editor, aunque no esté guardado, y si hay errores no toca la CPU. Gracias por ver el video. |

## Verificación contra el código real

- `docs/ISA.md` (26 instrucciones, opcodes `00`–`19`, 2 bytes; formato `b0 = (opcode << 3) | (registro << 1) | A8`; ejemplos `ADD AX, DX` = `38 03`, `JNZ loop` = `A0 08`).
- `src/Ensamblador.gs` (`simOpcod`/`SIM_OPCOD`, `simParseLinea` con comentarios `;` y `//`, `simParseNumero` con `H`, `B`, `0x` y decimal, `simCatalogo`).
- `src/Editor.gs` (`SIMED`: hoja PROGRAMAS y hoja CATALOGO, columnas `ID, Nombre, Fuente, Tipo, Guardado, Bytes`; tipos `USUARIO`, `EJEMPLO` y `EJEMPLO EDITADO`; `simEdNormId_`: letra + `[A-Z0-9_]`, máx. 12; confirmación de BORRAR y RESTAURAR en 15 s; la regla de la cabecera sobre LOAD).
- `docs/manual.md`, «Editor de programas (PROGRAMAS)» y «Controles».
- No se probó en la hoja real de Google Sheets (el material se preparó sin acceso a ella): al ensayar, confirmar las celdas y los textos de la tabla. Si algún valor no coincide, avisar y ajustar este guion y los subtítulos.

## Notas de tiempo

Cada STEP tarda unos segundos en la hoja real; si una toma se alarga, acelerarla en edición y mantener el total bajo 5:00. Los subtítulos se generaron a ~2,5 palabras por segundo y hay que resincronizarlos con el audio final.
