# Installation and use

Back to [README_EN.md](../README_EN.md). Architecture: [arquitectura_EN.md](arquitectura_EN.md). Spanish original: [manual.md](manual.md).

The main sheet is the copy <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>. The script project of that copy is `1yTRwU6iB3LEfVmbfgtJ4zxun26nDwDUNQB5t3nJ_WPCnoJQD6WwEQvzD`. Do not deploy a web app.

## Files

Paste these twelve files into the copy's project, with the same names:

| File | Role |
| --- | --- |
| `Estado.gs` | Single image: registers, RAM, swap, page table, cache, trace. |
| `Cache.gs` | L1I, L1D and L2. |
| `Memoria.gs` | Translation, FIFO and page fault. |
| `ES.gs` | 8-entry queue and 8-character LCD. |
| `CPU.gs` | One micro-step per call. |
| `Ensamblador.gs` | Catalog of P1, P2 and P3, and the assembler. |
| `Interfaz.gs` | PANEL v3d: animated buses, tri-state taps, micro-word and alerts. |
| `Editor.gs` | CRUD editor on the PROGRAMAS sheet, catalog, and LOAD of the editor text. |
| `Main.gs` | Menu, controls, keyboard and dialog. |
| `Pruebas.gs` | Twenty test cases. |
| `Laboratorio.html` | Auxiliary dialog. |
| `appsscript.json` | Time zone `America/La_Paz` and the two scopes below. |

Scopes, and no others:

- `https://www.googleapis.com/auth/spreadsheets.currentonly`
- `https://www.googleapis.com/auth/script.container.ui`

## First time

1. Open Extensions, Apps Script, in the copy. Do not use the project of an original sheet.
2. Replace or create the twelve files. Save.
3. In the editor choose `simPrepararEstaCopia` and press Run. Accept the sheet consent and, if it appears, the container UI consent.
4. If the Programs editor does not match the program already in the CPU, run `simAlinearEditorAlEstado`. Do not run Load for that.
5. Reload the sheet. The Simulador menu appears when it opens.
6. The lab opens from the sheet menu: Simulador, Laboratorio visual. It is not a web page. If the dialog consent did not appear in step 3, run `simAbrirLab` once from the editor of that same copy and accept. That function only opens the dialog.

`simPrepararEstaCopia` repaints PANEL, PERIFERICOS and TRACE. If `_ESTADO` already has the marker `SIM-ESTADO-v1`, it does not erase the image. It can also reinstall the sheet protection that someone removed by hand. Sharing the file with another person is a different permission: it is not the same as that protection, and both people drive the same CPU.

`simAlinearEditorAlEstado` reads the stored identifier (`P1`, `P2` or `P3`) and rewrites the source and the listing from the catalog. It does not write `_ESTADO`. If the identifier is not one of those three, it leaves the editor as it is.

## Controls

On the panel, the checkboxes are the controls that actually drive the engine:

| Control | Effect |
| --- | --- |
| STEP | One micro-step. Not a whole instruction. |
| RUN | Several micro-steps, in batches, until `HLT`, `ERROR`, pause or the time limit. |
| LOAD | Assembles and loads **exactly the text in the editor** (PROGRAMAS sheet, B7:B66), even if it is not saved. If there are errors, they are marked in column C and the CPU is not touched. |
| PAUSE | Sets the pause flag in the sheet. During a long sheet Run, this Stop was not validated. |
| RESET | Returns to F1 with PC 0 and keeps the program and the swap. |
| Programa (N3) | Lists the catalog IDs (P1, P2, P3 and saved ones). Opens the chosen program **in the editor**; the CPU is not loaded until LOAD. |
| En CPU (In CPU) | Shows the program stored in `_ESTADO`. |
| DELAY | Pause of the HTML dialog, in milliseconds. |

The menu repeats Step, Run, Stop, Reset, Type, Clear queue, Edit memory, Run in-memory tests and Visual lab. The **Programas (editor)** submenu has Open, New, Save, Delete…, Assemble, Assemble and load (LOAD), Restore examples P1-P3 and Align editor. The **Alertas (demostración)** submenu fires the unknown-opcode, VA-out-of-range and PA-out-of-range alerts.

## Program editor (PROGRAMAS)

- **B2**: program ID (catalog list or a new ID). **B3**: name. **B7:B66**: one instruction per row.
- **Column C**: the error on each line (unknown mnemonic, invalid register, immediate or address out of range, missing label). **B4**: overall status.
- **Checkboxes I7:I14**: ABRIR, NUEVO, GUARDAR, BORRAR, ENSAMBLAR, ENSAMBLAR Y CARGAR, RESTAURAR, PANEL. BORRAR and RESTAURAR need a second click within 15 s.
- P1, P2 and P3 are code opened in the editor; they are not injected behind the scenes. LOAD (on the PANEL or with ENSAMBLAR Y CARGAR) assembles exactly the visible editor text. If there are errors, the CPU is not touched.
- Preparing the copy does not rewrite the editor source or the catalog (CATALOGO sheet).

## Keyboard and LCD

The PERIFERICOS tab has QWERTY rows, Space and Backspace. Each key is a cell. The checkbox below also enqueues. Eight positions at `F0`–`F7`. The ninth does not fit. Backspace removes the last key that has not been read yet.

`IN` with an empty queue returns `00` and does not move the head. It does not wait for a key. That is why, in P2, `HOLA` is typed before Run.

The LCD occupies `F8`–`FF`, eight characters. A ninth `OUT` does not go past `FF`. Those addresses do not go through the cache.

## HTML lab

It is a view of the same `_ESTADO`. Step requests one micro-step, draws it and waits. Pause does not request the next one. In the copy that pause was tested for 5 seconds with no late advance, as were resume and Reset. Do not use that test as evidence of the sheet's Stop during Run.

## What not to do if you want to keep the P3 already measured

Do not press LOAD, Reset or Run. LOAD reloads the demo from scratch. To review the state that is already at `HLT`, look at the panel. To align only the text of Programs, use `simAlinearEditorAlEstado`.
