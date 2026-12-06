# Quantum module: Bell state |\Phi⁺⟩

[Español](README.md) | [English](README_EN.md)

Practical Qiskit script required by the SIS-131 final-exam rubric (**G5**, group quantum module, and **I5**, individual defense). It builds the Bell state

$$|\Phi^+\rangle = \frac{|00\rangle + |11\rangle}{\sqrt{2}}$$

with a Hadamard gate and a CNOT, checks the statevector before measuring, and simulates **1024 shots** on `AerSimulator`.

The theory (qubit, Bloch sphere, gates and Bell states) lives in [docs/cuantica/teoria.md](../docs/cuantica/teoria.md) (issue #109; it may arrive in another PR).

## Circuit

![|Φ⁺⟩ circuit: H on q0, barrier, CNOT from q0 to q1, barrier and measurement](circuit.png)

```
     ┌───┐ ░       ░ ┌─┐
q_0: ┤ H ├─░───■───░─┤M├───
     └───┘ ░ ┌─┴─┐ ░ └╥┘┌─┐
q_1: ──────░─┤ X ├─░──╫─┤M├
           ░ └───┘ ░  ║ └╥┘
c: 2/═════════════════╩══╩═
                      0  1
```

1. Both qubits start in `|0⟩`, i.e. the state `|00⟩`.
2. `H` on `q0` creates the superposition `(|00⟩ + |01⟩)/√2`.
3. A `CNOT` with control `q0` and target `q1` entangles them: if `q0` is 1, `q1` is flipped. The state becomes `(|00⟩ + |11⟩)/√2 = |Φ⁺⟩`.
4. Barriers do not change the state; they only organize the drawing.
5. On measurement, each shot collapses to `|00⟩` or `|11⟩` with probability 1/2. `|01⟩` and `|10⟩` have amplitude 0, so they never appear.

The script uses `Statevector` to check that the state *before* measurement is exactly `(|00⟩ + |11⟩)/√2`.

## Install and run

Python 3.10 or newer is required.

```bash
cd quantum
python3 -m venv .venv
source .venv/bin/activate   # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
python bell_phi_plus.py
```

By default it uses **1024 shots** (the number in the rubric, not a hidden value) and seed `42`, so the versioned histogram is reproducible. Options:

```bash
python bell_phi_plus.py --shots 1024 --seed 42
python bell_phi_plus.py --no-seed          # random sample
pytest test_bell_phi_plus.py
```

The script prints the counts, verifies the statevector and writes `histogram.png` and `circuit.png` in this folder. An optional executed notebook is in [bell_phi_plus.ipynb](bell_phi_plus.ipynb).

## Result of the versioned run

Run in this repository with Qiskit 1.4.6, qiskit-aer 0.18.4, **1024 shots** and `seed_simulator=42`:

| State | Counts | Empirical probability |
|-------|-------:|----------------------:|
| `00`  | 521    | 50.88%                |
| `11`  | 503    | 49.12%                |
| `01`  | 0      | 0.00%                 |
| `10`  | 0      | 0.00%                 |

![Histogram of 1024 shots: 521 in 00, 503 in 11, 0 in 01 and 10](histogram.png)

**Why only `00` and `11` appear.** The state is entangled: there is no amplitude on `|01⟩` or `|10⟩`. Measuring one qubit determines the other: if the first is 0, the second is 0; if it is 1, the second is 1. On an ideal simulator (no noise), `01` and `10` are exactly 0 for any seed.

**Why the counts are not exactly 512 and 512.** The simulation is statistical: each shot is a Bernoulli sample with \(p = 1/2\). With \(N = 1024\), the typical error is

$$\sigma = \sqrt{N p (1-p)} = \sqrt{256} = 16 \text{ shots} \approx \pm 1.6\%.$$

521 and 503 sit well within one \(\sigma\) of 512 (the theoretical 50%), which is what we expect.

## Tests

`pytest test_bell_phi_plus.py` checks that the statevector is `|Φ⁺⟩`, that the circuit contains H, CNOT, barriers and measurement, that the default is 1024 shots, that `01` and `10` are 0, and that `00` and `11` fall in \(512 \pm 60\).

## Files

- [bell_phi_plus.py](bell_phi_plus.py) — main script (comments in Spanish and English).
- [bell_phi_plus.ipynb](bell_phi_plus.ipynb) — executed notebook, same circuit.
- [requirements.txt](requirements.txt) — pinned versions of Qiskit, Aer, matplotlib and pytest.
- [test_bell_phi_plus.py](test_bell_phi_plus.py) — tests.
- [histogram.png](histogram.png) — histogram from this run (521 / 503 / 0 / 0).
- [circuit.png](circuit.png) — circuit drawing.
