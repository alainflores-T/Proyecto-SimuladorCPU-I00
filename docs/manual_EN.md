# Installation and use

Back to [README_EN.md](../README_EN.md). Architecture: [arquitectura_EN.md](arquitectura_EN.md). Spanish original: [manual.md](manual.md).

The main sheet is the copy <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>. The script project of that copy is `1yTRwU6iB3LEfVmbfgtJ4zxun26nDwDUNQB5t3nJ_WPCnoJQD6WwEQvzD`. Do not deploy a web app.

## Files

Paste these thirteen files into the copy's project, with the same names:

| File | Role |
| --- | --- |
| `Estado.gs` | Single image: registers, RAM, swap, page table, cache, trace. |
| `Cache.gs` | L1I, L1D and L2. |
| `Memoria.gs` | Translation, FIFO / LRU / RELOJ (Clock) and page fault. |
| `ES.gs` | 8-entry queue and 8-character LCD. |
| `CPU.gs` | One micro-step per call. |
| `Ensamblador.gs` | Catalog of P1, P2 and P3, and the assembler. |
| `Interfaz.gs` | PANEL v3d: animated buses, tri-state taps, micro-word and alerts. |
| `Editor.gs` | CRUD editor on the PROGRAMAS sheet, catalog, and LOAD of the editor text. |
| `Main.gs` | Menu, controls, keyboard and dialog. |
| `Pruebas.gs` | 25 engine test cases. |
| `Laboratorio.html` | Auxiliary dialog. |
| `Consola.html` | «Consola de ejecución» sidebar: chains the Run sections. |
| `appsscript.json` | Time zone `America/La_Paz` and the two scopes below. |

Scopes, and no others:

- `https://www.googleapis.com/auth/spreadsheets.currentonly`
- `https://www.googleapis.com/auth/script.container.ui`

## First time

1. Open Extensions, Apps Script, in the copy. Do not use the project of an original sheet.
2. Replace or create the thirteen files. Save.
3. In the editor choose `simPrepararEstaCopia` and press Run. Accept the sheet consent and, if it appears, the container UI consent.
4. If the Programs editor does not match the program already in the CPU, run `simAlinearEditorAlEstado`. Do not run Load for that.
5. Reload the sheet. The Simulador menu appears when it opens.
6. The lab opens from the sheet menu: Simulador, Laboratorio visual. It is not a web page. If the dialog consent did not appear in step 3, run `simAbrirLab` once from the editor of that same copy and accept. That function only opens the dialog.

`simPrepararEstaCopia` repaints PANEL, PERIFERICOS and TRACE. If `_ESTADO` already has the marker `SIM-ESTADO-v1`, it does not erase the image. It can also reinstall the sheet protection that someone removed by hand. Sharing the file with another person is a different permission: it is not the same as that protection, and both people drive the same CPU.

`simAlinearEditorAlEstado` reads the stored identifier (`P1`, `P2` or `P3`) and rewrites the source and the listing from the catalog. It does not write `_ESTADO`. If the identifier is not one of those three, it leaves the editor as it is.

## Panel tour

The PANEL sheet is the main interface. This real screenshot shows the panel with P3 at `HLT` and the test line in row 45 in green: "✔ Pruebas OK · motor 25/25 · interfaz 218/218 · editor y alertas 7/7" (tests OK · engine 25/25 · interface 218/218 · editor and alerts 7/7).

![Full panel with P3 stopped at HLT and the test line OK](img/panel-pruebas-ok.png)

*Real screenshot of the working sheet (v4). The "Pruebas" line in row 45 comes from the Simulador ▸ Correr pruebas en memoria menu item. The cache table in this screenshot (L1I 19/3, L2 0/12) comes from an earlier P3 run; the current figures of the `develop` engine are L1I 18/4 and L2 0/13 ([program-traces_EN.md](program-traces_EN.md)). The page-table screenshot, taken later, already shows L2 0/13.*

| Zone (top to bottom) | What it shows | Where it is explained |
| --- | --- | --- |
| Rows 2–3: controls and selectors | STEP, RUN, PAUSE, RESET, LOAD; Programa, Delay (ms), Próx. fase, Evento and En CPU. | [Controls](#controls) |
| Row 4: banner | Overall status: "RUN en marcha", "ESPERANDO TECLA", alerts. | [Console](#execution-console-continuous-run) and [Alerts](#alerts) |
| REGISTROS, ALU and 256 B RAM | PC, AX, BX, CX, DX, MAR, MDR, IR, phase, instruction, control word, flags, and the 16×16 RAM with the last PA in amber. | [arquitectura_EN.md](arquitectura_EN.md) |
| BUS DEL SISTEMA | DIR, DATOS and CTRL: driver and value of each bus, with `Z` when nobody drives it. | [control-word_EN.md](control-word_EN.md) |
| BUS DE CONTROL and MICRO-PALABRA | READ, WRITE, CLOCK, RESET, EN I/O lines and the control word signals. | [control-word_EN.md](control-word_EN.md#what-the-panel-shows) |
| E/S · LCD and keyboard queue | 8×1 LCD, F0–F7 queue, QWERTY keyboard, program editor, TRACE. | [Keyboard and LCD](#keyboard-and-lcd) |
| CACHÉ L1I / L1D / L2 | Lines, hits, misses and rate per level. | [arquitectura_EN.md](arquitectura_EN.md#cache-and-buses) |
| Page table, virtual memory and bus history | VPN, P, frame, Dirty, Ref, state; the 512 virtual bytes; the last 12 micro-steps. | [Virtual memory](#virtual-memory-and-bx-addressing-on-the-panel) |

## Controls

On the panel, the checkboxes are the controls that actually drive the engine:

| Control | Effect |
| --- | --- |
| STEP | One micro-step. Not a whole instruction. |
| RUN | Runs until `HLT`, `ERROR` or PAUSE. Each Apps Script execution lasts at most 30 s, so Run advances in 25 s sections that resume from `_ESTADO`. With the **Execution console** open, sections are chained automatically and RUN does not need to be clicked again. |
| LOAD | Assembles and loads **exactly the text in the editor** (PROGRAMAS sheet, B7:B66), even if it is not saved. If there are errors, they are marked in column C and the CPU is not touched. |
| PAUSE | Stops Run after the current micro-step and breaks the chain of sections. Registers, PC, phase and memory are kept; STEP or RUN continue from there. |
| RESET | Returns to F1 with PC 0 and keeps the program and the swap. |
| Programa (N3) | Lists the catalog IDs (P1, P2, P3 and saved ones). Opens the chosen program **in the editor**; the CPU is not loaded until LOAD. |
| En CPU (In CPU) | Shows the program stored in `_ESTADO`. |
| DELAY (Q3) | Delay in ms (50–5000). At 50 ms, STEP does not animate and RUN goes in batches of 20; at 1000 ms, each micro-step is animated in 2 frames of 333 ms. |

The menu repeats Step, Run, Stop, Reset, Type, Clear queue, Edit memory, Run in-memory tests and Visual lab. The **Programas (editor)** submenu has Open, New, Save, Delete…, Assemble, Assemble and load (LOAD), Restore examples P1-P3 and Align editor. The **Alertas (demostración)** submenu fires the unknown-opcode, VA-out-of-range and PA-out-of-range alerts.

### Execution console (continuous Run)

Menu Simulador ▸ **Run continuo (Consola de ejecución)** opens a sidebar with STEP, RUN, PAUSE and RESET. While it is open, RUN (in the sidebar or the PANEL checkbox) chains 25 s sections until `HLT`, `ERROR` or PAUSE; banner B4 shows progress (`RUN continuo · N micro-pasos · PC · fase`). It uses no installable triggers and no new scopes: the sidebar calls the server section by section. Without the console, the RUN checkbox runs one section and, if the program has not finished, the banner says to open the console or click RUN again.

![Execution console open with P1 at HLT and chained slices](img/run-continuo-consola.png)

*Real screenshot: the "Consola de ejecución" sidebar (STEP, RUN, PAUSE, RESET) with the Run slices chained and the "RUN en marcha" status in the sidebar box.*

STEP reads `_ESTADO` with a single read and only rewrites the blocks that changed (RAM, swap, page table, cache and the new trace rows).

## Program editor (PROGRAMAS)

- **B2**: program ID (catalog list or a new ID). **B3**: name. **B7:B66**: one instruction per row.
- **Column C**: the error on each line (unknown mnemonic, invalid register, immediate or address out of range, missing label). **B4**: overall status.
- **Checkboxes I7:I14**: ABRIR, NUEVO, GUARDAR, BORRAR, ENSAMBLAR, ENSAMBLAR Y CARGAR, RESTAURAR, PANEL. BORRAR and RESTAURAR need a second click within 15 s.
- P1, P2 and P3 are code opened in the editor; they are not injected behind the scenes. LOAD (on the PANEL or with ENSAMBLAR Y CARGAR) assembles exactly the visible editor text. If there are errors, the CPU is not touched.
- Preparing the copy does not rewrite the editor source or the catalog (CATALOGO sheet).

> **Pending screenshot (editor):** a real screenshot of the PROGRAMAS tab (B2, B3, B7:B66, column C with errors and the I7:I14 checkboxes) is missing. None was made up: it has to be taken in the sheet and saved as `docs/img/editor-programas.png`.
>
> **Pending screenshot (LOAD with and without errors):** a real screenshot of LOAD flagging an invalid line in column C and of a successful LOAD with PC at `000H` is missing. Planned files: `docs/img/load-errores.png` and `docs/img/load-ok.png`.

## Keyboard and LCD

The PERIFERICOS tab has QWERTY rows, Space and Backspace. Each key is a cell. The checkbox below also enqueues. Eight positions at `F0`–`F7`. The ninth does not fit. Backspace removes the last key that has not been read yet.

If the count is 0, `IN` **waits**: the CPU stays in EX, PC and the destination register do not change, banner B4 says «ESPERANDO TECLA» and the Execution console shows the notice. As soon as a key is typed on PERIFERICOS (or with Simulador ▸ Teclear), the next micro-step consumes it and continues; Run carries on by itself. PAUSE keeps the pending IN and RESET cancels it. In P2 there is no need to type before Run: the LCD fills up as keys arrive.

![IN waiting for a key: orange banner, EX phase and the Console showing the notice](img/in-espera-tecla.png)

*Real screenshot: P2 with the KBD queue empty. The orange banner reads "ESPERANDO TECLA · IN AX, [KBD]", the phase stays in EX, MAR is `1F0H` and the Console shows the same notice.*

The LCD occupies `F8`–`FF`, eight characters. A ninth `OUT` does not go past `FF`. Those addresses do not go through the cache.

## Virtual memory and [BX] addressing on the panel

![Page table with 8 frames and VPN 15 as I/O, virtual memory and bus history, with P3 at HLT](img/p3-tabla-paginas-vpn15.png)

*Real screenshot: P3 at `HLT`. The page table (8 frames, RELOJ policy in J47) shows VPN 11 in frame 7 and VPN 15 as "E/S (sin marco)" (I/O, no frame). On the right, the 512 B virtual memory; below the table, the history of the last 12 micro-steps (EX, DECODE, F6, F5, …).*

![MOV [BX], AX on the first EX micro-step: BX on the internal address bus and MAR = 040H](img/bx-indirecto-panel.png)

*Real screenshot: `MOV [BX], AX` with BX = `40H`. IR = `C800H`, the internal address bus carries `BX 040H` and the word is `4004000H` (`Ld_MAR` and `En_BX`). Bit-by-bit detail in [control-word_EN.md](control-word_EN.md#annotated-example-mov-bx-ax-the-screenshot-above).*

## Alerts

When the engine detects a limit, the phase goes to `ERROR`, the B4 banner turns red ("⚠ ALERTA · type · detail · Use RESET or LOAD to continue.") and the CPU stops. The types are: unknown opcode, virtual address out of range (> `1FFH`), physical address out of range (> `FFH`), access to the I/O window with `LD`/`ST`/`[BX]`, and bus contention. The Simulador ▸ **Alertas (demostración)** submenu triggers the first three without touching the saved program.

> **Pending screenshot (alerts):** a real screenshot of the red alert banner is missing (for example "Opcode desconocido" after Alertas ▸ Opcode desconocido). Planned file: `docs/img/alerta-opcode.png`.

## HTML lab

It is a view of the same `_ESTADO`. Step requests one micro-step, draws it and waits. Pause does not request the next one. In the copy that pause was tested for 5 seconds with no late advance, as were resume and Reset. Do not use that test as evidence of the sheet's Stop during Run.

## What not to do if you want to keep the P3 already measured

Do not press LOAD, Reset or Run. LOAD reloads the demo from scratch. To review the state that is already at `HLT`, look at the panel. To align only the text of Programs, use `simAlinearEditorAlEstado`.

## Screenshots and status

| Screenshot | File | Status |
| --- | --- | --- |
| Full panel, tests OK | `img/panel-pruebas-ok.png` | Real (sheet v4) |
| Continuous Run and Console | `img/run-continuo-consola.png` | Real |
| `IN` waiting for a key | `img/in-espera-tecla.png` | Real |
| Page table, virtual memory and VPN 15 | `img/p3-tabla-paginas-vpn15.png` | Real |
| `[BX]` and micro-word | `img/bx-indirecto-panel.png`, `img/panel-instr-palabra-bx.png`, `img/micropalabra-bx-4004000H.png` | Real |
| PROGRAMAS editor | `img/editor-programas.png` | **Pending** (no real screenshot) |
| LOAD with errors and successful LOAD | `img/load-errores.png`, `img/load-ok.png` | **Pending** |
| Opcode / VA / PA alert | `img/alerta-opcode.png` | **Pending** |
| PERIFERICOS and TRACE tabs | `img/periféricos.png`, `img/trace.png` | **Pending** |

The screenshots of the previous phase (panel v3 with "ISA actual: LD, no LOAD" and "marco 7 reservado") are not reused: they describe the old simulator.
