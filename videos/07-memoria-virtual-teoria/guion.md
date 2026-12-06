# Video 07 · Memoria física vs. virtual: páginas, marcos, tabla de páginas, Swap y Page Fault

> Cápsula 7 de 16 · Par 4 · Teoría · Responsable: Gunter310 · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107) (G3)

| Dato | Valor |
| --- | --- |
| Título del video | Memoria física vs. virtual: páginas, marcos, tabla de páginas, Swap y Page Fault |
| Duración objetivo | 4:00 a 4:40 (máximo absoluto 5:00) |
| Duración estimada del borrador | 4:05 (517 palabras de narración a 2,5 palabras/s, más las pausas de pantalla) |
| Formato | Pantalla completa con el **expositor visible en una esquina** (inferior derecha, cerca de un cuarto del ancho). Resolución 1080p. |
| Idioma de la narración | Español |
| Subtítulos | `subtitulos_es.srt` y `subtitulos_en.srt` (mismos tiempos, texto traducido cue a cue) |

> **Borrador de subtítulos.** Los tiempos de los `.srt` se calcularon a 2,5 palabras por segundo, sin haber grabado. **Hay que resincronizarlos después de grabar** (por ejemplo en YouTube Studio, Subtitle Edit o el editor de video): se conserva el texto y se ajustan los tiempos a la voz real. El inglés comparte los mismos cues que el español, así que basta ajustar un archivo y copiar los tiempos al otro. Revisar a mano ambos textos; no publicar una pista automática sin corregir.

## Objetivo

Explicar cómo el simulador da al programa 512 B de memoria virtual sobre 256 B de RAM: 16 páginas de 32 B frente a 8 marcos de 32 B, la tabla de páginas, el Swap, las cuatro fases del Page Fault (PF1 a PF4) y las políticas FIFO, LRU y RELOJ con las cifras de P3.

## Antes de grabar

1. Abrir `docs/arquitectura.md#traducción-y-reemplazo` (muestra el diagrama de paginación ya dibujado) y `docs/diagramas/paginacion.mmd`.
1. Abrir la hoja de trabajo en la pestaña **PANEL**, zona de la **tabla de páginas** (B47:L64) y la **memoria virtual de 512 B** (N47 en adelante), con un P3 ya ejecutado hasta HLT (política RELOJ en J47, igual que la captura `docs/img/p3-tabla-paginas-vpn15.png`). Si no se quiere tocar la CPU, usar esa captura.
1. Preparar una diapositiva con la división de la dirección virtual de 9 bits: bits 8–5 VPN, bits 4–0 desplazamiento (no hay diapositivas en el repositorio todavía, issue #111).

## Escenas

| # | Tiempo | En pantalla / acción | Narración (literal) |
| --- | --- | --- | --- |
| 1 · Apertura | 0:00 – 0:19 | Portada con el título. Expositor en la esquina inferior derecha. | Hola. En esta cápsula explicamos la diferencia entre memoria física y memoria virtual en nuestro simulador de CPU de 8 bits. Veremos páginas, marcos, la tabla de páginas, el Swap, qué es un Page Fault y cómo se elige qué página sacar. |
| 2 · El problema | 0:19 – 0:45 | Diapositiva con dos bloques: «RAM física 256 B (8 bits)» y «Memoria virtual 512 B (9 bits)». Flecha de la CPU hacia la memoria virtual. | El programa no ve la RAM real. Ve una memoria virtual de 512 bytes, con direcciones de 9 bits. La RAM física solo tiene 256 bytes, con direcciones de 8 bits. La memoria virtual vive en el Swap, que representa el disco. La RAM guarda solo una parte de ella, y la MMU traduce. |
| 3 · La jerarquía completa | 0:45 – 1:13 | Diapositiva con una pirámide o escalera de cuatro niveles: «L1I/L1D 8 B», «L2 32 B», «RAM 256 B», «Swap 512 B». | Pensemos en toda la jerarquía. L1I y L1D guardan 8 bytes cada una. L2 guarda 32 bytes. La RAM guarda 256 bytes. Y el Swap guarda los 512 bytes completos. La caché mueve bloques de 8 bytes entre niveles. La memoria virtual mueve páginas completas de 32 bytes. Cada nivel es más grande que el anterior. |
| 4 · Páginas y marcos | 1:13 – 1:52 | Diapositiva de la dirección virtual: bits 8–5 «VPN», bits 4–0 «desplazamiento». Debajo, la fórmula `PA = PFN × 32 + desplazamiento`. | La dirección virtual se corta en dos. Los bits 8 a 5 son el número de página virtual, la VPN. Los bits 4 a 0 son el desplazamiento dentro de la página. Así hay 16 páginas virtuales de 32 bytes. La RAM se divide en 8 marcos, también de 32 bytes. La dirección física es el número de marco por 32, más el desplazamiento. Una excepción: la VPN 15 es la ventana de entrada y salida. Siempre está presente, no ocupa marco y nunca se desaloja. |
| 5 · La tabla de páginas | 1:52 – 2:22 | PANEL, tabla de páginas (B47:L64): columnas VPN, P, Marco, Dirty, Ref y Estado. Señalar una fila «en RAM», una «en swap» y la VPN 15 «E/S (sin marco)». Usar P3 en HLT o la captura. | La tabla de páginas tiene una fila por VPN. P indica si la página está en RAM. Marco dice dónde. Dirty indica si fue escrita, y Ref si fue usada. Estado resume: en RAM, en swap, o E/S sin marco. Por ejemplo, si la VPN 11 está en el marco 7, la dirección virtual 160 hexadecimal se traduce a la física E0. |
| 6 · El Page Fault | 2:22 – 3:06 | Diagrama de paginación (`docs/arquitectura.md`, sección Traducción y reemplazo). Seguir con el cursor: bit P, marco libre, víctima, Dirty, PF2, PF3, PF4. | Cuando el bit P es cero, la MMU provoca un Page Fault. Si hay un marco libre, se usa. Si no, hay que elegir una víctima. Si la víctima está sucia, la fase PF2 escribe sus 32 bytes en el Swap. Es el write-back. Después, PF3 carga la página pedida desde el Swap al marco. El bit Dirty importa: si la página no fue escrita, el Swap ya tiene una copia igual, y no hace falta guardarla otra vez. PF4 actualiza la tabla de páginas, invalida las líneas de caché de ese marco, y la instrucción se reintenta. |
| 7 · Políticas de reemplazo | 3:06 – 3:39 | Diapositiva con tres columnas FIFO, LRU, RELOJ y una tabla con las cifras de P3 (sección Verificación). Se elige en J47 del PANEL. | La política se elige en la celda J47. FIFO saca la página más antigua. LRU saca la menos usada recientemente. RELOJ da una segunda oportunidad a las páginas con el bit Ref en 1. Con el programa P3 y 8 marcos, FIFO da 11 Page Faults y 140 micro-pasos. LRU da 10 y 137, porque no saca la página del código. RELOJ da 11 y 140. En ninguno hay write-back. |
| 8 · Cierre | 3:39 – 4:05 | Diapositiva resumen: 512 B virtual, 256 B física, 16 páginas, 8 marcos, PF1–PF4. Expositor en la esquina. | En resumen: 16 páginas virtuales de 32 bytes, 8 marcos de 32 bytes, una tabla de páginas, y un Swap que respalda a la RAM. En el siguiente video provocamos un Page Fault en la hoja, vemos salir una página sucia al disco, y la recargamos. Gracias por ver. |

Total estimado: **4:05**. Las pausas dentro de cada escena son tiempo de pantalla sin narración; el narrador puede hablar un poco más rápido o más lento mientras no pase de 5:00.

## Verificación del contenido

- `src/Memoria.gs`: VA de 9 bits, VPN = `VA[8:5]`, desplazamiento = `VA[4:0]`, `PA = PFN * 32 + offset` (`simTraducir`); 8 marcos paginables (`SIM_MARCOS_PAGINABLES`); VPN 15 fija, sin marco y nunca víctima; PF2 write-back de 32 B a swap (`simPasoPF2`), PF3 carga de 32 B (`simPasoPF3`), PF4 actualiza la tabla e invalida el caché del marco (`simPasoPF4`); FIFO por `orden`, LRU por `uso`, RELOJ por bit `Ref` (`simElegirMarco`).
- RAM 256 B y swap 512 B: `docs/arquitectura.md` y `simEstadoInicial` (`src/Estado.gs`).
- Ejemplo VPN 11 → marco 7 → PA `E0H` (7 × 32 = 224): captura real `docs/img/p3-tabla-paginas-vpn15.png` y `docs/arquitectura.md` (P3: la VPN 11 entra en el marco 7).
- Cifras P3 (`docs/program-traces.md`): FIFO 11 fallos y 140 micro-pasos; LRU 10 fallos y 137; RELOJ 11 y 140; 0 write-backs. Se comprueban con `node videos/06-cache-multinivel-practica/verificar.js` (incluye P3 con las tres políticas) y `node test/run.js`.
