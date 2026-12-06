# Quantum computing theory (G5)

[Español](teoria.md) | [English](teoria_EN.md)

Back to the [README](../../README_EN.md).

This document covers the theory and hardware part of the **group quantum module (G5, 10 pts)** of the Computer Architecture (SIS-131) final exam. It is also the basis for the individual defense of the module (**I5, 5 pts**).

The Qiskit script that prepares the Bell state \(|\Phi^+\rangle\), measures it 1024 times and plots the histogram is a separate deliverable, assigned to alainflores-T ([issue #112](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/112)). When it lands in the repository, it will live under `quantum/` or `src/cuantica/`. **This document does not implement that script**; it only states the theory the experiment must confirm and points to the intended location.

## Contents

1. [Classical bit versus qubit](#1-classical-bit-versus-qubit)
2. [Dirac notation](#2-dirac-notation)
3. [Superposition](#3-superposition)
4. [The Bloch sphere](#4-the-bloch-sphere)
5. [Measurement and probabilities](#5-measurement-and-probabilities)
6. [Unitary gates](#6-unitary-gates)
7. [Entanglement and the Bell states](#7-entanglement-and-the-bell-states)
8. [Derivation of \(|\Phi^+\rangle\) from H and CNOT](#8-derivation-of-φ-from-h-and-cnot)
9. [Expected histogram for 1024 shots](#9-expected-histogram-for-1024-shots)
10. [Noise and decoherence](#10-noise-and-decoherence)
11. [Cryogenic hardware](#11-cryogenic-hardware)
12. [Link to the Qiskit script](#12-link-to-the-qiskit-script)
13. [Defense question bank](#13-defense-question-bank)
14. [Bibliography](#14-bibliography)

## 1. Classical bit versus qubit

A **classical bit** is a digit in the set \(\{0, 1\}\). At any instant it holds one of those two values, and reading it does not change it. The simulator built in this course (registers AX–DX, RAM, flags) is, from end to end, a machine of classical bits.

A **qubit** (quantum bit) is a two-level system whose pure state is a unit vector in a two-dimensional Hilbert space. In the computational basis \(\{|0\rangle, |1\rangle\}\) it is written

$$
|\psi\rangle = \alpha|0\rangle + \beta|1\rangle, \qquad \alpha, \beta \in \mathbb{C}, \qquad |\alpha|^2 + |\beta|^2 = 1.
$$

The complex numbers \(\alpha\) and \(\beta\) are **amplitudes**. The normalization condition is not a formal nicety: \(|\alpha|^2\) and \(|\beta|^2\) are the probabilities of obtaining 0 and 1 when measuring in that basis, and the probabilities of a complete experiment must add to 1.

The operational difference is twofold. First, the qubit may be in a **superposition** of 0 and 1, not only in one of the two values. Second, measurement is **destructive**: after a result is observed, the state is no longer the original superposition. A RAM bit in the simulator can be read as often as one likes; a qubit cannot.

## 2. Dirac notation

Dirac notation, used throughout this document and in Nielsen and Chuang (2010), compresses the linear algebra of quantum mechanics.

- A **ket** \(|\psi\rangle\) is a column vector. In the computational basis,

$$
|0\rangle = \begin{pmatrix} 1 \\ 0 \end{pmatrix}, \qquad |1\rangle = \begin{pmatrix} 0 \\ 1 \end{pmatrix}, \qquad |\psi\rangle = \begin{pmatrix} \alpha \\ \beta \end{pmatrix}.
$$

- A **bra** \(\langle\psi|\) is the Hermitian adjoint (conjugate transpose) of the ket: \(\langle\psi| = |\psi\rangle^\dagger = (\alpha^*,\ \beta^*)\).
- The **inner product** \(\langle\phi|\psi\rangle\) is a scalar. In particular, \(\langle 0|0\rangle = \langle 1|1\rangle = 1\) and \(\langle 0|1\rangle = 0\): the computational basis is orthonormal.
- The **outer product** \(|\psi\rangle\langle\phi|\) is an operator (a matrix). The projector onto \(|0\rangle\) is \(|0\rangle\langle 0|\).
- The **tensor product** combines systems. For two qubits the space has dimension \(2^2 = 4\), and a computational basis is

$$
|00\rangle = |0\rangle\otimes|0\rangle, \quad |01\rangle = |0\rangle\otimes|1\rangle, \quad |10\rangle = |1\rangle\otimes|0\rangle, \quad |11\rangle = |1\rangle\otimes|1\rangle.
$$

In coordinates, \(|00\rangle = (1,0,0,0)^\top\), \(|01\rangle = (0,1,0,0)^\top\), \(|10\rangle = (0,0,1,0)^\top\) and \(|11\rangle = (0,0,0,1)^\top\), in that order.

**Ordering convention.** In this document the qubit written on the **left** of the ket is qubit 0, the first factor of the tensor product. That is the usual Nielsen and Chuang convention. Qiskit uses a little-endian convention: qubit 0 is written on the **right** of the ket and is the least significant bit of the measured string. The physical circuit is the same (Hadamard on the control, CNOT onto the target); only the reading of the ket changes. We recall this in section 8, because it matters when implementing the script for [issue #112](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/112).

A global phase \(e^{i\gamma}\) is unobservable: \(|\psi\rangle\) and \(e^{i\gamma}|\psi\rangle\) yield the same probabilities and the same expectation values. A pure qubit state therefore does not have four real parameters (the two complex amplitudes), but **two**: a polar angle and an azimuthal angle. That is precisely the Bloch sphere.

## 3. Superposition

The state \(|\psi\rangle = \alpha|0\rangle + \beta|1\rangle\) is said to be in superposition when both \(\alpha\) and \(\beta\) are nonzero. The extreme cases are the basis kets: \(|0\rangle\) and \(|1\rangle\) are not superposed in that basis.

Two frequent superpositions, which sit on the equator of the Bloch sphere, are

$$
|+\rangle = \frac{|0\rangle + |1\rangle}{\sqrt{2}}, \qquad |-\rangle = \frac{|0\rangle - |1\rangle}{\sqrt{2}}.
$$

One also uses \(|{+i}\rangle = (|0\rangle + i|1\rangle)/\sqrt{2}\) and \(|{-i}\rangle = (|0\rangle - i|1\rangle)/\sqrt{2}\).

With \(n\) qubits the Hilbert space has dimension \(2^n\). A general pure state is

$$
|\Psi\rangle = \sum_{x \in \{0,1\}^n} \alpha_x |x\rangle, \qquad \sum_x |\alpha_x|^2 = 1.
$$

There are \(2^n\) complex amplitudes (subject to the norm constraint and an irrelevant global phase). That scaling is why an \(n\)-qubit quantum register is not informally «\(n\) bits that are 0 and 1 at once», but a vector in a \(2^n\)-dimensional space. For \(n = 10\) there are already 1024 amplitudes; for \(n = 50\), more than a quadrillion. Beyond a certain size the classical host cannot store that vector: that is both the interest of a real QPU and the reason why, in this course, the Bell experiment is run on a simulator (AerSimulator) with only two qubits.

Superposition does **not** mean that the qubit «is 0 and 1 at the same time» in the sense of an undetermined classical bit. It means that the state is a linear combination, and that only measurement (section 5) produces a classical bit.

## 4. The Bloch sphere

Every pure qubit state can be written, up to a global phase, as

$$
|\psi\rangle = \cos\Bigl(\frac{\theta}{2}\Bigr)|0\rangle + e^{i\varphi}\sin\Bigl(\frac{\theta}{2}\Bigr)|1\rangle,
$$

with \(\theta \in [0,\pi]\) and \(\varphi \in [0, 2\pi)\). The associated Bloch vector is the point on the unit sphere

$$
\vec{r} = \bigl(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta\bigr) \in \mathbb{R}^3, \qquad |\vec{r}| = 1.
$$

The parameterization uses \(\theta/2\) in the amplitudes so that \(\theta\) is the geometric polar angle of \(\vec{r}\): \(\theta = 0\) is the north pole \(|0\rangle\) and \(\theta = \pi\) is the south pole \(|1\rangle\).

![Bloch sphere, with a generic state \(|\psi\rangle\) and the angles \(\theta\) and \(\varphi\)](bloch.svg)

How to read the figure:

| Point | \(\theta\) | \(\varphi\) | State |
| --- | --- | --- | --- |
| North pole | \(0\) | irrelevant | \(|0\rangle\) |
| South pole | \(\pi\) | irrelevant | \(|1\rangle\) |
| \(+x\) | \(\pi/2\) | \(0\) | \(|+\rangle = (|0\rangle+|1\rangle)/\sqrt{2}\) |
| \(-x\) | \(\pi/2\) | \(\pi\) | \(|-\rangle = (|0\rangle-|1\rangle)/\sqrt{2}\) |
| \(+y\) | \(\pi/2\) | \(\pi/2\) | \(|{+i}\rangle = (|0\rangle+i|1\rangle)/\sqrt{2}\) |
| \(-y\) | \(\pi/2\) | \(3\pi/2\) | \(|{-i}\rangle = (|0\rangle-i|1\rangle)/\sqrt{2}\) |

A unitary one-qubit gate is, on the sphere, a **rotation** of \(\vec{r}\). The Pauli matrices \(X\), \(Y\) and \(Z\) rotate by an angle \(\pi\) about the axis that names them. The equator (\(\theta = \pi/2\)) collects the equal superpositions: a computational-basis measurement yields 0 or 1 with probability \(1/2\), and what distinguishes one equatorial point from another is only the **relative phase** \(\varphi\).

Mixed states (for example a qubit that has already decohered) fall **inside** the ball, with \(|\vec{r}| < 1\). The center \(\vec{r} = 0\) is the completely mixed state \(I/2\), which yields 0 or 1 with probability \(1/2\) and stores no usable phase. In the defense it is worth distinguishing the sphere (pure states) from the ball (mixed states as well).

```mermaid
flowchart TB
  N["North pole: |0⟩, θ = 0"]
  S["South pole: |1⟩, θ = π"]
  E["Equator: θ = π/2, equal superposition"]
  P["|ψ⟩ fixed by θ and φ"]
  N --- P
  P --- S
  E --- P
```

## 5. Measurement and probabilities

The **Born rule** fixes the probabilities of a computational-basis measurement:

$$
P(0) = \bigl|\langle 0|\psi\rangle\bigr|^2 = |\alpha|^2, \qquad P(1) = \bigl|\langle 1|\psi\rangle\bigr|^2 = |\beta|^2.
$$

If the outcome is 0, the state **collapses** to \(|0\rangle\); if it is 1, it collapses to \(|1\rangle\). A second, immediate measurement in the same basis returns the same bit with probability 1. That is why the measurement is called **destructive**: the superposition is lost, and with it the information about the relative phase.

On an \(n\)-qubit register there are \(2^n\) possible outcomes. For two qubits,

$$
P(xy) = \bigl|\langle xy|\Psi\rangle\bigr|^2, \qquad xy \in \{00, 01, 10, 11\}.
$$

A single measurement does not reconstruct the amplitudes. Estimating \(P(xy)\) requires **repeating** the experiment: prepare the same state, measure, record the bit-string and start again. Each repetition is a **shot**. With \(N\) independent shots, the frequency \(n_{xy}/N\) estimates \(P(xy)\) with a binomial fluctuation of standard deviation \(\sqrt{Np(1-p)}\). That is the reason for the 1024 shots required by the rubric (section 9).

Measurement is also the only bridge to the classical world: the QPU does not «print» \(\alpha\) and \(\beta\); the host receives only bits.

## 6. Unitary gates

A quantum gate is a **unitary** operator \(U\), that is \(U^\dagger U = I\). The immediate consequences are:

- it preserves the norm, so probabilities still add to 1;
- it is **reversible**: \(U^\dagger = U^{-1}\) exists, and the circuit can be undone;
- a pure state is taken to a pure state.

This is in contrast with a classical gate such as AND, which is not invertible (several input pairs produce the same output bit). The Sheets simulator in this course is reversible only in the sense that one can press Reset; the classical ALU need not be unitary.

### 6.1 Pauli-X (quantum NOT)

$$
X = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \qquad X|0\rangle = |1\rangle, \qquad X|1\rangle = |0\rangle.
$$

On the Bloch sphere it is a rotation by \(\pi\) about the \(x\) axis. It swaps the poles and leaves \(|+\rangle\) and \(|-\rangle\) fixed (up to a phase). It satisfies \(X^2 = I\) and \(X^\dagger = X\).

### 6.2 Pauli-Z (phase flip)

$$
Z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}, \qquad Z|0\rangle = |0\rangle, \qquad Z|1\rangle = -|1\rangle.
$$

It is a rotation by \(\pi\) about the \(z\) axis. It does not change computational-basis probabilities — \(P(0)\) and \(P(1)\) stay the same — but it does change the relative phase, and therefore moves points on the equator: \(Z|+\rangle = |-\rangle\) and \(Z|-\rangle = |+\rangle\). Also \(Z^2 = I\) and \(Z^\dagger = Z\).

### 6.3 Hadamard (H)

$$
H = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}.
$$

Its action on the computational basis is

$$
H|0\rangle = \frac{|0\rangle + |1\rangle}{\sqrt{2}} = |+\rangle, \qquad H|1\rangle = \frac{|0\rangle - |1\rangle}{\sqrt{2}} = |-\rangle.
$$

And, because \(H^\dagger = H\) and \(H^2 = I\), one also has \(H|+\rangle = |0\rangle\) and \(H|-\rangle = |1\rangle\). On the sphere, \(H\) is a rotation by \(\pi\) about the axis \((x+z)/\sqrt{2}\): it swaps the \(z\) axis with the \(x\) axis. It is the gate that **creates** the equal superposition from \(|0\rangle\), and therefore the first step of the Bell circuit.

### 6.4 Phase \(S\) and \(\pi/8\) \(T\)

The rubric does not strictly require them, but they are the fractional powers of \(Z\) and appear in every circuit library (including Qiskit's):

$$
S = \begin{pmatrix} 1 & 0 \\ 0 & i \end{pmatrix} = \sqrt{Z}, \qquad T = \begin{pmatrix} 1 & 0 \\ 0 & e^{i\pi/4} \end{pmatrix} = \sqrt{S}.
$$

\(S\) rotates by \(\pi/2\) about \(z\) and \(T\) rotates by \(\pi/4\). Thus \(S|+\rangle = |{+i}\rangle\). They satisfy \(S^2 = Z\), \(T^2 = S\) and \(T^4 = Z\).

### 6.5 CNOT (controlled-NOT)

CNOT is a **two**-qubit gate. The control qubit decides whether \(X\) is applied to the target: if the control is \(|0\rangle\), the target is left unchanged; if it is \(|1\rangle\), the target is flipped. In the basis \(\{|00\rangle, |01\rangle, |10\rangle, |11\rangle\}\), with the control on the left (qubit 0),

$$
\mathrm{CNOT} = \begin{pmatrix}
1 & 0 & 0 & 0 \\
0 & 1 & 0 & 0 \\
0 & 0 & 0 & 1 \\
0 & 0 & 1 & 0
\end{pmatrix}.
$$

In other words, it swaps \(|10\rangle\) and \(|11\rangle\) and leaves \(|00\rangle\) and \(|01\rangle\) fixed. It is also unitary and involutive: \(\mathrm{CNOT}^\dagger = \mathrm{CNOT}\) and \(\mathrm{CNOT}^2 = I\).

On a product state \(\lvert c\rangle\otimes\lvert t\rangle\) it does not create entanglement if the control is already \(\lvert 0\rangle\) or \(\lvert 1\rangle\). The decisive point, computed in section 8, is to apply it when the control is in superposition: the two-qubit state then **ceases to be a product**.

## 7. Entanglement and the Bell states

A two-qubit state is a **product** (or separable) state if it can be written as \(|\psi\rangle\otimes|\phi\rangle\). If it admits no such factorization, it is **entangled**. In an entangled state, the outcome of measuring one qubit is correlated with the outcome of the other, and that correlation is not explained by two independent classical coins or by a noisy product state.

The four **Bell states** form an orthonormal basis of \(\mathbb{C}^2\otimes\mathbb{C}^2\):

$$
\begin{aligned}
|\Phi^+\rangle &= \frac{|00\rangle + |11\rangle}{\sqrt{2}}, \\
|\Phi^-\rangle &= \frac{|00\rangle - |11\rangle}{\sqrt{2}}, \\
|\Psi^+\rangle &= \frac{|01\rangle + |10\rangle}{\sqrt{2}}, \\
|\Psi^-\rangle &= \frac{|01\rangle - |10\rangle}{\sqrt{2}}.
\end{aligned}
$$

The state required by the rubric is \(|\Phi^+\rangle\). To see that it is not a product, suppose \((\alpha|0\rangle+\beta|1\rangle)\otimes(\gamma|0\rangle+\delta|1\rangle) = \alpha\gamma|00\rangle + \alpha\delta|01\rangle + \beta\gamma|10\rangle + \beta\delta|11\rangle\). Matching \(|\Phi^+\rangle\) would require \(\alpha\delta = 0\), \(\beta\gamma = 0\), \(\alpha\gamma = 1/\sqrt{2}\) and \(\beta\delta = 1/\sqrt{2}\). From \(\alpha\delta = 0\) and \(\alpha\gamma \neq 0\) one gets \(\delta = 0\), but then \(\beta\delta = 0\), contradicting \(\beta\delta = 1/\sqrt{2}\). Hence \(|\Phi^+\rangle\) is entangled.

When both qubits of \(|\Phi^+\rangle\) are measured in the computational basis, only \(00\) and \(11\) can appear, each with probability \(1/2\). Never \(01\) or \(10\): the two bits always agree. That is the experimental signature of the state.

## 8. Derivation of \(|\Phi^+\rangle\) from H and CNOT

The standard circuit starts from the computational state \(|00\rangle\), applies a Hadamard to the control qubit (the left-hand one) and then a CNOT with that same control and the other qubit as target:

```
q0 (control):  |0⟩ ──── H ──── ● ────
                              │
q1 (target):   |0⟩ ─────────── ⊕ ────   →  |Φ⁺⟩
```

```mermaid
flowchart LR
  S0["|00⟩"] --> HI["H ⊗ I"]
  HI --> S1["(|00⟩ + |10⟩)/√2"]
  S1 --> CX["CNOT"]
  CX --> S2["(|00⟩ + |11⟩)/√2 = |Φ⁺⟩"]
```

### 8.1 Vector calculation, step by step

The initial state is \(|00\rangle\). Hadamard acts only on the first qubit, so the operator on the pair is \(H\otimes I\):

$$
(H\otimes I)|00\rangle = \bigl(H|0\rangle\bigr)\otimes|0\rangle = \frac{|0\rangle+|1\rangle}{\sqrt{2}}\otimes|0\rangle = \frac{|00\rangle+|10\rangle}{\sqrt{2}}.
$$

CNOT then leaves the \(|00\rangle\) term unchanged and turns \(|10\rangle\) into \(|11\rangle\):

$$
\mathrm{CNOT}\,\frac{|00\rangle+|10\rangle}{\sqrt{2}} = \frac{|00\rangle+|11\rangle}{\sqrt{2}} = |\Phi^+\rangle.
$$

### 8.2 The same calculation, in matrices

In the ordered basis \(|00\rangle, |01\rangle, |10\rangle, |11\rangle\),

$$
H\otimes I = \frac{1}{\sqrt{2}}\begin{pmatrix}
1 & 0 & 1 & 0 \\
0 & 1 & 0 & 1 \\
1 & 0 & -1 & 0 \\
0 & 1 & 0 & -1
\end{pmatrix}, \qquad
|00\rangle = \begin{pmatrix} 1 \\ 0 \\ 0 \\ 0 \end{pmatrix}.
$$

$$
(H\otimes I)|00\rangle = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 0 \\ 1 \\ 0 \end{pmatrix}.
$$

$$
\mathrm{CNOT}\,\frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 0 \\ 1 \\ 0 \end{pmatrix}
= \frac{1}{\sqrt{2}}\begin{pmatrix}
1 & 0 & 0 & 0 \\
0 & 1 & 0 & 0 \\
0 & 0 & 0 & 1 \\
0 & 0 & 1 & 0
\end{pmatrix}
\begin{pmatrix} 1 \\ 0 \\ 1 \\ 0 \end{pmatrix}
= \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 0 \\ 0 \\ 1 \end{pmatrix}
= |\Phi^+\rangle.
$$

The other three Bell states are obtained by changing the input, for example \(|10\rangle \mapsto |\Phi^-\rangle\), \(|01\rangle \mapsto |\Psi^+\rangle\) and \(|11\rangle \mapsto |\Psi^-\rangle\), with the same H + CNOT pair.

In Qiskit the equivalent circuit is `qc.h(0)` followed by `qc.cx(0, 1)` on a `QuantumCircuit(2)`. The ket is written the other way around (qubit 0 on the right), but the measured strings `'00'` and `'11'` still mean «both qubits in 0» and «both in 1».

## 9. Expected histogram for 1024 shots

For \(|\Phi^+\rangle\), the ideal (noiseless) probabilities are

$$
P(00) = P(11) = \tfrac{1}{2}, \qquad P(01) = P(10) = 0.
$$

With \(N = 1024\) independent shots, the expected counts are \(Np\):

| String | Ideal probability | Expected counts |
| --- | ---: | ---: |
| `00` | \(1/2\) | 512 |
| `01` | \(0\) | 0 |
| `10` | \(0\) | 0 |
| `11` | \(1/2\) | 512 |

```mermaid
xychart-beta
  title "Ideal histogram of |Φ⁺⟩, 1024 shots"
  x-axis ["00", "01", "10", "11"]
  y-axis "Counts" 0 --> 600
  bar [512, 0, 0, 512]
```

On an ideal simulator (AerSimulator with the `statevector` method or `aer_simulator` without a noise model) the `01` and `10` bars must come out at zero. The `00` and `11` bars will not be exactly 512: each follows a binomial distribution with parameters \(N = 1024\) and \(p = 1/2\), whose standard deviation is \(\sqrt{Np(1-p)} = \sqrt{256} = 16\). Seeing something like 498 and 526, or 520 and 504, is compatible with the state; seeing tens of counts in `01` or `10` is not, and on an ideal simulator it should not happen.

On a real QPU those two forbidden bars can appear because of noise (relaxation, dephasing, readout error or CNOT error). The script in issue #112 should show the ideal 1024-shot case; section 10 explains why hardware departs from that histogram.

## 10. Noise and decoherence

A real qubit is not isolated. The environment (thermal photons, stray charges, residual flux, radiation from the control lines) couples the system to many degrees of freedom we do not control, and the pure state becomes mixed. That process is **decoherence**.

Two times characterize a superconducting qubit (Krantz et al., 2019):

- **\(T_1\)** (energy relaxation, or amplitude damping): the time scale on which a qubit in \(|1\rangle\) decays to \(|0\rangle\). It is the analogue of a spontaneous discharge. After a time \(t\), \(P\bigl(|1\rangle\to|0\rangle\bigr) \approx 1 - e^{-t/T_1}\).
- **\(T_2\)** (dephasing): the time scale on which coherence between \(|0\rangle\) and \(|1\rangle\) is lost, that is, the off-diagonal entries of the density matrix. On the Bloch sphere, \(\vec{r}\) shrinks toward the \(z\) axis and, if relaxation is also present, toward the north pole.

The constraint \(T_2 \le 2T_1\) holds. If pure dephasing is negligible, \(T_2 \approx 2T_1\); in practice it is usually shorter. On current superconducting processors those times are of the order of **tens to hundreds of microseconds**; microwave gates last tens of nanoseconds, so only a finite number of operations fit before the state degrades. Exact values depend on the chip and on that day's calibration; they are not a constant of the theory (IBM publishes per-processor calibrations).

Other errors, not reducible to \(T_1\) and \(T_2\), matter in a histogram:

- one- and two-qubit gate error (an imperfect CNOT mixes a little \(|01\rangle\) and \(|10\rangle\) into a \(|\Phi^+\rangle\));
- readout error (the qubit was in 0 and the discriminator reports 1, or the other way around);
- crosstalk between neighbouring qubits.

That is why a real Bell experiment almost never shows exact zeros in `01` and `10`. The module in this course is assessed, in the first instance, on an ideal 1024-shot simulator; decoherence belongs in the oral explanation of the hardware.

## 11. Cryogenic hardware

### 11.1 Superconducting qubits and transmons

IBM Quantum processors, and most of the solid-state systems shown in the laboratory, implement the qubit as a superconducting circuit: a Josephson junction supplies the nonlinearity of an LC oscillator, and the two lowest levels of that oscillator are \(|0\rangle\) and \(|1\rangle\). The design that became standard is the **transmon** (Koch et al., 2007): the ratio of the Josephson energy to the charging energy is increased so that, to first order, the qubit is insensitive to charge noise. The price is a smaller anharmonicity, still large enough for pulses that avoid the \(|2\rangle\) level.

Control and readout are done with **microwave pulses** (typically in a band of a few gigahertz, of the order of 4–6 GHz in many transmons). A pulse resonant with the \(0\leftrightarrow 1\) transition, with the right duration and phase, performs a rotation on the Bloch sphere: that is the physical version of \(X\), \(H\), or of an arbitrary rotation. A CNOT (or a native CZ, from which CNOT is obtained) is realized by coupling two transmons for a controlled time, often through a bus resonator.

### 11.2 Dilution refrigerator, 10–15 mK

The energy quantum of a transmon at \(\omega/2\pi \approx 5\,\mathrm{GHz}\) corresponds to a temperature \(\hbar\omega/k_B \approx 240\,\mathrm{mK}\). For the equilibrium state to be, to an excellent approximation, the ground state \(|0\rangle\), the chip must be cooled well below that scale: \(k_B T \ll \hbar\omega\). That is the physical reason for the **10–15 mK** at the mixing chamber of a **dilution refrigerator** (\(^3\mathrm{He}/^4\mathrm{He}\)).

The refrigerator is a tower of thermal stages. From top to bottom, a typical system has a plate at about 4 K (helium), intermediate stages (of the order of 800 mK and 100 mK) and, at the bottom, the mixing chamber at 10–15 mK, where the processor sits. Microwave lines run down coaxial cable with thermal attenuators at each stage, so that the Johnson noise reaching the qubit is that of a cold resistor and not that of 300 K electronics. The readout signal comes back up through cryogenic amplifiers (often a parametric amplifier at the 4 K stage) to room-temperature electronics.

IBM documents this stack on its hardware page and in an interactive fridge explorer (see the [bibliography](#14-bibliography)). The 10–15 mK figure is that of the chip stage, not of the whole cabinet: the mouth of the cryostat is at room temperature.

### 11.3 Comparison with trapped ions and with photons

There is no single «hardware qubit». Three families appear often in the literature and in oral questions:

| | Superconducting transmon | Trapped ion | Photon |
| --- | --- | --- | --- |
| Carrier | Nonlinear LC circuit, Josephson junction | Electronic (or hyperfine) level of an ion in a Paul or blade trap | Polarization, path or time bin of an electromagnetic-field mode |
| Control | Microwave pulses, resonator coupling | Laser pulses and radio-frequency fields | Linear optics (wave plates, beam splitters), single-photon sources and detectors |
| Qubit temperature | 10–15 mK, dilution refrigerator | Often a room-temperature or mildly cryogenic trap, with ultra-high vacuum; the ions are laser-cooled | Typically room temperature |
| \(T_1\) / coherence | Tens to hundreds of µs on current devices | Usually longer (milliseconds to seconds, depending on the ion and the trap) | Very high for as long as the photon is not absorbed; the limit is usually loss |
| Two-qubit gate | Fast (tens to hundreds of ns), with an error that is still not negligible | Slower (tens of µs or more), generally with very high fidelity | Often probabilistic in the linear-optics scheme (KLM and variants) |
| Typical strength | Microelectronics-style integration, chip scaling, the IBM Quantum line | High fidelity and long coherence | Natural transmission over fiber; quantum networks and communications |
| Typical weakness | Shorter coherence times; cryogenic wiring | Difficulty of integrating many ions and of speeding up the gates | Deterministic two-qubit gates and the generation of many modes at once |

The references for this comparison are Koch et al. (2007) and Krantz et al. (2019) for transmons, Bruzewicz et al. (2019) for ions, and Flamini, Spagnolo and Sciarrino (2018) for photons.

### 11.4 Hybrid CPU + QPU architecture, versus Von Neumann

A superconducting QPU is **not** a Von Neumann computer. The program does not live in a RAM of qubits, and no quantum PC walks through it. The architecture is **hybrid**:

```mermaid
flowchart LR
  EST[Student or notebook] --> HOST["Classical host CPU<br/>compiles the circuit and builds the pulse schedule"]
  HOST -->|"microwaves, on the order of ns"| FRIDGE["Dilution refrigerator<br/>10 to 15 mK"]
  FRIDGE --> QPU[QPU: transmons and resonators]
  QPU -->|measurement bits| HOST
  HOST --> HIST[Classical histogram]
```

The classical host (an ordinary computer, and in practice also FPGAs and 300 K control electronics) translates the circuit — for example, H followed by CNOT — into microwave pulses, sends them to the QPU, collects the measured bits and, if the algorithm requires it, decides the next circuit. That loop is the one used by Qiskit Runtime primitives. The QPU is the executor of a unitary fragment plus a measurement; it does not store the algorithm.

The comparison with the Von Neumann machine implemented in this same repository is direct:

| Von Neumann machine (the SIS-131 simulator) | Hybrid CPU + QPU architecture |
| --- | --- |
| The program resides in memory and the PC walks through instructions | The «program» is a circuit or a pulse schedule that lives on the classical host |
| Fetch–decode–execute on a shared bus | There is no quantum fetch: the host orchestrates each pulse |
| Reading AX does not destroy AX | Measuring a qubit collapses its state and is the only output back to the host |
| RAM and registers are stable at room temperature | Transmons keep useful coherence for tens or hundreds of µs, at 10–15 mK |
| Micro-step clock in the control unit | Clock of the classical electronics and physical duration of the pulses |

In the defense it is worth saying this sentence clearly: the QPU does not replace the CPU; the host CPU **directs** the QPU.

## 12. Link to the Qiskit script

This document does not implement any code. The experiment that closes G5 and I5 is in [issue #112](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/112) (alainflores-T) and, when it is added to the repository, should live under **`quantum/`** or **`src/cuantica/`**.

What that script must do, already fixed by the theory in sections 8 and 9, is:

1. build the circuit with \(H\) on qubit 0 and \(\mathrm{CNOT}\) from 0 to 1, starting from \(|00\rangle\);
2. measure it \(1024\) times on AerSimulator, with no noise model;
3. produce a histogram whose bars concentrate on `00` and `11` (around 512 and 512, with a binomial fluctuation of about 16 counts) and leave `01` and `10` at zero;
4. explain that result, pointing back to this document.

Until the file exists, the canonical link is issue #112 and those two intended folders. When the script lands in the repository, it is enough to replace this paragraph with the concrete path (`quantum/bell_phi_plus.py` or whichever name is agreed) without changing the theory.

## 13. Defense question bank

Ten questions that may come up in the individual defense (I5) or in the oral part of G5. The answers are a skeleton, not a script to be read aloud.

1. **How does a qubit differ from a bit in the simulator?**
   The bit is in 0 or in 1, and reading it does not change it. The qubit is \(\alpha|0\rangle+\beta|1\rangle\), with \(|\alpha|^2+|\beta|^2=1\); measuring it yields a classical bit and the state collapses.

2. **Why is a pure qubit state represented on a sphere rather than in a four-dimensional ball?**
   The two complex amplitudes are four real numbers, but the norm equals 1 and the global phase is unobservable. Two parameters remain, \(\theta\) and \(\varphi\), which are spherical coordinates of \(\vec{r}\).

3. **Write \(|\psi\rangle\) in terms of \(\theta\) and \(\varphi\). Where does \(|+\rangle\) sit?**
   \(|\psi\rangle=\cos(\theta/2)|0\rangle+e^{i\varphi}\sin(\theta/2)|1\rangle\). \(|+\rangle\) sits on the equator, \(\theta=\pi/2\), \(\varphi=0\).

4. **What does the Born rule say, and why is measurement destructive?**
   \(P(0)=|\alpha|^2\), \(P(1)=|\beta|^2\). After the outcome the state becomes \(|0\rangle\) or \(|1\rangle\); the superposition and the relative phase are lost.

5. **Why are quantum gates unitary? Contrast with AND.**
   \(U^\dagger U=I\) preserves the norm and is reversible. Classical AND is not invertible: from a 0 at the output the inputs cannot be recovered.

6. **Compute \(H|0\rangle\) and derive \(|\Phi^+\rangle\) with H and CNOT.**
   \(H|0\rangle=(|0\rangle+|1\rangle)/\sqrt{2}\). Then \((H\otimes I)|00\rangle=(|00\rangle+|10\rangle)/\sqrt{2}\) and CNOT sends \(|10\rangle\) to \(|11\rangle\), leaving \((|00\rangle+|11\rangle)/\sqrt{2}\).

7. **Why is \(|\Phi^+\rangle\) not a product state?**
   If it were, the coefficient of \(|01\rangle\) would be a product \(\alpha\delta\) and that of \(|11\rangle\) would be \(\beta\delta\). One cannot cancel \(\alpha\delta\) and \(\beta\gamma\) and at the same time keep \(\alpha\gamma=\beta\delta=1/\sqrt{2}\).

8. **What histogram do you expect with 1024 shots on an ideal simulator? And on a real QPU?**
   Ideal: about 512 counts in `00` and 512 in `11` (\(\pm 16\) from the binomial) and zeros in `01` and `10`. On a real QPU, `01` and `10` may appear because of relaxation, dephasing, CNOT error or readout error.

9. **What are \(T_1\) and \(T_2\), and why does the chip sit at 10–15 mK?**
   \(T_1\) is the relaxation time \(|1\rangle\to|0\rangle\); \(T_2\) is the dephasing time, with \(T_2\le 2T_1\). A transmon at about 5 GHz corresponds to \(\hbar\omega/k_B\approx 240\,\mathrm{mK}\); one must be well below that for the thermal state to be \(|0\rangle\). That is what the mixing chamber of the dilution refrigerator achieves.

10. **How does the hybrid CPU + QPU architecture differ from the Von Neumann machine in this repository?**
    In the simulator the program lives in memory and the PC fetches. On the QPU the program does not reside in the qubits: the host CPU translates the circuit into microwave pulses, the QPU evolves, and only measurement bits come back. The QPU does not replace the CPU; the CPU directs it.

Reserve question, if time remains: **what is a transmon, and how does it compare with a trapped ion or a photon?** A Josephson junction in an oscillator that is, to first order, insensitive to charge noise, held at 10–15 mK, with fast gates and shorter coherence; the ion usually coheres for longer and the photon travels well, but each has its own bottleneck (section 11.3).

## 14. Bibliography

Verified references (the URLs were checked over HTTP in December 2026). Where the publisher replies with a wall or a 403, the DOI is given together with the open arXiv version.

1. Nielsen, M. A. and Chuang, I. L. (2010). *Quantum Computation and Quantum Information* (10th Anniversary Edition). Cambridge University Press. [https://doi.org/10.1017/CBO9780511976667](https://doi.org/10.1017/CBO9780511976667). Publisher page: [Cambridge Aspire](https://www.cambridge.org/highereducation/books/quantum-computation-and-quantum-information/01E10196D0A682A6AEFFEA52D53BE9AE).

2. IBM Quantum. *IBM Quantum Documentation* (includes the Qiskit reference). [https://docs.quantum.ibm.com/](https://docs.quantum.ibm.com/) (resolves to [https://quantum.cloud.ibm.com/docs/en/guides](https://quantum.cloud.ibm.com/docs/en/guides)). Gates used in this document: [H](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.HGate), [X](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.XGate), [Z](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.ZGate), [S](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.SGate), [T](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.TGate) and [CNOT / CX](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.CXGate). Setup: [Install Qiskit](https://docs.quantum.ibm.com/guides/install-qiskit).

3. IBM Quantum Learning. *Basics of quantum information*. [https://learning.quantum.ibm.com/course/basics-of-quantum-information](https://learning.quantum.ibm.com/course/basics-of-quantum-information). Lectures used: [single systems](https://learning.quantum.ibm.com/course/basics-of-quantum-information/single-systems), [multiple systems](https://learning.quantum.ibm.com/course/basics-of-quantum-information/multiple-systems), [quantum circuits](https://learning.quantum.ibm.com/course/basics-of-quantum-information/quantum-circuits) and [entanglement in action](https://learning.quantum.ibm.com/course/basics-of-quantum-information/entanglement-in-action).

4. IBM Quantum. Hardware and roadmap: [https://www.ibm.com/quantum/hardware](https://www.ibm.com/quantum/hardware). Processor types: [Processor types](https://quantum.cloud.ibm.com/docs/en/ibm-quantum-compute/processor-types). Dilution-refrigerator explorer: [Cryo Fridge Explorer](https://research.ibm.com/interactive/cryo-fridge-explorer/index.html). Overview: [What is quantum computing?](https://www.ibm.com/think/topics/quantum-computing) and [https://www.ibm.com/quantum](https://www.ibm.com/quantum).

5. Koch, J., Yu, T. M., Gambetta, J., Houck, A. A., Schuster, D. I., Majer, J., Blais, A., Devoret, M. H., Girvin, S. M. and Schoelkopf, R. J. (2007). Charge-insensitive qubit design derived from the Cooper pair box. *Physical Review A, 76*, 042319. [https://doi.org/10.1103/PhysRevA.76.042319](https://doi.org/10.1103/PhysRevA.76.042319). Open version: [arXiv:cond-mat/0703002](https://arxiv.org/abs/cond-mat/0703002).

6. Krantz, P., Kjaergaard, M., Yan, F., Orlando, T. P., Gustavsson, S. and Oliver, W. D. (2019). A quantum engineer's guide to superconducting qubits. *Applied Physics Reviews, 6*, 021318. [https://doi.org/10.1063/1.5089550](https://doi.org/10.1063/1.5089550). Open version: [arXiv:1904.06560](https://arxiv.org/abs/1904.06560).

7. Bruzewicz, C. D., Chiaverini, J., McConnell, R. and Sage, J. M. (2019). Trapped-ion quantum computing: Progress and challenges. *Applied Physics Reviews, 6*, 021314. [https://doi.org/10.1063/1.5088164](https://doi.org/10.1063/1.5088164). Open version: [arXiv:1904.04178](https://arxiv.org/abs/1904.04178).

8. Flamini, F., Spagnolo, N. and Sciarrino, F. (2018). Photonic quantum information processing: a review. *Reports on Progress in Physics*. [arXiv:1803.02790](https://arxiv.org/abs/1803.02790).
