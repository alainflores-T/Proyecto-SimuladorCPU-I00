# Library of 16 videos (G3)

Back to the [main README](../README_EN.md) · Español: [README.md](README.md) · Issue [#107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107)

This folder holds, for each of the 16 capsules (8 theory + practice pairs), the **script** and the **subtitles**. The team records the videos.

> **Language.** The scripts (`guion.md`) are **in Spanish only**: the videos are narrated in Spanish. The CC subtitles are in **Spanish and English** (`subtitulos_es.srt` and `subtitulos_en.srt`), as the rubric requires.

## Numbering

`videos/NN-slug/` with `NN` in the order of [issue #107](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/107): `01` is the theory video of pair 1, `02` its practice, `03` the theory video of pair 2, and so on up to `15` (theory of pair 8) and `16` (practice of pair 8). Each owner creates only their own folders. The folder names (`slug`) for Gunter310 and alainflores-T are a proposal: if they use another name, update the «Folder» column.

## Index

| No. | Type | Title (ES) | Title (EN) | Owner | Folder | Status |
| ---: | --- | --- | --- | --- | --- | --- |
| 01 | Theory | Von Neumann, registros y ciclo canónico: teoría | Von Neumann, registers and the canonical cycle: theory | alainflores-T | `videos/01-von-neumann-registros-ciclo/` | to record |
| 02 | Practice | Ejecución paso a paso de una instrucción aritmética | Step-by-step execution of an arithmetic instruction | ChryzzMT | `videos/02-instruccion-aritmetica-practica/` | to record |
| 03 | Theory | Buses, buffers tri-estado y micro-palabra: teoría | Buses, tri-state buffers and the micro-word: theory | alainflores-T | `videos/03-buses-tristate-micropalabra-teoria/` | to record |
| 04 | Practice | Transferencias, High-Z y micro-palabra en acción | Transfers, High-Z and the micro-word in action | alainflores-T | `videos/04-buses-tristate-micropalabra-practica/` | to record |
| 05 | Theory | Caché multinivel L1I, L1D y L2: teoría | Multilevel cache L1I, L1D and L2: theory | Gunter310 | `videos/05-cache-multinivel-teoria/` | to record |
| 06 | Practice | Un bucle con Miss, recarga, Hits y Hit Rate | A loop with Miss, refill, Hits and Hit Rate | Gunter310 | `videos/06-cache-multinivel-practica/` | to record |
| 07 | Theory | Memoria física vs virtual y Page Fault: teoría | Physical vs virtual memory and Page Fault: theory | Gunter310 | `videos/07-memoria-virtual-teoria/` | to record |
| 08 | Practice | Page Fault, desalojo a disco y recarga en RAM | Page Fault, eviction to disk and reload into RAM | Gunter310 | `videos/08-memoria-virtual-practica-page-fault/` | to record |
| 09 | Theory | E/S mapeada: teclado y LCD, teoría | Memory-mapped I/O: keyboard and LCD, theory | ChryzzMT | `videos/09-es-mapeada-teoria/` | to record |
| 10 | Practice | Ingreso por teclado, cola y LCD 8×1 | Keyboard input, queue and 8×1 LCD | ChryzzMT | `videos/10-teclado-lcd-practica/` | to record |
| 11 | Theory | Directorio de programas y editor CRUD: teoría | Program directory and CRUD editor: theory | ChryzzMT | `videos/11-directorio-programas-teoria/` | to record |
| 12 | Practice | Crear, editar, guardar, borrar y ejecutar un programa | Create, edit, save, delete and run a program | ChryzzMT | `videos/12-editor-crud-practica/` | to record |
| 13 | Theory | Kanban y Gitflow: teoría | Kanban and Gitflow: theory | alainflores-T | `videos/13-kanban-gitflow-teoria/` | to record |
| 14 | Practice | Tablero en GitHub Projects, ramas feature, PR y merge | GitHub Projects board, feature branches, PR and merge | alainflores-T | `videos/14-kanban-gitflow-practica/` | to record |
| 15 | Theory | Computación cuántica: teoría y hardware | Quantum computing: theory and hardware | Gunter310 | `videos/15-computacion-cuantica-teoria/` | to record |
| 16 | Practice | Qiskit: circuito, AerSimulator e histograma | Qiskit: circuit, AerSimulator and histogram | alainflores-T | `videos/16-quantum-qiskit-bell-practica/` | to record |

ChryzzMT's scripts and subtitles (`02`, `09`, `10`, `11`, `12`) are already in this folder as a **draft**. Gunter310 and alainflores-T add theirs in their own branches. «To record» becomes «recorded» once the video exists, and «published» once it is linked in the portal (`site/js/videos.js`).

## Requirements for every video

- **Maximum length 5:00** (target 4:00–4:40). No video may go over; a script has about 600 words at most.
- Descriptive title (the one in the table).
- **Presenter visible** on part of the screen for the whole video (webcam in a corner).
- CC subtitles in **Spanish and English**, **in sync** with the final audio. Unreviewed automatic subtitles are not accepted.
- Truthful content: what is said and shown comes from the code and documents in the repository.
- All 8 pairs must be covered, including Kanban/Gitflow and quantum.

## Recording checklist

**Before**
- [ ] Read the capsule's `guion.md` and do **one full rehearsal** with the real sheet, following «Antes de grabar» (Before recording).
- [ ] Working sheet from the [manual](../docs/manual_EN.md) open on the right tab, with no notifications or personal tabs visible; browser zoom at 125–150 % so cells are readable.
- [ ] Close anything that makes noise or pops up alerts; Do Not Disturb on.

**Tool and video**
- [ ] OBS Studio (or similar) with a «full screen + webcam» scene: screen capture at **1920×1080**, 30 fps, and the webcam in a corner (≈ 20–25 % of the width) that **does not cover** the cell being explained.
- [ ] MP4 output (H.264). Check the cursor is visible.

**Audio**
- [ ] Microphone close, no echo; a 10-second test, listened to with headphones. Level not clipping.
- [ ] Read the script's narration calmly; ~2.5 words per second is the pace the subtitles were computed with.

**After**
- [ ] Measure the length (`ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 video.mp4`): **≤ 5:00**.
- [ ] Re-sync the `.srt` files (see below) and review them by watching the video with subtitles on.
- [ ] Note the link or file and update «Status» in this index.

## How to re-sync the .srt files after recording

The `.srt` files in this repository are a **draft**: they were generated from the narration with estimated timings (~2.5 words per second, blocks of up to 2 lines of 42 characters). They must be adjusted to the real audio.

1. Open the video and the `.srt` in a subtitle editor (Subtitle Edit or Aegisub) or in the editor of the service where it is published.
2. If the presenter improvised or changed words, also fix the **text** (in ES and EN) so it matches what is said.
3. Adjust the timings block by block. If everything is off by the same amount, shift the whole file: `ffmpeg -itsoffset 1.5 -i subtitulos_es.srt subtitulos_es_ajustado.srt` (positive = later, negative = earlier).
4. Keep the format: blocks of ≤ 2 lines of ≤ 42 characters, and both languages with the **same start and end times**.
5. For the portal, convert to WebVTT: `ffmpeg -i subtitulos_es.srt subtitulos_es.vtt` (same for `en`) and fill in the `url` and `vtt` fields of the card in `site/js/videos.js`.
6. Replace the draft `.srt` files with the final ones in the same folder and drop the word «draft» from this index.

Video files are not uploaded to the repository unless they are small (GitHub rejects files over 100 MB); the usual way is to publish them and link them.
