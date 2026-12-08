# Video 05 · Caché multinivel L1I, L1D y L2: localidad, jerarquía y Hit Rate

> Cápsula 5 de 16 · Par 3 · Teoría · Responsable: Gunter310 · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107) (G3)

| Dato | Valor |
| --- | --- |
| Título del video | Caché multinivel L1I, L1D y L2: localidad, jerarquía y Hit Rate |
| Duración objetivo | 4:00 a 4:40 (máximo absoluto 5:00) |
| Duración estimada del borrador | 4:06 (520 palabras de narración a 2,5 palabras/s, más las pausas de pantalla) |
| Formato | Pantalla completa con el **expositor visible en una esquina** (inferior derecha, cerca de un cuarto del ancho). Resolución 1080p. |
| Idioma de la narración | Español |
| Subtítulos | `subtitulos_es.srt` y `subtitulos_en.srt` (mismos tiempos, texto traducido cue a cue) |

> **Borrador de subtítulos.** Los tiempos de los `.srt` se calcularon a 2,5 palabras por segundo, sin haber grabado. **Hay que resincronizarlos después de grabar** (por ejemplo en YouTube Studio, Subtitle Edit o el editor de video): se conserva el texto y se ajustan los tiempos a la voz real. El inglés comparte los mismos cues que el español, así que basta ajustar un archivo y copiar los tiempos al otro. Revisar a mano ambos textos; no publicar una pista automática sin corregir.

## Objetivo

Explicar por qué existe la caché (localidad temporal y espacial), cómo se organizan L1I, L1D y L2 en el simulador, cómo se consulta y se escribe, y cómo se calcula el Hit Rate con cifras reales de P1 y P3.

## Antes de grabar

1. Abrir en el navegador `docs/arquitectura.md#caché-y-buses` del repositorio (muestra el diagrama de caché y buses ya dibujado). Alternativa: `docs/diagramas/cache-buses.mmd` en el editor de Mermaid.
1. Preparar una diapositiva o un cuaderno con la división de la dirección física de 8 bits: bits 7–5 etiqueta, bits 4–3 índice, bits 2–0 desplazamiento (se dibuja a mano o en cualquier herramienta; no hay diapositivas en el repositorio todavía, issue #111).
1. Tener a mano la tabla de cifras de la sección *Verificación* de este guion (P1 y P3).

## Escenas

| # | Tiempo | En pantalla / acción | Narración (literal) |
| --- | --- | --- | --- |
| 1 · Apertura | 0:00 – 0:19 | Portada con el título del video y el nombre del proyecto. Expositor en la esquina inferior derecha. | Hola. En esta cápsula explico la memoria caché multinivel de nuestro simulador de CPU de 8 bits, hecho en Google Sheets para SIS-131. Veremos qué es la localidad, cómo se organizan L1I, L1D y L2, y cómo se calcula el Hit Rate. |
| 2 · Por qué existe una caché | 0:19 – 0:54 | Diapositiva «Localidad»: dos columnas, temporal y espacial, con un bucle de instrucciones consecutivas como ejemplo. | Una caché existe porque los programas no acceden a la memoria al azar. Tienen localidad temporal: lo que se usó hace poco, se vuelve a usar. Y tienen localidad espacial: después de un byte suelen venir sus vecinos. Un bucle es el ejemplo perfecto: repite las mismas instrucciones, una junto a otra. Si guardamos un bloque pequeño y rápido cerca de la CPU, la mayoría de los accesos ya no tienen que llegar hasta la RAM. |
| 3 · La jerarquía del simulador | 0:54 – 1:15 | Diagrama de caché y buses (`docs/arquitectura.md`, sección Caché y buses): CPU, MMU, L1I o L1D, L2 y RAM. Resaltar con el cursor cada caja al nombrarla. | En el simulador hay tres memorias caché. L1I guarda instrucciones y L1D guarda datos. Cada una tiene una sola línea de 8 bytes. Debajo está L2, unificada, de mapeo directo, con cuatro líneas de 8 bytes: 32 bytes en total. |
| 4 · La dirección física | 1:15 – 1:48 | Diapositiva con la dirección física de 8 bits dividida en tres campos de colores: bits 7–5 «etiqueta», bits 4–3 «índice», bits 2–0 «desplazamiento». | La dirección física tiene 8 bits y se divide en tres partes. Los bits 2 a 0 son el desplazamiento dentro de la línea de 8 bytes. Los bits 4 y 3 son el índice: eligen una de las cuatro líneas de L2. Y los bits 7 a 5 son la etiqueta. Las etiquetas son físicas: la caché se consulta después de la MMU, con la dirección ya traducida. |
| 5 · Cómo se lee | 1:48 – 2:21 | Mismo diagrama: seguir con el cursor el camino L1, luego L2, luego RAM, y el retorno del bloque de 8 bytes. | Cuando la CPU lee, primero mira L1. Si la línea es válida y su base coincide, es un Hit. Si no, es un Miss de L1 y se consulta L2. Si L2 tiene el bloque, lo copia a L1. Si tampoco, el bloque de 8 bytes se trae desde la RAM, se guarda en L2 y luego en L1. Ojo: L2 solo cuenta la demanda. Únicamente se consulta cuando L1 falla. |
| 6 · Cómo se escribe y la coherencia | 2:21 – 3:01 | Diapositiva «Escritura»: write-through y write-allocate, sin bit dirty; flecha de L1D a L2 y a RAM. Segunda mitad: dos reglas de coherencia. | Para escribir usamos escritura inmediata, write-through, con asignación en fallo, write-allocate. Siempre se actualiza la RAM. Si la línea no estaba en L1D, se trae a L2 y a L1D, y luego se escribe. Por eso las líneas de caché no tienen bit dirty. Hay dos reglas de coherencia. Escribir en L1D invalida la misma línea en L1I. Y cuando una página sale de un marco de RAM, se invalidan las líneas de caché de ese marco. Esto último lo retomamos en el video de memoria virtual. |
| 7 · El Hit Rate con cifras reales | 3:01 – 3:42 | Diapositiva «Hit Rate»: la fórmula y una tabla con P1 y P3 (valores de la sección Verificación). Resaltar 92,9 % y 81,8 %. | El Hit Rate es la proporción de aciertos: Hits entre Hits más Misses. En el programa P1, un bucle que multiplica por sumas, L1I tiene 26 Hits y 2 Misses: 92,9 por ciento. El bucle completo cabe en una línea de 8 bytes. En P3, que salta entre páginas dispersas, L1I baja a 81,8 por ciento, con 18 Hits y 4 Misses. L1D tiene 0 Hits y 9 Misses. Y L2, 0 Hits y 13 Misses: son los 4 de L1I más los 9 de L1D. Sin localidad, no hay Hits. |
| 8 · Cierre | 3:42 – 4:06 | Diapositiva resumen con cuatro viñetas: localidad, L1 separada, L2 de 32 bytes, Hit Rate. Expositor en la esquina. | En resumen: la localidad justifica la caché, L1 separa instrucciones y datos, L2 los respalda con 32 bytes, y el Hit Rate mide qué tan bien funciona. En el siguiente video lo vemos en la hoja de cálculo, paso a paso. Gracias por ver. |

Total estimado: **4:06**. Las pausas dentro de cada escena son tiempo de pantalla sin narración; el narrador puede hablar un poco más rápido o más lento mientras no pase de 5:00.

## Verificación del contenido

- `src/Cache.gs`: L1I y L1D de 1 línea × 8 B; L2 directa 4 × 8 B con índice `(PA >> 3) & 3` y etiqueta `PA >> 5` (`simCacheLeer`); escritura write-through y write-allocate (`simCacheEscribir`); L2 solo cuenta demanda (`simContarL2`); un acierto de escritura en L1D invalida la misma línea de L1I (`simInvalidarOtraL1`); `simInvalidarMarco` invalida las líneas de un marco reemplazado.
- Cifras P1 (`videos/06-cache-multinivel-practica/verificar.js`): L1I 26 Hits / 2 Misses = 92,9 %.
- Cifras P3 (`docs/program-traces.md`, `docs/arquitectura.md`): L1I 18/4 = 81,8 %, L1D 0/9, L2 0/13 (4 + 9 = 13).
- Reproducir: `node test/run.js` (25 casos de motor, 218 de interfaz, 7 de editor y alertas, sin fallos).
