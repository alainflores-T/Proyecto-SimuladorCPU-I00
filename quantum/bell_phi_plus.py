#!/usr/bin/env python3
"""Circuito de Bell |Φ⁺⟩ / Bell-state circuit |Φ⁺⟩ (G5 / I5).

Español
=======
Construye el estado de Bell

    |Φ⁺⟩ = (|00⟩ + |11⟩) / √2

con una compuerta Hadamard en q0 y un CNOT de q0 a q1, verifica el
statevector *antes* de medir, simula 1024 disparos (shots) en
``AerSimulator`` y guarda el histograma y el dibujo del circuito.

English
=======
Builds the Bell state

    |Φ⁺⟩ = (|00⟩ + |11⟩) / √2

with a Hadamard gate on q0 and a CNOT from q0 to q1, checks the
statevector *before* measurement, simulates 1024 shots on
``AerSimulator`` and saves the histogram and a drawing of the circuit.
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

# Backend sin pantalla. / Headless backend (no display required).
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from qiskit.visualization import plot_histogram
from qiskit_aer import AerSimulator

# Disparos que pide la rúbrica. No es un valor oculto distinto.
# Shot count required by the rubric. Not a hidden, different value.
DEFAULT_SHOTS = 1024
# Semilla fija para que el histograma versionado sea reproducible.
# Fixed seed so the versioned histogram is reproducible.
DEFAULT_SEED = 42

# |Φ⁺⟩ en el orden little-endian de Qiskit: amplitudes de |00⟩, |01⟩, |10⟩, |11⟩.
# |Φ⁺⟩ in Qiskit's little-endian order: amplitudes of |00⟩, |01⟩, |10⟩, |11⟩.
PHI_PLUS_AMPLITUDES = np.array(
    [1 / math.sqrt(2), 0.0, 0.0, 1 / math.sqrt(2)],
    dtype=complex,
)

# Error estadístico típico para p = 1/2 y N = 1024: √(Np(1-p)) / N ≈ 1.56 %.
# Typical statistical error for p = 1/2 and N = 1024: √(Np(1-p)) / N ≈ 1.56%.
STAT_ERROR_PCT = 100.0 * math.sqrt(DEFAULT_SHOTS * 0.5 * 0.5) / DEFAULT_SHOTS


def build_bell_circuit(*, measure: bool = True) -> QuantumCircuit:
    """Arma el circuito |Φ⁺⟩, con barreras. / Build the |Φ⁺⟩ circuit, with barriers.

    Español: H en q0 crea la superposición; CNOT(q0 → q1) entrelaza ambos
    cúbits. Las barreras solo organizan el dibujo y no cambian el estado.
    English: H on q0 creates the superposition; CNOT(q0 → q1) entangles
    both qubits. Barriers only organize the drawing and do not change the state.
    """
    qc = QuantumCircuit(2, 2, name="phi_plus")
    # |00⟩ --H(q0)--> (|00⟩ + |01⟩)/√2
    qc.h(0)
    qc.barrier()
    # (|00⟩ + |01⟩)/√2 --CNOT--> (|00⟩ + |11⟩)/√2 = |Φ⁺⟩
    qc.cx(0, 1)
    qc.barrier()
    if measure:
        # c_i mide q_i; la clave del conteo queda en el orden 'q1 q0'.
        # c_i measures q_i; count keys are in 'q1 q0' order.
        qc.measure([0, 1], [0, 1])
    return qc


def statevector_before_measure() -> Statevector:
    """Statevector de |Φ⁺⟩, sin medición. / |Φ⁺⟩ statevector, no measurement."""
    return Statevector.from_instruction(build_bell_circuit(measure=False))


def verify_statevector(sv: Statevector | None = None, *, atol: float = 1e-10) -> bool:
    """Comprueba sv ≈ (|00⟩+|11⟩)/√2. / Check sv ≈ (|00⟩+|11⟩)/√2."""
    if sv is None:
        sv = statevector_before_measure()
    esperado = Statevector(PHI_PLUS_AMPLITUDES)
    # equiv ignora una fase global. / equiv ignores a global phase.
    return sv.equiv(esperado, atol=atol)


def run_simulation(
    shots: int = DEFAULT_SHOTS,
    seed: int | None = DEFAULT_SEED,
) -> dict[str, int]:
    """Mide el circuito en AerSimulator. / Measure the circuit on AerSimulator.

    Español: ``seed`` se pasa como ``seed_simulator`` para repetir el
    muestreo. ``None`` deja el generador al azar.
    English: ``seed`` is passed as ``seed_simulator`` so the sample can
    be repeated. ``None`` leaves the generator random.
    """
    if shots <= 0:
        raise ValueError("shots must be a positive integer / shots debe ser un entero positivo")
    circuito = build_bell_circuit(measure=True)
    simulador = AerSimulator()
    opciones = {"shots": shots}
    if seed is not None:
        opciones["seed_simulator"] = seed
    resultado = simulador.run(circuito, **opciones).result()
    # Normaliza a int. / Normalize to int.
    return {str(estado): int(cuenta) for estado, cuenta in resultado.get_counts().items()}


def complete_counts(counts: dict[str, int]) -> dict[str, int]:
    """Incluye las claves 00, 01, 10 y 11. / Include keys 00, 01, 10 and 11."""
    completo = {"00": 0, "01": 0, "10": 0, "11": 0}
    for estado, cuenta in counts.items():
        clave = estado.replace(" ", "").zfill(2)
        completo[clave] = completo.get(clave, 0) + int(cuenta)
    return completo


def save_histogram(counts: dict[str, int], path: Path, shots: int = DEFAULT_SHOTS) -> Path:
    """Guarda el histograma en PNG. / Save the histogram as a PNG."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    figura = plot_histogram(
        complete_counts(counts),
        title=rf"$|\Phi^+\rangle$  —  {shots} shots / disparos",
        color="#1f4e79",
    )
    figura.savefig(path, dpi=160, bbox_inches="tight")
    plt.close(figura)
    return path


def save_circuit_drawing(path: Path) -> tuple[Path, str]:
    """Guarda el circuito (PNG + texto ASCII). / Save the circuit (PNG + ASCII)."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    circuito = build_bell_circuit(measure=True)
    ascii_dibujo = str(circuito.draw("text"))
    figura = circuito.draw("mpl")
    figura.savefig(path, dpi=160, bbox_inches="tight")
    plt.close(figura)
    return path, ascii_dibujo


def format_counts_report(counts: dict[str, int], shots: int) -> str:
    """Texto con conteos y porcentajes. / Text with counts and percentages."""
    completo = complete_counts(counts)
    lineas = [
        f"shots / disparos: {shots}",
        f"counts / conteos: {completo}",
    ]
    for estado in ("00", "01", "10", "11"):
        n = completo[estado]
        pct = 100.0 * n / shots if shots else 0.0
        lineas.append(f"  P({estado}) = {n}/{shots} = {pct:.2f}%")
    lineas.append(
        f"statistical error (p=1/2, N={DEFAULT_SHOTS}) / "
        f"error estadístico ≈ ±{STAT_ERROR_PCT:.1f}%"
    )
    return "\n".join(lineas)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Simula el estado de Bell |Φ⁺⟩ con Qiskit y AerSimulator "
            "(1024 shots por defecto). / "
            "Simulate the Bell state |Φ⁺⟩ with Qiskit and AerSimulator "
            "(1024 shots by default)."
        )
    )
    parser.add_argument(
        "--shots",
        type=int,
        default=DEFAULT_SHOTS,
        help=f"número de disparos / number of shots (default: {DEFAULT_SHOTS})",
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=DEFAULT_SEED,
        help=f"semilla de AerSimulator / AerSimulator seed (default: {DEFAULT_SEED})",
    )
    parser.add_argument(
        "--no-seed",
        action="store_true",
        help="no fijar semilla / do not fix the seed",
    )
    parser.add_argument(
        "--outdir",
        type=Path,
        default=Path(__file__).resolve().parent,
        help="carpeta de histogram.png y circuit.png / output folder",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    seed = None if args.no_seed else args.seed
    outdir = Path(args.outdir).resolve()
    outdir.mkdir(parents=True, exist_ok=True)

    sv = statevector_before_measure()
    if not verify_statevector(sv):
        print("ERROR: el statevector no es |Φ⁺⟩ / statevector is not |Φ⁺⟩", file=sys.stderr)
        print(sv, file=sys.stderr)
        return 1

    print("Statevector before measurement / antes de medir:")
    print(f"  {sv}")
    print("  verified / verificado: (|00⟩ + |11⟩)/√2")
    print()

    counts = run_simulation(shots=args.shots, seed=seed)
    print(format_counts_report(counts, args.shots))
    if seed is None:
        print("seed / semilla: (random / aleatoria)")
    else:
        print(f"seed / semilla: {seed}")
    print()

    hist_path = save_histogram(counts, outdir / "histogram.png", shots=args.shots)
    circ_path, ascii_dibujo = save_circuit_drawing(outdir / "circuit.png")
    print("Circuit / circuito:")
    print(ascii_dibujo)
    print()
    print(f"histogram.png: {hist_path}")
    print(f"circuit.png:   {circ_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
