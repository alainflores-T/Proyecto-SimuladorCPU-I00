# Control word

Back to [arquitectura_EN.md](arquitectura_EN.md). Spanish original: [control-word.md](control-word.md).

Each micro-step publishes 28 signals, in this order, each one 0 or 1. The panel concatenates them without spaces. The leftmost bit is `En_PC`.

`En_PC`, `Ld_MAR`, `Mem_R`, `Mem_W`, `Ld_MDR`, `En_MDR`, `Ld_IRH`, `Ld_IRL`, `En_ALU`, `Ld_ALU`, `Ld_AX`, `En_AX`, `Ld_BX`, `En_BX`, `Ld_CX`, `En_CX`, `Ld_DX`, `En_DX`, `Ld_PC`, `En_IR`, `En_MAR`, `INC_PC`, `IO`, `En_KBD`, `Ld_LCD`, `ALU2`, `ALU1`, `ALU0`.

Signals the code turns on in the fixed phases:

| Phase | Signals |
| --- | --- |
| F1 and F4 | `En_PC`, `Ld_MAR`. The internal address comes from PC. |
| F2 and F5 | `Mem_R`, `En_MAR`, `Ld_MDR`, `INC_PC`. PC increments. |
| F3 | `En_MDR`, `Ld_IRH`. |
| F6 | `En_MDR`, `Ld_IRL`. |
| DECODE | No transfer. Publishes the instruction text. |

In Execute the signals depend on the operation. The ALU uses `ALU2`, `ALU1` and `ALU0` with this code: MOV 0, ADD 1, SUB 2, AND 3, OR 4, CMP 5, INC 6, DEC 7. CMP turns on the ALU and does not load the destination register. `IN` turns on `IO`, `Mem_R` and `En_KBD`. `OUT` turns on `IO`, `Mem_W` and `Ld_LCD`.

An earlier draft listed 23 signals and a single `Ld_IR`, with 6-digit hexadecimal codes. That vector is not the one in `SIM_SENALES`. This file does not repeat those hexadecimal values.
