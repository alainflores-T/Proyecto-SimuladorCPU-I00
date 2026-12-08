# Biblioteca de 16 videos (G3)

Volver al [README principal](../README.md) · English: [README_EN.md](README_EN.md) · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107)

Esta carpeta guarda, para cada una de las 16 cápsulas (8 pares de teoría y práctica), el **guion** y los **subtítulos**. Los videos los graba el equipo.

> **Idioma.** Los guiones (`guion.md`) están **solo en español**: los videos se narran en español. Los subtítulos CC están en **español y en inglés** (`subtitulos_es.srt` y `subtitulos_en.srt`), como pide la rúbrica.

## Numeración

`videos/NN-slug/` con `NN` en el orden del [issue #107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107): `01` es la teoría del par 1, `02` su práctica, `03` la teoría del par 2, y así hasta `15` (teoría del par 8) y `16` (práctica del par 8). Cada responsable crea solo su carpeta. Los nombres (`slug`) de las carpetas de Gunter310 y alainflores-T son una propuesta: si usan otro, corrijan la columna «Carpeta».

## Índice

| N.º | Tipo | Título (ES) | Title (EN) | Responsable | Carpeta | Estado |
| ---: | --- | --- | --- | --- | --- | --- |
| 01 | Teoría | Von Neumann, registros y ciclo canónico: teoría | Von Neumann, registers and the canonical cycle: theory | alainflores-T | `videos/01-von-neumann-registros-ciclo/` | por grabar |
| 02 | Práctica | Ejecución paso a paso de una instrucción aritmética | Step-by-step execution of an arithmetic instruction | Gunter310 | `videos/02-instruccion-aritmetica-practica/` | por grabar |
| 03 | Teoría | Buses, buffers tri-estado y micro-palabra: teoría | Buses, tri-state buffers and the micro-word: theory | alainflores-T | `videos/03-buses-tristate-micropalabra-teoria/` | por grabar |
| 04 | Práctica | Transferencias, High-Z y micro-palabra en acción | Transfers, High-Z and the micro-word in action | alainflores-T | `videos/04-buses-tristate-micropalabra-practica/` | por grabar |
| 05 | Teoría | Caché multinivel L1I, L1D y L2: teoría | Multilevel cache L1I, L1D and L2: theory | Gunter310 | `videos/05-cache-multinivel-teoria/` | por grabar |
| 06 | Práctica | Un bucle con Miss, recarga, Hits y Hit Rate | A loop with Miss, refill, Hits and Hit Rate | Gunter310 | `videos/06-cache-multinivel-practica/` | por grabar |
| 07 | Teoría | Memoria física vs virtual y Page Fault: teoría | Physical vs virtual memory and Page Fault: theory | Gunter310 | `videos/07-memoria-virtual-teoria/` | por grabar |
| 08 | Práctica | Page Fault, desalojo a disco y recarga en RAM | Page Fault, eviction to disk and reload into RAM | Gunter310 | `videos/08-memoria-virtual-practica-page-fault/` | por grabar |
| 09 | Teoría | E/S mapeada: teclado y LCD, teoría | Memory-mapped I/O: keyboard and LCD, theory | ChryzzMT | `videos/09-es-mapeada-teoria/` | por grabar |
| 10 | Práctica | Ingreso por teclado, cola y LCD 8×1 | Keyboard input, queue and 8×1 LCD | ChryzzMT | `videos/10-teclado-lcd-practica/` | por grabar |
| 11 | Teoría | Directorio de programas y editor CRUD: teoría | Program directory and CRUD editor: theory | ChryzzMT | `videos/11-directorio-programas-teoria/` | por grabar |
| 12 | Práctica | Crear, editar, guardar, borrar y ejecutar un programa | Create, edit, save, delete and run a program | ChryzzMT | `videos/12-editor-crud-practica/` | por grabar |
| 13 | Teoría | Kanban y Gitflow: teoría | Kanban and Gitflow: theory | alainflores-T | `videos/13-kanban-gitflow-teoria/` | por grabar |
| 14 | Práctica | Tablero en GitHub Projects, ramas feature, PR y merge | GitHub Projects board, feature branches, PR and merge | alainflores-T | `videos/14-kanban-gitflow-practica/` | por grabar |
| 15 | Teoría | Computación cuántica: teoría y hardware | Quantum computing: theory and hardware | ChryzzMT | `videos/15-computacion-cuantica-teoria/` | por grabar |
| 16 | Práctica | Qiskit: circuito, AerSimulator e histograma | Qiskit: circuit, AerSimulator and histogram | alainflores-T | `videos/16-quantum-qiskit-bell-practica/` | por grabar |

Los guiones y subtítulos de ChryzzMT (`09`, `10`, `11`, `12`, `15`) ya están en esta carpeta como **borrador**. Los de Gunter310 y alainflores-T los agrega cada uno en su rama. «Por grabar» pasa a «grabado» cuando exista el video, y a «publicado» cuando esté enlazado en el portal (`site/js/videos.js`).

## Requisitos de cada video

- Duración **máxima 5:00** (objetivo 4:00–4:40). Ningún video puede pasarse; el guion tiene unas ~600 palabras como máximo.
- Título descriptivo (el de la tabla).
- **Expositor visible** en una parte de la pantalla durante todo el video (webcam en una esquina).
- Subtítulos CC en **español y en inglés**, **sincronizados** con el audio final. No se aceptan subtítulos automáticos sin revisar.
- Contenido veraz: lo que se dice y se muestra sale del código y de los documentos del repositorio.
- Los 8 pares deben estar cubiertos, incluidos Kanban/Gitflow y cuántica.

## Lista de verificación de grabación

**Antes**
- [ ] Leer el `guion.md` de la cápsula y hacer **un ensayo completo** con la hoja real, siguiendo «Antes de grabar».
- [ ] Hoja de trabajo del [manual](../docs/manual.md) abierta en la pestaña correcta, sin notificaciones ni pestañas personales a la vista; zoom del navegador en 125–150 % para que se lean las celdas.
- [ ] Cerrar programas que suenen o muestren avisos; modo «No molestar».

**Herramienta y video**
- [ ] OBS Studio (o similar) con una escena «pantalla completa + webcam»: captura de pantalla a **1920×1080**, 30 fps, y la webcam en una esquina (≈ 20–25 % del ancho) que **no tape** la celda que se explica.
- [ ] Salida MP4 (H.264). Comprobar que el cursor es visible.

**Audio**
- [ ] Micrófono cerca, sin eco; prueba de 10 segundos y escuchar con auriculares. Nivel sin saturar.
- [ ] Leer la narración del guion con calma; ~2,5 palabras por segundo es el ritmo con el que se calcularon los subtítulos.

**Después**
- [ ] Medir la duración (`ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 video.mp4`): **≤ 5:00**.
- [ ] Resincronizar los `.srt` (ver abajo) y revisarlos viendo el video con los subtítulos activados.
- [ ] Anotar el enlace o el archivo y actualizar «Estado» en este índice.

## Cómo resincronizar los .srt tras grabar

Los `.srt` de este repositorio son un **borrador**: se generaron a partir de la narración con tiempos estimados (~2,5 palabras por segundo, bloques de hasta 2 líneas de 42 caracteres). Hay que ajustarlos al audio real.

1. Abrir el video y el `.srt` en un editor de subtítulos (Subtitle Edit o Aegisub) o en el editor del servicio donde se publique.
2. Si el expositor improvisó o cambió palabras, corregir también el **texto** (en ES y EN) para que coincida con lo que se dice.
3. Ajustar los tiempos bloque a bloque. Si todo va desfasado por igual, desplazar todo el archivo: `ffmpeg -itsoffset 1.5 -i subtitulos_es.srt subtitulos_es_ajustado.srt` (positivo = más tarde, negativo = más temprano).
4. Mantener el formato: bloques de ≤ 2 líneas de ≤ 42 caracteres, y los dos idiomas con los **mismos tiempos de inicio y fin**.
5. Para el portal, convertir a WebVTT: `ffmpeg -i subtitulos_es.srt subtitulos_es.vtt` (igual para `en`) y completar los campos `url` y `vtt` de la tarjeta en `site/js/videos.js`.
6. Reemplazar los `.srt` borrador por los definitivos en la misma carpeta y quitar la palabra «borrador» de este índice.

Los archivos de video no se suben al repositorio salvo que sean pequeños (GitHub rechaza archivos de más de 100 MB); lo normal es publicarlos y enlazarlos.
