# Video 16 · Qiskit en práctica: el estado de Bell |Φ⁺⟩, AerSimulator e histograma

> **Borrador para grabar.** El guion y los subtítulos los preparó el equipo con base en el código y los docs reales de `main`. Los tiempos son **estimados** (~2,5 palabras por segundo más pausas de acción). **Los subtítulos `.srt` son un borrador generado desde la narración y hay que resincronizarlos después de grabar** (por ejemplo, con el editor de subtítulos de YouTube o Aegisub), y revisar el inglés.

| Dato | Valor |
| --- | --- |
| Par | 8 · Práctica |
| Responsable | alainflores-T |
| Issue | #107 (G3), sub-issue #124 |
| Duración objetivo | 4:00–4:40 (límite de la rúbrica: 5:00) |
| Duración estimada de este guion | **4:18** (375 palabras de narración ≈ 2:30, más pausas de acción) |
| Idioma | Narración en español. Subtítulos CC en español (`subtitulos_es.srt`) y en inglés (`subtitulos_en.srt`) |

## Objetivo

Ejecutar `quantum/bell_phi_plus.py` en un entorno virtual, explicar el circuito (H + CNOT), el statevector, la simulación de 1024 disparos con semilla 42 en `AerSimulator` y leer el histograma: `00` = 521, `11` = 503, `01` = `10` = 0.

## Expositor en pantalla

El expositor **debe verse en una esquina** (recuadro de cámara en la esquina inferior derecha) durante todo el video, sin tapar la zona de la hoja, la terminal o el tablero que se está explicando.

## Antes de grabar

1. Terminal (fuente grande, ≥ 18 pt) con el repositorio clonado y en la rama `main` o `develop` actualizada: `git clone https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00.git && cd Proyecto-SimuladorCPU-I00/quantum`. Python 3.10 o superior (verificado con 3.13).
2. Editor (VS Code o similar) con `quantum/bell_phi_plus.py` abierto con numeración de líneas; imágenes `quantum/circuit.png` y `quantum/histogram.png` listas para abrir.
3. **Para no esperar la instalación en cámara**, ejecutar antes `python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt`, y en cámara mostrar el contenido de `requirements.txt` y teclear solo `source .venv/bin/activate` (o grabar la instalación y acelerarla en edición).
4. Al ejecutar el script sin `--outdir` se reescriben `circuit.png` y `histogram.png` de la carpeta `quantum/`. Con la semilla 42 deben salir los mismos conteos; si `git status` muestra los PNG modificados, no se versionan (`git restore quantum/*.png`).
5. Cámara del expositor en la **esquina inferior derecha**, sin tapar la salida de la terminal.

## Escenas

| # | Tiempo | Escena | Qué se ve en pantalla |
| ---: | --- | --- | --- |
| 1 | 0:00–0:19 | Introducción | Título a pantalla completa 3 s; luego la carpeta `quantum/` en el editor. Expositor en la esquina. |
| 2 | 0:19–0:52 | Entorno virtual y dependencias | Terminal en `quantum/`. Mostrar `cat requirements.txt` (qiskit 1.4.6, qiskit-aer 0.18.4, matplotlib 3.11.2, pylatexenc 2.11, pytest 9.2.0). Teclear: `python3 -m venv .venv`, `source .venv/bin/activate` (en Windows: `.venv\Scripts\activate`), `pip install -r requirements.txt` (acelerar en edición). |
| 3 | 0:52–1:35 | El circuito en el código | Editor: `bell_phi_plus.py`, función `build_bell_circuit` (líneas 63 a 82). Señalar `QuantumCircuit(2, 2…)` (línea 71), `qc.h(0)` (73), `qc.cx(0, 1)` (76) y `qc.measure([0, 1], [0, 1])` (81). |
| 4 | 1:35–2:06 | Statevector y AerSimulator | Editor: `statevector_before_measure` y `verify_statevector` (líneas 85 a 96); luego `run_simulation` (líneas 99 a 119): señalar `AerSimulator()` (113), `"shots": shots` y `seed_simulator` (114 a 116) y `simulador.run(...)` (117). Mostrar las constantes `DEFAULT_SHOTS = 1024` y `DEFAULT_SEED = 42` (46 y 49). |
| 5 | 2:06–2:52 | Ejecutar y leer la salida | Terminal: `python bell_phi_plus.py`. Salida verificada (Qiskit 1.4.6, qiskit-aer 0.18.4):<br>   `verified / verificado: (\|00⟩ + \|11⟩)/√2`<br>   `counts / conteos: {'00': 521, '01': 0, '10': 0, '11': 503}`<br>   `P(00) = 521/1024 = 50.88%`, `P(11) = 503/1024 = 49.12%`, `P(01) = P(10) = 0.00%`<br>   `statistical error … ≈ ±1.6%` y `seed / semilla: 42`. Luego el dibujo ASCII del circuito. Resaltar con el cursor los cuatro conteos. |
| 6 | 2:52–3:18 | Circuito e histograma | Abrir `quantum/circuit.png` (H en q0, barrera, CNOT, barrera, medidas) y `quantum/histogram.png` (dos barras casi iguales en `00` y `11`, título «\|Φ⁺⟩ — 1024 shots / disparos»). |
| 7 | 3:18–3:54 | Pruebas y corrida sin semilla | Terminal: `pytest test_bell_phi_plus.py` → `4 passed` (hay avisos de dependencias; ignorarlos). Luego `python bell_phi_plus.py --no-seed --outdir /tmp/qout` dos veces: los conteos de `00` y `11` cambian, `01` y `10` siguen en 0 (en las pruebas de este guion salieron 541/483 y 492/532). |
| 8 | 3:54–4:18 | Cierre | Histograma a pantalla casi completa. |

## Narración literal

### Escena 1 · Introducción (0:00–0:19)

> Pasamos de la teoría cuántica a la práctica. Con Qiskit armamos el estado de Bell, simulamos 1024 mediciones y leemos el histograma. Todo el código está en la carpeta quantum del repositorio.

### Escena 2 · Entorno virtual y dependencias (0:19–0:52)

> Abrimos la terminal en la carpeta quantum. Creamos un entorno virtual, lo activamos e instalamos las versiones fijadas en requirements.txt: Qiskit 1.4.6, qiskit-aer 0.18.4 y matplotlib. Así todos obtenemos el mismo resultado.

### Escena 3 · El circuito en el código (0:52–1:35)

> Abrimos bell_phi_plus.py. La función build_bell_circuit crea un circuito de dos cúbits y dos bits clásicos. Una compuerta Hadamard en el cúbit 0 lo pone en superposición. Después, un CNOT con control en el cúbit 0 y objetivo en el cúbit 1 los entrelaza. El resultado es el estado de Bell phi más: cero cero más uno uno, sobre raíz de dos. Las barreras solo ordenan el dibujo, y al final measure mide los dos cúbits.

### Escena 4 · Statevector y AerSimulator (1:35–2:06)

> Antes de medir, el script calcula el statevector y comprueba que sea exactamente cero coma siete cero siete en 00 y en 11, y cero en los demás. Si no, termina con error. Después run_simulation usa AerSimulator con 1024 disparos y la semilla 42 en seed_simulator, para que el resultado se pueda repetir.

### Escena 5 · Ejecutar y leer la salida (2:06–2:52)

> Ejecutamos python bell_phi_plus.py. El statevector sale verificado. Los conteos: 00 salió 521 veces, 11 salió 503, y 01 y 10 salieron cero. Eso es 50,88 por ciento y 49,12 por ciento, dentro del error estadístico de más o menos 1,6 por ciento. Cada medición da 00 o 11, nunca 01 ni 10. Eso es el entrelazamiento: al medir un cúbit, ya conoces el otro.

### Escena 6 · Circuito e histograma (2:52–3:18)

> El script guarda dos imágenes. El circuito muestra la H, el CNOT y las mediciones. El histograma muestra dos barras casi iguales, en 00 y en 11, y nada en 01 ni en 10.

### Escena 7 · Pruebas y corrida sin semilla (3:18–3:54)

> Corremos pytest: pasan las cuatro pruebas. Verifican, por ejemplo, que 01 y 10 valen cero y que 00 y 11 caen alrededor de 512. Y si ejecutamos con no-seed, los números cambian en cada corrida, pero en el simulador ideal 01 y 10 siguen en cero.

### Escena 8 · Cierre (3:54–4:18)

> En resumen: una Hadamard y un CNOT crean el estado de Bell, AerSimulator lo mide 1024 veces, y el histograma muestra solo 00 y 11. En un computador cuántico real, el ruido podría hacer aparecer algunos 01 y 10.

## Cómo se verificó

- Entorno nuevo con Python 3.13.5 y `pip install -r quantum/requirements.txt` (qiskit 1.4.6, qiskit-aer 0.18.4, matplotlib 3.11.2, pylatexenc 2.11, pytest 9.2.0).
- `python bell_phi_plus.py --outdir /tmp/qout` imprimió: statevector verificado, `counts / conteos: {'00': 521, '01': 0, '10': 0, '11': 503}`, P(00) 50.88 %, P(11) 49.12 %, error ≈ ±1.6 %, semilla 42, y el dibujo ASCII del circuito.
- `pytest test_bell_phi_plus.py`: 4 passed (18 avisos de dependencias).
- `--no-seed` ejecutado dos veces: `{'00': 541, '11': 483}` y `{'00': 492, '11': 532}`, con `01` y `10` en 0.
- Números de línea de `bell_phi_plus.py` tomados del archivo de `develop` (8ea17ea). Si el archivo cambia, revisar las líneas indicadas.

## Subtítulos

- `subtitulos_es.srt` (34 bloques) y `subtitulos_en.srt` (34 bloques): generados desde la narración, máximo 2 líneas de 42 caracteres por bloque. El inglés es la traducción de la misma narración y usa los mismos tiempos.
- Son un **borrador con tiempos estimados**: después de grabar, ajustar el inicio y el fin de cada bloque al audio real y comprobar que ningún bloque pase de unos 7 s ni de ~20 caracteres por segundo.
- Al subir el video, cargar las dos pistas como subtítulos (CC) en español e inglés.
