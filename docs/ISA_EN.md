# ISA

Back to [arquitectura_EN.md](arquitectura_EN.md). Spanish original: [ISA.md](ISA.md).

Every instruction takes 2 bytes. Fetch always reads both.

Byte 0: 5-bit opcode in positions 7 to 3, destination register in bits 2 and 1, and bit 8 of the address in bit 0.

Byte 1: immediate, low part of the address, or source register in the two low bits.

`b0 = (opcode << 3) | (register << 1) | A8`. Registers: AX 0, BX 1, CX 2, DX 3.

| Mnemonic | Opcode | Form | Flags |
| --- | --- | --- | --- |
| NOP | 0 | `NOP` | no |
| HLT | 1 | `HLT` | no |
| MOV immediate | 2 | `MOV reg, imm` | no |
| MOV register | 3 | `MOV reg, reg` | no |
| LD | 4 | `LD reg, [addr]` | no |
| ST | 5 | `ST [addr], reg` | no |
| ADD immediate | 6 | `ADD reg, imm` | ZF, CF, SF |
| ADD register | 7 | `ADD reg, reg` | ZF, CF, SF |
| SUB immediate | 8 | `SUB reg, imm` | ZF, CF, SF |
| SUB register | 9 | `SUB reg, reg` | ZF, CF, SF |
| AND immediate | 10 | `AND reg, imm` | ZF, SF. CF unchanged |
| AND register | 11 | `AND reg, reg` | ZF, SF. CF unchanged |
| OR immediate | 12 | `OR reg, imm` | ZF, SF. CF unchanged |
| OR register | 13 | `OR reg, reg` | ZF, SF. CF unchanged |
| CMP immediate | 14 | `CMP reg, imm` | ZF, CF, SF. Does not write the register |
| CMP register | 15 | `CMP reg, reg` | ZF, CF, SF. Does not write the register |
| INC | 16 | `INC reg` | ZF, CF, SF |
| DEC | 17 | `DEC reg` | ZF, CF, SF |
| JMP | 18 | `JMP addr` | no |
| JZ | 19 | `JZ addr` | no |
| JNZ | 20 | `JNZ addr` | no |
| JC | 21 | `JC addr` | no |
| IN | 22 | `IN reg, [KBD]` | no |
| OUT | 23 | `OUT [LCD], reg` | no |
| Indirect MOV (read) | 24 | `MOV reg, [BX]` or `MOV reg, [BX+100H]` | no |
| Indirect MOV (write) | 25 | `MOV [BX], reg` or `MOV [BX+100H], reg` | no |

There is no `JS`. The CF of a subtraction is 1 if the result is negative before being truncated to 8 bits. SF is bit 7 of the result. ZF means the result is zero. MOV does not touch the flags.

`LD`, `ST`, the jumps and `DB` reject the window `1E0`–`1FF`. That window is the I/O of VPN 15. For the keyboard and the LCD, `IN` and `OUT` are used.

**BX indirect addressing (#93).** `MOV reg, [BX]` (opcode 24) reads memory at the address held in BX and `MOV [BX], reg` (opcode 25) writes it. `LD reg, [BX]` and `ST [BX], reg` are synonyms. BX is 8 bits wide, so the effective address is `(A8 << 8) | BX`: `[BX]` covers `000`–`0FF` and `[BX+100H]` sets A8 = 1 and covers `100`–`1FF`. Byte 1 is `00`. EX micro-steps: (1) `En_BX` and `Ld_MAR`: BX travels on the internal address bus to MAR; (2) same as `LD`/`ST`: MMU, L1D/L2 cache and RAM; (3) MDR to the register (read) or the data write. The I/O window rule is the same as for `LD`/`ST`: if the effective address falls in `1E0`–`1FF`, the CPU stops with ERROR and does not touch the keyboard or the LCD. The assembler rejects `[CX]`, `[BX+50H]`, memory to memory and `LD [BX], reg` with a line message. Example: `MOV AX, [BX]` becomes `C0 00`, `MOV [BX], CX` becomes `CC 00` and `MOV DX, [BX+100H]` becomes `C7 00`. Opcodes 26 to 31 remain free and stop with «Opcode desconocido».

Example measured in the P3 listing: `LD AX, [40H]` becomes `20 40`. Opcode 4, register 0 and address `040` give the high byte `20` and the low byte `40`. `HLT` becomes `08 00`, which is the IR `0800` at the end of P3.

An earlier draft of this file described one-byte opcodes, instructions of up to 4 bytes and a JS flag. That is not this engine.
