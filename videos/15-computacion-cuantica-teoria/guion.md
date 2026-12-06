# Video 15 · Computación cuántica: qubit, superposición, entrelazamiento, compuertas, decoherencia y criogenia

> Cápsula 15 de 16 · Par 8 · Teoría · Responsable: Gunter310 · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107) (G3)

| Dato | Valor |
| --- | --- |
| Título del video | Computación cuántica: qubit, superposición, entrelazamiento, compuertas, decoherencia y criogenia |
| Duración objetivo | 4:00 a 4:40 (máximo absoluto 5:00) |
| Duración estimada del borrador | 4:07 (567 palabras de narración a 2,5 palabras/s, más las pausas de pantalla) |
| Formato | Pantalla completa con el **expositor visible en una esquina** (inferior derecha, cerca de un cuarto del ancho). Resolución 1080p. |
| Idioma de la narración | Español |
| Subtítulos | `subtitulos_es.srt` y `subtitulos_en.srt` (mismos tiempos, texto traducido cue a cue) |

> **Borrador de subtítulos.** Los tiempos de los `.srt` se calcularon a 2,5 palabras por segundo, sin haber grabado. **Hay que resincronizarlos después de grabar** (por ejemplo en YouTube Studio, Subtitle Edit o el editor de video): se conserva el texto y se ajustan los tiempos a la voz real. El inglés comparte los mismos cues que el español, así que basta ajustar un archivo y copiar los tiempos al otro. Revisar a mano ambos textos; no publicar una pista automática sin corregir.

## Objetivo

Presentar la teoría y el hardware del módulo cuántico: del bit al qubit, superposición, entrelazamiento y el estado de Bell, las compuertas H, CNOT y Pauli, decoherencia (T1 y T2), qubits superconductores a 10–15 mK y la arquitectura híbrida CPU + QPU. Prepara la práctica del video 16 (alainflores-T).

## Antes de grabar

1. Abrir en el navegador `docs/cuantica/teoria.md` del repositorio (se ven las fórmulas y los diagramas Mermaid): secciones 1 (bit y qubit), 6 (compuertas), 7 y 8 (entrelazamiento y derivación), 10 (decoherencia), 11 (hardware criogénico, con el diagrama de la 11.4).
1. Abrir `docs/cuantica/bloch.svg` (esfera de Bloch) y `quantum/circuit.png` (circuito H + CNOT + medición).
1. No usar el histograma de `quantum/histogram.png` más allá de mencionarlo: es la práctica del video 16 (issue #112).
1. No hay diapositivas en el repositorio todavía (issue #111): el video se graba sobre estos documentos.

## Escenas

| # | Tiempo | En pantalla / acción | Narración (literal) |
| --- | --- | --- | --- |
| 1 · Apertura | 0:00 – 0:16 | Portada con el título (o `teoria.md` en la parte superior). Expositor en la esquina inferior derecha. | Hola. En esta cápsula presentamos la teoría de la computación cuántica y el hardware que la hace posible. Hablaremos del qubit, la superposición, el entrelazamiento, las compuertas H, CNOT y Pauli, la decoherencia y la criogenia. |
| 2 · Del bit al qubit | 0:16 – 0:51 | `teoria.md`, sección 1, con la fórmula del qubit; luego `bloch.svg`. Señalar los polos \|0⟩ y \|1⟩ y un punto cualquiera de la esfera. | Un bit clásico vale 0 o 1, y leerlo no lo altera. Todo nuestro simulador, con registros, RAM y banderas, es una máquina de bits clásicos. Un qubit es un sistema de dos niveles. Su estado es alfa por cero más beta por uno, con alfa y beta números complejos, y módulo al cuadrado sumando uno. Se dibuja en la esfera de Bloch: el polo norte es cero, el polo sur es uno, y cualquier otro punto es una superposición. |
| 3 · Superposición y medición | 0:51 – 1:17 | `teoria.md`, secciones 3 y 5: el estado `\|+⟩ = (\|0⟩ + \|1⟩)/√2` y las probabilidades. | En una superposición, el qubit tiene amplitudes para cero y para uno al mismo tiempo. El módulo al cuadrado de cada amplitud es la probabilidad de medir ese valor. Medir es destructivo: el resultado es 0 o 1, y la superposición original se pierde. Un bit de nuestra RAM se lee mil veces; un qubit, no. |
| 4 · Compuertas H, Pauli y CNOT | 1:17 – 1:51 | `teoria.md`, sección 6: las matrices de X, Z, H y CNOT. Acercar a cada una al nombrarla. | Las compuertas cuánticas son operaciones unitarias: conservan las probabilidades y son reversibles. En la esfera de Bloch son rotaciones. Las compuertas de Pauli X, Y y Z son rotaciones de media vuelta. X es el NOT cuántico: cambia cero por uno. Z no cambia las probabilidades, pero invierte la fase del uno. La compuerta Hadamard, H, crea la superposición equitativa a partir de cero. Y CNOT usa dos qubits: si el de control vale uno, invierte el objetivo. |
| 5 · Entrelazamiento y el estado de Bell | 1:51 – 2:28 | Cambiar de `bloch.svg` a `quantum/circuit.png` (H en q0, CNOT de q0 a q1, medición) y luego `teoria.md`, sección 8.1: el cálculo paso a paso. | Con H en el primer qubit y un CNOT, partiendo de cero cero, obtenemos el estado de Bell: cero cero más uno uno, sobre raíz de dos. Ese estado está entrelazado: no se puede escribir como un qubit por otro. Al medir, solo salen 00 o 11, con probabilidad un medio cada uno. Nunca 01 ni 10: los dos bits siempre coinciden. Con 1024 disparos esperamos unos 512 de cada uno, con una desviación típica de 16. Lo comprobamos con Qiskit en el siguiente video. |
| 6 · Decoherencia | 2:28 – 3:08 | `teoria.md`, sección 10: T1, T2 y la ligadura T2 ≤ 2·T1. | Un qubit real no está aislado: el entorno lo perturba, y esa pérdida se llama decoherencia. T1 es el tiempo en que el uno decae a cero. T2 es el tiempo en que se pierde la fase entre cero y uno, y siempre T2 es menor o igual que dos veces T1. En qubits superconductores son decenas a cientos de microsegundos. Las compuertas duran decenas de nanosegundos, así que caben pocas operaciones antes de que el estado se degrade. Por eso en hardware real aparecen 01 y 10 con algo de ruido. |
| 7 · Hardware criogénico | 3:08 – 3:50 | `teoria.md`, sección 11: 11.1 (transmón), 11.2 (refrigerador de dilución) y el diagrama de la 11.4 (CPU anfitrión → refrigerador → QPU → histograma). | Los procesadores de IBM usan qubits superconductores, llamados transmones: un circuito con una unión de Josephson. Se controlan con pulsos de microondas de unos pocos gigahercios. Un cuanto a 5 gigahercios equivale a unos 240 milikelvin. Para que el qubit esté en su estado fundamental, hay que enfriar muy por debajo: de 10 a 15 milikelvin, en un refrigerador de dilución. Una QPU no es una máquina Von Neumann. La arquitectura es híbrida: una CPU clásica compila el circuito, manda los pulsos y recoge las mediciones. La QPU no reemplaza a la CPU: la CPU dirige a la QPU. |
| 8 · Cierre | 3:50 – 4:07 | `teoria.md` (índice) o diapositiva resumen. Expositor en la esquina. | En resumen: el qubit usa amplitudes, H y CNOT crean entrelazamiento, la decoherencia limita el tiempo útil, y la criogenia mantiene al chip cerca del cero absoluto. En el siguiente video lo llevamos a un script de Qiskit. Gracias por ver. |

Total estimado: **4:07**. Las pausas dentro de cada escena son tiempo de pantalla sin narración; el narrador puede hablar un poco más rápido o más lento mientras no pase de 5:00.

## Verificación del contenido

- `docs/cuantica/teoria.md`: sección 1 (qubit, normalización, medición destructiva), 5–6 (compuertas unitarias; X, Y, Z rotan π; Z cambia la fase relativa; H crea la superposición equitativa; CNOT), 7–8 (|Φ⁺⟩ = (|00⟩ + |11⟩)/√2, derivación con H y CNOT), 9 (512 esperados, desviación típica √(1024·½·½) = 16), 10 (T1, T2 ≤ 2·T1, decenas a cientos de µs, compuertas de decenas de ns), 11 (transmón, 4–6 GHz, ħω/k_B ≈ 240 mK a 5 GHz, 10–15 mK, arquitectura híbrida 11.4).
- Los valores de coherencia y calibración dependen del chip y del día (lo dice la sección 10); en el video se dicen como órdenes de magnitud, no como constantes.
- El resultado real del script (521 en `00`, 503 en `11`) es de la práctica (video 16, issue #112, `quantum/README.md`); en este video solo se anuncia lo esperado.
- Reproducir lo esperado: `python3 quantum/bell_phi_plus.py` (Qiskit; ver `quantum/README.md`).
