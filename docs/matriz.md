# Evidencia y límites

Volver a [README.md](../README.md). No es una rúbrica ni una nota.

| Tema | Qué se observó | Dónde | Límite |
| --- | --- | --- | --- |
| 25 casos de motor | 0 fallos con `node test/run.js` (motor 25/25, interfaz 218/218, editor y alertas 7/7) y en la copia. | `Pruebas.gs` y la corrida en la copia. | No cubren el Stop de la hoja durante Run. |
| P1 | `HLT`, PC `010`, AX `0C`, BX `04`, CX `00`, DX `04`, ZF 1. L1I 26/2. | Hoja, después de Load y Run. | No se archivó aquí el detalle de L1D ni de L2 de P1. |
| P2 | Ocho `IN` y ocho `OUT`. Con la cola vacía, `IN` espera (banner «ESPERANDO TECLA») y sigue al teclear; el LCD se llena según llegan las teclas. Borrar funciona. | Hoja, pestaña PERIFERICOS y RAM `F0`–`FF`; casos 13 y 22 de `Pruebas.gs`. | La espera se sondea cada 400 ms dentro de cada tramo de Run. |
| Reemplazo | FIFO, LRU y RELOJ (segunda oportunidad) seleccionables en PANEL J47 o en el menú. RELOJ usa el bit `Ref` y una manecilla. | `simElegirMarco` / `simElegirReloj_` en `Memoria.gs`; caso 23 de `Pruebas.gs`. | El selector no es la línea Clock del bus de control. |
| P3 | `HLT`, PC `016`, AX `0A`, BX `02`, CX `03`, DX `04`, MAR `015`, IR `0800`, banderas 0, 140 pasos, 11 fallos en el orden indicado (FIFO; 10 con LRU y 137 pasos), 0 write-backs. | Motor de `develop` corrido en Node (`docs/tools/_cargar.js`). | Falta repetir la corrida en la hoja. El rótulo de último fallo se queda en VPN 4, marco 2. Es histórico. |
| Estado tras `9ab18d4` | 3569 celdas de `_ESTADO`, diferencia 0. Hash `e78adc84` … `860daa`. | Lectura de la copia. | El hash no se recalcula en este documento. |
| Listado y etiqueta | `G5` es el texto `20 40`. `G53` es el texto `1E0`. | Copia después de alinear y de preparar. | Un valor viejo puede seguir siendo fecha o número hasta que se reescriba con formato de texto. |
| Marcos | 8 físicos y 8 paginables (0–7). La VPN 15 es la ventana de E/S sin marco. P3 usa el marco 7 (VPN 11). | `Memoria.gs` (`SIM_MARCOS_PAGINABLES = 8`), `ES.gs`; casos 14 y 24 de `Pruebas.gs`. | La cola KBD y el LCD se guardan en `_ESTADO` fila 77. |
| Traza | Tope 200 micro-pasos en código y en la pestaña TRACE. El panel muestra 12. | `SIM_TRAZA_MAX`. | No es un tope de 80. |
| Stop de la hoja | No observado durante un Run. Dos intentos acabaron antes. | Uso de la copia. | Pause del diálogo HTML sí se observó quieta 5 segundos. No sustituye esta prueba. |
| Step | Un micro-paso. | `simMicroPaso`. | Una instrucción de dos bytes son varios Step. |
| Panel | Unos 750 px útiles dentro de 1280, con scroll para la VM. | La copia. | No es el diálogo HTML y no tiene conmutador HEX/DEC/BIN. |
| Protecciones | El código de preparar las reinstala. En la copia se quitaron a mano después. | `simProteger_`. | No se prometen protecciones activas. Compartir el archivo no es esa protección. |
| Varias personas | Una sola imagen en `_ESTADO`, con un candado de documento alrededor del paso. | `simConCandado_`. | No hay un protocolo de concurrencia aparte de ese candado. |
| Ámbitos | Hoja actual e interfaz del contenedor. | `appsscript.json`. | No hay aplicación web. |
| Direccionamiento indirecto (#93) | `MOV reg, [BX]` (24) y `MOV [BX], reg` (25); `[BX+100H]` llega a `100`–`1FF`. | `simExMovLX`, `simExMovSX`, caso 25 de `simProbarTodo`, sección 4b de `test/hoja/probar.js`. | No hay desplazamientos arbitrarios ni otros registros base. Falta verlo en la hoja real. |
