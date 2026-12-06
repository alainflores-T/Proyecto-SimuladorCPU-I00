# Instalación y uso

Volver a [README.md](../README.md). Arquitectura: [arquitectura.md](arquitectura.md).

La hoja principal es la copia <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>. El proyecto de script de esa copia es `1yTRwU6iB3LEfVmbfgtJ4zxun26nDwDUNQB5t3nJ_WPCnoJQD6WwEQvzD`. No despliegue una aplicación web.

## Archivos

Pegue estos trece archivos en el proyecto de la copia, con el mismo nombre:

| Archivo | Papel |
| --- | --- |
| `Estado.gs` | Imagen única: registros, RAM, swap, tabla, caché, traza. |
| `Cache.gs` | L1I, L1D y L2. |
| `Memoria.gs` | Traducción, FIFO / LRU / RELOJ y fallo de página. |
| `ES.gs` | Cola de 8 y LCD de 8. |
| `CPU.gs` | Un micro-paso por llamada. |
| `Ensamblador.gs` | Catálogo P1, P2 y P3, y el ensamblador. |
| `Interfaz.gs` | PANEL v3d: buses animados, tri-estado, micro-palabra y alertas. |
| `Editor.gs` | Editor CRUD de la hoja PROGRAMAS, catálogo y LOAD del texto del editor. |
| `Main.gs` | Menú, controles, teclado y diálogo. |
| `Pruebas.gs` | 25 casos de motor. |
| `Laboratorio.html` | Diálogo auxiliar. |
| `Consola.html` | Barra lateral «Consola de ejecución»: encadena los tramos de Run. |
| `appsscript.json` | Zona `America/La_Paz` y los dos ámbitos de abajo. |

Ámbitos, y ningún otro:

- `https://www.googleapis.com/auth/spreadsheets.currentonly`
- `https://www.googleapis.com/auth/script.container.ui`

## Primera vez

1. Abra Extensiones, Apps Script, en la copia. No use el proyecto de una hoja original.
2. Sustituya o cree los trece archivos. Guarde.
3. En el editor elija `simPrepararEstaCopia` y pulse Ejecutar. Acepte el consentimiento de la hoja y, si sale, el de la interfaz del contenedor.
4. Si el editor de Programas no coincide con el programa que ya está en la CPU, ejecute `simAlinearEditorAlEstado`. No ejecute Load para eso.
5. Recargue la hoja. El menú Simulador aparece al abrirla.
6. El laboratorio se abre desde el menú de la hoja: Simulador, Laboratorio visual. No es una página web. Si el consentimiento del diálogo no salió en el paso 3, ejecute una vez `simAbrirLab` desde el editor de esa misma copia y acepte. Esa función solo abre el diálogo.

`simPrepararEstaCopia` vuelve a pintar PANEL, PERIFERICOS y TRACE. Si `_ESTADO` ya tiene la marca `SIM-ESTADO-v1`, no borra la imagen. También puede volver a instalar la protección de hoja que alguien hubiera quitado a mano. Compartir el archivo con otra persona es otro permiso: no equivale a esa protección, y las dos personas mueven la misma CPU.

`simAlinearEditorAlEstado` lee el identificador guardado (`P1`, `P2` o `P3`) y reescribe la fuente y el listado desde el catálogo. No escribe `_ESTADO`. Si el identificador no es uno de esos tres, deja el editor como está.

## Recorrido del panel

La hoja PANEL es la interfaz principal. Esta captura real muestra el panel con P3 en `HLT` y la línea de pruebas de la fila 45 en verde: «✔ Pruebas OK · motor 25/25 · interfaz 218/218 · editor y alertas 7/7».

![Panel completo con P3 detenido en HLT y la línea de pruebas en OK](img/panel-pruebas-ok.png)

*Captura real de la hoja de trabajo (v4). La línea «Pruebas» de la fila 45 sale del menú Simulador ▸ Correr pruebas en memoria. La tabla de caché de esta captura (L1I 19/3, L2 0/12) viene de una corrida anterior de P3; las cifras vigentes del motor de `develop` son L1I 18/4 y L2 0/13 ([program-traces.md](program-traces.md)). La captura de la tabla de páginas, tomada después, ya muestra L2 0/13.*

| Zona (de arriba abajo) | Qué muestra | Dónde se explica |
| --- | --- | --- |
| Filas 2–3: controles y selectores | STEP, RUN, PAUSE, RESET, LOAD; Programa, Delay (ms), Próx. fase, Evento y En CPU. | [Controles](#controles) |
| Fila 4: banner | Estado general: «RUN en marcha», «ESPERANDO TECLA», alertas. | [Consola](#consola-de-ejecución-run-continuo) y [Alertas](#alertas) |
| REGISTROS, ALU y RAM de 256 B | PC, AX, BX, CX, DX, MAR, MDR, IR, fase, instrucción, palabra de control, banderas, y la RAM de 16×16 con la última PA en ámbar. | [arquitectura.md](arquitectura.md) |
| BUS DEL SISTEMA | DIR, DATOS y CTRL: emisor y valor de cada bus, con `Z` cuando nadie lo maneja. | [control-word.md](control-word.md) |
| BUS DE CONTROL y MICRO-PALABRA | Líneas READ, WRITE, CLOCK, RESET, EN I/O y las señales de la palabra de control. | [control-word.md](control-word.md#qué-ve-el-panel) |
| E/S · LCD y cola del teclado | LCD 8×1, cola F0–F7, teclado QWERTY, editor de programas, TRACE. | [Teclado y LCD](#teclado-y-lcd) |
| CACHÉ L1I / L1D / L2 | Líneas, aciertos, fallos y tasa por nivel. | [arquitectura.md](arquitectura.md#caché-y-buses) |
| Tabla de páginas, memoria virtual e historial de buses | VPN, P, marco, Dirty, Ref, estado; los 512 B virtuales; los 12 últimos micro-pasos. | [Memoria virtual](#memoria-virtual-y-direccionamiento-bx-en-el-panel) |

## Controles

En el panel, las casillas son los controles que de verdad disparan el motor:

| Control | Efecto |
| --- | --- |
| STEP | Un micro-paso. No es una instrucción completa. |
| RUN | Corre hasta `HLT`, `ERROR` o PAUSE. Cada ejecución de Apps Script dura como máximo 30 s, así que Run avanza en tramos de 25 s que reanudan desde `_ESTADO`. Con la **Consola de ejecución** abierta, los tramos se encadenan solos y no hay que volver a pulsar RUN. |
| LOAD | Ensambla y carga **exactamente el texto que está en el editor** (hoja PROGRAMAS, B7:B66), aunque no esté guardado. Si hay errores, los marca en la columna C y no toca la CPU. |
| PAUSE | Detiene Run tras el micro-paso en curso y corta la cadena de tramos. Registros, PC, fase y memoria se conservan; STEP o RUN siguen desde ahí. |
| RESET | Vuelve a F1 con PC 0 y conserva el programa y el swap. |
| Programa (N3) | Lista los IDs del catálogo (P1, P2, P3 y los guardados). Abre el programa elegido **en el editor**; no carga la CPU hasta LOAD. |
| En CPU | Muestra el programa guardado en `_ESTADO`. |
| DELAY (Q3) | Retardo en ms (50–5000). Con 50 ms, STEP no anima y RUN va en lotes de 20; con 1000 ms, cada micro-paso se anima en 2 cuadros de 333 ms. |

El menú repite Step, Run, Stop, Reset, Teclear, Limpiar cola, Editar memoria, Correr pruebas en memoria y Laboratorio visual. El submenú **Programas (editor)** tiene Abrir, Nuevo, Guardar, Borrar…, Ensamblar, Ensamblar y cargar (LOAD), Restaurar ejemplos P1-P3 y Alinear editor. El submenú **Alertas (demostración)** dispara las alertas de opcode desconocido, VA fuera de rango y PA fuera de rango.

### Consola de ejecución (Run continuo)

Menú Simulador ▸ **Run continuo (Consola de ejecución)** abre una barra lateral con STEP, RUN, PAUSE y RESET. Mientras está abierta, RUN (en la barra o la casilla del PANEL) encadena tramos de 25 s hasta `HLT`, `ERROR` o PAUSE; el banner B4 muestra el progreso (`RUN continuo · N micro-pasos · PC · fase`). No usa disparadores instalables ni ámbitos nuevos: la barra llama al servidor tramo a tramo. Sin la consola, la casilla RUN corre un tramo y, si el programa no terminó, el banner avisa que hay que abrir la consola o volver a pulsar RUN.

![Consola de ejecución abierta con P1 en HLT y los tramos encadenados](img/run-continuo-consola.png)

*Captura real: la barra lateral «Consola de ejecución» (STEP, RUN, PAUSE, RESET) con los tramos de Run encadenados y el estado «RUN en marcha» en el recuadro de la barra.*

STEP lee `_ESTADO` con una sola lectura y solo reescribe los bloques que cambian (RAM, swap, tabla, caché y las filas nuevas de la traza).

## Editor de programas (PROGRAMAS)

- **B2**: ID del programa (lista del catálogo o un ID nuevo). **B3**: nombre. **B7:B66**: una instrucción por fila.
- **Columna C**: el error de cada línea (mnemónico desconocido, registro inválido, inmediato o dirección fuera de rango, etiqueta inexistente). **B4**: estado general.
- **Casillas I7:I14**: ABRIR, NUEVO, GUARDAR, BORRAR, ENSAMBLAR, ENSAMBLAR Y CARGAR, RESTAURAR, PANEL. BORRAR y RESTAURAR piden un segundo pulso en 15 s.
- P1, P2 y P3 son código que se abre en el editor; no se inyectan por detrás. LOAD (en el PANEL o con ENSAMBLAR Y CARGAR) ensambla exactamente el texto visible del editor. Si hay errores, no toca la CPU.
- Preparar la copia no reescribe la fuente del editor ni el catálogo (hoja CATALOGO).

> **Captura pendiente (editor):** falta una captura real de la pestaña PROGRAMAS (B2, B3, B7:B66, columna C con errores y las casillas I7:I14). No se inventó una: hay que tomarla en la hoja y guardarla en `docs/img/editor-programas.png`.
>
> **Captura pendiente (LOAD con y sin errores):** falta una captura real de LOAD marcando una línea inválida en la columna C y de LOAD correcto con el PC en `000H`. Archivo previsto: `docs/img/load-errores.png` y `docs/img/load-ok.png`.

## Teclado y LCD

La pestaña PERIFERICOS tiene filas QWERTY, Espacio y Borrar. Cada tecla es una celda. La casilla de debajo también encola. Ocho posiciones en `F0`–`F7`. La novena no entra. Borrar saca la última tecla que aún no se leyó.

Si la cuenta es 0, `IN` **espera**: la CPU se queda en EX, el PC y el registro destino no cambian, el banner B4 dice «ESPERANDO TECLA» y la Consola de ejecución muestra el aviso. En cuanto se teclea en PERIFERICOS (o con Simulador ▸ Teclear), el siguiente micro-paso consume la tecla y sigue; Run continúa solo. PAUSE conserva el IN pendiente y RESET lo cancela. En P2 ya no hace falta teclear antes de Run: el LCD se llena a medida que llegan las teclas.

![IN esperando una tecla: banner naranja, fase EX y la Consola con el aviso](img/in-espera-tecla.png)

*Captura real: P2 con la cola KBD vacía. El banner naranja dice «ESPERANDO TECLA · IN AX, [KBD]», la fase queda en EX, MAR vale `1F0H` y la Consola muestra el mismo aviso.*

El LCD ocupa `F8`–`FF`, ocho caracteres. Un noveno `OUT` no pasa de `FF`. Esas direcciones no pasan por la caché.

## Memoria virtual y direccionamiento [BX] en el panel

![Tabla de páginas de 8 marcos con la VPN 15 como E/S, memoria virtual e historial de buses, con P3 en HLT](img/p3-tabla-paginas-vpn15.png)

*Captura real: P3 en `HLT`. La tabla de páginas (8 marcos, política RELOJ en J47) muestra la VPN 11 en el marco 7 y la VPN 15 como «E/S (sin marco)». A la derecha, la memoria virtual de 512 B; debajo de la tabla, el historial de los 12 últimos micro-pasos (EX, DECODE, F6, F5, …).*

![MOV [BX], AX en el primer micro-paso de EX: BX en el bus interno de direcciones y MAR = 040H](img/bx-indirecto-panel.png)

*Captura real: `MOV [BX], AX` con BX = `40H`. IR = `C800H`, el bus interno de direcciones lleva `BX 040H` y la palabra es `4004000H` (`Ld_MAR` y `En_BX`). Detalle bit a bit en [control-word.md](control-word.md#ejemplo-anotado-mov-bx-ax-la-captura-de-arriba).*

## Alertas

Cuando el motor detecta un límite, la fase pasa a `ERROR`, el banner B4 se pone en rojo («⚠ ALERTA · tipo · detalle · Use RESET o LOAD para seguir.») y la CPU se detiene. Los tipos son: opcode desconocido, dirección virtual fuera de rango (> `1FFH`), dirección física fuera de rango (> `FFH`), acceso a la ventana de E/S con `LD`/`ST`/`[BX]` y contención de bus. El submenú Simulador ▸ **Alertas (demostración)** dispara las tres primeras sin tocar el programa guardado.

> **Captura pendiente (alertas):** falta una captura real del banner rojo de una alerta (por ejemplo, «Opcode desconocido» tras Alertas ▸ Opcode desconocido). Archivo previsto: `docs/img/alerta-opcode.png`.

## Laboratorio HTML

Es una vista del mismo `_ESTADO`. Step pide un micro-paso, lo dibuja y espera. Pause no pide el siguiente. En la copia se probó esa pausa durante 5 segundos sin un avance tardío, y también la reanudación y Reset. No use esa prueba como evidencia del Stop de la hoja durante Run.

## Qué no hacer si quiere conservar el P3 ya medido

No pulse LOAD, Reset ni Run. LOAD vuelve a cargar el demo desde cero. Para revisar el estado que ya está en `HLT`, mire el panel. Para alinear solo el texto de Programas, use `simAlinearEditorAlEstado`.

## Capturas y estado

| Captura | Archivo | Estado |
| --- | --- | --- |
| Panel completo, pruebas OK | `img/panel-pruebas-ok.png` | Real (hoja v4) |
| Run continuo y Consola | `img/run-continuo-consola.png` | Real |
| `IN` esperando tecla | `img/in-espera-tecla.png` | Real |
| Tabla de páginas, memoria virtual y VPN 15 | `img/p3-tabla-paginas-vpn15.png` | Real |
| `[BX]` y micro-palabra | `img/bx-indirecto-panel.png`, `img/panel-instr-palabra-bx.png`, `img/micropalabra-bx-4004000H.png` | Real |
| Editor PROGRAMAS | `img/editor-programas.png` | **Pendiente** (no hay captura real) |
| LOAD con errores y LOAD correcto | `img/load-errores.png`, `img/load-ok.png` | **Pendiente** |
| Alerta de opcode / VA / PA | `img/alerta-opcode.png` | **Pendiente** |
| Pestañas PERIFERICOS y TRACE | `img/periféricos.png`, `img/trace.png` | **Pendiente** |

Las capturas de la fase anterior (panel v3 con «ISA actual: LD, no LOAD» y «marco 7 reservado») no se reutilizan: describen el simulador viejo.
