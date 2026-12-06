# P1, P2 and P3

Back to [README_EN.md](../README_EN.md). Defense: [GUIA_DEFENSA_EN.md](GUIA_DEFENSA_EN.md). Spanish original: [program-traces.md](program-traces.md).

Figures read in the copy after Load and Run, and preserved after `9ab18d4` in the case of P3. They are not a prediction from an old draft. That draft said fetch did not execute the image. The validated copy does execute it: the twenty tests gave 0 failures and all three programs reached `HLT`.

## P1

`AX = BX * CX` by repeated addition. DX keeps BX. At the end: PC `010`, AX `0C`, BX `04`, CX `00`, DX `04`, ZF 1. L1I: 26 hits and 2 misses. `0C` is 12, which is 4 times 3. PC `010` is 16 in decimal: eight 2-byte instructions.

## P2

`MOV CX, 08H` and eight rounds of `IN` / `OUT` / `DEC` / `JNZ`. `HOLA` can be queued before Run or typed during Run: each `IN` with an empty queue waits for the key. The queue shows 72, 79, 76 and 65, which are H, O, L and A. After the Run the queue is empty and the LCD reads `48 4F 4C 41 00 00 00 00`. If there were only four keys, the fifth `IN` waits (phase EX, banner «ESPERANDO TECLA») until the other four are typed; with `1234` the LCD ends as `HOLA1234`. Backspace, used before the queue is consumed, removes the last key.

## P3

Eleven accesses to different pages, without using VPN 15. Data: `40` holds 01, `A0` holds 02, `60` holds 03, `160` holds 04, `80` holds 0A. The sum `01+02` is stored, and then `LD AX, [80H]` leaves AX at `0A`. BX ends at `02`, CX `03` and DX `04`.

End: `HLT`, PC `016`, MAR `015`, IR `0800`, flags at 0. 141 micro-steps. Page faults, in order: 0, 2, 5, 9, 14, 3, 7, 11, 0, 12, 4. One write-back: VPN 9, frame 3. Cache: L1I 19 and 3 (86.4 %), L1D 0 and 9, L2 0 and 12.

`IR 0800` is the `HLT` (`08 00`). MAR `015` is the address of that instruction's low byte. PC already advanced to `016` during fetch. It is not a half-written register.

The first line of the listing, `LD AX, [40H]`, is the text `20 40` in `Programas!G5`. The row label `1E0` of the virtual memory map is the text `1E0`, not the number 1.
