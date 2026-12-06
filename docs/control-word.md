# Palabra de control

Volver a [arquitectura.md](arquitectura.md). ISA: [ISA.md](ISA.md).

Cada micro-paso publica una palabra de control de **28 bits**: una señal por bit, en 0 o en 1. Los datos de este archivo salen del motor real (`SIM_SENALES`, `simPalabraHex` y `simBitsTexto` en `Estado.gs`; los pasos, en `CPU.gs`). Se pueden reproducir con `node docs/tools/micropalabra.js "<instrucción>" …` y `node docs/tools/isa_tabla.js es ex`.

La palabra se muestra como 28 bits (el panel los concatena sin espacios) y como **7 dígitos hexadecimales** con la `H` al final (`simPalabraHex`). 28 bits son 7 grupos de 4: el primer dígito cubre los bits 27–24 y el último los bits 3–0. El bit de la izquierda (27) es `En_PC`; el de la derecha (0) es `ALU0`. Una señal que está sola en la palabra da su máscara de la columna «Máscara»; la palabra de un paso es la suma (OR) de las máscaras de sus señales activas.

## Desglose bit a bit

| Bit | Señal | Máscara (hex) | Grupo | Qué hace cuando vale 1 |
| ---: | --- | --- | --- | --- |
| 27 | `En_PC` | `8000000H` | bus interno de direcciones | PC pone su valor en el bus interno de direcciones (9 bits). |
| 26 | `Ld_MAR` | `4000000H` | carga | MAR carga lo que hay en el bus interno de direcciones. |
| 25 | `Mem_R` | `2000000H` | control | Pulso de lectura: línea RD del bus de control. |
| 24 | `Mem_W` | `1000000H` | control | Pulso de escritura: línea WR. |
| 23 | `Ld_MDR` | `0800000H` | carga | MDR carga el dato (del bus externo en una lectura, del bus interno en `ST` y `OUT`). |
| 22 | `En_MDR` | `0400000H` | bus de datos | MDR pone su valor en el bus interno de datos (o en el externo al escribir). |
| 21 | `Ld_IRH` | `0200000H` | carga | IR carga su byte alto (F3). |
| 20 | `Ld_IRL` | `0100000H` | carga | IR carga su byte bajo (F6). |
| 19 | `En_ALU` | `0080000H` | bus de datos | El resultado de la ALU va al bus interno de datos. |
| 18 | `Ld_ALU` | `0040000H` | carga | La ALU toma los operandos y calcula la operación de `ALU2..0`; actualiza ZF, CF y SF. |
| 17 | `Ld_AX` | `0020000H` | carga | AX carga el bus interno de datos. |
| 16 | `En_AX` | `0010000H` | bus de datos | AX pone su valor en el bus interno de datos. |
| 15 | `Ld_BX` | `0008000H` | carga | BX carga el bus interno de datos. |
| 14 | `En_BX` | `0004000H` | bus de datos / direcciones | BX pone su valor en el bus (de datos; en `[BX]` va por el de direcciones hacia MAR). |
| 13 | `Ld_CX` | `0002000H` | carga | CX carga el bus interno de datos. |
| 12 | `En_CX` | `0001000H` | bus de datos | CX pone su valor en el bus interno de datos. |
| 11 | `Ld_DX` | `0000800H` | carga | DX carga el bus interno de datos. |
| 10 | `En_DX` | `0000400H` | bus de datos | DX pone su valor en el bus interno de datos. |
| 9 | `Ld_PC` | `0000200H` | carga | PC carga la dirección que trae IR (saltos tomados). |
| 8 | `En_IR` | `0000100H` | bus | IR (inmediato o dirección de 9 bits) va al bus interno. |
| 7 | `En_MAR` | `0000080H` | bus externo | MAR, ya traducida por la MMU, va al bus externo de direcciones. |
| 6 | `INC_PC` | `0000040H` | control | PC aumenta en 1 (en cada lectura del fetch). |
| 5 | `IO` | `0000020H` | control | Línea IO: el acceso es a un puerto (teclado o LCD) y no a RAM. |
| 4 | `En_KBD` | `0000010H` | bus de datos | El teclado entrega la cabeza de la cola al bus de datos. |
| 3 | `Ld_LCD` | `0000008H` | carga | El LCD carga el carácter. |
| 2 | `ALU2` | `0000004H` | código de ALU | Bit 2 del código de operación de la ALU. |
| 1 | `ALU1` | `0000002H` | código de ALU | Bit 1. |
| 0 | `ALU0` | `0000001H` | código de ALU | Bit 0. |

`En_` pone el valor del componente en un bus. `Ld_` carga en el componente lo que hay en el bus. Hay un solo emisor por bus: si dos `En_` quisieran escribir el mismo bus, el paso queda en `ERROR` con «Contención en datInt: AX y BX» (por ejemplo) y no se actualiza el destino.

Código de la ALU (`ALU2 ALU1 ALU0`): MOV `000`, ADD `001`, SUB `010`, AND `011`, OR `100`, CMP `101`, INC `110`, DEC `111`.

### Qué ve el panel

El panel de la hoja pinta la palabra completa en la celda «Palabra» (hex) y la banda **MICRO-PALABRA** con 19 recuadros. Esos 19 son una vista agrupada de la palabra de 28 bits: `Ld_IR` es `Ld_IRH` o `Ld_IRL`, y quedan fuera de la banda `Ld_ALU`, `Ld_PC`, `En_IR`, `INC_PC`, `IO` y `ALU2..0`, que sí cuentan en los 28 bits, se ven en la línea «Señales activas en este micro-paso» y en el bus de control (`IO` como EN I/O). En la banda, las señales `En_` en reposo se muestran como `Z` (el buffer tri-estado está en alta impedancia) y las `Ld_` y las líneas de control en reposo como `0`.

![Fila Instr. y Palabra del panel durante `MOV [BX], AX`: Palabra 4004000H, IR C800H](img/panel-instr-palabra-bx.png)

![Banda MICRO-PALABRA con Ld_MAR y En_BX en verde, y el bus interno de direcciones con BX 040H](img/micropalabra-bx-4004000H.png)

*Capturas reales de la hoja, con `MOV [BX], AX` en el primer micro-paso de EX (BX = 40H). En la banda de la segunda captura, la celda PALABRA se recorta por la izquierda y se ve `004000H`; el valor completo es el que muestra la fila «Palabra» de la primera: `4004000H`.*

## Señales de las fases fijas

Estas palabras son idénticas en toda instrucción (se verificó contra el motor):

| Fase | Palabra | Señales | Qué pasa |
| --- | --- | --- | --- |
| F1 y F4 | `C000000H` | `En_PC`, `Ld_MAR` | La dirección interna sale de PC a MAR. |
| F2 y F5 | `28000C0H` | `Mem_R`, `Ld_MDR`, `En_MAR`, `INC_PC` | Lee el byte (por MMU y caché) a MDR. PC aumenta. |
| F3 | `0600000H` | `En_MDR`, `Ld_IRH` | MDR a IR alto. |
| F6 | `0500000H` | `En_MDR`, `Ld_IRL` | MDR a IR bajo. |
| DECODE | `0000000H` | ninguna | Ninguna transferencia. Publica el texto de la instrucción. |
| PF1–PF4 | `0000000H` | ninguna | El fallo de página no enciende señales: mueve bloques entre RAM y swap. |

## Las señales de EX instrucción por instrucción

En EX las señales dependen de la operación. Esta tabla sale de ejecutar un ejemplo de cada opcode (con la página de datos presente). `CMP` enciende la ALU y no carga el registro destino. `IN` y `OUT` encienden `IO`.

| Instrucción | Paso de EX | Palabra | Señales activas |
| --- | ---: | --- | --- |
| `NOP` | 1 | `0000000H` | ninguna |
| `HLT` | 1 | `0000000H` | ninguna |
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

## Ejemplo anotado: `ADD AX, DX` en P1

Es la instrucción de `008H` de P1 (bytes `38 03`), en la primera vuelta del bucle: AX vale `00H` y DX vale `04H`. Los nueve micro-pasos, tal como los publica el motor:

| # | Fase | Palabra (28 bits) | Hex | Señales | Qué ocurre |
| ---: | --- | --- | --- | --- | --- |
| 1 | F1 | `1100 0000 0000 0000 0000 0000 0000` | `C000000H` | `En_PC` `Ld_MAR` | PC (`008`) por el bus de direcciones a MAR. |
| 2 | F2 | `0010 1000 0000 0000 0000 1100 0000` | `28000C0H` | `Mem_R` `Ld_MDR` `En_MAR` `INC_PC` | Lee `38` de la dirección física `08`; PC pasa a `009`. |
| 3 | F3 | `0000 0110 0000 0000 0000 0000 0000` | `0600000H` | `En_MDR` `Ld_IRH` | MDR (`38`) al byte alto de IR. |
| 4 | F4 | `1100 0000 0000 0000 0000 0000 0000` | `C000000H` | `En_PC` `Ld_MAR` | PC (`009`) a MAR. |
| 5 | F5 | `0010 1000 0000 0000 0000 1100 0000` | `28000C0H` | `Mem_R` `Ld_MDR` `En_MAR` `INC_PC` | Lee `03`; PC pasa a `00A`. |
| 6 | F6 | `0000 0101 0000 0000 0000 0000 0000` | `0500000H` | `En_MDR` `Ld_IRL` | MDR (`03`) al byte bajo de IR: IR = `3803`. |
| 7 | DECODE | `0000 0000 0000 0000 0000 0000 0000` | `0000000H` | ninguna | `3803` → opcode 7 (`ADD reg, reg`), reg 0 (AX), fuente 3 (DX). |
| 8 | EX 1 | `0000 0000 0100 0000 0100 0000 0001` | `0040401H` | `Ld_ALU` `En_DX` `ALU0` | DX (`04`) al bus de datos; la ALU suma. |
| 9 | EX 2 | `0000 0000 1010 0000 0000 0000 0000` | `00A0000H` | `En_ALU` `Ld_AX` | El resultado (`04`) pasa de la ALU a AX. |

Desglose del micro-paso 8, `0040401H`, bit a bit (lectura de izquierda a derecha, de `En_PC` a `ALU0`):

| Dígito hex | Bits | Valor | Bit encendido |
| ---: | --- | --- | --- |
| 1.º `0` | 27–24 | `0000` | ninguno |
| 2.º `0` | 23–20 | `0000` | ninguno (`En_ALU` y `Ld_AX` valen 0: todavía no se escribe AX) |
| 3.º `4` | 19–16 | `0100` | bit 18 = `Ld_ALU`: la ALU toma A (AX = `00H`) y B (el bus, `04H`) y calcula |
| 4.º `0` | 15–12 | `0000` | ninguno |
| 5.º `4` | 11–8 | `0100` | bit 10 = `En_DX`: DX (`04H`) va al bus interno de datos |
| 6.º `0` | 7–4 | `0000` | ninguno |
| 7.º `1` | 3–0 | `0001` | bit 0 = `ALU0`: código de ALU `001` = ADD |

Los otros 25 bits valen 0. Esa suma de máscaras es `0040000H` + `0000400H` + `0000001H` = `0040401H`. En el micro-paso 9 solo valen 1 `En_ALU` (bit 19, `0080000H`) y `Ld_AX` (bit 17, `0020000H`): `00A0000H`. Resultado: AX = `04`, ZF 0, CF 0, SF 0.

## Ejemplo anotado: `MOV [BX], AX` (la captura de arriba)

Instrucción en `VA 004` con BX = `40H`; bytes `C8 00` (opcode 25 `11001`, reg 0, A8 0), IR `C800H`. Sus tres micro-pasos de EX:

| EX | Hex | Señales | Qué ocurre |
| ---: | --- | --- | --- |
| 1 | `4004000H` | `Ld_MAR` `En_BX` | BX (`40`) por el bus interno de direcciones a MAR (`040H`). Es el micro-paso de la captura. |
| 2 | `0810000H` | `Ld_MDR` `En_AX` | AX al bus de datos y a MDR. |
| 3 | `1400080H` | `Mem_W` `En_MDR` `En_MAR` | MMU y caché; MDR se escribe en la RAM física. Si la VPN no está presente, antes hay un fallo de página (PF1–PF4, palabra `0000000H`). |

`4004000H` = bit 26 `Ld_MAR` (`4000000H`) + bit 14 `En_BX` (`0004000H`).

Un borrador anterior listaba 23 señales y un `Ld_IR` único, con códigos hexadecimales de 6 dígitos. Ese vector no es el de `SIM_SENALES`. Este archivo no repite esos hexadecimales.
