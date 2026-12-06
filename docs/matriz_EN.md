# Evidence and limits

Back to [README_EN.md](../README_EN.md). This is not a rubric or a grade. Spanish original: [matriz.md](matriz.md).

| Topic | What was observed | Where | Limit |
| --- | --- | --- | --- |
| 25 engine cases | 0 failures with `node test/run.js` (engine 25/25, interface 218/218, editor and alerts 7/7) and in the copy. | `Pruebas.gs` and the run in the copy. | They do not cover the sheet's Stop during Run. |
| P1 | `HLT`, PC `010`, AX `0C`, BX `04`, CX `00`, DX `04`, ZF 1. L1I 26/2. | Sheet, after Load and Run. | The L1D and L2 detail of P1 was not archived here. |
| P2 | Eight `IN` and eight `OUT`. With an empty queue, `IN` waits (banner «ESPERANDO TECLA») and continues when a key is typed; the LCD fills as keys arrive. Backspace works. | Sheet, PERIFERICOS tab and RAM `F0`–`FF`; cases 13 and 22 in `Pruebas.gs`. | The wait is polled every 400 ms inside each Run section. |
| Replacement | FIFO, LRU and RELOJ (Clock, second chance) selectable on PANEL J47 or in the menu. RELOJ uses the `Ref` bit and a hand. | `simElegirMarco` / `simElegirReloj_` in `Memoria.gs`; case 23 in `Pruebas.gs`. | The selector is not the Clock line of the control bus. |
| P3 | `HLT`, PC `016`, AX `0A`, BX `02`, CX `03`, DX `04`, MAR `015`, IR `0800`, flags 0, 140 steps, 11 faults in the stated order (FIFO; 10 with LRU and 137 steps), 0 write-backs. | `develop` engine run in Node (`docs/tools/_cargar.js`). | The run still has to be repeated in the sheet. The last-fault label stays at VPN 4, frame 2. It is historical. |
| State after `9ab18d4` | 3569 cells of `_ESTADO`, difference 0. Hash `e78adc84` … `860daa`. | Reading of the copy. | The hash is not recomputed in this document. |
| Listing and label | `G5` is the text `20 40`. `G53` is the text `1E0`. | Copy after aligning and preparing. | An old value may remain a date or number until it is rewritten with text format. |
| Frames | 8 physical and 8 pageable (0–7). VPN 15 is the I/O window with no frame. P3 uses frame 7 (VPN 11). | `Memoria.gs` (`SIM_MARCOS_PAGINABLES = 8`), `ES.gs`; cases 14 and 24 in `Pruebas.gs`. | The KBD queue and the LCD are stored in `_ESTADO` row 77. |
| Trace | Limit of 200 micro-steps in code and in the TRACE tab. The panel shows 12. | `SIM_TRAZA_MAX`. | It is not a limit of 80. |
| Sheet Stop | Not observed during a Run. Two attempts finished earlier. | Use of the copy. | The HTML dialog's Pause was observed holding still for 5 seconds. It does not replace this test. |
| Step | One micro-step. | `simMicroPaso`. | A two-byte instruction is several Steps. |
| Panel | About 750 usable px within 1280, with scrolling for the VM. | The copy. | It is not the HTML dialog and has no HEX/DEC/BIN switch. |
| Protections | The prepare code reinstalls them. In the copy they were removed by hand afterwards. | `simProteger_`. | Active protections are not promised. Sharing the file is not that protection. |
| Several people | A single image in `_ESTADO`, with a document lock around the step. | `simConCandado_`. | There is no concurrency protocol beyond that lock. |
| Scopes | Current sheet and container UI. | `appsscript.json`. | There is no web app. |
| Indirect addressing (#93) | `MOV reg, [BX]` (24) and `MOV [BX], reg` (25); `[BX+100H]` reaches `100`–`1FF`. | `simExMovLX`, `simExMovSX`, case 25 of `simProbarTodo`, section 4b of `test/hoja/probar.js`. | No arbitrary displacements or other base registers. Not yet seen in the real sheet. |
