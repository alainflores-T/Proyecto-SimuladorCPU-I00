# Control word

Back to [arquitectura_EN.md](arquitectura_EN.md). ISA: [ISA_EN.md](ISA_EN.md).

Every micro-step publishes a **28-bit** control word: one signal per bit, 0 or 1. The data in this file comes from the real engine (`SIM_SENALES`, `simPalabraHex` and `simBitsTexto` in `Estado.gs`; the steps are in `CPU.gs`). They can be reproduced with `node docs/tools/micropalabra.js "<instruction>" …` and `node docs/tools/isa_tabla.js en ex`.

The word is shown as 28 bits (the panel joins them without spaces) and as **7 hexadecimal digits** with a trailing `H` (`simPalabraHex`). 28 bits are 7 groups of 4: the first digit covers bits 27–24 and the last one bits 3–0. The leftmost bit (27) is `En_PC`; the rightmost (0) is `ALU0`. A signal that is alone in the word gives the mask in the "Mask" column; the word of a step is the sum (OR) of the masks of its active signals.

## Bit-by-bit breakdown

| Bit | Signal | Mask (hex) | Group | What it does when it is 1 |
| ---: | --- | --- | --- | --- |
| 27 | `En_PC` | `8000000H` | internal address bus | PC puts its value on the internal address bus (9 bits). |
| 26 | `Ld_MAR` | `4000000H` | load | MAR loads what is on the internal address bus. |
| 25 | `Mem_R` | `2000000H` | control | Read pulse: RD line of the control bus. |
| 24 | `Mem_W` | `1000000H` | control | Write pulse: WR line. |
| 23 | `Ld_MDR` | `0800000H` | load | MDR loads the data (from the external bus on a read, from the internal bus in `ST` and `OUT`). |
| 22 | `En_MDR` | `0400000H` | data bus | MDR puts its value on the internal data bus (or on the external one when writing). |
| 21 | `Ld_IRH` | `0200000H` | load | IR loads its high byte (F3). |
| 20 | `Ld_IRL` | `0100000H` | load | IR loads its low byte (F6). |
| 19 | `En_ALU` | `0080000H` | data bus | The ALU result goes to the internal data bus. |
| 18 | `Ld_ALU` | `0040000H` | load | The ALU takes the operands and computes the operation of `ALU2..0`; it updates ZF, CF and SF. |
| 17 | `Ld_AX` | `0020000H` | load | AX loads the internal data bus. |
| 16 | `En_AX` | `0010000H` | data bus | AX puts its value on the internal data bus. |
| 15 | `Ld_BX` | `0008000H` | load | BX loads the internal data bus. |
| 14 | `En_BX` | `0004000H` | data / address bus | BX puts its value on the bus (data bus; in `[BX]` it goes over the address bus to MAR). |
| 13 | `Ld_CX` | `0002000H` | load | CX loads the internal data bus. |
| 12 | `En_CX` | `0001000H` | data bus | CX puts its value on the internal data bus. |
| 11 | `Ld_DX` | `0000800H` | load | DX loads the internal data bus. |
| 10 | `En_DX` | `0000400H` | data bus | DX puts its value on the internal data bus. |
| 9 | `Ld_PC` | `0000200H` | load | PC loads the address carried by IR (taken jumps). |
| 8 | `En_IR` | `0000100H` | bus | IR (immediate or 9-bit address) goes to the internal bus. |
| 7 | `En_MAR` | `0000080H` | external bus | MAR, already translated by the MMU, goes to the external address bus. |
| 6 | `INC_PC` | `0000040H` | control | PC increases by 1 (at every fetch read). |
| 5 | `IO` | `0000020H` | control | IO line: the access is to a port (keyboard or LCD), not to RAM. |
| 4 | `En_KBD` | `0000010H` | data bus | The keyboard delivers the head of the queue to the data bus. |
| 3 | `Ld_LCD` | `0000008H` | load | The LCD loads the character. |
| 2 | `ALU2` | `0000004H` | ALU code | Bit 2 of the ALU operation code. |
| 1 | `ALU1` | `0000002H` | ALU code | Bit 1. |
| 0 | `ALU0` | `0000001H` | ALU code | Bit 0. |

`En_` puts the component's value on a bus. `Ld_` loads into the component what is on the bus. There is a single driver per bus: if two `En_` signals wanted to drive the same bus, the step ends in `ERROR` with "Contención en datInt: AX y BX" (for example; the engine message is in Spanish) and the destination is not updated.

ALU code (`ALU2 ALU1 ALU0`): MOV `000`, ADD `001`, SUB `010`, AND `011`, OR `100`, CMP `101`, INC `110`, DEC `111`.

### What the panel shows

The sheet panel draws the full word in the "Palabra" cell (hex) and the **MICRO-PALABRA** strip with 19 boxes. Those 19 are a grouped view of the 28-bit word: `Ld_IR` is `Ld_IRH` or `Ld_IRL`, and the strip leaves out `Ld_ALU`, `Ld_PC`, `En_IR`, `INC_PC`, `IO` and `ALU2..0`, which do count in the 28 bits, show up in the "Señales activas en este micro-paso" line and on the control bus (`IO` as EN I/O). In the strip, idle `En_` signals show as `Z` (the tri-state buffer is in high impedance) and idle `Ld_` signals and control lines as `0`.

![Instr. and Palabra rows of the panel during `MOV [BX], AX`: Palabra 4004000H, IR C800H](img/panel-instr-palabra-bx.png)

![MICRO-PALABRA strip with Ld_MAR and En_BX in green, and the internal address bus with BX 040H](img/micropalabra-bx-4004000H.png)

*Real screenshots of the sheet, with `MOV [BX], AX` on the first EX micro-step (BX = 40H). In the strip of the second screenshot the PALABRA cell is clipped on the left and reads `004000H`; the full value is the one in the "Palabra" row of the first one: `4004000H`.*

## Signals of the fixed phases

These words are identical for every instruction (checked against the engine):

| Phase | Word | Signals | What happens |
| --- | --- | --- | --- |
| F1 and F4 | `C000000H` | `En_PC`, `Ld_MAR` | The internal address goes from PC to MAR. |
| F2 and F5 | `28000C0H` | `Mem_R`, `Ld_MDR`, `En_MAR`, `INC_PC` | Reads the byte (through MMU and cache) into MDR. PC increases. |
| F3 | `0600000H` | `En_MDR`, `Ld_IRH` | MDR to IR high. |
| F6 | `0500000H` | `En_MDR`, `Ld_IRL` | MDR to IR low. |
| DECODE | `0000000H` | none | No transfer. It publishes the instruction text. |
| PF1–PF4 | `0000000H` | none | A page fault turns no signal on: it moves blocks between RAM and swap. |

## EX signals instruction by instruction

In EX the signals depend on the operation. This table comes from running one example of every opcode (with the data page present). `CMP` turns the ALU on and does not load the destination register. `IN` and `OUT` turn `IO` on.

| Instruction | EX step | Word | Active signals |
| --- | ---: | --- | --- |
| `NOP` | 1 | `0000000H` | none |
| `HLT` | 1 | `0000000H` | none |
| `MOV CX, 05H` | 1 | `0040100H` | `Ld_ALU` `En_IR` |
|  | 2 | `0082000H` | `En_ALU` `Ld_CX` |
| `MOV DX, BX` | 1 | `0044000H` | `Ld_ALU` `En_BX` |
|  | 2 | `0080800H` | `En_ALU` `Ld_DX` |
| `LD AX, [10H]` | 1 | `4000100H` | `Ld_MAR` `En_IR` |
|  | 2 | `2800080H` | `Mem_R` `Ld_MDR` `En_MAR` |
|  | 3 | `0420000H` | `En_MDR` `Ld_AX` |
| `ST [10H], BX` | 1 | `4000100H` | `Ld_MAR` `En_IR` |
|  | 2 | `0804000H` | `Ld_MDR` `En_BX` |
|  | 3 | `1400080H` | `Mem_W` `En_MDR` `En_MAR` |
| `ADD AX, 03H` | 1 | `0040101H` | `Ld_ALU` `En_IR` `ALU0` |
|  | 2 | `00A0000H` | `En_ALU` `Ld_AX` |
| `ADD AX, DX` | 1 | `0040401H` | `Ld_ALU` `En_DX` `ALU0` |
|  | 2 | `00A0000H` | `En_ALU` `Ld_AX` |
| `SUB BX, 01H` | 1 | `0040102H` | `Ld_ALU` `En_IR` `ALU1` |
|  | 2 | `0088000H` | `En_ALU` `Ld_BX` |
| `SUB CX, BX` | 1 | `0044002H` | `Ld_ALU` `En_BX` `ALU1` |
|  | 2 | `0082000H` | `En_ALU` `Ld_CX` |
| `AND AX, 0FH` | 1 | `0040103H` | `Ld_ALU` `En_IR` `ALU1` `ALU0` |
|  | 2 | `00A0000H` | `En_ALU` `Ld_AX` |
| `AND AX, BX` | 1 | `0044003H` | `Ld_ALU` `En_BX` `ALU1` `ALU0` |
|  | 2 | `00A0000H` | `En_ALU` `Ld_AX` |
| `OR DX, 80H` | 1 | `0040104H` | `Ld_ALU` `En_IR` `ALU2` |
|  | 2 | `0080800H` | `En_ALU` `Ld_DX` |
| `OR AX, CX` | 1 | `0041004H` | `Ld_ALU` `En_CX` `ALU2` |
|  | 2 | `00A0000H` | `En_ALU` `Ld_AX` |
| `CMP CX, 00H` | 1 | `0040105H` | `Ld_ALU` `En_IR` `ALU2` `ALU0` |
| `CMP AX, BX` | 1 | `0044005H` | `Ld_ALU` `En_BX` `ALU2` `ALU0` |
| `INC DX` | 1 | `0040006H` | `Ld_ALU` `ALU2` `ALU1` |
|  | 2 | `0080800H` | `En_ALU` `Ld_DX` |
| `DEC CX` | 1 | `0040007H` | `Ld_ALU` `ALU2` `ALU1` `ALU0` |
|  | 2 | `0082000H` | `En_ALU` `Ld_CX` |
| `JMP 004H` | 1 | `0000300H` | `Ld_PC` `En_IR` |
| `JZ 004H` | 1 | `0000300H` | `Ld_PC` `En_IR` |
| `JNZ 004H` | 1 | `0000300H` | `Ld_PC` `En_IR` |
| `JC 004H` | 1 | `0000300H` | `Ld_PC` `En_IR` |
| `IN AX, [KBD]` | 1 | `4000020H` | `Ld_MAR` `IO` |
|  | 2 | `28200B0H` | `Mem_R` `Ld_MDR` `Ld_AX` `En_MAR` `IO` `En_KBD` |
| `OUT [LCD], AX` | 1 | `0810000H` | `Ld_MDR` `En_AX` |
|  | 2 | `54000A8H` | `Ld_MAR` `Mem_W` `En_MDR` `En_MAR` `IO` `Ld_LCD` |
| `MOV AX, [BX]` | 1 | `4004000H` | `Ld_MAR` `En_BX` |
|  | 2 | `2800080H` | `Mem_R` `Ld_MDR` `En_MAR` |
|  | 3 | `0420000H` | `En_MDR` `Ld_AX` |
| `MOV [BX], CX` | 1 | `4004000H` | `Ld_MAR` `En_BX` |
|  | 2 | `0801000H` | `Ld_MDR` `En_CX` |
|  | 3 | `1400080H` | `Mem_W` `En_MDR` `En_MAR` |

## Annotated example: `ADD AX, DX` in P1

It is the instruction at `008H` of P1 (bytes `38 03`), in the first loop iteration: AX is `00H` and DX is `04H`. The nine micro-steps, as the engine publishes them:

| # | Phase | Word (28 bits) | Hex | Signals | What happens |
| ---: | --- | --- | --- | --- | --- |
| 1 | F1 | `1100 0000 0000 0000 0000 0000 0000` | `C000000H` | `En_PC` `Ld_MAR` | PC (`008`) over the address bus to MAR. |
| 2 | F2 | `0010 1000 0000 0000 0000 1100 0000` | `28000C0H` | `Mem_R` `Ld_MDR` `En_MAR` `INC_PC` | Reads `38` from physical address `08`; PC becomes `009`. |
| 3 | F3 | `0000 0110 0000 0000 0000 0000 0000` | `0600000H` | `En_MDR` `Ld_IRH` | MDR (`38`) to the high byte of IR. |
| 4 | F4 | `1100 0000 0000 0000 0000 0000 0000` | `C000000H` | `En_PC` `Ld_MAR` | PC (`009`) to MAR. |
| 5 | F5 | `0010 1000 0000 0000 0000 1100 0000` | `28000C0H` | `Mem_R` `Ld_MDR` `En_MAR` `INC_PC` | Reads `03`; PC becomes `00A`. |
| 6 | F6 | `0000 0101 0000 0000 0000 0000 0000` | `0500000H` | `En_MDR` `Ld_IRL` | MDR (`03`) to the low byte of IR: IR = `3803`. |
| 7 | DECODE | `0000 0000 0000 0000 0000 0000 0000` | `0000000H` | none | `3803` → opcode 7 (`ADD reg, reg`), reg 0 (AX), source 3 (DX). |
| 8 | EX 1 | `0000 0000 0100 0000 0100 0000 0001` | `0040401H` | `Ld_ALU` `En_DX` `ALU0` | DX (`04`) to the data bus; the ALU adds. |
| 9 | EX 2 | `0000 0000 1010 0000 0000 0000 0000` | `00A0000H` | `En_ALU` `Ld_AX` | The result (`04`) goes from the ALU to AX. |

Bit-by-bit breakdown of micro-step 8, `0040401H` (read left to right, from `En_PC` to `ALU0`):

| Hex digit | Bits | Value | Bit that is on |
| ---: | --- | --- | --- |
| 1st `0` | 27–24 | `0000` | none |
| 2nd `0` | 23–20 | `0000` | none (`En_ALU` and `Ld_AX` are 0: AX is not written yet) |
| 3rd `4` | 19–16 | `0100` | bit 18 = `Ld_ALU`: the ALU takes A (AX = `00H`) and B (the bus, `04H`) and computes |
| 4th `0` | 15–12 | `0000` | none |
| 5th `4` | 11–8 | `0100` | bit 10 = `En_DX`: DX (`04H`) goes to the internal data bus |
| 6th `0` | 7–4 | `0000` | none |
| 7th `1` | 3–0 | `0001` | bit 0 = `ALU0`: ALU code `001` = ADD |

The other 25 bits are 0. That sum of masks is `0040000H` + `0000400H` + `0000001H` = `0040401H`. In micro-step 9 only `En_ALU` (bit 19, `0080000H`) and `Ld_AX` (bit 17, `0020000H`) are 1: `00A0000H`. Result: AX = `04`, ZF 0, CF 0, SF 0.

## Annotated example: `MOV [BX], AX` (the screenshot above)

Instruction at `VA 004` with BX = `40H`; bytes `C8 00` (opcode 25 `11001`, reg 0, A8 0), IR `C800H`. Its three EX micro-steps:

| EX | Hex | Signals | What happens |
| ---: | --- | --- | --- |
| 1 | `4004000H` | `Ld_MAR` `En_BX` | BX (`40`) over the internal address bus to MAR (`040H`). It is the micro-step in the screenshot. |
| 2 | `0810000H` | `Ld_MDR` `En_AX` | AX to the data bus and to MDR. |
| 3 | `1400080H` | `Mem_W` `En_MDR` `En_MAR` | MMU and cache; MDR is written to physical RAM. If the VPN is not present, a page fault comes first (PF1–PF4, word `0000000H`). |

`4004000H` = bit 26 `Ld_MAR` (`4000000H`) + bit 14 `En_BX` (`0004000H`).

An earlier draft listed 23 signals and a single `Ld_IR`, with 6-digit hexadecimal codes. That vector is not the one in `SIM_SENALES`. This file does not repeat those hexadecimals.
