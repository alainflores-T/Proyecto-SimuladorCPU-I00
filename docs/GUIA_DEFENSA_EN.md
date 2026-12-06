# Final defense guide (45 min)

Back to [README_EN.md](../README_EN.md). Spanish original, aligned section by section: [GUIA_DEFENSA.md](GUIA_DEFENSA.md). Program figures: [program-traces_EN.md](program-traces_EN.md). Architecture: [arquitectura_EN.md](arquitectura_EN.md). Control word: [control-word_EN.md](control-word_EN.md). Manual: [manual_EN.md](manual_EN.md).

This guide is for the **final exam** (SIS-131 rubric, criterion **I2**, 15 pts). It replaces the midterm guide (a 20-minute group presentation plus a 10-minute individual defense), which no longer applies.

> **How to cite the code.** `file:line` refers to the `develop` branch at commit `6bd54d1`. If someone edits those files the lines move: before rehearsing, open the file and check that the line still says the same thing. References marked **[PR #115]**, **[PR #116]** and **[PR #117]** point to files that are not in `develop` yet (portal, Qiskit script and quantum theory); they will exist at that path once those PRs are merged.

## 1. Final-exam protocol

The session lasts **exactly 45 minutes**. It is **open and interactive**: it is not a passive lecture. The panel may interrupt, ask for a step to be repeated, a file to be opened or a line to be changed. You answer by **doing it** on the sheet or in the terminal, not just by talking.

| Minutes | Part | What happens |
| --- | --- | --- |
| 0 to 15 | Open practical demonstration (group) | Bilingual portal on GitHub Pages, videos with ES and EN CC subtitles, the CRUD editor (create, edit, save, delete and run programs) with buses and caches, and the Qiskit script. Script in section 3. |
| 15 to 45 | Open individual defense of code and theory | Individual questioning. Each student justifies exact lines (Apps Script and Python), explains the micro-word and memory management, and makes a **live code change**. Sections 5 to 7. |

**Attire.** The exam requires **formal team attire**: all three members show up formally dressed and consistent with each other. It is a requirement of the session, not an optional detail. (Agreeing on a common criterion, for example the same color, is the team's suggestion, not something the rubric demands.)

## 2. Before going in (preparation checklist)

Do it 30 minutes ahead. The person in parentheses verifies each item.

1. (ChryzzMT) Open, already loaded: the published portal (`https://alainflores-t.github.io/Proyecto-SimuladorCPU-I00/`, once Pages is enabled; see section 9), the simulator sheet, PROGRAMAS, PERIFERICOS and the repository. The working sheet is <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>. The originals are not modified.
2. (ChryzzMT) On the sheet: run RESET, policy **FIFO** in `PANEL!J47` (`src/Main.gs:421`, `src/Main.gs:1091-1106`) and the Run console (Consola de ejecución) closed until needed (`src/Main.gs:1013-1025`).
3. (alainflores-T) Terminal in `quantum/` with the virtual environment created and `pip install -r requirements.txt` done. Rehearse `python bell_phi_plus.py` and `pytest test_bell_phi_plus.py` once **[PR #116]**. No network needed, no surprises: dependencies are pinned in `quantum/requirements.txt`.
4. (Gunter310) Have `docs/cuantica/teoria_EN.md` (sections 8, 9 and 13) and `docs/arquitectura_EN.md` with the paging and cache diagrams at hand **[PR #117]**.
5. (everyone) The three videos to be shown, already loaded in the portal and with CC tested in ES and EN. **Pending:** today `site/js/videos.js` has an empty `url` and `vtt: null` in all 16 slots; they are filled in with issue #107 **[PR #115]**.
6. (everyone) No notifications, volume tested, and the same formal attire.
7. (everyone) Know that **the sheet's Step is slow** (on the order of seconds per micro-step with Apps Script; we measured it with v4). That is why the demo does not walk a whole program step by step: a few Steps show the mechanism and the rest runs with Run and the console (`src/Main.gs:845-857`, `src/Main.gs:1018-1025`; each chunk lasts `SIM_RUN_MS = 25000`, `src/Estado.gs:13`).

## 3. Minute-by-minute demonstration script (0 to 15)

The times are rehearsal targets. Whoever has the keyboard speaks; the other two watch the clock and the panel's screen.

| Minute | Who | What is shown and said | How to check it |
| --- | --- | --- | --- |
| 0:00 to 0:45 | Gunter310 | Opening. The three introduce themselves, say what the project is (an 8-bit CPU in Google Sheets and Apps Script), the order of the demo, and that the panel may interrupt. | Clock running. |
| 0:45 to 2:15 | ChryzzMT | **Portal on GitHub Pages.** Open the published URL. Switch ES/EN with the header buttons and watch all the text change. Walk the sections: project, team, videos, documentation and links. Filter the videos by member and by theory or practice. Open the simulator from the button. | `site/index.html:63` (project), `:81` (team), `:90` (videos), `:99` (documentation), `:117` (links); language in `site/js/main.js:83-92`; filters in `site/js/main.js:38-48` **[PR #115]**. |
| 2:15 to 4:15 | All three, 40 s each | **Videos with CC.** Each plays one of their own (suggestion: ChryzzMT practice pair 5, Gunter310 practice pair 4, alainflores-T practice pair 2), turns on subtitles in ES and then in EN. | `<track kind="captions">` tracks in ES and EN at `site/js/main.js:56-58`; `cc_load_policy=1` and `cc_lang_pref` parameters at `site/js/main.js:62` **[PR #115]**. Data of the 16 slots: `site/js/videos.js`. |
| 4:15 to 7:00 | ChryzzMT | **CRUD editor.** In PROGRAMAS: **ABRIR** (open) `P1`; **NUEVO** (new; it becomes `NUEVO1`); type `MOV AX, 05H`, `ADD AX, 03H`, `HLT`; **ENSAMBLAR** (assemble) and show the bytes; introduce a typo on purpose (for example `MOV AZ, 05H`), show the error flagged in column C («registro invalido 'AZ'») and fix it; **GUARDAR** (save; it appears in `PANEL ▸ Programa`); **LOAD**; go to PANEL and run with Run. Finish: **BORRAR** (delete) `NUEVO1` and tick BORRAR again within 15 s to confirm. | At the end AX = `08`, ZF 0 (the engine gives `AX 8`, 29 micro-steps, PC `006`). `src/Editor.gs:418` (open), `:444` (new), `:463` (save), `:493` (delete), `:555` (assemble), `:574` (load). Rule: LOAD assembles what is on screen (`src/Editor.gs:4-7`). |
| 7:00 to 9:00 | alainflores-T | **Buses, tri-state buffers and the micro-word.** With `P1` loaded, take 3 to 5 Steps (F1, F2, F3…). In each one point out: who drives the internal and the external bus, which `En_*` buffers are on, that all the others stay **High-Z**, and the 28-bit micro-word and its 7-digit hexadecimal value. Explain that PC goes to MAR over the internal address bus, and that in F2 the physical address goes out on the external bus and the data comes back from RAM. | F1: `En_PC`, `Ld_MAR` (`src/CPU.gs:189-196`). F2: `Mem_R`, `En_MAR`, `Ld_MDR`, `INC_PC` (`src/CPU.gs:198-212`). One driver per bus: `src/CPU.gs:57-74`. High-Z: `src/Estado.gs:284-289`. Word: `src/Estado.gs:37-42` and `:268-275`. |
| 9:00 to 11:30 | Gunter310 | **Virtual memory and cache.** Load `P3`, FIFO policy. Take 4 Steps: the first one faults on VPN 0 and the `PAGE FAULT VPN 0` banner and the PF3, PF4 path show. Switch to Run (console) and, at `HLT`, read the page table, the 11 faults and the cache rates. Change the selector to **LRU**, Reset, Load and Run: 10 faults instead of 11. | Figures in section 8. Fault: `src/Memoria.gs:85-110` and `:140-195`. Cache: `src/Cache.gs:81-147`. Policy: `src/Memoria.gs:61-83`. Test backing the sequence: `src/Pruebas.gs:222-236`. |
| 11:30 to 12:30 | ChryzzMT | **I/O: keyboard and LCD.** Load `P2`. In PERIFERICOS press H, O, L, A and show the queue 72, 79, 76, 65. Run: the LCD ends `48 4F 4C 41 00 00 00 00` and the CPU stays in «ESPERANDO TECLA» (waiting for a key) at the fifth `IN`. Type `1234`: it ends `HOLA1234`. | `src/CPU.gs:448-498` (`IN`), `:500-536` (`OUT`), `:685-687` (wait). Devices in `src/ES.gs:1-5`. |
| 12:30 to 14:10 | alainflores-T | **Qiskit.** In the terminal: `python bell_phi_plus.py`. Point out: the H and CNOT circuit, the statevector verified before measuring, 1024 shots and seed 42, and counts `00` ≈ 512 and `11` ≈ 512 with `01` and `10` at zero. Open `histogram.png`. Run `pytest test_bell_phi_plus.py` (4 tests). | With seed 42 the script prints `00: 521`, `11: 503`. `quantum/bell_phi_plus.py:63-82` (circuit), `:99-119` (simulation), `:216-224` (verification) **[PR #116]**. |
| 14:10 to 14:30 | Gunter310 | **Link with the theory.** In 20 s: why it is 50 % and 50 %, why `01` and `10` do not appear, and what would change on a real QPU. | `docs/cuantica/teoria_EN.md:239-304` (derivation), `:306-333` (histogram), `:335-352` (noise) **[PR #117]**. |
| 14:30 to 15:00 | All three | Closing. They say that the individual defense starts now, that each one answers for the whole project and that they are ready for any modification. | — |

**If something fails live.** (1) Portal without network: open `site/index.html` from the cloned repository or use `python3 -m http.server` inside `site/` **[PR #115]**. (2) Video does not load: show the local file and say the CC is tested with the VTT tracks. (3) Sheet slow or unresponsive: do not run again; show the copy that is already at `HLT` and quote the table in section 8. (4) Qiskit does not start: show the versioned `histogram.png` and `circuit.png` and the saved `pytest` output. Say it calmly: the panel grades that you can explain, not that nothing ever fails.

## 4. Split among the three members

The split follows what each one built (branches and board tasks):

| Member | Main area | Evidence in the repository | Demo blocks |
| --- | --- | --- | --- |
| **ChryzzMT** | Portal, CRUD editor and program catalog, I/O (keyboard and LCD), interface (PANEL) | Branches `feature/chryzzmt/programs-editor`, `io-keyboard`, `io-lcd`, `ui`, `portal-pages`; PR #95; issue #98 | Portal, CRUD editor, I/O |
| **Gunter310** | Virtual memory (frames, swap, MMU, replacement), L1I, L1D and L2 cache, quantum theory | Branches `feature/gunter310/22-vm-ram-frames` to `26-vm-replacement`, `28-cache-logica`, `29-cache-visual`, `marcos-paginables`, `teoria-cuantica`; PR #96, #117 | Opening, memory and cache, histogram theory |
| **alainflores-T** | Buses, tri-state buffers, control word, registers, `[BX]`, Qiskit script, Gitflow | Branches `feature/alainflores-T/30-buses`, `31-tristate`, `32-control-word`, `14-all-registers`, `direccionamiento-bx`, `qiskit-bell`; PR #97, #116 | Buses and micro-word, Qiskit |

Team rules:

- Each one must be able to **cover any block**. The panel may ask anyone about any part, and in the individual defense each one answers for the whole project, not just their own branch.
- Speaking time is about 4 to 6 minutes per person. ChryzzMT has more because he has three blocks with the sheet open; Gunter310 opens and closes.
- The 16 videos are split like this (`site/js/videos.js` **[PR #115]**, issue #107): alainflores-T 6, ChryzzMT 5, Gunter310 5.

## 5. Individual defense (minutes 15 to 45)

It is 30 minutes for three people: about **10 minutes per student**. A rehearsal distribution:

1. 0 to 3 min: **theory and architecture** questions from the bank in section 6 (the panel picks the topic).
2. 3 to 5 min: **justify exact lines**. The panel points at a fragment and you explain what it does, why, and what would happen if it were removed.
3. 5 to 10 min: **live modification** (section 7): the panel asks for a change, you make it, test it and explain the result.

How to answer: first the idea in one sentence, then the file and lines, then the check on the sheet. If you do not know, say so and reason from the code; do not invent figures.

## 6. Question bank with reference answers

Each answer is a skeleton to speak from, not a text to read aloud. **Cite** is the file and lines worth opening.

### 6.1 Micro-word and instruction cycle

**How many signals does the micro-word have and how is it read?** There are 28, in the order of `SIM_SENALES`; the leftmost bit is `En_PC`. The panel shows them as 28 bits and as 7 hexadecimal digits (28 bits ÷ 4). Cite: `src/Estado.gs:37-42`, `src/Estado.gs:268-282`, [control-word_EN.md](control-word_EN.md).

**Which signals does each fixed phase turn on?** F1 and F4: `En_PC` and `Ld_MAR`. F2 and F5: `Mem_R`, `En_MAR`, `Ld_MDR`, `INC_PC`. F3: `En_MDR`, `Ld_IRH`. F6: `En_MDR`, `Ld_IRL`. DECODE transfers nothing. Cite: `src/CPU.gs:189-243`.

**Why does the panel show 19 lamps if the word has 28 bits?** The lamps are the 19 boxes the rubric asks for, and `Ld_IR` groups the bits `Ld_IRH` and `Ld_IRL`. `Ld_ALU`, `Ld_PC`, `En_IR`, `INC_PC`, `IO` and `ALU2`, `ALU1`, `ALU0` have no lamp of their own, but they are still in the 28 bits of the word. Cite: `src/Interfaz.gs:757-767`.

**How is an instruction encoded and decoded?** It is 2 bytes: the first has 5 opcode bits, 2 register bits and 1 high address bit (`a8`); the second is the immediate or the low part of the address. Examples: `LD AX, [40H]` is `20 40`; `ST [120H], AX` is `29 20` (opcode 5, `a8` = 1); `MOV BX, 04H` is `12 04`; `MOV AX, [BX]` is `C0 00`. Cite: `src/Ensamblador.gs:15-18` (pack), `src/CPU.gs:245-259` (decode), `src/CPU.gs:8-21` (opcodes 0 to 25).

**What does the ALU do and how are operations chosen?** Three bits `ALU2`, `ALU1`, `ALU0`: MOV 0, ADD 1, SUB 2, AND 3, OR 4, CMP 5, INC 6, DEC 7. CMP computes and does not store the result. Cite: `src/CPU.gs:23`, `:51-55`, `:92-126`, `:276-323`.

**When are ZF, CF and SF updated?** Every operation except MOV recomputes ZF and SF; CF is set by ADD, SUB, CMP, INC and DEC; AND and OR keep CF. Cite: `src/CPU.gs:92-126`.

**How many micro-steps does an instruction take?** F1 to F6 and DECODE are 7 micro-steps; Execute adds 1 to 3 depending on the instruction (ALU: 2, and CMP: 1; LD, ST and `[BX]`: 3; IN and OUT: 2, and `IN` keeps waiting if the queue is empty; jumps, NOP and HLT: 1). Each page fault adds PF3 and PF4, and PF2 if the victim is dirty. Cite: `src/CPU.gs:276-536`, `src/CPU.gs:606-652`.

### 6.2 Buses

**Which buses are there and how wide?** Internal address of 9 bits, internal data of 8, external physical address of 8, external data of 8, plus the control lines Read, Write, Clock and IO. Cite: `src/CPU.gs:1-6`, `src/CPU.gs:25-42`.

**Why is the internal address 9 bits and the external one 8?** Inside, the CPU uses virtual addresses (512 B, 9 bits). The MMU translates them to physical ones: RAM is 256 B (8 frames of 32 B), that is 8 bits. Cite: `src/Memoria.gs:1-3`, `src/Memoria.gs:7-15`, `src/CPU.gs:159-187`.

**What happens if two modules want to drive the same bus?** It is a **contention**: the engine sets the message «Contención en …» naming both drivers, goes to the ERROR phase and does not write the destination. Cite: `src/CPU.gs:57-74` (`simEmitir`), `src/CPU.gs:703-712` (`simContencion`), test at `src/Pruebas.gs:98-105`. Contention can only be provoked from the test; in the interface it is explained with the code.

**In F2, who drives each bus?** Internal bus: nobody (PC already went to MAR in F1). External address: MAR, with the physical address. External data: the RAM. Control: Read and Clock at 1. Cite: `src/CPU.gs:198-212`, `src/CPU.gs:81-90`.

**What does the Clock line of the control bus do?** It is set to 1 when the micro-step loads a register or accesses memory. It is not the CLOCK replacement policy: they are different things. Cite: `src/CPU.gs:81-90`, `src/Memoria.gs:29-30`.

### 6.3 Tri-state buffers

**What is a tri-state buffer and how is it modeled?** A buffer that either drives 0 or 1 onto the bus, or disconnects (high impedance, Z). In the code, a bus with no driver stays `{ emisor: "" }`, which is shown as **High-Z**; with one driver that buffer is marked `en: 1`; with two there is contention. Cite: `src/CPU.gs:57-74`, `src/Estado.gs:284-289`.

**Why is the idle state Z and not 0?** A 0 is an imposed value: two buffers driving 0 and 1 at once short-circuit. Z imposes nothing, which is why many modules can share a bus while only one drives it. Cite: `src/Interfaz.gs:756-757`.

**In the last micro-step of `ST [120H], AX`, which buffers are enabled?** `En_MAR` (physical address on the external bus), `En_MDR` (data on the external bus) and `Mem_W` (write). Cite: `src/CPU.gs:384-393`.

**What is the difference between `Ld_*` and `En_*`?** `Ld_X` loads register X with whatever is on the bus (capture edge); `En_X` enables X's buffer to drive the bus. Cite: `src/CPU.gs:76-79` (`simCargarBuf`), `src/CPU.gs:57-74`.

### 6.4 Cache

**What is the geometry?** L1I with 1 line of 8 B, L1D with 1 line of 8 B and a direct-mapped L2 with 4 lines of 8 B. Physical tags, after the MMU. Cite: `src/Cache.gs:1-2`.

**What write policy does it use?** Write-through and write-allocate, with no line dirty bit. An ST that hits in L1D writes to L1D and to RAM, and keeps L2 up to date. Cite: `src/Cache.gs:3`, `src/Cache.gs:111-147`.

**How are the L2 index and tag computed?** Index `(pa >> 3) & 3`, tag `pa >> 5`. Cite: `src/Cache.gs:95-96`, `src/Cache.gs:121-122`.

**What is the «mant» counter?** When an ST hits in L1D and the line is also in L2, L2 is updated to stay coherent. That is maintenance, not demand, so it stays out of the L2 rate. Cite: `src/Cache.gs:4-5`, `src/Cache.gs:128-132`.

**What is invalidated on a page fault?** The L1I, L1D and L2 lines that belong to the frame being replaced: `simInvalidarMarco`. Also when an address is edited. Cite: `src/Cache.gs:58-68`, `src/Memoria.gs:186`, `src/Memoria.gs:220`.

**How is L1I kept coherent with L1D?** If an ST touches a line that is also in L1I, that L1I line is invalidated. Cite: `src/Cache.gs:77-79`, `src/Cache.gs:133`.

**Do IN and OUT go through the cache?** No. I/O has no physical RAM address; IN and OUT do not call the cache and the trace labels it `BYPASS`. Cite: `src/Cache.gs:7-11`, `src/CPU.gs:481`, `src/CPU.gs:523`.

**Give the rates for P1 and P3.** P1: L1I 26 hits and 2 misses (92.9 %), L2 0 and 2. P3 with FIFO: L1I 18 and 4 (81.8 %), L1D 0 and 9, L2 0 and 13. These are the `develop` engine's figures; see section 8.

### 6.5 Virtual memory

**How is an address translated?** 9-bit VA: VPN = `VA[8:5]` (4 bits, 16 pages), offset = `VA[4:0]`. PA = PFN × 32 + offset. Cite: `src/Memoria.gs:1-3`, `src/Memoria.gs:7-15`.

**How many frames and pages are there?** 16 virtual pages of 32 B (512 B) and 8 physical frames of 32 B (256 B). VPNs 0 to 14 are pageable; VPN 15 is the I/O window: always present, with no frame and never a victim. The swap holds 512 B. Cite: `src/Estado.gs:69-80`, `src/Memoria.gs:4-6`, `src/Memoria.gs:27`.

**Explain a page fault phase by phase.** The phase that detects the VPN is not present is labeled **PF1** and picks a frame or a victim. **PF2** (only if the victim is dirty) copies its 32 B to the swap: write-back. **PF3** copies the requested page from swap to RAM. **PF4** updates the table (present, frame, order), invalidates the frame's cache, counts the fault and resumes the interrupted phase (F2, F5 or EX). Cite: `src/Memoria.gs:85-110`, `:140-151`, `:153-164`, `:166-195`.

**What is the difference between FIFO, LRU and CLOCK (RELOJ)?** FIFO evicts the present page with the lowest `orden` (the oldest arrival). LRU evicts the one with the lowest `uso` (least recently used). CLOCK (second chance): the hand walks the frames; if Ref = 1 it is cleared and the hand moves on; the first with Ref = 0 leaves. Cite: `src/Memoria.gs:40-59` (clock), `:61-83` (choice), `:17-24` (ref, use and dirty bits). Selector in `PANEL!J47`: `src/Main.gs:1091-1106`.

**Why does P3 give 11 faults with FIFO and 10 with LRU?** P3 uses 9 data pages and the code page (VPN 0): 10 pages for 8 frames. With FIFO the fault on VPN 12 evicts VPN 0, the oldest, which is exactly the code; it has to be brought back (sequence `0,2,5,9,14,3,7,11,12,0,4`). With LRU VPN 0 was used recently and another page leaves: `0,2,5,9,14,3,7,11,12,4`. Cite: `src/Ensamblador.gs:98-137` (P3), `src/Pruebas.gs:222-236`.

**Is there a write-back in P3 with 8 frames?** No: with FIFO the evicted pages (VPN 0 and VPN 2) are clean. With only 4 frames and FIFO there would be 12 faults and 3 write-backs (checked on the engine; exercise 7.3). Cite: `src/Pruebas.gs:463-489`.

**Is a page fault an error?** No. It is the PF1 to PF4 path. `ERROR` is a different phase (unknown opcode, contention, VA out of range, access to VPN 15). Cite: `src/CPU.gs:159-187`, `src/CPU.gs:261-268`.

**What happens if the CPU accesses VPN 15 with `LD` or `ST`?** Error: «Acceso de CPU a la ventana de E/S (VPN 15). Use IN u OUT.» The assembler already rejects that address. Cite: `src/CPU.gs:171-175`, `src/Ensamblador.gs:163-169`.

### 6.6 Input and output

**How is I/O mapped?** VPN 15 (`1E0H` to `1FFH`) is the I/O window. The 16 device bytes sit at `1F0H` to `1FFH` in VA: keyboard queue on ports `F0H` to `F7H` and LCD on `F8H` to `FFH`. They take no RAM frame. Cite: `src/ES.gs:1-5`, `src/CPU.gs:451`, `src/CPU.gs:519-520`.

**Describe `IN AX, [KBD]` micro-step by micro-step.** Sub-step 1: the queue pointer (`1F0H` + head) goes to MAR with `IO` at 1. Sub-step 2: if the queue has data, KBD drives the byte on the external and the internal bus, AX loads it, the head advances and the count drops. Cite: `src/CPU.gs:448-498`.

**What happens with `IN` if the queue is empty?** The CPU **waits**: it does not write AX, does not advance PC, and stays in EX with the «ESPERANDO TECLA» banner. Run stops until there is a key. Cite: `src/CPU.gs:464-475`, `src/CPU.gs:685-687`.

**How does the keyboard queue work?** A circular queue of 8 bytes with head, tail and count; the ninth key does not enter («Cola llena», queue full). `ENTER` is `0DH`. Cite: `src/ES.gs:25-31`, `src/ES.gs:33-52`.

**What happens with `OUT` when the LCD is full?** The LCD has 8 positions and a cursor; with the cursor at 8 the `OUT` does not write and the banner says «LCD llena» (LCD full). Cite: `src/CPU.gs:514-518`.

**What happens if a jump points to `1E0H` or above?** Error: «Salto dentro de la ventana de E/S» (jump into the I/O window). Cite: `src/CPU.gs:435-439`.

### 6.7 Editor and assembler

**Which sheets are involved and how is a program stored?** PROGRAMAS is the editor (column B, rows 7 to 66, up to 60 lines) and CATALOGO is the persistent catalog, one row per program. P1, P2 and P3 are rows like any other. Cite: `src/Editor.gs:1-11`, `src/Editor.gs:12-37`.

**What does each CRUD operation do and where is it?** Create: `simEdNuevo`, a template with one `HLT` and a free ID (`NUEVO1`, …). Read: `simEdAbrir`, brings the program of that ID into the editor. Update: `simEdGuardar`, validates the ID and saves to the catalog. Delete: `simEdBorrar`, asks for confirmation (another tick within 15 s) and warns if the program is loaded in the CPU. Cite: `src/Editor.gs:444`, `:418`, `:463`, `:493`; on-sheet confirmation at `src/Editor.gs:133`.

**What does LOAD load: the editor text or the catalog?** Always **exactly the text on screen in the editor**, even if it is not saved. If there are errors, it does not touch the CPU and flags them in column C. Cite: `src/Editor.gs:4-7`, `src/Editor.gs:574-609`.

**How does the assembler work?** In two passes. The first computes addresses and stores labels; the second emits the bytes and resolves jumps. It supports `ORG`, `DB`, labels, `[BX]` and `[BX+100H]`. It validates registers, the `000H` to `1FFH` range and the I/O window. Cite: `src/Ensamblador.gs:298-367`, `src/Ensamblador.gs:171-296`.

**What does RESTAURAR EJEMPLOS (restore examples) do?** It puts P1, P2 and P3 back into the catalog from `simCatalogo`; it injects nothing into the CPU. Cite: `src/Editor.gs:617-652`, `src/Ensamblador.gs:65-137`.

### 6.8 Gitflow, Kanban and delivery

**Which branch flow do we use?** `main` holds what is delivered, `develop` integrates, and each task lives in `feature/<user>/<topic>`, created from `develop`. A pull request goes to `develop` and the repository owner merges it. Nobody commits directly to `main` or `develop`. Real examples: PR #95, #96 and #97 (feature to `develop`) and PR #90 (`develop` to `main`).

**What does `Closes #N` do in a PR?** It closes the issue when the PR reaches the default branch, which is `main`. A PR into `develop` links it but does not close it yet.

**Which commit convention do we use?** Semantic commits (Conventional Commits): `type(scope): description`, for example `feat(isa): direccionamiento indirecto con [BX] (#93)` (commit `e25ba41`) and `feat(memoria): 8 marcos paginables de 32 B y E/S sin marco (#92)` (commit `05c0b97`). If the repository already publishes `CONTRIBUTING.md` (issue #114), cite its commit section.

**How is the Kanban board used?** The Tablero Cuántico (<https://github.com/users/alainflores-T/projects/5>) has the columns Backlog, Ready, In progress, In review and Done. A card moves to In progress when work starts, to In review when the PR opens and to Done when it is merged. Progress evidence goes in issue comments: see #91 to #94.

**How is the engine tested without the sheet?** With `node test/run.js`: it loads the `.gs` files into a Node context, checks that they use no forbidden APIs or extra scopes, and runs the 25 engine cases, the 218 interface cases and the editor cases with a mock sheet. Cite: `test/run.js`, `src/Pruebas.gs`, `test/hoja/`.

### 6.9 Quantum module

**Which circuit does `bell_phi_plus.py` build?** `H` on `q0`, a barrier, `CNOT` from `q0` to `q1`, a barrier and measurement of both qubits. The barriers only organize the drawing. Cite: `quantum/bell_phi_plus.py:63-82` **[PR #116]**.

**Derive \(|\Phi^+\rangle\).** \(H|0\rangle=(|0\rangle+|1\rangle)/\sqrt2\); then \((H\otimes I)|00\rangle=(|00\rangle+|10\rangle)/\sqrt2\) and the CNOT takes \(|10\rangle\) to \(|11\rangle\): what remains is \((|00\rangle+|11\rangle)/\sqrt2\). Cite: `docs/cuantica/teoria_EN.md:239-304` **[PR #117]**.

**Why do the counts use the key `q1 q0`?** Qiskit is *little-endian*: qubit 0 is the least significant bit and is written on the right. Cite: `quantum/bell_phi_plus.py:79-81`, `docs/cuantica/teoria_EN.md:63` **[PR #116, #117]**.

**What result do you expect with 1024 shots and why?** About 512 in `00` and 512 in `11` and 0 in `01` and `10`. The binomial fluctuation is √(1024·¼) = 16, that is ±1.56 %. With seed 42 it gave `00: 521` and `11: 503`. Cite: `quantum/bell_phi_plus.py:46-60`, `:99-119`; test with tolerance 512 ± 60 at `quantum/test_bell_phi_plus.py:19-22` and `:54-60` **[PR #116]**.

**Why verify the statevector before measuring?** Because the histogram does not distinguish phases: \(|\Phi^+\rangle\) and \(|\Phi^-\rangle\) give the same counts. The vector is compared with `Statevector.equiv`, which ignores a global phase. Cite: `quantum/bell_phi_plus.py:85-96` **[PR #116]**.

**Why is \(|\Phi^+\rangle\) not a product state?** If it were, the coefficients would be products \(\alpha\gamma\), \(\alpha\delta\), \(\beta\gamma\), \(\beta\delta\). You cannot have \(\alpha\delta=\beta\gamma=0\) and at the same time \(\alpha\gamma=\beta\delta=1/\sqrt2\). Cite: `docs/cuantica/teoria_EN.md:220-238` and question 7 of `:426-460` **[PR #117]**.

**What changes on a real QPU?** `01` and `10` appear because of relaxation (T1), dephasing (T2), CNOT error and readout error; that is why the chip runs at 10–15 mK. A noiseless `AerSimulator` is ideal. Cite: `docs/cuantica/teoria_EN.md:335-352` and `:354-368` **[PR #117]**.

**How is the hybrid CPU + QPU architecture similar to and different from our machine?** In the simulator the program sits in memory and the PC does the fetch. On a QPU the program does not live in the qubits: the host CPU translates it into pulses, the QPU evolves and only returns bits. Cite: `docs/cuantica/teoria_EN.md:386-411` **[PR #117]**. The module's ten questions, with one spare, are in `docs/cuantica/teoria_EN.md:426-460`.

## 7. Live code-change exercises

Each one says what to change, where, and how to check it. The «before» and «after» results were obtained by running the `develop` engine in Node with the change applied (not on the sheet). **On the sheet you must paste the edited file into the copy's Apps Script project and save** (steps in the [manual](manual_EN.md)). After each exercise, undo the change and check with `node test/run.js` or with `simProbarTodo`.

### 7.1 The ALU: INC must not touch CF

- **Where:** `src/CPU.gs:113`, inside the `INC` branch (`:110-113`). Remove the line `cf = s2 > 255 ? 1 : 0;`.
- **How to check:** program `MOV AX, FFH`, `INC AX`, `HLT`. Before: AX `00`, ZF 1, **CF 1**. After: AX `00`, ZF 1, **CF 0**.
- **What to explain:** INC and DEC need not behave like ADD and SUB for carry; that is how a loop counter differs from arithmetic. Note: the 25 tests stay green because none covers INC's CF; they do not detect the change, and that gap can be named.

### 7.2 The cache: L1I always misses

- **Where:** `src/Cache.gs:90`. Change `if (l1.v && l1.base === base) {` to `if (tipo !== "I" && l1.v && l1.base === base) {`.
- **How to check:** `P1`. Before: L1I 26 hits and 2 misses, L2 0 and 2. After: L1I **0 and 28**, L2 **26 and 2**. Micro-steps do not change (125) because the simulator models no latency, it only counts.
- **What to explain:** with L1I always missing, every fetch consults L2 and L2 absorbs what L1I let through; that is why L2 rises to 26 hits. Tests 3 and 12 of `Pruebas.gs` fail (4 failures), confirming that they cover this behavior.

### 7.3 Memory: fewer frames

- **Where:** `src/Memoria.gs:27`. Change `SIM_MARCOS_PAGINABLES = 8` to `4`.
- **How to check:** `P3`. Before with FIFO: 11 faults, 0 write-backs. After: FIFO **12 faults and 3 write-backs** (sequence `0,2,5,9,14,0,3,7,11,12,0,4`), LRU 10 faults and 3 write-backs, CLOCK 11 and 3. AX, BX, CX and DX do not change (`0A`, `02`, `03`, `04`).
- **What to explain:** with fewer frames dirty pages get evicted and PF2 appears. The engine tests fail (9 failures, among them `Pruebas.gs:239`, which requires 8 frames); that is expected and you say so. To see PF2 without touching the code: `MOV BX, 77H`, `ST [0E0H], BX` and then read several more pages (`LD AX, [20H]` … `[140H]`) until VPN 7 is evicted, as in `src/Pruebas.gs:260-268`.

### 7.4 I/O: circular LCD

- **Where:** `src/CPU.gs:514-518`. Replace the block `if (e.lcdCursor >= 8) { … return "F1"; }` with `if (e.lcdCursor >= 8) e.lcdCursor = 0;`.
- **How to check:** a program with nine pairs `MOV AX, <letter>H` and `OUT [LCD], AX` with the letters A to I. Before: LCD `41 42 43 44 45 46 47 48` and banner «LCD llena». After: LCD `49 42 43 44 45 46 47 48` (the `I` overwrites the `A`).
- **What to explain:** the cursor is a counter from 0 to 7; the new rule resets it. The «overflow» test in `Pruebas.gs` fails because it requires cursor 8: that is the previous behavior.

### 7.5 Editor: P1 with other operands

- **Where:** no code change. In PROGRAMAS open `P1`, change `MOV CX, 03H` to `MOV CX, 05H`, LOAD and Run.
- **How to check:** AX = `14` (4 × 5 = 20), CX `00`, ZF 1, 177 micro-steps, L1I 38 and 2. With `MOV BX, FFH` and `MOV CX, 02H`, AX = `FE`: 2 × 255 = 510 and the register is 8 bits wide (510 mod 256 = 254).
- **What to explain:** LOAD assembles the visible text even if it is not saved (`src/Editor.gs:4-7`).

### 7.6 Replacement policy

- **Where:** no code change. `PANEL!J47`, from FIFO to LRU, Reset, Load `P3`, Run.
- **How to check:** FIFO: 11 faults, 140 micro-steps, L1I 18 and 4, L2 0 and 13. LRU: **10 faults, 137 micro-steps**, L1I 19 and 3, L2 0 and 12. CLOCK: same as FIFO in this program.
- **What to explain:** VPN 0 is the code and FIFO evicts it even though it is still in use; LRU does not.

### 7.7 Qiskit: from \(|\Phi^+\rangle\) to \(|\Psi^+\rangle\)

- **Where:** `quantum/bell_phi_plus.py:76`, after `qc.cx(0, 1)` add `qc.x(1)`.
- **How to check:** when you run the script, verification fails (`ERROR: el statevector no es |Φ⁺⟩`) because the vector became \((|01\rangle+|10\rangle)/\sqrt2\). To see the counts you must also change `PHI_PLUS_AMPLITUDES` (`:53-56`) to `[0, 1/√2, 1/√2, 0]`: with seed 42 you get `01: 503` and `10: 521`, and `00` and `11` are 0. Careful: the text «verified … (|00⟩ + |11⟩)/√2» at `:224` is hand-written and will keep saying the same thing; warn about it. `pytest` gives 3 failures and 1 pass: `test_statevector_is_phi_plus`, `test_circuit_has_h_cnot_barriers_and_measure` (because the `X` sits between the CNOT and the second barrier) and `test_counts_only_00_and_11_within_tolerance`.
- **What to explain:** X on `q1` swaps the branches \(|00\rangle\leftrightarrow|01\rangle\) and \(|11\rangle\leftrightarrow|10\rangle\).

### 7.8 Qiskit: from \(|\Phi^+\rangle\) to \(|\Phi^-\rangle\)

- **Where:** `quantum/bell_phi_plus.py:73`, after `qc.h(0)` add `qc.z(0)`.
- **How to check:** the statevector becomes \((|00\rangle-|11\rangle)/\sqrt2\) and verification fails. If you change the sign in `PHI_PLUS_AMPLITUDES` (`:53-56`), it passes, and the histogram **does not change**: `00: 521`, `11: 503`.
- **What to explain:** the histogram does not see the relative phase; that is why the script looks at the statevector before measuring.

### 7.9 Qiskit: more shots

- **Where:** no code change: `python bell_phi_plus.py --shots 4096` (`:184-188`).
- **How to check:** with seed 42 you get `00: 2009` and `11: 2087`. The «statistical error» line still says N = 1024 because it uses the constant `STAT_ERROR_PCT` (`:60`, `:169-170`); with N = 4096 the error would be ≈ ±0.78 %. The 512 ± 60 tolerance test only holds for 1024 shots.
- **What to explain:** the error falls as 1/√N; acknowledge that fixed report line as a limitation of the script.

## 8. Reference figures

Measured with the `develop` engine (`6bd54d1`), loading each catalog program in Node with `simCargarCatalogo` and `simCorrer`, without the sheet. The engine's 25 tests pass (`node test/run.js`). **Before the defense they must be re-read on the working sheet after Load and Run**: this guide did not measure them on the sheet.

| Program | Result | Micro-steps | Page faults | Cache |
| --- | --- | --- | --- | --- |
| P1 | PC `010`, AX `0C`, BX `04`, CX `00`, DX `04`, ZF 1 | 125 | 1 (VPN 0), 0 write-backs | L1I 26 and 2 (92.9 %); L1D 0 and 0; L2 0 and 2 |
| P2, `HOLA1234` in the queue before Run | HLT, PC `00C`, LCD `48 4F 4C 41 31 32 33 34`, ZF 1 | 300 | 1 | L1I 52 and 16; L2 14 and 2 |
| P2, only `HOLA` | stops in EX waiting for a key; LCD `48 4F 4C 41 00 00 00 00`, queue empty | 161 | 1 | L1I 27 and 9; L2 7 and 2 |
| P3, FIFO | HLT, PC `016`, AX `0A`, BX `02`, CX `03`, DX `04`, MAR `015`, IR `0800`, flags 0 | 140 | 11: `0,2,5,9,14,3,7,11,12,0,4`; 0 write-backs | L1I 18 and 4 (81.8 %); L1D 0 and 9; L2 0 and 13 |
| P3, LRU | same final state | 137 | 10: `0,2,5,9,14,3,7,11,12,4` | L1I 19 and 3 (86.4 %); L1D 0 and 9; L2 0 and 12 |
| P3, CLOCK | same final state | 140 | 11 (same as FIFO) | same as FIFO |

For L1D «hits and misses» in P3: reads 0 and 5, writes 0 and 4. `AX 0A` in P3 is the last load (`LD AX, [80H]`), not the sum. `IR 0800` is the `HLT` (`08 00`); PC already advanced to `016` during the fetch and MAR stays at `015`.

**Consistency warning.** [program-traces_EN.md](program-traces_EN.md) and the «Frame 7» entry in the glossary of [manual_EN.md](manual_EN.md) still describe the 7-frame engine (141 micro-steps and one write-back in P3). The current engine has 8 pageable frames (`src/Memoria.gs:27`), and the test at `src/Pruebas.gs:489` fixes 11 faults and 0 write-backs. In the defense, the figures in this table apply; updating those documents belongs to the documentation work (issue #110).

## 9. Known pending items and limits

- **Published portal.** For the Pages URL to exist, `site/deploy/pages.yml` must be moved to `.github/workflows/pages.yml` and Pages enabled with Source set to GitHub Actions; alainflores-T can do it as the repository owner **[PR #115]**.
- **Videos and subtitles.** The 16 slots in `site/js/videos.js` are still empty; the videos and the VTT tracks in ES and EN still have to be uploaded (issue #107) **[PR #115]**.
- **Team data.** Photos, names, roles and bios in `site/js/team.js` are marked PENDIENTE and each member completes them **[PR #115]**.
- **Figures on the sheet.** Those in section 8 come from the engine in Node; re-read them on the working sheet before the exam.
- **Slow Step.** It is a limitation of Apps Script and the sheet, not an engine bug; it is mitigated with Run and the console.
- **Sheet Stop during Run** and the HTML dialog as an exact replica of the panel are not part of what was validated; see [matriz_EN.md](matriz_EN.md).
