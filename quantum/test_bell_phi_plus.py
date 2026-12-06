"""Pruebas del circuito |Φ⁺⟩ / Tests for the |Φ⁺⟩ circuit."""

from __future__ import annotations

import math

import numpy as np

from bell_phi_plus import (
    DEFAULT_SHOTS,
    DEFAULT_SEED,
    build_bell_circuit,
    complete_counts,
    run_simulation,
    statevector_before_measure,
    verify_statevector,
)

# Margen pedido: 00 y 11 caen en 512 ± 60.
# Requested window: 00 and 11 fall in 512 ± 60.
COUNT_CENTER = 512
COUNT_TOLERANCE = 60


def test_statevector_is_phi_plus() -> None:
    """El estado antes de medir es (|00⟩+|11⟩)/√2. / Pre-measure state is (|00⟩+|11⟩)/√2."""
    sv = statevector_before_measure()
    assert verify_statevector(sv)
    esperado = np.array([1 / math.sqrt(2), 0.0, 0.0, 1 / math.sqrt(2)], dtype=complex)
    assert np.allclose(sv.data, esperado, atol=1e-10)


def test_circuit_has_h_cnot_barriers_and_measure() -> None:
    """H, CNOT, barreras y medición están en el circuito. / H, CNOT, barriers and measure are present."""
    qc = build_bell_circuit(measure=True)
    nombres = [instr.operation.name for instr in qc.data]
    assert nombres.count("h") == 1
    assert nombres.count("cx") == 1
    assert nombres.count("barrier") == 2
    assert nombres.count("measure") == 2
    # Orden: H, barrera, CNOT, barrera, medidas.
    # Order: H, barrier, CNOT, barrier, measurements.
    assert nombres[0] == "h"
    assert nombres[1] == "barrier"
    assert nombres[2] == "cx"
    assert nombres[3] == "barrier"


def test_default_shots_is_1024() -> None:
    """La rúbrica pide 1024 disparos. / The rubric asks for 1024 shots."""
    assert DEFAULT_SHOTS == 1024


def test_counts_only_00_and_11_within_tolerance() -> None:
    """01 y 10 valen 0; 00 y 11 están en 512±60. / 01 and 10 are 0; 00 and 11 are in 512±60."""
    crudo = run_simulation(shots=DEFAULT_SHOTS, seed=DEFAULT_SEED)
    counts = complete_counts(crudo)
    assert counts["01"] == 0
    assert counts["10"] == 0
    assert abs(counts["00"] - COUNT_CENTER) <= COUNT_TOLERANCE
    assert abs(counts["11"] - COUNT_CENTER) <= COUNT_TOLERANCE
    assert counts["00"] + counts["11"] == DEFAULT_SHOTS
