# ISA

Volver a [arquitectura.md](arquitectura.md). Palabra de control: [control-word.md](control-word.md).

Esta tabla sale del código de `src/` (`SIM_OPCOD` y `simEmitirInstr` en `Ensamblador.gs`, `simPasoEX` y compañeros en `CPU.gs`). Se regenera con `node docs/tools/isa_tabla.js es` (los bytes de cada ejemplo son los que produce el ensamblador real). La ISA tiene **26 instrucciones**, opcodes `00`–`19` (hex), y todas ocupan 2 bytes: el fetch siempre lee los dos.

## Formato de la instrucción

```text
        Byte 0 (IR alto)                    Byte 1 (IR bajo)
  bit:  7  6  5  4  3 | 2  1 | 0            7 6 5 4 3 2 1 0
        ---- opcode --+- reg -+ A8          imm8 | A7..A0 | 000000 + fuente(2 bits)
```

`b0 = (opcode << 3) | (registro << 1) | A8`. El byte 1 es el inmediato, los 8 bits bajos de la dirección o, en las instrucciones registro a registro, el registro fuente en los dos bits bajos. La dirección completa de `LD`, `ST` y los saltos es de 9 bits: `dir = (A8 << 8) | byte1`, de `000H` a `1FFH`.

| Campo | Bits | Contenido |
| --- | --- | --- |
| opcode | byte 0, bits 7–3 | `00`–`19` hex. Los opcodes `1A`–`1F` (26–31) están libres: dan ERROR «Opcode desconocido». |
| reg | byte 0, bits 2–1 | Registro destino (o el registro de `ST`, `OUT`, `INC`, `DEC`). |
| A8 | byte 0, bit 0 | Bit 8 de la dirección (`LD`, `ST`, saltos, `[BX+100H]`). 0 en el resto. |
| byte 1 | todo el byte | `imm8`, `A7..A0`, o `000000` + registro fuente. `00` en `NOP`, `HLT`, `INC`, `DEC`, `IN`, `OUT` y `[BX]`. |

## Registros

| Registro | Código (2 bits) | Ancho | Papel |
| --- | :---: | :---: | --- |
| AX | `00` | 8 | Propósito general. |
| BX | `01` | 8 | Propósito general y base de `[BX]`. |
| CX | `10` | 8 | Propósito general (contador en P1 y P2). |
| DX | `11` | 8 | Propósito general. |
| PC | — | 9 | Contador de programa (VA de `000H` a `1FFH`). |
| MAR | — | 9 | Dirección virtual del acceso en curso. |
| MDR | — | 8 | Dato del acceso en curso. |
| IR | — | 16 | Instrucción: byte alto en F3 y bajo en F6. |
| ZF, CF, SF | — | 1 | Banderas. |

## Modos de direccionamiento

| Modo | Forma | Cómo se codifica | Instrucciones |
| --- | --- | --- | --- |
| Implícito | `NOP`, `HLT` | Solo opcode. Byte 1 = `00`. | `NOP`, `HLT` |
| Inmediato | `reg, imm` | Byte 1 = `imm8` (`00H`–`FFH`). | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` con inmediato |
| Registro | `reg, reg` | Byte 1 = código del registro fuente en los 2 bits bajos. | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` con registro; `INC`, `DEC` (solo `reg`) |
| Directo | `[dir]` | `A8` + byte 1 = dirección de 9 bits. Pasa por MMU, L1D y L2. | `LD`, `ST`, y los saltos `JMP`, `JZ`, `JNZ`, `JC` (destino) |
| Indirecto por BX | `[BX]`, `[BX+100H]` | Byte 1 = `00`. `A8` = 0 para `[BX]` y 1 para `[BX+100H]`. Dirección efectiva `(A8 << 8) \| BX`. | opcodes `18` y `19` (`MOV`; `LD reg, [BX]` y `ST [BX], reg` son sinónimos) |
| Puerto de E/S | `[KBD]`, `[LCD]` | Sin dirección en la instrucción. El puerto sale de la cola (`F0`–`F7`) o del cursor del LCD (`F8`–`FF`). No pasa por la caché. | `IN`, `OUT` |

## Tabla completa de la ISA

| Opcode (dec) | Opcode (hex) | Opcode (bin) | Mnemónico y forma | Modo | Banderas | Efecto | Ejemplo | Bytes (hex) | Micro-pasos de EX |
| ---: | ---: | --- | --- | --- | --- | --- | --- | --- | ---: |
| 0 | `00` | `00000` | `NOP` | implícito | ninguna | No hace nada. | `NOP` | `00 00` | 1 |
| 1 | `01` | `00001` | `HLT` | implícito | ninguna | Detiene la CPU (fase HALT). | `HLT` | `08 00` | 1 |
| 2 | `02` | `00010` | `MOV reg, imm` | inmediato | ninguna | reg ← imm. | `MOV CX, 05H` | `14 05` | 2 |
| 3 | `03` | `00011` | `MOV reg, reg` | registro | ninguna | reg ← reg fuente. | `MOV DX, BX` | `1E 01` | 2 |
| 4 | `04` | `00100` | `LD reg, [dir]` | directo | ninguna | reg ← MEM[dir] (9 bits, por MMU y caché). | `LD AX, [10H]` | `20 10` | 3 |
| 5 | `05` | `00101` | `ST [dir], reg` | directo | ninguna | MEM[dir] ← reg. | `ST [10H], BX` | `2A 10` | 3 |
| 6 | `06` | `00110` | `ADD reg, imm` | inmediato | ZF CF SF | reg ← reg + imm. | `ADD AX, 03H` | `30 03` | 2 |
| 7 | `07` | `00111` | `ADD reg, reg` | registro | ZF CF SF | reg ← reg + reg fuente. | `ADD AX, DX` | `38 03` | 2 |
| 8 | `08` | `01000` | `SUB reg, imm` | inmediato | ZF CF SF | reg ← reg − imm. | `SUB BX, 01H` | `42 01` | 2 |
| 9 | `09` | `01001` | `SUB reg, reg` | registro | ZF CF SF | reg ← reg − reg fuente. | `SUB CX, BX` | `4C 01` | 2 |
| 10 | `0A` | `01010` | `AND reg, imm` | inmediato | ZF SF (CF igual) | reg ← reg AND imm. | `AND AX, 0FH` | `50 0F` | 2 |
| 11 | `0B` | `01011` | `AND reg, reg` | registro | ZF SF (CF igual) | reg ← reg AND reg fuente. | `AND AX, BX` | `58 01` | 2 |
| 12 | `0C` | `01100` | `OR reg, imm` | inmediato | ZF SF (CF igual) | reg ← reg OR imm. | `OR DX, 80H` | `66 80` | 2 |
| 13 | `0D` | `01101` | `OR reg, reg` | registro | ZF SF (CF igual) | reg ← reg OR reg fuente. | `OR AX, CX` | `68 02` | 2 |
| 14 | `0E` | `01110` | `CMP reg, imm` | inmediato | ZF CF SF | reg − imm solo para banderas; no escribe reg. | `CMP CX, 00H` | `74 00` | 1 |
| 15 | `0F` | `01111` | `CMP reg, reg` | registro | ZF CF SF | reg − reg fuente solo para banderas; no escribe reg. | `CMP AX, BX` | `78 01` | 1 |
| 16 | `10` | `10000` | `INC reg` | registro | ZF CF SF | reg ← reg + 1. | `INC DX` | `86 00` | 2 |
| 17 | `11` | `10001` | `DEC reg` | registro | ZF CF SF | reg ← reg − 1. | `DEC CX` | `8C 00` | 2 |
| 18 | `12` | `10010` | `JMP dir` | directo (salto) | ninguna | PC ← dir. | `JMP 004H` | `90 04` | 1 |
| 19 | `13` | `10011` | `JZ dir` | directo (salto) | ninguna | Si ZF = 1, PC ← dir. | `JZ 004H` | `98 04` | 1 |
| 20 | `14` | `10100` | `JNZ dir` | directo (salto) | ninguna | Si ZF = 0, PC ← dir. | `JNZ 004H` | `A0 04` | 1 |
| 21 | `15` | `10101` | `JC dir` | directo (salto) | ninguna | Si CF = 1, PC ← dir. | `JC 004H` | `A8 04` | 1 |
| 22 | `16` | `10110` | `IN reg, [KBD]` | puerto | ninguna | reg ← siguiente tecla de la cola KBD. Con la cola vacía espera (EX, PC y reg sin cambios). | `IN AX, [KBD]` | `B0 00` | 2 |
| 23 | `17` | `10111` | `OUT [LCD], reg` | puerto | ninguna | Escribe reg en el siguiente carácter del LCD (hasta 8). | `OUT [LCD], AX` | `B8 00` | 2 |
| 24 | `18` | `11000` | `MOV reg, [BX]` / `[BX+100H]` | indirecto [BX] | ninguna | reg ← MEM[(A8 << 8) \| BX]. | `MOV AX, [BX]` | `C0 00` | 3 |
| 25 | `19` | `11001` | `MOV [BX], reg` / `[BX+100H], reg` | indirecto [BX] | ninguna | MEM[(A8 << 8) \| BX] ← reg. | `MOV [BX], CX` | `CC 00` | 3 |

«Micro-pasos de EX» cuenta los micro-pasos de la fase EX sin fallo de página, con la página de datos ya presente. Cada uno publica una palabra de control distinta, que está desglosada en [control-word.md](control-word.md#las-señales-de-ex-instrucción-por-instrucción). En `IN` el ejemplo cuenta con una tecla ya en la cola; con la cola vacía el micro-paso 2 se repite hasta que llegue una.

## Banderas

No hay `JS`. CF de una resta es 1 si el resultado es negativo antes de quedarse en 8 bits. En la suma, CF es 1 si el resultado pasa de 255. SF es el bit 7 del resultado. ZF es el resultado en cero. `MOV`, `LD`, `ST`, `IN`, `OUT` y los saltos no tocan las banderas. `AND` y `OR` actualizan ZF y SF y dejan CF como estaba. `CMP` calcula como `SUB` pero no escribe el registro.

## Reglas de direcciones

- `LD`, `ST`, los saltos y `DB` rechazan la ventana `1E0`–`1FF` (VPN 15, la E/S). Para el teclado y el LCD se usan `IN` y `OUT`.
- **Indirecto por BX (#93).** `MOV reg, [BX]` (opcode `18`) lee la memoria en la dirección que hay en BX y `MOV [BX], reg` (opcode `19`) la escribe. Como BX tiene 8 bits, `[BX]` cubre `000`–`0FF` y `[BX+100H]` pone A8 = 1 y cubre `100`–`1FF`. En EX, el primer micro-paso es `En_BX` y `Ld_MAR` (BX viaja por el bus interno de direcciones a MAR); después va igual que `LD`/`ST`: MMU, caché L1D/L2 y RAM. Si la dirección efectiva cae en `1E0`–`1FF`, la CPU queda en ERROR y no toca el teclado ni el LCD.
- El ensamblador rechaza `[CX]`, `[BX+50H]`, memoria a memoria y `LD [BX], reg` con un mensaje de línea.
- Inmediatos de `00H` a `FFH`; direcciones de `000H` a `1FFH`. El ensamblador acepta `H`, `B`, `0x` y decimal.

## Ejemplos reales de codificación

Listado que produce el ensamblador para P1 (`AX = BX * CX` por sumas; `loop` queda en `008H`):

| VA | Bytes | Instrucción | Cómo sale |
| --- | --- | --- | --- |
| `000` | `10 00` | `MOV AX, 00H` | opcode 2 (`00010`), reg 0, A8 0 → `00010 00 0` = `10`. |
| `002` | `12 04` | `MOV BX, 04H` | `00010 01 0` = `12`, inmediato `04`. |
| `004` | `14 03` | `MOV CX, 03H` | `00010 10 0` = `14`, inmediato `03`. |
| `006` | `1E 01` | `MOV DX, BX` | opcode 3 (`00011`), reg 3 (DX), fuente BX = `01` → `00011 11 0` = `1E`, byte 1 `01`. |
| `008` | `38 03` | `ADD AX, DX` | opcode 7 (`00111`), reg 0 → `38`; fuente DX = `03`. |
| `00A` | `8C 00` | `DEC CX` | opcode 17 (`10001`), reg 2 (CX) → `10001 10 0` = `8C`. |
| `00C` | `A0 08` | `JNZ loop` | opcode 20 (`10100`) → `A0`; destino `008H`: A8 = 0, byte 1 = `08`. |
| `00E` | `08 00` | `HLT` | opcode 1 → `00001 00 0` = `08`. Es el IR `0800` al final de P1 y de P3. |

En el listado de P3, `LD AX, [40H]` queda `20 40` (opcode 4, reg 0, dirección `040`) y `ST [120H], AX` queda `29 20`: el bit 8 de `120H` es 1, así que A8 = 1 y el byte 0 pasa de `28` a `29`. Con `[BX]`: `MOV AX, [BX]` queda `C0 00`, `MOV [BX], CX` queda `CC 00` y `MOV DX, [BX+100H]` queda `C7 00` (A8 = 1).

Un borrador anterior de este archivo describía opcodes de un byte, instrucciones de hasta 4 bytes y la bandera JS. Eso no es este motor.
