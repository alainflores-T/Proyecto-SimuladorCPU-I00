# ISA

Back to [arquitectura_EN.md](arquitectura_EN.md). Control word: [control-word_EN.md](control-word_EN.md).

This table comes from the code in `src/` (`SIM_OPCOD` and `simEmitirInstr` in `Ensamblador.gs`, `simPasoEX` and its helpers in `CPU.gs`). It is regenerated with `node docs/tools/isa_tabla.js en` (the bytes of every example are what the real assembler produces). The ISA has **26 instructions**, opcodes `00`–`19` (hex), and all of them are 2 bytes long: the fetch always reads both.

## Instruction format

```text
        Byte 0 (IR high)                    Byte 1 (IR low)
  bit:  7  6  5  4  3 | 2  1 | 0            7 6 5 4 3 2 1 0
        ---- opcode --+- reg -+ A8          imm8 | A7..A0 | 000000 + source(2 bits)
```

`b0 = (opcode << 3) | (register << 1) | A8`. Byte 1 is the immediate, the low 8 bits of the address or, in register-to-register instructions, the source register in the two low bits. The full address of `LD`, `ST` and the jumps has 9 bits: `addr = (A8 << 8) | byte1`, from `000H` to `1FFH`.

| Field | Bits | Content |
| --- | --- | --- |
| opcode | byte 0, bits 7–3 | `00`–`19` hex. Opcodes `1A`–`1F` (26–31) are free: they give an "Unknown opcode" ERROR. |
| reg | byte 0, bits 2–1 | Destination register (or the register of `ST`, `OUT`, `INC`, `DEC`). |
| A8 | byte 0, bit 0 | Address bit 8 (`LD`, `ST`, jumps, `[BX+100H]`). 0 elsewhere. |
| byte 1 | whole byte | `imm8`, `A7..A0`, or `000000` + source register. `00` in `NOP`, `HLT`, `INC`, `DEC`, `IN`, `OUT` and `[BX]`. |

## Registers

| Register | Code (2 bits) | Width | Role |
| --- | :---: | :---: | --- |
| AX | `00` | 8 | General purpose. |
| BX | `01` | 8 | General purpose and base of `[BX]`. |
| CX | `10` | 8 | General purpose (counter in P1 and P2). |
| DX | `11` | 8 | General purpose. |
| PC | — | 9 | Program counter (VA from `000H` to `1FFH`). |
| MAR | — | 9 | Virtual address of the access in progress. |
| MDR | — | 8 | Data of the access in progress. |
| IR | — | 16 | Instruction: high byte in F3, low byte in F6. |
| ZF, CF, SF | — | 1 | Flags. |

## Addressing modes

| Mode | Form | How it is encoded | Instructions |
| --- | --- | --- | --- |
| Implied | `NOP`, `HLT` | Opcode only. Byte 1 = `00`. | `NOP`, `HLT` |
| Immediate | `reg, imm` | Byte 1 = `imm8` (`00H`–`FFH`). | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` with an immediate |
| Register | `reg, reg` | Byte 1 = code of the source register in the 2 low bits. | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` with a register; `INC`, `DEC` (`reg` only) |
| Direct | `[addr]` | `A8` + byte 1 = 9-bit address. Goes through the MMU, L1D and L2. | `LD`, `ST`, and the jumps `JMP`, `JZ`, `JNZ`, `JC` (target) |
| Indirect through BX | `[BX]`, `[BX+100H]` | Byte 1 = `00`. `A8` = 0 for `[BX]` and 1 for `[BX+100H]`. Effective address `(A8 << 8) \| BX`. | opcodes `18` and `19` (`MOV`; `LD reg, [BX]` and `ST [BX], reg` are synonyms) |
| I/O port | `[KBD]`, `[LCD]` | No address in the instruction. The port comes from the queue (`F0`–`F7`) or from the LCD cursor (`F8`–`FF`). It does not go through the cache. | `IN`, `OUT` |

## Complete ISA table

| Opcode (dec) | Opcode (hex) | Opcode (bin) | Mnemonic and form | Mode | Flags | Effect | Example | Bytes (hex) | EX micro-steps |
| ---: | ---: | --- | --- | --- | --- | --- | --- | --- | ---: |
| 0 | `00` | `00000` | `NOP` | implied | none | Does nothing. | `NOP` | `00 00` | 1 |
| 1 | `01` | `00001` | `HLT` | implied | none | Halts the CPU (HALT phase). | `HLT` | `08 00` | 1 |
| 2 | `02` | `00010` | `MOV reg, imm` | immediate | none | reg ← imm. | `MOV CX, 05H` | `14 05` | 2 |
| 3 | `03` | `00011` | `MOV reg, reg` | register | none | reg ← source reg. | `MOV DX, BX` | `1E 01` | 2 |
| 4 | `04` | `00100` | `LD reg, [addr]` | direct | none | reg ← MEM[addr] (9 bits, via MMU and cache). | `LD AX, [10H]` | `20 10` | 3 |
| 5 | `05` | `00101` | `ST [addr], reg` | direct | none | MEM[addr] ← reg. | `ST [10H], BX` | `2A 10` | 3 |
| 6 | `06` | `00110` | `ADD reg, imm` | immediate | ZF CF SF | reg ← reg + imm. | `ADD AX, 03H` | `30 03` | 2 |
| 7 | `07` | `00111` | `ADD reg, reg` | register | ZF CF SF | reg ← reg + source reg. | `ADD AX, DX` | `38 03` | 2 |
| 8 | `08` | `01000` | `SUB reg, imm` | immediate | ZF CF SF | reg ← reg − imm. | `SUB BX, 01H` | `42 01` | 2 |
| 9 | `09` | `01001` | `SUB reg, reg` | register | ZF CF SF | reg ← reg − source reg. | `SUB CX, BX` | `4C 01` | 2 |
| 10 | `0A` | `01010` | `AND reg, imm` | immediate | ZF SF (CF unchanged) | reg ← reg AND imm. | `AND AX, 0FH` | `50 0F` | 2 |
| 11 | `0B` | `01011` | `AND reg, reg` | register | ZF SF (CF unchanged) | reg ← reg AND source reg. | `AND AX, BX` | `58 01` | 2 |
| 12 | `0C` | `01100` | `OR reg, imm` | immediate | ZF SF (CF unchanged) | reg ← reg OR imm. | `OR DX, 80H` | `66 80` | 2 |
| 13 | `0D` | `01101` | `OR reg, reg` | register | ZF SF (CF unchanged) | reg ← reg OR source reg. | `OR AX, CX` | `68 02` | 2 |
| 14 | `0E` | `01110` | `CMP reg, imm` | immediate | ZF CF SF | reg − imm for flags only; reg is not written. | `CMP CX, 00H` | `74 00` | 1 |
| 15 | `0F` | `01111` | `CMP reg, reg` | register | ZF CF SF | reg − source reg for flags only; reg is not written. | `CMP AX, BX` | `78 01` | 1 |
| 16 | `10` | `10000` | `INC reg` | register | ZF CF SF | reg ← reg + 1. | `INC DX` | `86 00` | 2 |
| 17 | `11` | `10001` | `DEC reg` | register | ZF CF SF | reg ← reg − 1. | `DEC CX` | `8C 00` | 2 |
| 18 | `12` | `10010` | `JMP addr` | direct (jump) | none | PC ← addr. | `JMP 004H` | `90 04` | 1 |
| 19 | `13` | `10011` | `JZ addr` | direct (jump) | none | If ZF = 1, PC ← addr. | `JZ 004H` | `98 04` | 1 |
| 20 | `14` | `10100` | `JNZ addr` | direct (jump) | none | If ZF = 0, PC ← addr. | `JNZ 004H` | `A0 04` | 1 |
| 21 | `15` | `10101` | `JC addr` | direct (jump) | none | If CF = 1, PC ← addr. | `JC 004H` | `A8 04` | 1 |
| 22 | `16` | `10110` | `IN reg, [KBD]` | port | none | reg ← next key of the KBD queue. With an empty queue it waits (EX, PC and reg unchanged). | `IN AX, [KBD]` | `B0 00` | 2 |
| 23 | `17` | `10111` | `OUT [LCD], reg` | port | none | Writes reg to the next LCD character (up to 8). | `OUT [LCD], AX` | `B8 00` | 2 |
| 24 | `18` | `11000` | `MOV reg, [BX]` / `[BX+100H]` | indirect [BX] | none | reg ← MEM[(A8 << 8) \| BX]. | `MOV AX, [BX]` | `C0 00` | 3 |
| 25 | `19` | `11001` | `MOV [BX], reg` / `[BX+100H], reg` | indirect [BX] | none | MEM[(A8 << 8) \| BX] ← reg. | `MOV [BX], CX` | `CC 00` | 3 |

"EX micro-steps" counts the micro-steps of the EX phase without a page fault, with the data page already present. Each one publishes a different control word, broken down in [control-word_EN.md](control-word_EN.md#ex-signals-instruction-by-instruction). For `IN` the example assumes a key is already in the queue; with an empty queue micro-step 2 repeats until one arrives.

## Flags

There is no `JS`. The CF of a subtraction is 1 if the result is negative before it is cut to 8 bits. For addition, CF is 1 if the result exceeds 255. SF is bit 7 of the result. ZF is the result being zero. `MOV`, `LD`, `ST`, `IN`, `OUT` and the jumps do not touch the flags. `AND` and `OR` update ZF and SF and leave CF as it was. `CMP` computes like `SUB` but does not write the register.

## Address rules

- `LD`, `ST`, the jumps and `DB` reject the window `1E0`–`1FF` (VPN 15, the I/O). Use `IN` and `OUT` for the keyboard and the LCD.
- **Indirect through BX (#93).** `MOV reg, [BX]` (opcode `18`) reads memory at the address held in BX and `MOV [BX], reg` (opcode `19`) writes it. Since BX has 8 bits, `[BX]` covers `000`–`0FF` and `[BX+100H]` sets A8 = 1 and covers `100`–`1FF`. In EX the first micro-step is `En_BX` and `Ld_MAR` (BX travels over the internal address bus to MAR); after that it goes like `LD`/`ST`: MMU, L1D/L2 cache and RAM. If the effective address falls in `1E0`–`1FF`, the CPU ends in ERROR and does not touch the keyboard or the LCD.
- The assembler rejects `[CX]`, `[BX+50H]`, memory to memory and `LD [BX], reg` with a line message.
- Immediates from `00H` to `FFH`; addresses from `000H` to `1FFH`. The assembler accepts `H`, `B`, `0x` and decimal.

## Real encoding examples

Listing the assembler produces for P1 (`AX = BX * CX` by additions; `loop` lands at `008H`):

| VA | Bytes | Instruction | How it comes out |
| --- | --- | --- | --- |
| `000` | `10 00` | `MOV AX, 00H` | opcode 2 (`00010`), reg 0, A8 0 → `00010 00 0` = `10`. |
| `002` | `12 04` | `MOV BX, 04H` | `00010 01 0` = `12`, immediate `04`. |
| `004` | `14 03` | `MOV CX, 03H` | `00010 10 0` = `14`, immediate `03`. |
| `006` | `1E 01` | `MOV DX, BX` | opcode 3 (`00011`), reg 3 (DX), source BX = `01` → `00011 11 0` = `1E`, byte 1 `01`. |
| `008` | `38 03` | `ADD AX, DX` | opcode 7 (`00111`), reg 0 → `38`; source DX = `03`. |
| `00A` | `8C 00` | `DEC CX` | opcode 17 (`10001`), reg 2 (CX) → `10001 10 0` = `8C`. |
| `00C` | `A0 08` | `JNZ loop` | opcode 20 (`10100`) → `A0`; target `008H`: A8 = 0, byte 1 = `08`. |
| `00E` | `08 00` | `HLT` | opcode 1 → `00001 00 0` = `08`. It is the IR `0800` at the end of P1 and P3. |

In the P3 listing, `LD AX, [40H]` comes out as `20 40` (opcode 4, reg 0, address `040`) and `ST [120H], AX` as `29 20`: bit 8 of `120H` is 1, so A8 = 1 and byte 0 goes from `28` to `29`. With `[BX]`: `MOV AX, [BX]` comes out as `C0 00`, `MOV [BX], CX` as `CC 00` and `MOV DX, [BX+100H]` as `C7 00` (A8 = 1).

An earlier draft of this file described one-byte opcodes, instructions of up to 4 bytes and the JS flag. That is not this engine.
