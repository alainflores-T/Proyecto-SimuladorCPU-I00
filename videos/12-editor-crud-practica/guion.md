# 12 · Crear, editar, guardar, borrar y ejecutar un programa

**Par 6 · Práctica · Responsable: ChryzzMT** · Volver al [índice de videos](../README.md) · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107)

| Duración objetivo | Narración | Subtítulos |
| --- | --- | --- |
| 4:40 (máximo 5:00) | 360 palabras (límite ~600) | `subtitulos_es.srt` y `subtitulos_en.srt`: **borrador** con tiempos estimados, a resincronizar tras grabar |

> Guion solo en español. El video se narra en español; los subtítulos CC están en español e inglés.

## Objetivo

Recorrer en la hoja el ciclo CRUD completo con un programa propio, `SUMA` (AX = 5 + 3): crearlo con NUEVO, ensamblarlo, guardarlo en el catálogo, cargarlo y ejecutarlo, editarlo y volver a guardarlo, provocar un error de sintaxis y borrarlo con confirmación.

## Antes de grabar

1. Hoja de trabajo, pestaña **PROGRAMAS**, con el catálogo en `P1`, `P2`, `P3` (si hay otros programas o falta alguno, usar **RESTAURAR (I13)** dos veces en 15 s para dejar solo P1–P3; **SUMA no debe existir**).
2. PANEL con **Delay (Q3)** en `50`. Webcam en una esquina que no tape la columna B ni la celda de estado B4.
3. Ensayo previo recomendado: grabar una toma de prueba completa; al terminar, BORRAR SUMA deja el catálogo como al inicio.

Expositor visible: webcam en una esquina de la pantalla durante todo el video (ver el [índice](../README.md#lista-de-verificación-de-grabación)).

## Escenas y narración literal

| Tiempo | En pantalla | Narración |
| --- | --- | --- |
| 0:00–0:18 | Webcam + hoja PROGRAMAS: B2 (ID), B3 (Nombre), B4 (estado), B7:B66 (editor), columna C (errores), E–G (listado), casillas I7:I14. | Hola, soy Christian. En esta práctica recorremos el ciclo completo del editor de programas: crear, leer, actualizar y borrar, y además ensamblar, cargar y ejecutar. Lo hacemos con un programa nuevo llamado SUMA. |
| 0:18–0:45 | B2 = `P2`: aparece en B4 «ID P2 existe en el catálogo: marque ABRIR…». Marcar ABRIR (I7): B4 «📂 Abierto P2 desde el catálogo (EJEMPLO)…» y el código de P2 en B7:B15. Volver a abrir P1 de la misma forma. | Primero, leer. Escribo P2 en la celda B2 y marco ABRIR. El editor trae el código desde el catálogo, y la celda de estado confirma que es un EJEMPLO. |
| 0:45–1:40 | B2 = `SUMA` (B4: «ID nuevo SUMA: marque NUEVO…»). Marcar NUEVO (I8): plantilla con 3 comentarios y `HLT` en B7:B10, B4 «✚ Nuevo programa SUMA (todavía sin guardar)…». B3 = `Suma de dos numeros`. Borrar B7:B10 y escribir B7 `; SUMA: AX = 5 + 3`, B8 `MOV AX, 05H`, B9 `MOV BX, 03H`, B10 `ADD AX, BX`, B11 `HLT`. | Ahora, crear. Escribo SUMA en B2, y la hoja avisa que es un ID nuevo. Marco NUEVO y aparece una plantilla. Le pongo nombre y escribo el programa: cargo 5 en AX, cargo 3 en BX, los sumo con ADD AX, BX y termino con HLT. Una instrucción por fila, y el punto y coma abre un comentario. |
| 1:40–2:20 | Marcar ENSAMBLAR (I11): B4 «✔ SUMA ensambla sin errores: 4 líneas de código, 8 bytes. Columnas E-G = código máquina.». Señalar E8:G11: `000H 10 05 MOV AX, 05H`, `002H 12 03 MOV BX, 03H`, `004H 38 01 ADD AX, BX`, `006H 08 00 HLT`. | Marco ENSAMBLAR. La hoja dice que SUMA ensambla sin errores: cuatro líneas, ocho bytes. Las columnas E a G muestran el código máquina: 10 05, 12 03, 38 01 y 08 00. Cada instrucción ocupa dos bytes, en las direcciones 000, 002, 004 y 006. |
| 2:20–3:10 | Marcar GUARDAR (I9): B4 «💾 Creado SUMA en CATALOGO (fila 5, USUARIO). Ya aparece en PANEL ▸ Programa.». Abrir CATALOGO: fila 5 con SUMA, Tipo USUARIO, 8 bytes. Marcar ENSAMBLAR Y CARGAR (I12): la hoja salta al PANEL (B4 «▶ Cargado SUMA…»). Marcar RUN (C3) hasta HLT: AX (C9) = 08, BX (C10) = 03, PC (C8) = 008. | Marco GUARDAR. SUMA se crea en el catálogo, en la fila 5, de tipo USUARIO, y ya está en la lista de programas del PANEL. Ahora ENSAMBLAR Y CARGAR: la hoja ensambla el texto del editor, lo carga en la CPU y me lleva al PANEL. Marco RUN, y la CPU llega a HLT con AX igual a 08 y BX igual a 03: 5 más 3. |
| 3:10–3:50 | Volver a PROGRAMAS. Cambiar B9 a `MOV BX, 07H`: B4 «✎ Editor modificado (SUMA), cambios sin guardar…». GUARDAR (I9): «💾 Guardado SUMA en CATALOGO (fila 5, USUARIO)…» (ya no dice «Creado»). ENSAMBLAR Y CARGAR (I12) y RUN (C3): AX = 0C, BX = 07. | Ahora, actualizar. Cambio el 3 por un 7 en la fila de BX. La hoja avisa que hay cambios sin guardar. Marco GUARDAR, y esta vez dice Guardado, no Creado, porque el ID ya existía. Cargo y ejecuto otra vez: AX vale 0C, que es 12, y BX vale 07. |
| 3:50–4:18 | En PROGRAMAS, B9 = `MOVE BX, 07H`; ENSAMBLAR (I11): B4 «✖ 1 error(es) de sintaxis. Linea 3: mnemonico desconocido 'MOVE'», C9 «⚠ mnemonico desconocido 'MOVE'». Corregir a `MOV BX, 07H`, GUARDAR. | Veamos un error. Escribo MOVE en lugar de MOV y marco ENSAMBLAR: la columna C marca la línea 3, mnemónico desconocido. Con un error, LOAD no toca la CPU. Lo corrijo y guardo. |
| 4:18–4:40 | Marcar BORRAR (I10): B4 «⚠ Para borrar SUMA del catálogo, vuelva a marcar BORRAR en los próximos 15 s…». Volver a marcarla: «🗑 Borrado SUMA del catálogo. Quedan 3 programa(s). La CPU sigue con su copia en memoria.» y el editor abre P1. CATALOGO: solo P1, P2, P3. | Por último, borrar. Marco BORRAR y la hoja pide confirmación: hay que marcarla otra vez en 15 segundos. La marco y SUMA sale del catálogo; quedan P1, P2 y P3, y la CPU conserva su copia hasta el próximo LOAD. Gracias por ver el video. |

## Verificación contra el código real

- `src/Editor.gs`: `simEdAbrir`, `simEdNuevo` (plantilla de 3 comentarios + `HLT`), `simEdGuardar` («Creado»/«Guardado», `USUARIO`), `simEdEnsamblar`, `simEdCargarYPanel` (ensambla el texto visible y salta al PANEL), `simEdBorrar` (confirmación en 15 s desde la casilla; la CPU conserva su copia), `simEdAlEditar` (mensajes de B4 al escribir en B2 y al editar B7:B66) y `SIMED.acciones` (casillas I7:I14 y orden ABRIR, NUEVO, GUARDAR, BORRAR, ENSAMBLAR, CARGAR, RESTAURAR, PANEL).
- `docs/manual.md`, «Editor de programas (PROGRAMAS)» y «Controles». Guion alineado con el flujo de `test/hoja/probar-editor.js` (crear `SUMA`, ensamblar con errores, guardar, cargar).
- Verificado con el mock de hoja del repo (`test/hoja/mock.js`) ejecutando este flujo exacto con el código de `src/`: todos los textos de B4 citados salen tal cual; `SUMA` ocupa 8 bytes (`10 05`, `12 03`, `38 01`, `08 00`), `RUN` termina en HLT con AX `08`/BX `03`, tras cambiar a `07` AX `0C`/BX `07`, PC `008`; `MOVE` da «Linea 3: mnemonico desconocido 'MOVE'»; BORRAR pide confirmar, la segunda marca borra y quedan `P1,P2,P3`. En el motor, SUMA con `07` ejecuta 38 micro-pasos con 1 page fault.
- No se probó en la hoja real de Google Sheets (el material se preparó sin acceso a ella): al ensayar, confirmar las celdas y los textos de la tabla. Si algún valor no coincide, avisar y ajustar este guion y los subtítulos.

## Notas de tiempo

Cada STEP tarda unos segundos en la hoja real; si una toma se alarga, acelerarla en edición y mantener el total bajo 5:00. Los subtítulos se generaron a ~2,5 palabras por segundo y hay que resincronizarlos con el audio final.
