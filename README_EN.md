# Advanced computer architecture simulator

[Español](README.md) | [English](README_EN.md)

**Course:** Computer Architecture (SIS-131), Universidad Católica Boliviana "San Pablo", Santa Cruz Regional Academic Unit.
**Instructor:** Ing. Paulo César Loayza Carrasco.
**Term:** 2/2026.
**Repository:** [alainflores-T/Proyecto-SimuladorCPU-I00](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00).
**Team:** Alain Anthony Flores Tapia ([alainflores-T](https://github.com/alainflores-T)), Juan ([Gunter310](https://github.com/Gunter310)) and Chry ([ChryzzMT](https://github.com/ChryzzMT)).

The official team name and logo appear on the simulator spreadsheet (issue #12). They are not stored as text in this repository. If a cover page must quote them, take them from that sheet.

Validated Google Sheets copy (main interface). The engine documented here is the `develop` branch, aligned with tip `9ab18d4` of `cursor/visual-lab-9a2-a0e8`. The HTML dialog is auxiliary. The original spreadsheets are left untouched.

**Spreadsheet:** <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>

**Apps Script project of that copy:** `1yTRwU6iB3LEfVmbfgtJ4zxun26nDwDUNQB5t3nJ_WPCnoJQD6WwEQvzD`.

This file describes that copy and the `src/` tree on `develop`. Longer notes are available in English: [docs/arquitectura_EN.md](docs/arquitectura_EN.md), [docs/ISA_EN.md](docs/ISA_EN.md), [docs/control-word_EN.md](docs/control-word_EN.md), [docs/manual_EN.md](docs/manual_EN.md), [docs/program-traces_EN.md](docs/program-traces_EN.md), [docs/matriz_EN.md](docs/matriz_EN.md), [docs/GUIA_DEFENSA_EN.md](docs/GUIA_DEFENSA_EN.md) and [docs/cuantica/teoria_EN.md](docs/cuantica/teoria_EN.md). The Spanish originals keep the same names without `_EN`. Every section required by the rubric is covered below in English.

## 1. What it runs

Fixed 2-byte ISA. Fetch always reads both bytes. Registers: PC, MAR, MDR, IR, AX, BX, CX and DX. Flags: ZF, CF and SF. Physical RAM is 256 bytes (8 frames of 32), the virtual space is 512 bytes (16 pages of 32) and swap is 512 bytes. All 8 frames (0 through 7) are pageable. VPN 15 is the I/O window, with no RAM frame: the keyboard (ports `F0`–`F7`) and the LCD (`F8`–`FF`) have their own bytes. Cache is L1I (8 bytes), L1D (8 bytes) and a direct-mapped L2 of 4 lines of 8, with physical tags. One driver per bus; two drivers set the phase to `ERROR`.

`STEP` advances one micro-step, not one instruction. `HLT` is a normal end. A page fault is the normal path when the VPN is not in RAM (phases PF1 through PF4). It is not the `ERROR` phase.

The machine image lives on the hidden `_ESTADO` sheet. PANEL, Programas, PERIFERICOS and TRACE read or write that image. There is no second RAM. The `Laboratorio.html` dialog requests the same state through `simLabPaso` and `simLabEstado`.

## 2. Architecture

Source: [docs/diagramas/arquitectura_EN.mmd](docs/diagramas/arquitectura_EN.mmd) (Spanish labels: [arquitectura.mmd](docs/diagramas/arquitectura.mmd)).

```mermaid
flowchart LR
  subgraph hoja [Spreadsheet]
    PANEL[PANEL]
    PROG[Programs]
    PERI[PERIPHERALS]
    TRACE[TRACE 200]
  end
  subgraph estado [Single image]
    EST[_ESTADO]
  end
  subgraph cpu [CPU]
    REG[PC MAR MDR IR AX BX CX DX]
    ALU[ALU and flags]
    UC[Control unit]
  end
  subgraph mem [Memory]
    MMU[MMU]
    RAM[RAM 256 B]
    SWAP[Swap 512 B]
    TABLA[16 pages of 32 B]
  end
  subgraph cache [Physical cache]
    L1I[L1I 8 B]
    L1D[L1D 8 B]
    L2[L2 4 x 8 B]
  end
  subgraph es [I/O window VPN 15]
    FIFO[FIFO F0-F7]
    LCD[LCD F8-FF]
  end
  PANEL --> EST
  PROG --> EST
  PERI --> EST
  TRACE --> EST
  EST --> REG
  REG --> ALU
  UC --> REG
  REG --> MMU
  MMU --> L1I
  MMU --> L1D
  L1I --> L2
  L1D --> L2
  L2 --> RAM
  RAM <--> SWAP
  TABLA --> MMU
  MMU --> FIFO
  MMU --> LCD
```

## 3. Instruction cycle

Each call to `simMicroPaso` runs the current phase and leaves the next one. Fetch reads two bytes: the high byte in F2 and the low byte in F5. PC increments on each of those reads. Decode does not move registers. Execute depends on the opcode. `HLT` moves to `HALT` and stays there.

If the VPN is not present, that step is recorded as PF1 and a frame is chosen. A dirty victim goes through PF2 (32-byte write-back to swap) before PF3 (32-byte load from swap). PF4 updates the page table, invalidates cache lines for that frame and resumes F2, F5 or EX, depending on where the access was cut.

Source: [docs/diagramas/ciclo_EN.mmd](docs/diagramas/ciclo_EN.mmd) (Spanish labels: [ciclo.mmd](docs/diagramas/ciclo.mmd)).

```mermaid
flowchart TD
  F1["F1: PC to MAR"] --> F2["F2: read high byte and PC plus 1"]
  F2 -->|page present| F3["F3: MDR to IR high"]
  F3 --> F4["F4: PC to MAR"]
  F4 --> F5["F5: read low byte and PC plus 1"]
  F5 -->|page present| F6["F6: MDR to IR low"]
  F6 --> DEC["DECODE"]
  DEC --> EX["EX"]
  EX -->|ordinary instruction| F1
  EX -->|HLT| HALT["HALT normal end"]
  F2 -->|absent| PF1["PF1: choose frame"]
  F5 -->|absent| PF1
  EX -->|LD or ST absent| PF1
  PF1 -->|dirty victim| PF2["PF2: 32 B from RAM to swap"]
  PF1 -->|free frame or clean victim| PF3["PF3: 32 B from swap to RAM"]
  PF2 --> PF3
  PF3 --> PF4["PF4: table, invalidate cache and resume"]
  PF4 -->|resume fetch| F2
  PF4 -->|resume fetch| F5
  PF4 -->|resume data| EX
```

## 4. Virtual memory, frame table and page faults

A virtual address is 9 bits wide. The VPN is bits 8 through 5 and the offset is bits 4 through 0. The physical address is `PFN * 32 + offset` (8 bits). There are 16 virtual pages. **All 8 frames (0 through 7) are pageable**. VPN 15 is the I/O window (`1E0H`–`1FFH`): it is always present, takes no RAM frame and cannot be a victim; the keyboard and the LCD have their own 16 bytes (ports `F0`–`F7` and `F8`–`FF`). A fault requested on VPN 15 ends in `ERROR`.

The replacement policy is chosen on the PANEL (cell J47, «Reemplazo») or in the menu Simulador ▸ Política de reemplazo: **FIFO** (the page with the lowest `orden` leaves), **LRU** (the lowest `uso` leaves) or **RELOJ** (Clock, second chance). In RELOJ each page has a reference bit (`Ref`, column D of the table) set to 1 on every access; a hand sweeps the frames: if the page in the frame has `Ref = 1`, the bit is cleared and the hand moves on; the first page with `Ref = 0` is the victim and the hand stops at the next frame. Tested example (case 23 in `Pruebas.gs`): with all frames full, increasing `orden`, VPN 1 the least used and `Ref = 0` only on VPN 2, FIFO evicts VPN 0, LRU evicts VPN 1 and RELOJ evicts VPN 2. This selector has nothing to do with the Clock line of the control bus.

The measured P3 run has 11 faults, in this VPN order: 0, 2, 5, 9, 14, 3, 7, 11, 12, 0, 4. The first eight fill frames 0 through 7 (VPN 11 goes into frame 7). The next three replace with FIFO: VPN 12 evicts the code (VPN 0), the code comes back evicting VPN 2, and VPN 4 evicts VPN 5. Dirty VPN 9 is no longer evicted: there is no write-back in P3 (write-back is tested in cases 15 and 24 of `Pruebas.gs`, the latter from frame 7). The "Last fault" label stays on the last event. It does not mean the CPU is still faulting: P3 ends in `HLT`.

Source: [docs/diagramas/paginacion_EN.mmd](docs/diagramas/paginacion_EN.mmd) (Spanish labels: [paginacion.mmd](docs/diagramas/paginacion.mmd)).

```mermaid
flowchart TD
  VA["9-bit VA"] --> CORTE["VPN VA 8 to 5 and offset VA 4 to 0"]
  CORTE --> PRESENTE{"Present bit of the VPN"}
  PRESENTE -->|yes| PA["PA = PFN times 32 plus offset"]
  PRESENTE -->|no and VPN not 15| LIBRE{"Free frame 0 to 7"}
  PRESENTE -->|VPN 15| FIJA["I/O: always present, no frame"]
  LIBRE -->|yes| CARGA["PF3 loads the page"]
  LIBRE -->|no| FIFO["Victim by policy: FIFO lowest order, LRU lowest use, RELOJ Ref bit"]
  FIFO --> SUCIO{"Dirty"}
  SUCIO -->|yes| WB["PF2 writes 32 B to swap"]
  SUCIO -->|no| CARGA
  WB --> CARGA
  CARGA --> TABLA["PF4 installs the PFN and clears the victim"]
  TABLA --> INV["Invalidate cache lines of that frame"]
  INV --> PA
  FIJA --> MMIO["F0-F7 keyboard and F8-FF LCD, no cache"]
```

### Memory map

| Region | Range | Size | Notes |
| --- | --- | --- | --- |
| Virtual space | `000`–`1FF` | 512 B | 16 pages of 32 B. VA = VPN (bits 8–5) + offset (bits 4–0). |
| Physical RAM | `00`–`FF` | 256 B | 8 frames of 32 B. |
| Pageable frames | 0–7 | 256 B | All 8 frames are eligible for replacement (FIFO, LRU or RELOJ). |
| I/O window (VPN 15) | VA `1E0`–`1FF` | 16 device bytes | Always present, no RAM frame. IN and OUT skip the cache (`BYPASS`). |
| Keyboard queue | ports `F0`–`F7` | 8 B | Circular FIFO of the KBD device (in `_ESTADO`, row 77, A–H). |
| LCD buffer | ports `F8`–`FF` | 8 B | Eight characters (row 77, I–P). A ninth `OUT` does not write. |
| Swap | 16 pages of 32 B | 512 B | Backing store for virtual pages. |

`LD`, `ST`, jumps and `DB` reject the virtual window `1E0`–`1FF` (I/O of VPN 15). The keyboard and LCD are reached with `IN` and `OUT`.

## 5. L1I / L1D / L2 cache and buses

There are four data or address buses plus the RD, WR, CK and IO lines. Each bus has one driver (a tri-state buffer; everyone else stays High-Z). If two components try to write, the step enters `ERROR` and the destination is not updated.

L1I and L1D each hold one 8-byte line. L2 is direct-mapped, index `(PA >> 3) & 3`, physical tag `PA >> 5`. It is consulted after the MMU. Writes are write-through with write-allocate on a miss. A line has no dirty bit. A write hit in L1D updates RAM and, if the matching L2 line is present, that byte too. That maintenance increments `mant` and does not enter the L2 rate. L2 only counts demand that arrives because of an L1 miss.

Physical addresses `E0`–`FF` do not consult the cache. When a frame is replaced, lines whose base falls in those 32 bytes are invalidated.

On the measured P3 run: L1I 18 hits and 4 misses (81.8%), L1D 0 hits and 9 misses (5 from `LD` and 4 from `ST`), L2 0 hits and 13 misses. 4 + 9 = 13.

Source: [docs/diagramas/cache-buses_EN.mmd](docs/diagramas/cache-buses_EN.mmd) (Spanish labels: [cache-buses.mmd](docs/diagramas/cache-buses.mmd)).

```mermaid
flowchart LR
  subgraph buses [Buses one driver]
    DI["Internal address 9 b"]
    DATI["Internal data 8 b"]
    DE["Physical address 8 b"]
    DATE["External data 8 b"]
    CTRL["RD WR CK IO"]
  end
  CPU[CPU] --> DI
  CPU --> DATI
  DI --> MMU[MMU]
  MMU --> DE
  DE --> L1{"PA in E0-FF"}
  L1 -->|no| L1I[L1I or L1D of 8 B]
  L1I -->|miss| L2["Direct L2 4 lines of 8 B"]
  L2 -->|miss| RAM[RAM]
  L1 -->|yes| BYPASS["No cache: count BYPASS"]
  BYPASS --> RAM
  RAM --> DATE
  DATE --> CPU
  CPU --> CTRL
```

## 6. I/O peripherals

The keyboard queue is a circular 8-byte buffer at `F0`–`F7`, with head, tail and count. Backspace moves the tail back and writes 0 to that byte. `IN reg, [KBD]` reads the head. If the count is 0, `IN` **waits**: the CPU stays in EX, PC and the destination register do not change, banner B4 says «ESPERANDO TECLA» and the Execution console shows the notice. As soon as a key is typed on PERIFERICOS (or with Simulador ▸ Teclear), the next micro-step consumes it and continues; Run carries on by itself. PAUSE keeps the pending IN and RESET cancels it. `OUT [LCD], reg` writes at `F8` plus the cursor, up to 8 characters. A ninth `OUT` does not advance. Neither path goes through L1 or L2.

The PERIFERICOS sheet has QWERTY, Space and Backspace rows. Each key is a cell. A ninth key does not enter.

Source: [docs/diagramas/es_EN.mmd](docs/diagramas/es_EN.mmd) (Spanish labels: [es.mmd](docs/diagramas/es.mmd)).

```mermaid
flowchart TD
  TECLA["QWERTY Space or Backspace"] --> LLENA{"Count less than 8"}
  LLENA -->|no| RECHAZO["The ninth key is rejected"]
  LLENA -->|yes| COLA["RAM F0-F7 circular queue"]
  BORRAR["Backspace"] --> COLA
  COLA --> IN["IN AX KBD"]
  IN --> VACIA{"Count is 0"}
  VACIA -->|yes| ESPERA["IN waits: PC and register unchanged until a key arrives"]
  VACIA -->|no| BYTE["Delivers the byte and advances the head"]
  BYTE --> AX[AX]
  ESPERA --> COLA
  AX --> OUT["OUT LCD AX"]
  OUT --> HUECO{"Cursor less than 8"}
  HUECO -->|yes| LCD["RAM F8-FF and cursor plus 1"]
  HUECO -->|no| LLENALCD["LCD full: no write"]
```

## 7. ISA

This table comes from the code in `src/` (`SIM_OPCOD` and `simEmitirInstr` in `Ensamblador.gs`, `simPasoEX` and its helpers in `CPU.gs`). It is regenerated with `node docs/tools/isa_tabla.js en` (the bytes of every example are what the real assembler produces). The ISA has **26 instructions**, opcodes `00`–`19` (hex), and all of them are 2 bytes long: the fetch always reads both.

### Instruction format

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

### Registers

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

### Addressing modes

| Mode | Form | How it is encoded | Instructions |
| --- | --- | --- | --- |
| Implied | `NOP`, `HLT` | Opcode only. Byte 1 = `00`. | `NOP`, `HLT` |
| Immediate | `reg, imm` | Byte 1 = `imm8` (`00H`–`FFH`). | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` with an immediate |
| Register | `reg, reg` | Byte 1 = code of the source register in the 2 low bits. | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` with a register; `INC`, `DEC` (`reg` only) |
| Direct | `[addr]` | `A8` + byte 1 = 9-bit address. Goes through the MMU, L1D and L2. | `LD`, `ST`, and the jumps `JMP`, `JZ`, `JNZ`, `JC` (target) |
| Indirect through BX | `[BX]`, `[BX+100H]` | Byte 1 = `00`. `A8` = 0 for `[BX]` and 1 for `[BX+100H]`. Effective address `(A8 << 8) \| BX`. | opcodes `18` and `19` (`MOV`; `LD reg, [BX]` and `ST [BX], reg` are synonyms) |
| I/O port | `[KBD]`, `[LCD]` | No address in the instruction. The port comes from the queue (`F0`–`F7`) or from the LCD cursor (`F8`–`FF`). It does not go through the cache. | `IN`, `OUT` |

### Complete ISA table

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

"EX micro-steps" counts the micro-steps of the EX phase without a page fault, with the data page already present. Each one publishes a different control word, broken down in [control-word_EN.md](docs/control-word_EN.md#ex-signals-instruction-by-instruction). For `IN` the example assumes a key is already in the queue; with an empty queue micro-step 2 repeats until one arrives.

### Flags

There is no `JS`. The CF of a subtraction is 1 if the result is negative before it is cut to 8 bits. For addition, CF is 1 if the result exceeds 255. SF is bit 7 of the result. ZF is the result being zero. `MOV`, `LD`, `ST`, `IN`, `OUT` and the jumps do not touch the flags. `AND` and `OR` update ZF and SF and leave CF as it was. `CMP` computes like `SUB` but does not write the register.

### Address rules

- `LD`, `ST`, the jumps and `DB` reject the window `1E0`–`1FF` (VPN 15, the I/O). Use `IN` and `OUT` for the keyboard and the LCD.
- **Indirect through BX (#93).** `MOV reg, [BX]` (opcode `18`) reads memory at the address held in BX and `MOV [BX], reg` (opcode `19`) writes it. Since BX has 8 bits, `[BX]` covers `000`–`0FF` and `[BX+100H]` sets A8 = 1 and covers `100`–`1FF`. In EX the first micro-step is `En_BX` and `Ld_MAR` (BX travels over the internal address bus to MAR); after that it goes like `LD`/`ST`: MMU, L1D/L2 cache and RAM. If the effective address falls in `1E0`–`1FF`, the CPU ends in ERROR and does not touch the keyboard or the LCD.
- The assembler rejects `[CX]`, `[BX+50H]`, memory to memory and `LD [BX], reg` with a line message.
- Immediates from `00H` to `FFH`; addresses from `000H` to `1FFH`. The assembler accepts `H`, `B`, `0x` and decimal.

### Real encoding examples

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

## 8. Control word

Every micro-step publishes a **28-bit** control word: one signal per bit, 0 or 1. The data in this file comes from the real engine (`SIM_SENALES`, `simPalabraHex` and `simBitsTexto` in `Estado.gs`; the steps are in `CPU.gs`). They can be reproduced with `node docs/tools/micropalabra.js "<instruction>" …` and `node docs/tools/isa_tabla.js en ex`.

The word is shown as 28 bits (the panel joins them without spaces) and as **7 hexadecimal digits** with a trailing `H` (`simPalabraHex`). 28 bits are 7 groups of 4: the first digit covers bits 27–24 and the last one bits 3–0. The leftmost bit (27) is `En_PC`; the rightmost (0) is `ALU0`. A signal that is alone in the word gives the mask in the "Mask" column; the word of a step is the sum (OR) of the masks of its active signals.

### Bit-by-bit breakdown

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

![Instr. and Palabra rows of the panel during `MOV [BX], AX`: Palabra 4004000H, IR C800H](docs/img/panel-instr-palabra-bx.png)

![MICRO-PALABRA strip with Ld_MAR and En_BX in green, and the internal address bus with BX 040H](docs/img/micropalabra-bx-4004000H.png)

*Real screenshots of the sheet, with `MOV [BX], AX` on the first EX micro-step (BX = 40H). In the strip of the second screenshot the PALABRA cell is clipped on the left and reads `004000H`; the full value is the one in the "Palabra" row of the first one: `4004000H`.*

### Signals of the fixed phases

These words are identical for every instruction (checked against the engine):

| Phase | Word | Signals | What happens |
| --- | --- | --- | --- |
| F1 and F4 | `C000000H` | `En_PC`, `Ld_MAR` | The internal address goes from PC to MAR. |
| F2 and F5 | `28000C0H` | `Mem_R`, `Ld_MDR`, `En_MAR`, `INC_PC` | Reads the byte (through MMU and cache) into MDR. PC increases. |
| F3 | `0600000H` | `En_MDR`, `Ld_IRH` | MDR to IR high. |
| F6 | `0500000H` | `En_MDR`, `Ld_IRL` | MDR to IR low. |
| DECODE | `0000000H` | none | No transfer. It publishes the instruction text. |
| PF1–PF4 | `0000000H` | none | A page fault turns no signal on: it moves blocks between RAM and swap. |

### EX signals instruction by instruction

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

### Annotated example: `ADD AX, DX` in P1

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

### Annotated example: `MOV [BX], AX` (the screenshot above)

Instruction at `VA 004` with BX = `40H`; bytes `C8 00` (opcode 25 `11001`, reg 0, A8 0), IR `C800H`. Its three EX micro-steps:

| EX | Hex | Signals | What happens |
| ---: | --- | --- | --- |
| 1 | `4004000H` | `Ld_MAR` `En_BX` | BX (`40`) over the internal address bus to MAR (`040H`). It is the micro-step in the screenshot. |
| 2 | `0810000H` | `Ld_MDR` `En_AX` | AX to the data bus and to MDR. |
| 3 | `1400080H` | `Mem_W` `En_MDR` `En_MAR` | MMU and cache; MDR is written to physical RAM. If the VPN is not present, a page fault comes first (PF1–PF4, word `0000000H`). |

`4004000H` = bit 26 `Ld_MAR` (`4000000H`) + bit 14 `En_BX` (`0004000H`).

An earlier draft listed 23 signals and a single `Ld_IR`, with 6-digit hexadecimal codes. That vector is not the one in `SIM_SENALES`. This file does not repeat those hexadecimals.

## 9. User manual

No web app is required. The manifest has only these two scopes:

- `https://www.googleapis.com/auth/spreadsheets.currentonly`
- `https://www.googleapis.com/auth/script.container.ui`

### Files in the copy's project

Paste these thirteen files into the copy's Apps Script project, using the same names:

| File | Role |
| --- | --- |
| `Estado.gs` | Single image: registers, RAM, swap, table, cache, trace. |
| `Cache.gs` | L1I, L1D and L2. |
| `Memoria.gs` | Translation, FIFO / LRU / RELOJ (Clock) and page fault. |
| `ES.gs` | 8-byte queue and 8-byte LCD. |
| `CPU.gs` | One micro-step per call. |
| `Ensamblador.gs` | P1, P2 and P3 catalog, plus the assembler. |
| `Interfaz.gs` | PANEL v3d: animated buses, tri-state taps, micro-word and alerts. |
| `Editor.gs` | CRUD editor on the PROGRAMAS sheet, catalog, and LOAD of the editor text. |
| `Main.gs` | Menu, controls, keyboard and dialog. |
| `Pruebas.gs` | 25 engine test cases. |
| `Laboratorio.html` | Auxiliary dialog. |
| `Consola.html` | «Consola de ejecución» sidebar: chains the Run sections. |
| `appsscript.json` | Time zone `America/La_Paz` and the two scopes above. |

### First-time setup

1. Open Extensions, Apps Script, on the copy. Do not use an original spreadsheet's project.
2. Replace or create the thirteen files. Save.
3. In the editor choose `simPrepararEstaCopia` and click Run. Accept the spreadsheet consent and, if it appears, the container-UI consent.
4. If the Programas editor does not match the program already in the CPU, run `simAlinearEditorAlEstado`. Do not use Load for that.
5. Reload the spreadsheet. The Simulador menu appears when it opens.
6. The lab opens from Simulador, Laboratorio visual. It is not a web page.

`simPrepararEstaCopia` redraws PANEL, PERIFERICOS and TRACE. If `_ESTADO` already has the `SIM-ESTADO-v1` mark, it does not wipe the image.

### Controls

The interface is the [linked spreadsheet](https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802): registers and ALU on the left, a 16×16 RAM on the right, and below that the cache, virtual memory and frame table. In a 1280 px-wide window about 750 px are useful; the rest needs scrolling. There is no HEX/DEC/BIN switch.

| Control | Effect |
| --- | --- |
| STEP | One micro-step. Not a full instruction. |
| RUN | Runs until `HLT`, `ERROR` or PAUSE. Each Apps Script execution lasts at most 30 s, so Run advances in 25 s sections that resume from `_ESTADO`. With the **Execution console** open, sections are chained automatically and RUN does not need to be clicked again. |
| LOAD | Assembles and loads **exactly the text in the editor** (PROGRAMAS sheet, B7:B66), even if it is not saved. If there are errors, they are marked in column C and the CPU is not touched. |
| PAUSE | Stops Run after the current micro-step and breaks the chain of sections. Registers, PC, phase and memory are kept; STEP or RUN continue from there. |
| RESET | Returns to F1 with PC 0 and keeps the program and swap. |
| Programa (N3) | Lists the catalog IDs (P1, P2, P3 and saved ones). Opens the chosen program **in the editor**; the CPU is not loaded until LOAD. |
| En CPU | Shows the program stored in `_ESTADO`. |
| DELAY (Q3) | Delay in ms (50–5000). At 50 ms, STEP does not animate and RUN goes in batches of 20; at 1000 ms, each micro-step is animated in 2 frames of 333 ms. |

The menu repeats Step, Run, Stop, Reset, Type, Clear queue, Edit memory, Run in-memory tests and Visual lab. The **Programas (editor)** submenu has Open, New, Save, Delete…, Assemble, Assemble and load (LOAD), Restore examples P1-P3 and Align editor. The **Alertas (demostración)** submenu fires the unknown-opcode, VA-out-of-range and PA-out-of-range alerts.

### Execution console (continuous Run)

Menu Simulador ▸ **Run continuo (Consola de ejecución)** opens a sidebar with STEP, RUN, PAUSE and RESET. While it is open, RUN (in the sidebar or the PANEL checkbox) chains 25 s sections until `HLT`, `ERROR` or PAUSE; banner B4 shows progress (`RUN continuo · N micro-pasos · PC · fase`). It uses no installable triggers and no new scopes: the sidebar calls the server section by section. Without the console, the RUN checkbox runs one section and, if the program has not finished, the banner says to open the console or click RUN again.

STEP reads `_ESTADO` with a single read and only rewrites the blocks that changed (RAM, swap, page table, cache and the new trace rows).

P1, P2 and P3 are **source code opened in the editor**: they are not injected behind the scenes. LOAD always assembles what is visible in the editor. On the PROGRAMAS sheet, checkboxes I7:I14 (ABRIR, NUEVO, GUARDAR, BORRAR, ENSAMBLAR, ENSAMBLAR Y CARGAR, RESTAURAR, PANEL) do the same as the submenu; BORRAR and RESTAURAR need a second click within 15 s.

### How to load a catalog program

1. On the panel, choose P1, P2 or P3 in Programa (N3). The code opens in the PROGRAMAS editor; you can change it.
2. Click LOAD. It assembles the editor text, replaces the CPU image and leaves PC at 000H.
3. For P2 there is no need to type first: with RUN, the program waits at each `IN` and the LCD updates as you type on PERIFERICOS.
4. Click STEP (one micro-step) or RUN (until `HLT`).
5. Read registers, flags, TRACE, HIT/MISS and, when it applies, the queue and the LCD.

`SIM_TRAZA_MAX` is 200. The TRACE sheet shows those rows. The panel shows the last 12.

## 10. Catalog programs

The three demos live in `simCatalogo()` in `src/Ensamblador.gs` and on the CATALOGO sheet. Choosing one opens it in the editor; LOAD assembles the editor text into swap and leaves PC at the first instruction. Figures were read from the copy after Load and Run, and kept after `9ab18d4` for P3. Twenty local tests and the same twenty on Google: 0 failures.

### P1. Arithmetic AX BX CX DX

Computes `AX = BX * CX` by adding DX (a copy of BX) as many times as CX says.

```
MOV AX, 00H
MOV BX, 04H
MOV CX, 03H
MOV DX, BX
loop:
ADD AX, DX
DEC CX
JNZ loop
HLT
```

1. `MOV AX, 00H` clears the accumulator.
2. `MOV BX, 04H` and `MOV CX, 03H` load the factors 4 and 3.
3. `MOV DX, BX` keeps a copy of 4 in DX. BX is not touched again, so the original factor is still readable at the end.
4. The `loop` does `AX ← AX + DX` and `CX ← CX - 1`. While CX is not zero, `JNZ loop` goes back to the label.

| Pass | Before: AX, CX | ADD AX, DX | DEC CX | JNZ taken? |
| --- | --- | --- | --- | --- |
| 1 | 00, 03 | AX = 04 | CX = 02 | yes |
| 2 | 04, 02 | AX = 08 | CX = 01 | yes |
| 3 | 08, 01 | AX = 0C | CX = 00, ZF = 1 | no |

5. `HLT` ends the run. There are eight 2-byte instructions, so PC is `010`. Measured result: AX `0C` (12, which is 4 times 3), BX `04`, CX `00`, DX `04`, ZF 1. L1I: 26 hits and 2 misses.

### P2. Keyboard to LCD echo

Copies eight bytes from the keyboard to the LCD. With an empty queue, each `IN` waits for a key (#94): you can click RUN first and type on PERIFERICOS afterwards, and the LCD fills up. Keys can also be queued beforehand, as in the figures below.

```
MOV CX, 08H
echo:
IN AX, [KBD]
OUT [LCD], AX
DEC CX
JNZ echo
HLT
```

1. `MOV CX, 08H` sets eight rounds.
2. Each round, `IN AX, [KBD]` pops one byte from the circular queue at `F0`–`F7` and `OUT [LCD], AX` writes it at `F8` plus the cursor.
3. `DEC CX` and `JNZ echo` repeat until CX reaches 0.

If H, O, L and A are pressed first, the queue shows 72, 79, 76 and 65 (those letters in ASCII) and the count is 4.

| Round | IN reads | OUT writes on the LCD |
| --- | --- | --- |
| 1 to 4 | 48H, 4FH, 4CH, 41H (H O L A) | `48 4F 4C 41` |
| 5 | empty queue: `IN` waits («ESPERANDO TECLA»), PC and AX unchanged | nothing yet |
| 5 to 8 (after typing `1234`) | 31H, 32H, 33H, 34H | `31 32 33 34` |

At the end the queue is empty and the LCD is `48 4F 4C 41 31 32 33 34` (`HOLA1234`). A ninth character would not have entered the queue or the LCD. Backspace, if used before Run, removes the last key that has not been read yet.

### P3. Scattered accesses

Walks nine different pages without using VPN 15 (the I/O window, `1E0H`–`1FFH`). The code sits in page 0. Data is planted with `ORG` / `DB`, and some addresses are later overwritten by `ST`. There are 8 pageable frames and nine pages, so FIFO eventually evicts pages (including the code); a dirty victim would be written back.

```
LD AX, [40H]
LD BX, [A0H]
ADD AX, BX
ST [120H], AX
ST [1C0H], BX
LD CX, [60H]
ST [E0H], CX
LD DX, [160H]
ST [180H], DX
LD AX, [80H]
HLT
```

Initial data (virtual address → VPN → value):

| Address | VPN (`addr >> 5`) | Initial value | What the program does |
| --- | --- | --- | --- |
| `40H` | 2 | `01H` | `LD AX` reads 01. |
| `A0H` | 5 | `02H` | `LD BX` reads 02. |
| `60H` | 3 | `03H` | `LD CX` reads 03. |
| `80H` | 4 | `0AH` | The last `LD AX` leaves AX at `0A` and hides the sum. |
| `E0H` | 7 | `05H` | `ST CX` writes 03. This is virtual page 7, not the I/O window `1E0H`–`1FFH`. |
| `120H` | 9 | `06H` | `ST AX` writes the sum 03. This page becomes dirty. |
| `160H` | 11 | `04H` | `LD DX` reads 04. |
| `180H` | 12 | `09H` | `ST DX` writes 04. |
| `1C0H` | 14 | `07H` | `ST BX` writes 02. |

Walkthrough:

1. `LD AX, [40H]` sets AX = 01. `LD BX, [A0H]` sets BX = 02.
2. `ADD AX, BX` leaves AX = 03. That sum is not AX's final value.
3. `ST [120H], AX` stores 03 in VPN 9 (the page becomes dirty). `ST [1C0H], BX` stores 02 in VPN 14.
4. `LD CX, [60H]` sets CX = 03. `ST [E0H], CX` stores 03 in VPN 7.
5. `LD DX, [160H]` sets DX = 04. `ST [180H], DX` stores 04 in VPN 12.
6. `LD AX, [80H]` sets AX = 0A. That is why AX is not 03 at the end.
7. `HLT` occupies `014H`–`015H`. Fetch already added both bytes, so PC is `016`, MAR is `015` and IR is `0800` (`08 00` is HLT).

Measured page faults, in VPN order: 0, 2, 5, 9, 14, 3, 7, 11, 12, 0, 4. The first eight fill frames 0 through 7 (code in VPN 0 and data in 2, 5, 9, 14, 3, 7 and 11; VPN 11 uses the eighth frame). The next three replace. The repeated 0 is the code: FIFO evicted it and it had to be brought back. There is no write-back any more: dirty VPN 9 is still in RAM at the end.

Measured result: `HLT`, PC `016`, AX `0A`, BX `02`, CX `03`, DX `04`, MAR `015`, IR `0800`, flags 0. 140 micro-steps. Cache: L1I 18 hits and 4 misses (81.8%), L1D 0 hits and 9 misses (5 loads and 4 stores), L2 0 hits and 13 misses.

Details and limits: [docs/program-traces_EN.md](docs/program-traces_EN.md) and [docs/matriz_EN.md](docs/matriz_EN.md). Oral defense notes: [docs/GUIA_DEFENSA_EN.md](docs/GUIA_DEFENSA_EN.md).

## 11. Gitflow and Kanban

Work is split into repository issues and tracked on the [GitHub Project board](https://github.com/users/alainflores-T/projects/5) (Backlog, To Do, In Progress, In Review, Done).

- `main` holds the stable version.
- `develop` is the integration branch.
- Each issue is developed on a personal branch `feature/<github-username>/<n>-slug`, for example `feature/alainflores-T/16-cpu-cycle`.
- Commits are frequent and semantic (`feat`, `fix`, …) and mention the issue.
- Changes reach `develop` through a Pull Request reviewed by another teammate. The body includes `Closes #N` when the issue is complete.
- Nobody works directly on `main`. `main` receives `develop` at the end.

Alain (CPU, buses, control word and documentation integration), Juan (virtual memory, paging and cache) and Chry (I/O, visual identity and programs) open branches under their own usernames so the commit graph shows each person's work.

## 12. Limits that matter

- Sheet Stop during a Run is not validated. Pause, resume and Reset were tested in the HTML lab and stayed still for 5 seconds. That is a different control.
- The stored trace is 200 micro-steps (`SIM_TRAZA_MAX` in `Estado.gs`). It is not 80. The panel shows the last 12.
- The native panel uses about 750 px of a 1280 px width, and virtual memory needs scrolling. It does not reproduce the HTML dialog.
- There is no HEX/DEC/BIN switch.
- People using the copy removed protections by hand. `simPrepararEstaCopia` can put them back. Sharing the file is not that protection: everyone sees the same CPU.
- All 8 physical frames are pageable (#92); I/O does not reserve a frame.

## 13. Quantum module

Outside the Sheets simulator. The script in [quantum/](quantum/) builds the Bell state $|\Phi^+\rangle$ with Qiskit (H and CNOT), measures it 1024 times on `AerSimulator` and saves the histogram. Instructions and the versioned-run result: [quantum/README_EN.md](quantum/README_EN.md). The theory is in [docs/cuantica/teoria.md](docs/cuantica/teoria.md).

## More

- [Quantum module (Bell state |Φ⁺⟩)](quantum/README_EN.md) · Spanish: [quantum/README.md](quantum/README.md)
- [Install and use](docs/manual_EN.md) · Spanish: [manual.md](docs/manual.md)
- [Architecture](docs/arquitectura_EN.md) · Spanish: [arquitectura.md](docs/arquitectura.md)
- [ISA](docs/ISA_EN.md) · Spanish: [ISA.md](docs/ISA.md)
- [Control word](docs/control-word_EN.md) · Spanish: [control-word.md](docs/control-word.md)
- [P1, P2 and P3 results](docs/program-traces_EN.md) · Spanish: [program-traces.md](docs/program-traces.md)
- [Evidence and limits](docs/matriz_EN.md) · Spanish: [matriz.md](docs/matriz.md)
- [Defense guide](docs/GUIA_DEFENSA_EN.md) · Spanish: [GUIA_DEFENSA.md](docs/GUIA_DEFENSA.md)
- [Quantum computing theory (G5)](docs/cuantica/teoria_EN.md) · Spanish: [teoria.md](docs/cuantica/teoria.md)
- [Commit convention and history](CONTRIBUTING_EN.md) · Spanish: [CONTRIBUTING.md](CONTRIBUTING.md)
- Loose diagrams: [docs/diagramas](docs/diagramas) (English labels in `*_EN.mmd`: [arquitectura](docs/diagramas/arquitectura_EN.mmd), [ciclo](docs/diagramas/ciclo_EN.mmd), [paginacion](docs/diagramas/paginacion_EN.mmd), [cache-buses](docs/diagramas/cache-buses_EN.mmd), [es](docs/diagramas/es_EN.mmd))
