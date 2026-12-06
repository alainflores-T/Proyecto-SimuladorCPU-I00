# Teoría de computación cuántica (G5)

[Español](teoria.md) | [English](teoria_EN.md)

Volver al [README](../../README.md).

Este documento cubre la parte teórica y de hardware del **módulo cuántico grupal (G5, 10 pts)** del examen final de Arquitectura de Computadoras (SIS-131). Sirve también como base para la defensa individual del módulo (**I5, 5 pts**).

El script de Qiskit que prepara el estado de Bell \(|\Phi^+\rangle\), lo mide 1024 veces y grafica el histograma es un entregable aparte, a cargo de alainflores-T ([issue #112](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/112)). Cuando exista, vivirá en `quantum/` o en `src/cuantica/`. **Este documento no implementa ese script**; solo establece la teoría que el experimento debe confirmar y enlaza el lugar previsto.

## Índice

1. [Bit clásico frente a qubit](#1-bit-clásico-frente-a-qubit)
2. [Notación de Dirac](#2-notación-de-dirac)
3. [Superposición](#3-superposición)
4. [Esfera de Bloch](#4-esfera-de-bloch)
5. [Medición y probabilidades](#5-medición-y-probabilidades)
6. [Compuertas unitarias](#6-compuertas-unitarias)
7. [Entrelazamiento y estados de Bell](#7-entrelazamiento-y-estados-de-bell)
8. [Derivación de \(|\Phi^+\rangle\) con H y CNOT](#8-derivación-de-φ-con-h-y-cnot)
9. [Histograma esperado a 1024 disparos](#9-histograma-esperado-a-1024-disparos)
10. [Ruido y decoherencia](#10-ruido-y-decoherencia)
11. [Hardware criogénico](#11-hardware-criogénico)
12. [Enlace al script de Qiskit](#12-enlace-al-script-de-qiskit)
13. [Banco de preguntas para la defensa](#13-banco-de-preguntas-para-la-defensa)
14. [Bibliografía](#14-bibliografía)

## 1. Bit clásico frente a qubit

Un **bit clásico** es un dígito de la base \(\{0, 1\}\). En cada instante está en uno de esos dos valores, y leerlo no lo altera. El simulador de esta materia (registros AX–DX, RAM, banderas) es, de principio a fin, una máquina de bits clásicos.

Un **qubit** (bit cuántico) es un sistema de dos niveles cuyo estado puro es un vector unitario en un espacio de Hilbert de dimensión 2. En la base computacional \(\{|0\rangle, |1\rangle\}\) se escribe

$$
|\psi\rangle = \alpha|0\rangle + \beta|1\rangle, \qquad \alpha, \beta \in \mathbb{C}, \qquad |\alpha|^2 + |\beta|^2 = 1.
$$

Los números complejos \(\alpha\) y \(\beta\) son **amplitudes**. La condición de normalización no es un detalle formal: \(|\alpha|^2\) y \(|\beta|^2\) son las probabilidades de obtener 0 y 1 al medir en esa base, y las probabilidades de un experimento completo tienen que sumar 1.

La diferencia operativa es doble. Primero, el qubit puede estar en una **superposición** de 0 y 1, no solo en uno de los dos. Segundo, la medición es **destructiva**: después de observar un resultado, el estado ya no es la superposición original. Un bit de la RAM del simulador se puede leer tantas veces como se quiera; un qubit, no.

## 2. Notación de Dirac

La notación de Dirac, usada en todo este documento y en Nielsen y Chuang (2010), compacta el álgebra lineal de la mecánica cuántica.

- Un **ket** \(|\psi\rangle\) es un vector columna. En la base computacional,

$$
|0\rangle = \begin{pmatrix} 1 \\ 0 \end{pmatrix}, \qquad |1\rangle = \begin{pmatrix} 0 \\ 1 \end{pmatrix}, \qquad |\psi\rangle = \begin{pmatrix} \alpha \\ \beta \end{pmatrix}.
$$

- Un **bra** \(\langle\psi|\) es el adjunto de Hermitian (transpuesta conjugada) del ket: \(\langle\psi| = |\psi\rangle^\dagger = (\alpha^*,\ \beta^*)\).
- El **producto interno** \(\langle\phi|\psi\rangle\) es un escalar. En particular, \(\langle 0|0\rangle = \langle 1|1\rangle = 1\) y \(\langle 0|1\rangle = 0\): la base computacional es ortonormal.
- El **producto externo** \(|\psi\rangle\langle\phi|\) es un operador (una matriz). El proyector sobre \(|0\rangle\) es \(|0\rangle\langle 0|\).
- El **producto tensorial** combina sistemas. Para dos qubits, el espacio tiene dimensión \(2^2 = 4\) y una base computacional es

$$
|00\rangle = |0\rangle\otimes|0\rangle, \quad |01\rangle = |0\rangle\otimes|1\rangle, \quad |10\rangle = |1\rangle\otimes|0\rangle, \quad |11\rangle = |1\rangle\otimes|1\rangle.
$$

En coordenadas, \(|00\rangle = (1,0,0,0)^\top\), \(|01\rangle = (0,1,0,0)^\top\), \(|10\rangle = (0,0,1,0)^\top\) y \(|11\rangle = (0,0,0,1)^\top\), en ese orden.

**Convención de orden.** En este documento el qubit escrito a la **izquierda** del ket es el qubit 0, el primero del producto tensorial. Es la convención habitual de Nielsen y Chuang. Qiskit usa el convenio *little-endian*: el qubit 0 se escribe a la **derecha** del ket y es el bit menos significativo de la cadena medida. El circuito físico es el mismo (Hadamard sobre el control y CNOT hacia el objetivo); solo cambia cómo se lee el ket. Lo indicamos otra vez en la sección 8, porque importa al implementar el script del [issue #112](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/112).

Una fase global \(e^{i\gamma}\) no se observa: \(|\psi\rangle\) y \(e^{i\gamma}|\psi\rangle\) dan las mismas probabilidades y los mismos valores esperados. Por eso el estado puro de un qubit no tiene cuatro parámetros reales (las dos amplitudes complejas), sino **dos**: un ángulo polar y un ángulo azimutal. Eso es exactamente la esfera de Bloch.

## 3. Superposición

Se dice que \(|\psi\rangle = \alpha|0\rangle + \beta|1\rangle\) está en superposición cuando \(\alpha\) y \(\beta\) son ambos distintos de cero. Los casos extremos son los kets de la base: \(|0\rangle\) y \(|1\rangle\) no están superpuestos en esa base.

Dos superposiciones frecuentes, que aparecen en el ecuador de la esfera de Bloch, son

$$
|+\rangle = \frac{|0\rangle + |1\rangle}{\sqrt{2}}, \qquad |-\rangle = \frac{|0\rangle - |1\rangle}{\sqrt{2}}.
$$

También se usan \(|{+i}\rangle = (|0\rangle + i|1\rangle)/\sqrt{2}\) y \(|{-i}\rangle = (|0\rangle - i|1\rangle)/\sqrt{2}\).

Con \(n\) qubits el espacio de Hilbert tiene dimensión \(2^n\). Un estado puro general es

$$
|\Psi\rangle = \sum_{x \in \{0,1\}^n} \alpha_x |x\rangle, \qquad \sum_x |\alpha_x|^2 = 1.
$$

Hay \(2^n\) amplitudes complejas (con la ligadura de la norma y una fase global irrelevante). Esa escala es la razón por la que un registro cuántico de \(n\) qubits no es «\(n\) bits que valen 0 y 1 a la vez» de manera informal, sino un vector en un espacio de \(2^n\) dimensiones. Para \(n = 10\) ya hay 1024 amplitudes; para \(n = 50\), más de \(10^{15}\). El anfitrión clásico no puede almacenar ese vector a partir de un cierto tamaño: de ahí el interés de una QPU real y, a la vez, el porqué en este curso el experimento de Bell se hace en un simulador (AerSimulator) con solo dos qubits.

La superposición **no** significa que el qubit «sea 0 y 1 al mismo tiempo» en el sentido de un bit clásico no determinado. Significa que el estado es una combinación lineal, y que solo la medición (sección 5) produce un bit clásico.

## 4. Esfera de Bloch

Todo estado puro de un qubit se puede escribir, salvo una fase global, como

$$
|\psi\rangle = \cos\Bigl(\frac{\theta}{2}\Bigr)|0\rangle + e^{i\varphi}\sin\Bigl(\frac{\theta}{2}\Bigr)|1\rangle,
$$

con \(\theta \in [0,\pi]\) y \(\varphi \in [0, 2\pi)\). El vector de Bloch asociado es el punto de la esfera unitaria

$$
\vec{r} = \bigl(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta\bigr) \in \mathbb{R}^3, \qquad |\vec{r}| = 1.
$$

La parametrización usa \(\theta/2\) en las amplitudes para que \(\theta\) sea el ángulo polar geométrico de \(\vec{r}\): \(\theta = 0\) es el polo norte \(|0\rangle\) y \(\theta = \pi\) es el polo sur \(|1\rangle\).

![Esfera de Bloch, con el estado genérico \(|\psi\rangle\) y los ángulos \(\theta\) y \(\varphi\)](bloch.svg)

Lectura del diagrama:

| Punto | \(\theta\) | \(\varphi\) | Estado |
| --- | --- | --- | --- |
| Polo norte | \(0\) | irrelevante | \(|0\rangle\) |
| Polo sur | \(\pi\) | irrelevante | \(|1\rangle\) |
| \(+x\) | \(\pi/2\) | \(0\) | \(|+\rangle = (|0\rangle+|1\rangle)/\sqrt{2}\) |
| \(-x\) | \(\pi/2\) | \(\pi\) | \(|-\rangle = (|0\rangle-|1\rangle)/\sqrt{2}\) |
| \(+y\) | \(\pi/2\) | \(\pi/2\) | \(|{+i}\rangle = (|0\rangle+i|1\rangle)/\sqrt{2}\) |
| \(-y\) | \(\pi/2\) | \(3\pi/2\) | \(|{-i}\rangle = (|0\rangle-i|1\rangle)/\sqrt{2}\) |

Una compuerta de un qubit unitaria es, en la esfera, una **rotación** de \(\vec{r}\). Las matrices de Pauli \(X\), \(Y\) y \(Z\) rotan un ángulo \(\pi\) alrededor del eje que les da nombre. El ecuador (\(\theta = \pi/2\)) reúne las superposiciones equitativas: al medir en la base computacional se obtiene 0 o 1 con probabilidad \(1/2\), y lo que distingue a un punto del ecuador de otro es solo la **fase relativa** \(\varphi\).

Los estados mixtos (por ejemplo, un qubit que ya decohirió) caen **dentro** de la bola, con \(|\vec{r}| < 1\). El centro \(\vec{r} = 0\) es el estado completamente mezclado \(I/2\), que al medir da 0 o 1 con probabilidad \(1/2\) y no guarda fase usable. En la defensa conviene distinguir esfera (estados puros) y bola (también mixtos).

```mermaid
flowchart TB
  N["Polo norte: |0⟩, θ = 0"]
  S["Polo sur: |1⟩, θ = π"]
  E["Ecuador: θ = π/2, superposición equitativa"]
  P["|ψ⟩ determinado por θ y φ"]
  N --- P
  P --- S
  E --- P
```

## 5. Medición y probabilidades

La **regla de Born** fija las probabilidades al medir en la base computacional:

$$
P(0) = \bigl|\langle 0|\psi\rangle\bigr|^2 = |\alpha|^2, \qquad P(1) = \bigl|\langle 1|\psi\rangle\bigr|^2 = |\beta|^2.
$$

Si el resultado es 0, el estado **colapsa** a \(|0\rangle\); si es 1, colapsa a \(|1\rangle\). Una segunda medición inmediata, en la misma base, devuelve el mismo bit con probabilidad 1. Por eso se habla de medición **destructiva**: se pierde la superposición, y con ella la información de la fase relativa.

En un registro de \(n\) qubits hay \(2^n\) resultados posibles. Para dos qubits,

$$
P(xy) = \bigl|\langle xy|\Psi\rangle\bigr|^2, \qquad xy \in \{00, 01, 10, 11\}.
$$

Una sola medición no reconstruye las amplitudes. Para estimar \(P(xy)\) hay que **repetir** el experimento: preparar el mismo estado, medir, anotar el bitstring y volver a empezar. Cada repetición es un **disparo** (*shot*). Con \(N\) disparos independientes, la frecuencia \(n_{xy}/N\) estima \(P(xy)\) con una fluctuación binomial de desviación \(\sqrt{Np(1-p)}\). Esa es la razón de los 1024 disparos que pide la rúbrica (sección 9).

La medición es también el único puente hacia el mundo clásico: la QPU no «imprime» \(\alpha\) y \(\beta\); el anfitrión solo recibe bits.

## 6. Compuertas unitarias

Una compuerta cuántica es un operador **unitario** \(U\), es decir \(U^\dagger U = I\). Las consecuencias inmediatas son:

- conserva la norma, luego las probabilidades siguen sumando 1;
- es **reversible**: existe \(U^\dagger = U^{-1}\), y el circuito se puede deshacer;
- un estado puro se aplica a un estado puro.

Esto contrasta con una compuerta clásica como AND, que no es invertible (varios pares de entrada dan el mismo bit de salida). El simulador de Sheets de este curso es reversible solo en el sentido de que se puede hacer Reset; la ALU clásica no tiene que ser unitaria.

### 6.1 Pauli-X (NOT cuántico)

$$
X = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}, \qquad X|0\rangle = |1\rangle, \qquad X|1\rangle = |0\rangle.
$$

En la esfera de Bloch es una rotación de \(\pi\) alrededor del eje \(x\). Intercambia los polos y deja fijos \(|+\rangle\) y \(|-\rangle\) (salvo fase). Cumple \(X^2 = I\) y \(X^\dagger = X\).

### 6.2 Pauli-Z (cambio de fase)

$$
Z = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}, \qquad Z|0\rangle = |0\rangle, \qquad Z|1\rangle = -|1\rangle.
$$

Es una rotación de \(\pi\) alrededor del eje \(z\). No cambia las probabilidades en la base computacional — \(P(0)\) y \(P(1)\) siguen iguales —, pero sí la fase relativa, y por tanto mueve el ecuador: \(Z|+\rangle = |-\rangle\) y \(Z|-\rangle = |+\rangle\). También \(Z^2 = I\) y \(Z^\dagger = Z\).

### 6.3 Hadamard (H)

$$
H = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}.
$$

Su acción sobre la base computacional es

$$
H|0\rangle = \frac{|0\rangle + |1\rangle}{\sqrt{2}} = |+\rangle, \qquad H|1\rangle = \frac{|0\rangle - |1\rangle}{\sqrt{2}} = |-\rangle.
$$

Y, como \(H^\dagger = H\) y \(H^2 = I\), también \(H|+\rangle = |0\rangle\) y \(H|-\rangle = |1\rangle\). En la esfera, \(H\) es una rotación de \(\pi\) alrededor del eje \((x+z)/\sqrt{2}\): intercambia el eje \(z\) con el eje \(x\). Es la compuerta que **crea** la superposición equitativa a partir de \(|0\rangle\), y por eso es el primer paso del circuito de Bell.

### 6.4 Fase \(S\) y \(\pi/8\) \(T\)

No las exige de forma estricta la rúbrica, pero son las potencias fraccionarias de \(Z\) y aparecen en cualquier librería de circuitos (incluida la de Qiskit):

$$
S = \begin{pmatrix} 1 & 0 \\ 0 & i \end{pmatrix} = \sqrt{Z}, \qquad T = \begin{pmatrix} 1 & 0 \\ 0 & e^{i\pi/4} \end{pmatrix} = \sqrt{S}.
$$

\(S\) rota \(\pi/2\) alrededor de \(z\) y \(T\) rota \(\pi/4\). Así, \(S|+\rangle = |{+i}\rangle\). Cumplen \(S^2 = Z\), \(T^2 = S\) y \(T^4 = Z\).

### 6.5 CNOT (NOT controlado)

CNOT es una compuerta de **dos** qubits. El qubit de control decide si se aplica \(X\) al objetivo: si el control está en \(|0\rangle\), el objetivo no cambia; si está en \(|1\rangle\), el objetivo se invierte. En la base \(\{|00\rangle, |01\rangle, |10\rangle, |11\rangle\}\), con el control a la izquierda (qubit 0),

$$
\mathrm{CNOT} = \begin{pmatrix}
1 & 0 & 0 & 0 \\
0 & 1 & 0 & 0 \\
0 & 0 & 0 & 1 \\
0 & 0 & 1 & 0
\end{pmatrix}.
$$

Es decir, intercambia \(|10\rangle\) y \(|11\rangle\) y deja fijos \(|00\rangle\) y \(|01\rangle\). También es unitaria y involutiva: \(\mathrm{CNOT}^\dagger = \mathrm{CNOT}\) y \(\mathrm{CNOT}^2 = I\).

Sobre un estado producto \(\lvert c\rangle\otimes\lvert t\rangle\) no genera entrelazamiento si el control ya es \(\lvert 0\rangle\) o \(\lvert 1\rangle\). El punto decisivo, que se calcula en la sección 8, es aplicarla cuando el control está en superposición: entonces el estado de dos qubits **deja de ser un producto**.

## 7. Entrelazamiento y estados de Bell

Un estado de dos qubits es un **estado producto** (o separable) si se puede escribir como \(|\psi\rangle\otimes|\phi\rangle\). Si no admite esa factorización, está **entrelazado**. En un estado entrelazado, el resultado de medir un qubit está correlacionado con el del otro, y esa correlación no se explica por dos monedas clásicas independientes ni por un estado producto con ruido.

Los cuatro **estados de Bell** forman una base ortonormal de \(\mathbb{C}^2\otimes\mathbb{C}^2\):

$$
\begin{aligned}
|\Phi^+\rangle &= \frac{|00\rangle + |11\rangle}{\sqrt{2}}, \\
|\Phi^-\rangle &= \frac{|00\rangle - |11\rangle}{\sqrt{2}}, \\
|\Psi^+\rangle &= \frac{|01\rangle + |10\rangle}{\sqrt{2}}, \\
|\Psi^-\rangle &= \frac{|01\rangle - |10\rangle}{\sqrt{2}}.
\end{aligned}
$$

El que pide la rúbrica es \(|\Phi^+\rangle\). Para ver que no es un producto, supóngase \((\alpha|0\rangle+\beta|1\rangle)\otimes(\gamma|0\rangle+\delta|1\rangle) = \alpha\gamma|00\rangle + \alpha\delta|01\rangle + \beta\gamma|10\rangle + \beta\delta|11\rangle\). Igualando con \(|\Phi^+\rangle\) habría que cumplir \(\alpha\delta = 0\), \(\beta\gamma = 0\), \(\alpha\gamma = 1/\sqrt{2}\) y \(\beta\delta = 1/\sqrt{2}\). De \(\alpha\delta = 0\) y \(\alpha\gamma \neq 0\) se deduce \(\delta = 0\), pero entonces \(\beta\delta = 0\), en contradicción con \(\beta\delta = 1/\sqrt{2}\). Luego \(|\Phi^+\rangle\) está entrelazado.

Al medir los dos qubits de \(|\Phi^+\rangle\) en la base computacional solo pueden aparecer \(00\) y \(11\), cada uno con probabilidad \(1/2\). Nunca \(01\) ni \(10\): los dos bits coinciden siempre. Esa es la firma experimental del estado.

## 8. Derivación de \(|\Phi^+\rangle\) con H y CNOT

El circuito estándar parte del estado computacional \(|00\rangle\), aplica Hadamard al qubit de control (el de la izquierda) y después un CNOT con ese mismo control y el otro qubit como objetivo:

```
q0 (control):  |0⟩ ──── H ──── ● ────
                              │
q1 (objetivo): |0⟩ ─────────── ⊕ ────   →  |Φ⁺⟩
```

```mermaid
flowchart LR
  S0["|00⟩"] --> HI["H ⊗ I"]
  HI --> S1["(|00⟩ + |10⟩)/√2"]
  S1 --> CX["CNOT"]
  CX --> S2["(|00⟩ + |11⟩)/√2 = |Φ⁺⟩"]
```

### 8.1 Cálculo vectorial, paso a paso

El estado inicial es \(|00\rangle\). Hadamard actúa solo sobre el primer qubit, así que el operador sobre el par es \(H\otimes I\):

$$
(H\otimes I)|00\rangle = \bigl(H|0\rangle\bigr)\otimes|0\rangle = \frac{|0\rangle+|1\rangle}{\sqrt{2}}\otimes|0\rangle = \frac{|00\rangle+|10\rangle}{\sqrt{2}}.
$$

A continuación, CNOT deja igual el término \(|00\rangle\) y convierte \(|10\rangle\) en \(|11\rangle\):

$$
\mathrm{CNOT}\,\frac{|00\rangle+|10\rangle}{\sqrt{2}} = \frac{|00\rangle+|11\rangle}{\sqrt{2}} = |\Phi^+\rangle.
$$

### 8.2 El mismo cálculo, en matrices

En la base ordenada \(|00\rangle, |01\rangle, |10\rangle, |11\rangle\),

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

Los otros tres estados de Bell se obtienen cambiando el estado inicial, por ejemplo \(|10\rangle \mapsto |\Phi^-\rangle\), \(|01\rangle \mapsto |\Psi^+\rangle\) y \(|11\rangle \mapsto |\Psi^-\rangle\), con el mismo par H + CNOT.

En Qiskit el circuito equivalente es `qc.h(0)` seguido de `qc.cx(0, 1)` sobre un `QuantumCircuit(2)`. El ket se escribe al revés (el qubit 0 a la derecha), pero las cadenas medidas `'00'` y `'11'` siguen correspondiendo a «ambos qubits en 0» y «ambos en 1».

## 9. Histograma esperado a 1024 disparos

Para \(|\Phi^+\rangle\), las probabilidades ideales (sin ruido) son

$$
P(00) = P(11) = \tfrac{1}{2}, \qquad P(01) = P(10) = 0.
$$

Con \(N = 1024\) disparos independientes, el valor esperado de cuentas es \(Np\):

| Cadena | Probabilidad ideal | Cuentas esperadas |
| --- | ---: | ---: |
| `00` | \(1/2\) | 512 |
| `01` | \(0\) | 0 |
| `10` | \(0\) | 0 |
| `11` | \(1/2\) | 512 |

```mermaid
xychart-beta
  title "Histograma ideal de |Φ⁺⟩, 1024 disparos"
  x-axis ["00", "01", "10", "11"]
  y-axis "Cuentas" 0 --> 600
  bar [512, 0, 0, 512]
```

En un simulador ideal (AerSimulator en el backend `statevector` o `aer_simulator` sin modelo de ruido) las barras de `01` y `10` tienen que salir en cero. Las de `00` y `11` no serán exactamente 512: cada una sigue una binomial de parámetros \(N = 1024\) y \(p = 1/2\), cuya desviación típica es \(\sqrt{Np(1-p)} = \sqrt{256} = 16\). Ver algo como 498 y 526, o 520 y 504, es compatible con el estado; ver decenas de cuentas en `01` o `10` no lo es, y en un simulador ideal no debería ocurrir.

En una QPU real esas dos barras prohibidas pueden aparecer por ruido (relajación, desfasaje, error de lectura o error del CNOT). El script del issue #112 debe mostrar el caso ideal de 1024 disparos; la sección 10 explica por qué el hardware se aparta de ese histograma.

## 10. Ruido y decoherencia

Un qubit real no está aislado. El entorno (termales, cargas parásitas, flujo residual, radiación de las líneas de control) acopla el sistema a muchos grados de libertad que no controlamos, y el estado puro se vuelve mixto. Ese proceso es la **decoherencia**.

Dos tiempos caracterizan a un qubit superconductor (Krantz et al., 2019):

- **\(T_1\)** (relajación energética, o *amplitude damping*): escala de tiempo en la que el qubit en \(|1\rangle\) decae a \(|0\rangle\). Es el análogo de una descarga espontánea. Tras un tiempo \(t\), \(P\bigl(|1\rangle\to|0\rangle\bigr) \approx 1 - e^{-t/T_1}\).
- **\(T_2\)** (desfasaje, o *dephasing*): escala en la que se pierde la coherencia entre \(|0\rangle\) y \(|1\rangle\), es decir, los elementos no diagonales de la matriz de densidad. En la esfera de Bloch, \(\vec{r}\) se encoge hacia el eje \(z\) y, si además hay relajación, hacia el polo norte.

Se cumple la ligadura \(T_2 \le 2T_1\). Si el desfasaje puro es negligible, \(T_2 \approx 2T_1\); en la práctica suele ser menor. En procesadores superconductores actuales esos tiempos están en el orden de **decenas a cientos de microsegundos**; las compuertas de microondas duran decenas de nanosegundos, de modo que cabe un número finito de operaciones antes de que el estado se degrade. Los valores exactos dependen del chip y de la calibración del día; no son una constante de la teoría (IBM publica calibraciones por procesador).

Otros errores, que no se reducen a \(T_1\) y \(T_2\), importan en un histograma:

- error de una compuerta de uno o dos qubits (un CNOT imperfecto mezcla un poco de \(|01\rangle\) y \(|10\rangle\) en un \(|\Phi^+\rangle\));
- error de lectura (el qubit estaba en 0 y el discriminador reporta 1, o al revés);
- diafonía (*crosstalk*) entre qubits vecinos.

Por eso un experimento real de Bell casi nunca muestra ceros exactos en `01` y `10`. El módulo de este curso se evalúa, de entrada, sobre un simulador ideal de 1024 disparos; la decoherencia entra en la explicación oral del hardware.

## 11. Hardware criogénico

### 11.1 Qubits superconductores y transmones

Los procesadores de IBM Quantum, y la mayoría de los sistemas de estado sólido que se muestran en laboratorio, implementan el qubit como un circuito superconductor: una unión de Josephson aporta no linealidad a un oscilador LC, y los dos niveles más bajos de ese oscilador son \(|0\rangle\) y \(|1\rangle\). El diseño que se impuso es el **transmón** (Koch et al., 2007): se aumenta la razón entre la energía de Josephson y la energía de carga para hacer al qubit insensible, a primer orden, al ruido de carga. El precio es una anharmonicidad menor, suficiente todavía para dirigir pulsos que evitan el nivel \(|2\rangle\).

El control y la lectura se hacen con **pulsos de microondas** (típicamente en la banda de unos pocos gigahertz, del orden de 4–6 GHz en muchos transmones). Un pulso resonante con la transición \(0\leftrightarrow 1\), con la duración y la fase adecuadas, realiza una rotación en la esfera de Bloch: es la versión física de \(X\), \(H\) o de una rotación arbitraria. Un CNOT (o un CZ nativo, del que se deduce el CNOT) se obtiene acoplando dos transmones durante un tiempo controlado, a menudo a través de un resonador bus.

### 11.2 Refrigerador de dilución, 10–15 mK

La energía del cuanto de un transmon a \(\omega/2\pi \approx 5\,\mathrm{GHz}\) equivale a una temperatura \(\hbar\omega/k_B \approx 240\,\mathrm{mK}\). Para que el estado de equilibrio sea, con muy buena aproximación, el fundamental \(|0\rangle\), hay que enfriar el chip muy por debajo de esa escala: \(k_B T \ll \hbar\omega\). Esa es la razón física de los **10–15 mK** en la cámara de mezcla de un **refrigerador de dilución** (\(^3\mathrm{He}/^4\mathrm{He}\)).

El refrigerador es una torre de etapas térmicas. De arriba hacia abajo, en un sistema típico, aparecen una placa a unos 4 K (helio), etapas intermedias (del orden de 800 mK y 100 mK) y, en el fondo, la cámara de mezcla a 10–15 mK, donde va el procesador. Las líneas de microondas bajan por cable coaxial con atenuadores térmicos en cada etapa, para que el ruido de Johnson que llega al qubit sea el de una resistencia fría y no el de la electrónica a 300 K. La señal de lectura sube por amplificadores criogénicos (a menudo un amplificador paramétrico en la etapa de 4 K) hasta la electrónica a temperatura ambiente.

IBM documenta esta pila en su página de hardware y en un explorador interactivo del refrigerador (véase la [bibliografía](#14-bibliografía)). El dato de 10–15 mK es el de la etapa del chip, no el de todo el armario: la boca del criostato está a temperatura ambiente.

### 11.3 Comparación con iones atrapados y con fotones

No hay un único «qubit de hardware». Tres familias aparecen con frecuencia en la literatura y en la pregunta oral:

| | Transmon superconductor | Ion atrapado | Fotón |
| --- | --- | --- | --- |
| Portador | Circuito LC no lineal, unión de Josephson | Nivel electrónico (o hiperfine) de un ion en una trampa de Pauli o de hojas | Polarización, camino o tiempo de un modo del campo electromagnético |
| Control | Pulsos de microondas, acoplamiento por resonador | Pulsos láser y campos de radiofrecuencia | Óptica lineal (láminas, divisores de haz), fuentes de un fotón y detectores |
| Temperatura del qubit | 10–15 mK, refrigerador de dilución | A menudo trampa a temperatura ambiente o criogénica suave, con vacío ultraalto; los iones se enfrían por láser | Habitualmente temperatura ambiente |
| \(T_1\) / coherencia | Decenas a cientos de µs en dispositivos actuales | Suele ser más larga (milisegundos a segundos, según el ion y la trampa) | Muy alta mientras el fotón no se absorbe; el límite suele ser la pérdida |
| Compuerta de dos qubits | Rápida (decenas a cientos de ns), con error que todavía no es despreciable | Más lenta (decenas de µs o más), en general con fidelidad muy alta | A menudo probabilística en el esquema de óptica lineal (KLM y variantes) |
| Fortaleza típica | Integración al estilo del microelectrónico, escalado de chips, la línea de IBM Quantum | Alta fidelidad y larga coherencia | Transmisión natural por fibra; redes y comunicaciones cuánticas |
| Debilidad típica | Tiempos de coherencia más cortos; cableado criogénico | Dificultad para integrar muchos iones y para acelerar las compuertas | Compuertas de dos qubits deterministas y generación de muchos modos a la vez |

Las referencias de esta comparativa son Koch et al. (2007) y Krantz et al. (2019) para transmones, Bruzewicz et al. (2019) para iones y Flamini, Spagnolo y Sciarrino (2018) para fotones.

### 11.4 Arquitectura híbrida CPU + QPU, frente a Von Neumann

Una QPU superconductora **no** es un computador Von Neumann. El programa no vive en una RAM de qubits ni lo recorre un PC cuántico. La arquitectura es **híbrida**:

```mermaid
flowchart LR
  EST[Estudiante o notebook] --> HOST["CPU anfitrión clásico<br/>compila el circuito y arma la agenda de pulsos"]
  HOST -->|"microondas, en el orden de ns"| FRIDGE["Refrigerador de dilución<br/>10 a 15 mK"]
  FRIDGE --> QPU[QPU: transmones y resonadores]
  QPU -->|bits de medición| HOST
  HOST --> HIST[Histograma clásico]
```

El anfitrión clásico (un computador ordinario, en la práctica también FPGA y electrónica de control a 300 K) traduce el circuito —por ejemplo, H seguido de CNOT— a pulsos de microondas, los envía a la QPU, recoge los bits medidos y, si el algoritmo lo pide, decide el siguiente circuito. Ese bucle es el de los *primitives* de Qiskit Runtime. La QPU es el ejecutor de un fragmento unitario más una medición; no almacena el algoritmo.

La comparación con la máquina Von Neumann que implementa este mismo repositorio es directa:

| Máquina Von Neumann (el simulador SIS-131) | Arquitectura híbrida CPU + QPU |
| --- | --- |
| El programa reside en memoria y el PC recorre instrucciones | El «programa» es un circuito o una agenda de pulsos que vive en el anfitrión clásico |
| Fetch–decode–execute sobre un bus compartido | No hay fetch cuántico: el anfitrión orquesta cada pulso |
| Leer AX no destruye AX | Medir un qubit colapsa su estado y es la única salida hacia el anfitrión |
| La RAM y los registros son estables a temperatura ambiente | Los transmones solo mantienen coherencia útil decenas o cientos de µs, a 10–15 mK |
| Reloj de micro-pasos en la unidad de control | Reloj de la electrónica clásica y duración física de los pulsos |

En la defensa conviene decir esta frase con claridad: la QPU no reemplaza a la CPU; la CPU anfitrión **dirige** a la QPU.

## 12. Enlace al script de Qiskit

Este documento no implementa código. El experimento que cierra G5 e I5 está en el [issue #112](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/112) (alainflores-T) y, cuando se incorpore al repositorio, deberá quedar en **`quantum/`** o en **`src/cuantica/`**.

Lo que ese script tiene que hacer, y que la teoría de las secciones 8 y 9 ya fija, es:

1. construir el circuito \(H\) en el qubit 0 y \(\mathrm{CNOT}\) de 0 a 1, a partir de \(|00\rangle\);
2. medirlo \(1024\) veces en AerSimulator, sin modelo de ruido;
3. producir un histograma cuyas barras se concentren en `00` y `11` (alrededor de 512 y 512, con una fluctuación binomial de unas 16 cuentas) y dejen `01` y `10` en cero;
4. explicar ese resultado, remitiendo a este documento.

Hasta que el archivo exista, el enlace canónico es el issue #112 y esas dos carpetas previstas. Cuando el script entre en el repositorio, basta con sustituir este párrafo por la ruta concreta (`quantum/bell_phi_plus.py` o la que se acuerde) sin cambiar la teoría.

## 13. Banco de preguntas para la defensa

Diez preguntas que pueden aparecer en la defensa individual (I5) o en la parte oral de G5. Las respuestas son el esqueleto, no un texto para leer.

1. **¿En qué se diferencia un qubit de un bit del simulador?**
   El bit está en 0 o en 1 y leerlo no lo cambia. El qubit es \(\alpha|0\rangle+\beta|1\rangle\), con \(|\alpha|^2+|\beta|^2=1\); al medirlo se obtiene un bit clásico y el estado colapsa.

2. **¿Por qué un estado puro de un qubit se representa en una esfera y no en una bola de cuatro dimensiones?**
   Las dos amplitudes complejas son cuatro reales, pero la norma vale 1 y la fase global no se observa. Quedan dos parámetros, \(\theta\) y \(\varphi\), que son coordenadas esféricas de \(\vec{r}\).

3. **Escriba \(|\psi\rangle\) en función de \(\theta\) y \(\varphi\). ¿Dónde está \(|+\rangle\)?**
   \(|\psi\rangle=\cos(\theta/2)|0\rangle+e^{i\varphi}\sin(\theta/2)|1\rangle\). \(|+\rangle\) está en el ecuador, \(\theta=\pi/2\), \(\varphi=0\).

4. **¿Qué afirma la regla de Born y por qué la medición es destructiva?**
   \(P(0)=|\alpha|^2\), \(P(1)=|\beta|^2\). Después del resultado el estado pasa a \(|0\rangle\) o a \(|1\rangle\); se pierde la superposición y la fase relativa.

5. **¿Por qué las compuertas cuánticas son unitarias? Contraste con AND.**
   \(U^\dagger U=I\) conserva la norma y es reversible. AND clásico no es invertible: de un 0 de salida no se recuperan las entradas.

6. **Calcule \(H|0\rangle\) y derive \(|\Phi^+\rangle\) con H y CNOT.**
   \(H|0\rangle=(|0\rangle+|1\rangle)/\sqrt{2}\). Luego \((H\otimes I)|00\rangle=(|00\rangle+|10\rangle)/\sqrt{2}\) y el CNOT envía \(|10\rangle\) a \(|11\rangle\), de modo que queda \((|00\rangle+|11\rangle)/\sqrt{2}\).

7. **¿Por qué \(|\Phi^+\rangle\) no es un estado producto?**
   Si lo fuera, el coeficiente de \(|01\rangle\) sería un producto \(\alpha\delta\) y el de \(|11\rangle\) sería \(\beta\delta\). No se puede anular \(\alpha\delta\) y \(\beta\gamma\) y al mismo tiempo tener \(\alpha\gamma=\beta\delta=1/\sqrt{2}\).

8. **¿Qué histograma espera con 1024 disparos en un simulador ideal? ¿Y en una QPU real?**
   Ideal: unas 512 cuentas en `00` y 512 en `11` (\(\pm 16\) por la binomial) y ceros en `01` y `10`. En una QPU real pueden aparecer `01` y `10` por relajación, desfasaje, error de CNOT o de lectura.

9. **¿Qué son \(T_1\) y \(T_2\), y por qué el chip va a 10–15 mK?**
   \(T_1\) es el tiempo de relajación \(|1\rangle\to|0\rangle\); \(T_2\) es el de desfasaje, con \(T_2\le 2T_1\). Un transmon a unos 5 GHz corresponde a \(\hbar\omega/k_B\approx 240\,\mathrm{mK}\); hay que estar muy por debajo para que el estado térmico sea \(|0\rangle\). Eso lo logra la cámara de mezcla del refrigerador de dilución.

10. **¿En qué se diferencia la arquitectura híbrida CPU + QPU de la máquina Von Neumann de este repositorio?**
    En el simulador el programa está en memoria y el PC hace fetch. En la QPU el programa no reside en los qubits: la CPU anfitrión traduce el circuito a pulsos de microondas, la QPU evoluciona y solo devuelve bits de medición. La QPU no reemplaza a la CPU; la CPU la dirige.

Pregunta de reserva, si sobra tiempo: **¿qué es un transmón y cómo se compara con un ion atrapado o con un fotón?** Unión de Josephson en un oscilador poco sensible al ruido de carga, a 10–15 mK, con compuertas rápidas y coherencia más corta; el ion suele coherir más y el fotón viaja bien, pero cada uno tiene su propio cuello de botella (sección 11.3).

## 14. Bibliografía

Referencias comprobadas (los URL se verificaron por HTTP en diciembre de 2026). Donde la editorial responde con muralla o 403, se cita el DOI y la versión abierta en arXiv.

1. Nielsen, M. A. y Chuang, I. L. (2010). *Quantum Computation and Quantum Information* (10th Anniversary Edition). Cambridge University Press. [https://doi.org/10.1017/CBO9780511976667](https://doi.org/10.1017/CBO9780511976667). Ficha del editor: [Cambridge Aspire](https://www.cambridge.org/highereducation/books/quantum-computation-and-quantum-information/01E10196D0A682A6AEFFEA52D53BE9AE).

2. IBM Quantum. *IBM Quantum Documentation* (incluye la referencia de Qiskit). [https://docs.quantum.ibm.com/](https://docs.quantum.ibm.com/) (resuelve a [https://quantum.cloud.ibm.com/docs/en/guides](https://quantum.cloud.ibm.com/docs/en/guides)). Compuertas usadas en este documento: [H](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.HGate), [X](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.XGate), [Z](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.ZGate), [S](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.SGate), [T](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.TGate) y [CNOT / CX](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.CXGate). Instalación: [Install Qiskit](https://docs.quantum.ibm.com/guides/install-qiskit).

3. IBM Quantum Learning. *Basics of quantum information*. [https://learning.quantum.ibm.com/course/basics-of-quantum-information](https://learning.quantum.ibm.com/course/basics-of-quantum-information). Lecciones usadas: [sistemas de un qubit](https://learning.quantum.ibm.com/course/basics-of-quantum-information/single-systems), [sistemas compuestos](https://learning.quantum.ibm.com/course/basics-of-quantum-information/multiple-systems), [circuitos](https://learning.quantum.ibm.com/course/basics-of-quantum-information/quantum-circuits) y [entrelazamiento](https://learning.quantum.ibm.com/course/basics-of-quantum-information/entanglement-in-action).

4. IBM Quantum. Hardware y hoja de ruta: [https://www.ibm.com/quantum/hardware](https://www.ibm.com/quantum/hardware). Tipos de procesador: [Processor types](https://quantum.cloud.ibm.com/docs/en/ibm-quantum-compute/processor-types). Explorador del refrigerador de dilución: [Cryo Fridge Explorer](https://research.ibm.com/interactive/cryo-fridge-explorer/index.html). Panorama general: [What is quantum computing?](https://www.ibm.com/think/topics/quantum-computing) y [https://www.ibm.com/quantum](https://www.ibm.com/quantum).

5. Koch, J., Yu, T. M., Gambetta, J., Houck, A. A., Schuster, D. I., Majer, J., Blais, A., Devoret, M. H., Girvin, S. M. y Schoelkopf, R. J. (2007). Charge-insensitive qubit design derived from the Cooper pair box. *Physical Review A, 76*, 042319. [https://doi.org/10.1103/PhysRevA.76.042319](https://doi.org/10.1103/PhysRevA.76.042319). Versión abierta: [arXiv:cond-mat/0703002](https://arxiv.org/abs/cond-mat/0703002).

6. Krantz, P., Kjaergaard, M., Yan, F., Orlando, T. P., Gustavsson, S. y Oliver, W. D. (2019). A quantum engineer's guide to superconducting qubits. *Applied Physics Reviews, 6*, 021318. [https://doi.org/10.1063/1.5089550](https://doi.org/10.1063/1.5089550). Versión abierta: [arXiv:1904.06560](https://arxiv.org/abs/1904.06560).

7. Bruzewicz, C. D., Chiaverini, J., McConnell, R. y Sage, J. M. (2019). Trapped-ion quantum computing: Progress and challenges. *Applied Physics Reviews, 6*, 021314. [https://doi.org/10.1063/1.5088164](https://doi.org/10.1063/1.5088164). Versión abierta: [arXiv:1904.04178](https://arxiv.org/abs/1904.04178).

8. Flamini, F., Spagnolo, N. y Sciarrino, F. (2018). Photonic quantum information processing: a review. *Reports on Progress in Physics*. [arXiv:1803.02790](https://arxiv.org/abs/1803.02790).
