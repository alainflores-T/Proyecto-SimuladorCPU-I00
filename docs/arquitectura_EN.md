# Architecture

Back to [README_EN.md](../README_EN.md). Manual: [manual_EN.md](manual_EN.md). ISA: [ISA_EN.md](ISA_EN.md). Control word: [control-word_EN.md](control-word_EN.md). Spanish original: [arquitectura.md](arquitectura.md).

The image lives in the hidden sheet `_ESTADO`. PANEL, Programas, PERIFERICOS and TRACE read or write that image. There is no second RAM. The `Laboratorio.html` dialog requests the same state through `simLabPaso` and `simLabEstado`.

Diagram source: [diagramas/arquitectura_EN.mmd](diagramas/arquitectura_EN.mmd).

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

## Cycle

Each call to `simMicroPaso` executes the current phase and leaves the next one set. Fetch reads two bytes. The high byte enters in F2 and the low byte in F5. PC increments on each of those reads. Decode moves no registers. Execute depends on the opcode. `HLT` moves to `HALT` and stays there.

If the VPN is not present, that step is recorded as PF1 and a frame is chosen. A dirty victim goes through PF2 before PF3. PF4 updates the page table, invalidates the cache lines of that frame and resumes F2, F5 or EX, depending on where the access was interrupted.

Source: [diagramas/ciclo_EN.mmd](diagramas/ciclo_EN.mmd).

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

## Translation and replacement

A virtual address is 9 bits wide. The VPN is bits 8 through 5 and the offset is bits 4 through 0. The physical address is `PFN * 32 + offset` (8 bits). There are 16 virtual pages. **All 8 frames (0 through 7) are pageable**. VPN 15 is the I/O window (`1E0H`–`1FFH`): it is always present, takes no RAM frame and cannot be a victim; the keyboard and the LCD have their own 16 bytes (ports `F0`–`F7` and `F8`–`FF`). A fault requested on VPN 15 ends in `ERROR`.

The replacement policy is chosen on the PANEL (cell J47, «Reemplazo») or in the menu Simulador ▸ Política de reemplazo: **FIFO** (the page with the lowest `orden` leaves), **LRU** (the lowest `uso` leaves) or **RELOJ** (Clock, second chance). In RELOJ each page has a reference bit (`Ref`, column D of the table) set to 1 on every access; a hand sweeps the frames: if the page in the frame has `Ref = 1`, the bit is cleared and the hand moves on; the first page with `Ref = 0` is the victim and the hand stops at the next frame. Tested example (case 23 in `Pruebas.gs`): with all frames full, increasing `orden`, VPN 1 the least used and `Ref = 0` only on VPN 2, FIFO evicts VPN 0, LRU evicts VPN 1 and RELOJ evicts VPN 2. This selector has nothing to do with the Clock line of the control bus.

The measured P3 run has 11 faults, in this VPN order: 0, 2, 5, 9, 14, 3, 7, 11, 12, 0, 4. The first eight fill frames 0 through 7 (VPN 11 goes into frame 7). The next three replace with FIFO: VPN 12 evicts the code (VPN 0), the code comes back evicting VPN 2, and VPN 4 evicts VPN 5. Dirty VPN 9 is no longer evicted: there is no write-back in P3 (write-back is tested in cases 15 and 24 of `Pruebas.gs`, the latter from frame 7). The "Last fault" label stays on the last event. It does not mean the CPU is still faulting: P3 ends in `HLT`.

Source: [diagramas/paginacion_EN.mmd](diagramas/paginacion_EN.mmd).

```mermaid
flowchart TD
  VA["9-bit VA"] --> CORTE["VPN VA 8 to 5 and offset VA 4 to 0"]
  CORTE --> PRESENTE{"P bit of the VPN"}
  PRESENTE -->|yes| PA["PA = PFN times 32 plus offset"]
  PRESENTE -->|no and VPN other than 15| LIBRE{"Is a frame 0 to 7 free"}
  PRESENTE -->|VPN 15| FIJA["I/O: always present, no frame"]
  LIBRE -->|yes| CARGA["PF3 loads the page"]
  LIBRE -->|no| FIFO["Victim by policy: FIFO lowest order, LRU lowest use, RELOJ Ref bit"]
  FIFO --> SUCIO{"Dirty"}
  SUCIO -->|yes| WB["PF2 writes 32 B to swap"]
  SUCIO -->|no| CARGA
  WB --> CARGA
  CARGA --> TABLA["PF4 installs PFN and clears the victim"]
  TABLA --> INV["Invalidate cache lines of that frame"]
  INV --> PA
  FIJA --> MMIO["F0-F7 keyboard and F8-FF LCD uncached"]
```

## Cache and buses

There are four data or address buses and the RD, WR, CK and IO lines. Each bus has one driver. If two want to drive it, the step goes to `ERROR` and does not update the destination.

L1I and L1D have one 8-byte line. L2 is direct-mapped, index `(PA >> 3) & 3`, physical tag `PA >> 5`. It is looked up after the MMU. Write-through and write-allocate. The line has no dirty bit. A write hit in L1D updates RAM and, if the L2 line matches, that byte too. That maintenance adds to `mant` and does not enter the L2 rate. L2 only counts demand that arrives through an L1 miss.

Physical addresses `E0`–`FF` do not look up the cache. The counter records `BYPASS`. When a frame is replaced, the lines whose base falls in those 32 bytes are invalidated.

In the measured P3: L1I 18 hits and 4 misses (81.8 %), L1D 0 hits and 9 misses (5 from `LD` and 4 from `ST`), L2 0 hits and 13 misses. 4 + 9 = 13.

Source: [diagramas/cache-buses_EN.mmd](diagramas/cache-buses_EN.mmd).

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
  L1I -->|miss| L2["L2 direct-mapped 4 lines of 8 B"]
  L2 -->|miss| RAM[RAM]
  L1 -->|yes| BYPASS["No cache: counts BYPASS"]
  BYPASS --> RAM
  RAM --> DATE
  DATE --> CPU
  CPU --> CTRL
```

## Keyboard and LCD

The queue is a circular 8-byte buffer at `F0`–`F7`, with head, tail and count. Backspace moves the tail back and sets that byte to 0. `IN` reads the head. If the count is 0, `IN` **waits**: the CPU stays in EX, the PC and the destination register do not change and the banner reads "ESPERANDO TECLA" until a key is typed (it no longer delivers `00`). `OUT` writes at `F8` plus the cursor, up to 8 characters. The ninth `OUT` does not advance. Neither of them goes through L1 or L2.

Source: [diagramas/es_EN.mmd](diagramas/es_EN.mmd).

```mermaid
flowchart TD
  TECLA["QWERTY key Space or Backspace"] --> LLENA{"Count less than 8"}
  LLENA -->|no| RECHAZO["The ninth does not fit"]
  LLENA -->|yes| COLA["RAM F0-F7 in the circular queue"]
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
  HUECO -->|no| LLENALCD["LCD full: does not write"]
```

## Trace

`SIM_TRAZA_MAX` is 200. Each micro-step pushes one row and, past 200, the oldest is forgotten. The TRACE tab shows those 200 rows. The panel shows only the last 12. P3 uses 140, so it fits entirely.

## Sheet and dialog

The panel places registers and ALU on the left and the 16×16 RAM on the right. The cache, the two halves of virtual memory and the page table are further down: in a window 1280 px wide about 750 px are usable and the rest needs scrolling. There are no HEX, DEC, BIN or INSTRU buttons. The auxiliary dialog draws wires in the gap between columns. It is not the sheet's design, and the sheet does not try to copy it pixel for pixel.
