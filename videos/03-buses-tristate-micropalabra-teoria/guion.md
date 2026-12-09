# Video 03 · Buses, buffers tri-estado y la micro-palabra de control de 28 bits

> **Borrador para grabar.** El guion y los subtítulos los preparó el equipo con base en el código y los docs reales de `main`. Los tiempos son **estimados** (~2,5 palabras por segundo más pausas de acción). **Los subtítulos `.srt` son un borrador generado desde la narración y hay que resincronizarlos después de grabar** (por ejemplo, con el editor de subtítulos de YouTube o Aegisub), y revisar el inglés.

| Dato | Valor |
| --- | --- |
| Par | 2 · Teoría |
| Responsable | alainflores-T |
| Issue | #107 (G3), sub-issue #124 |
| Duración objetivo | 4:00–4:40 (límite de la rúbrica: 5:00) |
| Duración estimada de este guion | **4:15** (466 palabras de narración ≈ 3:06, más pausas de acción) |
| Idioma | Narración en español. Subtítulos CC en español (`subtitulos_es.srt`) y en inglés (`subtitulos_en.srt`) |

## Objetivo

Explicar los buses de datos, de direcciones y de control del simulador, cómo los buffers tri-estado (alta impedancia, High-Z) garantizan un solo emisor por bus, y cómo la micro-palabra de 28 bits decide qué se enciende en cada micro-paso.

## Expositor en pantalla

El expositor **debe verse en una esquina** (recuadro de cámara en la esquina inferior derecha) durante todo el video, sin tapar la zona de la hoja, la terminal o el tablero que se está explicando.

## Antes de grabar

1. Abrir en el navegador, en pestañas: https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/blob/main/docs/arquitectura.md (sección «Caché y buses», diagrama de buses) y https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/blob/main/docs/control-word.md (tabla «Desglose bit a bit»).
2. Abrir la hoja de trabajo: https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802 (pestaña PANEL) con cualquier estado; solo se usan la banda de buses y la banda de micro-palabra (filas 23 a 36) para mostrarlas en pantalla.
3. Cámara del expositor en la **esquina inferior derecha**, sin tapar el diagrama ni la tabla.

## Escenas

| # | Tiempo | Escena | Qué se ve en pantalla |
| ---: | --- | --- | --- |
| 1 | 0:00–0:24 | Introducción | Título a pantalla completa 3 s; luego el diagrama «Caché y buses» de `docs/arquitectura.md`. Expositor en la esquina. |
| 2 | 0:24–1:05 | Los cuatro buses | Mismo diagrama; con el cursor, resaltar el subgrafo «Buses un emisor»: `Direccion interna 9 b`, `Datos internos 8 b`, `Direccion fisica 8 b`, `Datos externos 8 b`. |
| 3 | 1:05–1:29 | Las líneas de control | Diagrama: nodo `CTRL` («RD WR CK IO»). Luego la hoja PANEL, tarjeta BUS DE CONTROL (B31:E36): READ, WRITE, CLOCK, RESET, EN I/O. |
| 4 | 1:29–2:20 | Buffers tri-estado y High-Z | PANEL, banda MICRO-PALABRA (G31:AD33): mostrar las celdas `En_…` con `Z` gris y las `Ld_…` con `0`. Luego la franja BUFFERS TRIESTADO (G34:AD36) con `High-Z`. |
| 5 | 2:20–2:43 | Un solo emisor por bus | `docs/control-word.md`: el párrafo «Hay un solo emisor por bus… «Contención en datInt: AX y BX»». Resaltarlo con el cursor. |
| 6 | 2:43–3:28 | La micro-palabra de 28 bits | `docs/control-word.md`, tabla «Desglose bit a bit»: señalar el bit 27 `En_PC` (`8000000H`), el bit 26 `Ld_MAR` (`4000000H`) y el bit 0 `ALU0`. Luego la tabla «Señales de las fases fijas», fila F1: `C000000H`. |
| 7 | 3:28–3:50 | Código de la ALU y un ejemplo | `docs/control-word.md`: línea «Código de la ALU (`ALU2 ALU1 ALU0`)» y la fila `ADD AX, DX` del ejemplo anotado: micro-paso 8, `0040401H`, `Ld_ALU` `En_DX` `ALU0`. |
| 8 | 3:50–4:15 | Cierre | Diagrama de buses a pantalla casi completa. |

## Narración literal

### Escena 1 · Introducción (0:00–0:24)

> Una CPU no sirve de nada si sus partes no pueden comunicarse. Este video explica cómo lo hacen: los buses, los buffers tri-estado y la micro-palabra de control, que manda en cada paso. Todos los datos salen de nuestro simulador de CPU de 8 bits.

### Escena 2 · Los cuatro buses (0:24–1:05)

> Un bus es un conjunto de cables compartidos. Nuestro simulador tiene cuatro. El bus interno de direcciones, de 9 bits: el PC, el IR o BX ponen una dirección y el MAR la carga. El bus interno de datos, de 8 bits, mueve valores entre los registros, la ALU y el MDR. Después de la MMU, la dirección física sale por un bus de 8 bits, y el dato viaja por un bus externo de datos, también de 8 bits.

### Escena 3 · Las líneas de control (1:05–1:29)

> Además hay cuatro líneas de control. READ y WRITE indican si se lee o se escribe memoria. CLOCK marca cada micro-paso. E IO avisa que el acceso es a un puerto, el teclado o el LCD, y no a la RAM.

### Escena 4 · Buffers tri-estado y High-Z (1:29–2:20)

> Varios componentes comparten un bus, y solo uno puede hablar a la vez. Para eso sirven los buffers tri-estado. Un buffer normal entrega 0 o 1. El tri-estado tiene un tercer estado: alta impedancia, High-Z, que es como desconectarse del cable. En el simulador, una señal que empieza con En, de enable, activa el buffer de un componente y pone su valor en el bus. Todos los demás quedan en High-Z, y el panel los muestra como una Z. Las señales que empiezan con Ld, de load, no mandan nada: hacen que un componente cargue lo que hay en el bus.

### Escena 5 · Un solo emisor por bus (2:20–2:43)

> La regla es un solo emisor por bus. Si dos señales En quisieran escribir el mismo bus a la vez, habría contención. El simulador detiene el paso con un error, por ejemplo, contención en datInt: AX y BX, y no actualiza el destino.

### Escena 6 · La micro-palabra de 28 bits (2:43–3:28)

> Cada micro-paso publica una palabra de control de 28 bits: un bit por señal, en 0 o en 1. Se escribe como siete dígitos hexadecimales. El bit 27, a la izquierda, es En_PC, y el bit 0, a la derecha, es ALU0. Por ejemplo, el primer micro-paso del fetch enciende En_PC y Ld_MAR: son los bits 27 y 26, y la palabra es C000000H. Es decir: el PC pone la dirección en el bus y el MAR la carga.

### Escena 7 · Código de la ALU y un ejemplo (3:28–3:50)

> Tres bits de la palabra, ALU2, ALU1 y ALU0, eligen la operación de la ALU. Por ejemplo, 001 es ADD. Así, la suma de AX y DX tiene la palabra 0040401H: Ld_ALU, En_DX y ALU0.

### Escena 8 · Cierre (3:50–4:15)

> En resumen: cuatro buses, cuatro líneas de control, buffers tri-estado con un solo emisor por bus, y una micro-palabra de 28 bits que decide qué se enciende en cada paso. En el siguiente video lo vemos en la hoja, micro-paso a micro-paso.

## Cómo se verificó

- Buses y líneas: cabecera de `src/CPU.gs` (dirección interna 9 b, datos internos 8 b, dirección física 8 b, datos externos 8 b; Read, Write, Clock, IO) y diagrama de `docs/arquitectura.md`. Tarjeta BUS DE CONTROL del panel (`simV3Banda_` en `src/Interfaz.gs`).
- Tri-estado: `simV3Focos_` y `simV3TextoBuffer_` en `src/Interfaz.gs`; la banda tiene 19 señales (9 `En_` que en reposo muestran `Z` y 10 que muestran `0`). `simEmitir` en `src/CPU.gs` produce el error «Contención en <bus>: A y B».
- Micro-palabra: `SIM_SENALES` y `simPalabraHex` en `src/Estado.gs` (28 bits, 7 dígitos hex), `docs/control-word.md`. `C000000H` (F1) y `0040401H` (`ADD AX, DX`, EX 1) se comprobaron ejecutando el motor real.

## Subtítulos

- `subtitulos_es.srt` (42 bloques) y `subtitulos_en.srt` (41 bloques): generados desde la narración, máximo 2 líneas de 42 caracteres por bloque. El inglés es la traducción de la misma narración y usa los mismos tiempos.
- Son un **borrador con tiempos estimados**: después de grabar, ajustar el inicio y el fin de cada bloque al audio real y comprobar que ningún bloque pase de unos 7 s ni de ~20 caracteres por segundo.
- Al subir el video, cargar las dos pistas como subtítulos (CC) en español e inglés.
