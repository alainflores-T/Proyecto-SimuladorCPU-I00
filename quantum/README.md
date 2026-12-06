# Módulo cuántico: estado de Bell |\Phi⁺⟩

[Español](README.md) | [English](README_EN.md)

Script práctico de Qiskit que pide la rúbrica del examen final SIS-131 (**G5**, módulo cuántico grupal, e **I5**, defensa individual). Construye el estado de Bell

$$|\Phi^+\rangle = \frac{|00\rangle + |11\rangle}{\sqrt{2}}$$

con una compuerta Hadamard y un CNOT, verifica el *statevector* antes de medir y lo simula **1024 disparos (shots)** en `AerSimulator`.

La teoría (cúbit, esfera de Bloch, compuertas y estados de Bell) está en [docs/cuantica/teoria.md](../docs/cuantica/teoria.md) (issue #109, puede llegar en otro PR).

## Circuito

![Circuito |Φ⁺⟩: H en q0, barrera, CNOT de q0 a q1, barrera y medición](circuit.png)

```
     ┌───┐ ░       ░ ┌─┐
q_0: ┤ H ├─░───■───░─┤M├───
     └───┘ ░ ┌─┴─┐ ░ └╥┘┌─┐
q_1: ──────░─┤ X ├─░──╫─┤M├
           ░ └───┘ ░  ║ └╥┘
c: 2/═════════════════╩══╩═
                      0  1
```

1. Los dos cúbits empiezan en `|0⟩`, o sea el estado `|00⟩`.
2. `H` en `q0` crea la superposición `(|00⟩ + |01⟩)/√2`.
3. `CNOT` con control `q0` y objetivo `q1` entrelaza: si `q0` es 1, se invierte `q1`. El estado queda `(|00⟩ + |11⟩)/√2 = |Φ⁺⟩`.
4. Las barreras no cambian el estado; solo organizan el dibujo.
5. Al medir, cada disparo colapsa a `|00⟩` o a `|11⟩` con probabilidad 1/2. `|01⟩` y `|10⟩` tienen amplitud 0, así que no aparecen.

El script comprueba, con `Statevector`, que el estado *antes* de medir es exactamente `(|00⟩ + |11⟩)/√2`.

## Cómo instalar y ejecutar

Hace falta Python 3.10 o superior.

```bash
cd quantum
python3 -m venv .venv
source .venv/bin/activate   # en Windows: .venv\Scripts\activate
pip install -r requirements.txt
python bell_phi_plus.py
```

Por defecto usa **1024 shots** (el número de la rúbrica, no un valor oculto) y la semilla `42`, para que el histograma versionado sea reproducible. Opciones:

```bash
python bell_phi_plus.py --shots 1024 --seed 42
python bell_phi_plus.py --no-seed          # muestreo aleatorio
pytest test_bell_phi_plus.py
```

El script imprime los conteos, verifica el statevector y escribe `histogram.png` y `circuit.png` en esta carpeta. Hay un cuaderno opcional ya ejecutado en [bell_phi_plus.ipynb](bell_phi_plus.ipynb).

## Resultado de la corrida versionada

Ejecutado en este repositorio con Qiskit 1.4.6, qiskit-aer 0.18.4, **1024 shots** y `seed_simulator=42`:

| Estado | Conteos | Probabilidad empírica |
|--------|--------:|----------------------:|
| `00`   | 521     | 50.88%                |
| `11`   | 503     | 49.12%                |
| `01`   | 0       | 0.00%                 |
| `10`   | 0       | 0.00%                 |

![Histograma de 1024 disparos: 521 en 00, 503 en 11, 0 en 01 y 10](histogram.png)

**Por qué solo salen `00` y `11`.** El estado está entrelazado: no hay amplitud en `|01⟩` ni en `|10⟩`. Medir un cúbit determina el otro: si el primero es 0, el segundo también es 0; si es 1, el segundo es 1. En un simulador ideal (sin ruido), `01` y `10` son exactamente 0 con cualquier semilla.

**Por qué no es 512 y 512 exactamente.** La simulación es estadística: cada disparo es una muestra de Bernoulli con \(p = 1/2\). Con \(N = 1024\), el error típico es

$$\sigma = \sqrt{N p (1-p)} = \sqrt{256} = 16 \text{ disparos} \approx \pm 1.6\%.$$

521 y 503 quedan a menos de un \(\sigma\) de 512 (el 50% teórico), que es lo esperado.

## Pruebas

`pytest test_bell_phi_plus.py` comprueba que el statevector es `|Φ⁺⟩`, que el circuito tiene H, CNOT, barreras y medición, que el valor por defecto es 1024 shots, que `01` y `10` valen 0 y que `00` y `11` caen en \(512 \pm 60\).

## Archivos

- [bell_phi_plus.py](bell_phi_plus.py) — script principal (comentarios en español e inglés).
- [bell_phi_plus.ipynb](bell_phi_plus.ipynb) — cuaderno ejecutado, mismo circuito.
- [requirements.txt](requirements.txt) — versiones fijadas de Qiskit, Aer, matplotlib y pytest.
- [test_bell_phi_plus.py](test_bell_phi_plus.py) — pruebas.
- [histogram.png](histogram.png) — histograma de esta corrida (521 / 503 / 0 / 0).
- [circuit.png](circuit.png) — dibujo del circuito.
