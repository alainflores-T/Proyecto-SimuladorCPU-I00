# Defense guide

Back to [README_EN.md](../README_EN.md). Figures: [program-traces_EN.md](program-traces_EN.md). Limits: [matriz_EN.md](matriz_EN.md). Diagrams: [arquitectura_EN.md](arquitectura_EN.md). Spanish original: [GUIA_DEFENSA.md](GUIA_DEFENSA.md).

The copy that is shown is <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>. If that copy is still at the validation P3, it can be shown without running again. Load, Reset and Run replace that image.

## 8-minute version

1. One minute. The sheet is the simulator. The HTML dialog is a view of the same state. An instruction is 2 bytes. Step is one micro-step.
2. Two minutes. Point to the registers on the left, the ALU below, the RAM on the right. Frames 0 to 6 pageable and frame 7 fixed for keyboard and LCD. One driver per bus.
3. Three minutes. P1 already loaded or, if they ask to see it from the start, Load P1 and Run. Read PC `010`, AX `0C`, BX `04`, CX `00`, DX `04`, ZF 1. `0C` is 4 times 3.
4. Two minutes. P3 at `HLT`: 141 micro-steps, 11 page faults, one write-back of VPN 9 in frame 3. AX `0A` is the last load, not the sum. The last-fault label is historical.

## 12-minute version

Add the following, without changing the order.

- After the layout, one minute for the cycle F1 to F6, Decode and Execute, and the detour PF1, PF2 if the victim is dirty, PF3 and PF4. Diagram in [arquitectura_EN.md](arquitectura_EN.md).
- Full P2, about two minutes. Load P2. Before Run, in PERIFERICOS, the keys H, O, L and A. The queue must show 72, 79, 76 and 65. Run. The queue ends empty and the LCD `48 4F 4C 41 00 00 00 00`. Show that the fifth `IN` is «ESPERANDO TECLA»; type `1234` and watch the LCD end as `HOLA1234`.
- Half a minute of P3 cache: L1I 19 and 3, L1D 0 and 9, L2 0 and 12. 3 plus 9 is 12. Addresses `E0` to `FF` do not enter those rates.
- Half a minute of limits: the sheet's Stop during Run was not validated. The trace keeps 200 micro-steps, not 80. The panel does not copy the dialog pixel for pixel.

If time runs out at P1, cite P3 with the table in [program-traces_EN.md](program-traces_EN.md) and do not relaunch it.

## Steps, if it must be run

Start from a prepared copy. No web app is needed.

P1. On the panel, Cargar = P1. LOAD. Run. Wait for `HLT`. Read PC `010`, AX `0C`, BX `04`, CX `00`, DX `04` and ZF 1. L1I may show 26 hits and 2 misses.

P2. Cargar = P2. LOAD. Do not press Run yet. Open PERIFERICOS and press H, O, L, A. The queue must be 72, 79, 76, 65 and the count 4. If you make a mistake, Backspace removes the last one. Go back to the panel and press Run. At the end, the count is 0 and the LCD shows H, O, L, A and four empty positions. In RAM hexadecimal: `48 4F 4C 41 00 00 00 00`.

P3. Cargar = P3. LOAD. Run. Wait for `HLT`. Read PC `016`, AX `0A`, BX `02`, CX `03`, DX `04`, MAR `015`, IR `0800` and flags at 0. The step counter ends at 141. The fault list is 0, 2, 5, 9, 14, 3, 7, 11, 0, 12, 4. Write-backs: 1. Cache as in the 12-minute version.

LOAD erases the previous image. If the panel only wants to see the P3 already measured, do not press it.

## Questions

**Why is AX in P3 not 3?** Because `LD AX, [80H]` runs after the sum. `80H` holds `0A`. BX, CX and DX keep 02, 03 and 04.

**Why is IR 0800 and PC 016?** `HLT` is encoded `08 00`. Fetch already counted both bytes, so PC ends at `016` and MAR stays at `015`, the address of the low byte.

**Is the page fault an error?** No. `HLT` is the normal end. The fault is the PF1 to PF4 path when the page is not present. The text "Último fallo" (Last fault) remains after `HLT`.

**Why only seven frames if RAM has eight?** The eighth is frame 7, reserved for VPN 15. The keyboard and the LCD live there and are never evicted. The source says that with this, full marks for memory and cache are not claimed. This guide does not assign a grade.

**What does IN do with an empty queue?** It waits: the CPU stays in EX without touching PC or the register, and the banner says «ESPERANDO TECLA». When a key is typed, the next micro-step consumes it. Run polls the queue every 400 ms without spending micro-steps.

**Does Step execute an instruction?** No. It executes the current phase: F1, F2, a PF3, and so on. A two-byte instruction is several Steps, and more if there is a page fault.

**Did you test Stop?** The sheet's Stop while Run is in progress was not validated. Pause, resume and Reset were tested in the HTML lab: the pause did not request another step for 5 seconds. They are different controls.

**Is the trace 80 long?** No. `SIM_TRAZA_MAX` is 200. The panel shows 12. P3 used 141 and fit in the trace.

**Why does the sheet not look like the HTML diagram?** The panel is the interface graded in the sheet. It fits in about 750 px of 1280 and virtual memory is read by scrolling. The dialog is auxiliary. There is no HEX/DEC/BIN selector.

**G5 and 1E0?** `20 40` is the text of the first `LD` of P3. `1E0` is a row label. If Sheets stores them as a date or a number, they must be rewritten with text format. Preparing and aligning the editor do that. They do not change the image if the functions indicated in the [manual](manual_EN.md) are used.

**Can two people use it?** They can open the same file. They see the same `_ESTADO`. The step uses the document lock. There is no other queue or other CPU. Removing the sheet protection, as was done in the copy, does not create that isolation. Running `simPrepararEstaCopia` again can reinstall the protection.

**Does a website need to be published?** No. The scopes are the current sheet and the container UI. The lab opens from the sheet menu.

## Glossary

| Term | Meaning in this simulator |
| --- | --- |
| Micro-step | One phase: F1, F2, PF3, Decode, and the others. |
| HLT | Normal end. The phase stays at `HALT`. |
| Page fault | The VPN is not in a frame. It is not the `ERROR` phase. |
| Write-back | PF2 copies 32 bytes from the victim frame to the swap because it was dirty. |
| FIFO | The present page with the lowest `orden` (order) leaves. |
| Frame 7 | Fixed VPN 15. Keyboard `F0`–`F7` and LCD `F8`–`FF`. |
| BYPASS | Access to `E0`–`FF`. Adds neither a cache hit nor a miss. |
| Step | One micro-step from the panel or the dialog. |
| Load | Replaces the CPU with the chosen demo and aligns editor and listing. |
| Align editor | Copies the catalog of the program already stored. Does not touch the CPU. |
| En CPU (In CPU) | The identifier stored in the state, not the loose text of the editor. |
