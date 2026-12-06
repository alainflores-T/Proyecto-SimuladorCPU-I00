# Simulador avanzado de arquitectura de computadoras
<img width="600" height="600" alt="image" src="https://github.com/user-attachments/assets/681e465a-5538-47d7-90f0-c3210dc9e9d8" />

[Español](README.md) | [English](README_EN.md)

**Materia:** Arquitectura de Computadoras (SIS-131), Universidad Católica Boliviana "San Pablo", Unidad Académica Regional Santa Cruz.
**Docente:** Ing. Paulo César Loayza Carrasco.
**Semestre:** 2/2026.
**Repositorio:** [alainflores-T/Proyecto-SimuladorCPU-I00](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00).
**Equipo:** Alain Anthony Flores Tapia ([alainflores-T](https://github.com/alainflores-T)), Juan ([Gunter310](https://github.com/Gunter310)) y Chry ([ChryzzMT](https://github.com/ChryzzMT)).

El nombre oficial y el logo del equipo se muestran en la hoja del simulador (issue #12). No constan como texto en este repositorio: si hace falta citarlos en la portada, hay que tomarlos de esa hoja.

Copia validada en Google Sheets (interfaz principal). El motor documentado aquí es el de la rama `develop`, alineado con la punta `9ab18d4` de `cursor/visual-lab-9a2-a0e8`. El diálogo HTML es auxiliar. Los originales no se modifican.

**Hoja:** <https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802>

**Proyecto de Apps Script de esa copia:** `1yTRwU6iB3LEfVmbfgtJ4zxun26nDwDUNQB5t3nJ_WPCnoJQD6WwEQvzD`.

Esta documentación describe esa copia y el código de `src/` en `develop`. El detalle ampliado sigue en [docs/arquitectura.md](docs/arquitectura.md), [docs/ISA.md](docs/ISA.md), [docs/control-word.md](docs/control-word.md), [docs/manual.md](docs/manual.md), [docs/program-traces.md](docs/program-traces.md), [docs/matriz.md](docs/matriz.md), [docs/GUIA_DEFENSA.md](docs/GUIA_DEFENSA.md) y [docs/cuantica/teoria.md](docs/cuantica/teoria.md).

## 1. Qué ejecuta

ISA fija de 2 bytes. El fetch siempre lee los dos. Registros PC, MAR, MDR, IR, AX, BX, CX y DX. Banderas ZF, CF y SF. RAM física de 256 bytes (8 marcos de 32), espacio virtual de 512 bytes (16 páginas de 32) y swap de 512 bytes. Los 8 marcos (0 a 7) son paginables. La VPN 15 es la ventana de E/S, sin marco de RAM: el teclado (puertos `F0`–`F7`) y el LCD (`F8`–`FF`) tienen sus propios bytes. Caché L1I de 8 bytes, L1D de 8 bytes y L2 directa de 4 líneas de 8, con etiquetas físicas. Un emisor por bus; dos emisores dejan la fase en `ERROR`.

`STEP` avanza un micro-paso, no una instrucción. `HLT` es el fin normal. Un fallo de página es el camino normal cuando la VPN no está en RAM (fases PF1 a PF4), no la fase `ERROR`.

La imagen vive en la hoja oculta `_ESTADO`. PANEL, Programas, PERIFERICOS y TRACE leen o escriben esa imagen. No hay una segunda RAM. El diálogo `Laboratorio.html` pide el mismo estado por `simLabPaso` y `simLabEstado`.

## 2. Arquitectura

Fuente: [docs/diagramas/arquitectura.mmd](docs/diagramas/arquitectura.mmd).

```mermaid
flowchart LR
  subgraph hoja [Hoja de calculo]
    PANEL[PANEL]
    PROG[Programas]
    PERI[PERIFERICOS]
    TRACE[TRACE 200]
  end
  subgraph estado [Unica imagen]
    EST[_ESTADO]
  end
  subgraph cpu [CPU]
    REG[PC MAR MDR IR AX BX CX DX]
    ALU[ALU y banderas]
    UC[Unidad de control]
  end
  subgraph mem [Memoria]
    MMU[MMU]
    RAM[RAM 256 B]
    SWAP[Swap 512 B]
    TABLA[16 paginas de 32 B]
  end
  subgraph cache [Cache fisica]
    L1I[L1I 8 B]
    L1D[L1D 8 B]
    L2[L2 4 x 8 B]
  end
  subgraph es [Ventana de E/S VPN 15]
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

## 3. Ciclo de instrucción

Cada llamada a `simMicroPaso` ejecuta la fase actual y deja la siguiente. Fetch lee dos bytes: el alto entra en F2 y el bajo en F5. PC aumenta en cada una de esas lecturas. Decode no mueve registros. Execute depende del opcode. `HLT` pasa a `HALT` y ahí se queda.

Si la VPN no está presente, ese paso se anota como PF1 y elige marco. La víctima sucia pasa por PF2 (write-back de 32 bytes al swap) antes de PF3 (carga de 32 bytes desde el swap). PF4 actualiza la tabla, invalida las líneas de caché de ese marco y reanuda F2, F5 o EX, según dónde se cortó el acceso.

Fuente: [docs/diagramas/ciclo.mmd](docs/diagramas/ciclo.mmd).

```mermaid
flowchart TD
  F1["F1: PC a MAR"] --> F2["F2: lee el byte alto y PC mas 1"]
  F2 -->|pagina presente| F3["F3: MDR a IR alto"]
  F3 --> F4["F4: PC a MAR"]
  F4 --> F5["F5: lee el byte bajo y PC mas 1"]
  F5 -->|pagina presente| F6["F6: MDR a IR bajo"]
  F6 --> DEC["DECODE"]
  DEC --> EX["EX"]
  EX -->|instruccion comun| F1
  EX -->|HLT| HALT["HALT fin normal"]
  F2 -->|ausente| PF1["PF1: elige marco"]
  F5 -->|ausente| PF1
  EX -->|LD o ST ausente| PF1
  PF1 -->|victima sucia| PF2["PF2: 32 B de RAM a swap"]
  PF1 -->|marco libre o victima limpia| PF3["PF3: 32 B de swap a RAM"]
  PF2 --> PF3
  PF3 --> PF4["PF4: tabla, invalida cache y reanuda"]
  PF4 -->|reanuda fetch| F2
  PF4 -->|reanuda fetch| F5
  PF4 -->|reanuda dato| EX
```

## 4. Memoria virtual, tabla de marcos y Page Fault

La dirección virtual tiene 9 bits. La VPN son los bits 8 a 5 y el desplazamiento los bits 4 a 0. La dirección física es `PFN * 32 + desplazamiento` (8 bits). Hay 16 páginas virtuales. Los **8 marcos (0 a 7) son paginables**. La VPN 15 es la ventana de E/S (`1E0H`–`1FFH`): está siempre presente, no ocupa marco de RAM y no puede ser víctima; el teclado y el LCD tienen sus propios 16 bytes (puertos `F0`–`F7` y `F8`–`FF`). Un fallo pedido sobre la VPN 15 termina en `ERROR`.

La política de reemplazo se elige en el PANEL (celda J47, «Reemplazo») o en el menú Simulador ▸ Política de reemplazo: **FIFO** (sale la página con menor `orden`), **LRU** (sale la de menor `uso`) o **RELOJ** (segunda oportunidad). En RELOJ, cada página tiene un bit de referencia (`Ref`, columna D de la tabla) que se pone en 1 en cada acceso; una manecilla recorre los marcos: si la página del marco tiene `Ref = 1`, se le borra el bit y la manecilla avanza; la primera con `Ref = 0` es la víctima y la manecilla queda en el marco siguiente. Ejemplo probado (caso 23 de `Pruebas.gs`): con los marcos llenos, `orden` creciente, VPN 1 la menos usada y `Ref = 0` solo en VPN 2, FIFO saca VPN 0, LRU saca VPN 1 y RELOJ saca VPN 2. Este selector no tiene relación con la línea Clock del bus de control.

En el P3 medido hay 11 fallos, en este orden de VPN: 0, 2, 5, 9, 14, 3, 7, 11, 12, 0, 4. Los ocho primeros ocupan los marcos 0 a 7 (la VPN 11 entra en el marco 7). Los tres siguientes reemplazan con FIFO: la VPN 12 saca al código (VPN 0), el código vuelve sacando a la VPN 2, y la VPN 4 saca a la VPN 5. La VPN 9, sucia, ya no llega a salir: no hay write-back en P3 (el write-back se prueba en los casos 15 y 24 de `Pruebas.gs`, este último desde el marco 7). El rótulo «Último fallo» se queda en el último evento. No significa que la CPU siga en fallo: P3 termina en `HLT`.

Fuente: [docs/diagramas/paginacion.mmd](docs/diagramas/paginacion.mmd).

```mermaid
flowchart TD
  VA["VA de 9 bits"] --> CORTE["VPN VA 8 a 5 y offset VA 4 a 0"]
  CORTE --> PRESENTE{"Bit P de la VPN"}
  PRESENTE -->|si| PA["PA = PFN por 32 mas offset"]
  PRESENTE -->|no y VPN distinta de 15| LIBRE{"Hay marco 0 a 7 libre"}
  PRESENTE -->|VPN 15| FIJA["E/S: siempre presente, sin marco"]
  LIBRE -->|si| CARGA["PF3 carga la pagina"]
  LIBRE -->|no| FIFO["Victima segun politica: FIFO menor orden, LRU menor uso, RELOJ bit Ref"]
  FIFO --> SUCIO{"Dirty"}
  SUCIO -->|si| WB["PF2 escribe 32 B en el swap"]
  SUCIO -->|no| CARGA
  WB --> CARGA
  CARGA --> TABLA["PF4 instala PFN y limpia la victima"]
  TABLA --> INV["Invalida lineas de cache de ese marco"]
  INV --> PA
  FIJA --> MMIO["F0-F7 teclado y F8-FF LCD sin cache"]
```

### Mapa de memoria

| Región | Rango | Tamaño | Notas |
| --- | --- | --- | --- |
| Espacio virtual | `000`–`1FF` | 512 B | 16 páginas de 32 B. VA = VPN (bits 8–5) + offset (bits 4–0). |
| RAM física | `00`–`FF` | 256 B | 8 marcos de 32 B. |
| Marcos paginables | 0–7 | 256 B | Los 8 marcos son elegibles para el reemplazo (FIFO, LRU o RELOJ). |
| Ventana de E/S (VPN 15) | VA `1E0`–`1FF` | 16 B de dispositivo | Siempre presente, sin marco de RAM. IN y OUT no consultan la caché (se anota `BYPASS`). |
| Cola de teclado | puertos `F0`–`F7` | 8 B | FIFO circular del dispositivo KBD (en `_ESTADO`, fila 77, A–H). |
| Buffer del LCD | puertos `F8`–`FF` | 8 B | Ocho caracteres (fila 77, I–P). Un noveno `OUT` no escribe. |
| Swap | 16 páginas de 32 B | 512 B | Respaldo de las páginas virtuales. |

`LD`, `ST`, los saltos y `DB` rechazan la ventana virtual `1E0`–`1FF` (E/S de la VPN 15). Para el teclado y el LCD se usan `IN` y `OUT`.

## 5. Caché L1I / L1D / L2 y buses

Hay cuatro buses de datos o dirección y las líneas RD, WR, CK e IO. Cada bus tiene un emisor (buffer tri-estado: el resto queda en alta impedancia). Si dos quieren escribir, el paso pasa a `ERROR` y no actualiza el destino.

L1I y L1D tienen una línea de 8 bytes. L2 es de correspondencia directa, índice `(PA >> 3) & 3`, etiqueta física `PA >> 5`. Se consulta después de la MMU. Escritura inmediata (write-through) y asignación en fallo (write-allocate). La línea no tiene bit dirty. Un acierto de escritura en L1D actualiza la RAM y, si la línea de L2 coincide, también ese byte. Ese mantenimiento suma `mant` y no entra en la tasa de L2. L2 solo cuenta la demanda que llega por un fallo de L1.

Las direcciones físicas `E0`–`FF` no consultan la caché. Al reemplazar un marco se invalidan las líneas cuya base cae en esos 32 bytes.

En el P3 medido: L1I 18 aciertos y 4 fallos (81,8 %), L1D 0 aciertos y 9 fallos (5 de `LD` y 4 de `ST`), L2 0 aciertos y 13 fallos. 4 + 9 = 13.

Fuente: [docs/diagramas/cache-buses.mmd](docs/diagramas/cache-buses.mmd).

```mermaid
flowchart LR
  subgraph buses [Buses un emisor]
    DI["Direccion interna 9 b"]
    DATI["Datos internos 8 b"]
    DE["Direccion fisica 8 b"]
    DATE["Datos externos 8 b"]
    CTRL["RD WR CK IO"]
  end
  CPU[CPU] --> DI
  CPU --> DATI
  DI --> MMU[MMU]
  MMU --> DE
  DE --> L1{"PA en E0-FF"}
  L1 -->|no| L1I[L1I o L1D de 8 B]
  L1I -->|miss| L2["L2 directa 4 lineas de 8 B"]
  L2 -->|miss| RAM[RAM]
  L1 -->|si| BYPASS["Sin cache: cuenta BYPASS"]
  BYPASS --> RAM
  RAM --> DATE
  DATE --> CPU
  CPU --> CTRL
```

## 6. Periféricos de E/S

La cola es circular de 8 bytes en `F0`–`F7`, con cabeza, cola y cuenta. Borrar retrocede la cola y pone ese byte en 0. `IN reg, [KBD]` lee la cabeza. Si la cuenta es 0, `IN` **espera**: la CPU se queda en EX, el PC y el registro destino no cambian, el banner B4 dice «ESPERANDO TECLA» y la Consola de ejecución muestra el aviso. En cuanto se teclea en PERIFERICOS (o con Simulador ▸ Teclear), el siguiente micro-paso consume la tecla y sigue; Run continúa solo. PAUSE conserva el IN pendiente y RESET lo cancela. `OUT [LCD], reg` escribe en `F8` más el cursor, hasta 8 caracteres. El noveno `OUT` no avanza. Ninguno de los dos pasa por L1 ni por L2.

En la pestaña PERIFERICOS hay filas QWERTY, Espacio y Borrar. Cada tecla es una celda. La novena tecla no entra.

Fuente: [docs/diagramas/es.mmd](docs/diagramas/es.mmd).

```mermaid
flowchart TD
  TECLA["Tecla QWERTY Espacio o Borrar"] --> LLENA{"Cuenta menor que 8"}
  LLENA -->|no| RECHAZO["La novena no entra"]
  LLENA -->|si| COLA["RAM F0-F7 en la cola circular"]
  BORRAR["Borrar"] --> COLA
  COLA --> IN["IN AX KBD"]
  IN --> VACIA{"Cuenta es 0"}
  VACIA -->|si| ESPERA["IN espera: PC y registro sin cambios hasta que llegue una tecla"]
  VACIA -->|no| BYTE["Entrega el byte y avanza la cabeza"]
  BYTE --> AX[AX]
  ESPERA --> COLA
  AX --> OUT["OUT LCD AX"]
  OUT --> HUECO{"Cursor menor que 8"}
  HUECO -->|si| LCD["RAM F8-FF y cursor mas 1"]
  HUECO -->|no| LLENALCD["LCD llena: no escribe"]
```

## 7. ISA

Esta tabla sale del código de `src/` (`SIM_OPCOD` y `simEmitirInstr` en `Ensamblador.gs`, `simPasoEX` y compañeros en `CPU.gs`). Se regenera con `node docs/tools/isa_tabla.js es` (los bytes de cada ejemplo son los que produce el ensamblador real). La ISA tiene **26 instrucciones**, opcodes `00`–`19` (hex), y todas ocupan 2 bytes: el fetch siempre lee los dos.

### Formato de la instrucción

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

### Registros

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

### Modos de direccionamiento

| Modo | Forma | Cómo se codifica | Instrucciones |
| --- | --- | --- | --- |
| Implícito | `NOP`, `HLT` | Solo opcode. Byte 1 = `00`. | `NOP`, `HLT` |
| Inmediato | `reg, imm` | Byte 1 = `imm8` (`00H`–`FFH`). | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` con inmediato |
| Registro | `reg, reg` | Byte 1 = código del registro fuente en los 2 bits bajos. | `MOV`, `ADD`, `SUB`, `AND`, `OR`, `CMP` con registro; `INC`, `DEC` (solo `reg`) |
| Directo | `[dir]` | `A8` + byte 1 = dirección de 9 bits. Pasa por MMU, L1D y L2. | `LD`, `ST`, y los saltos `JMP`, `JZ`, `JNZ`, `JC` (destino) |
| Indirecto por BX | `[BX]`, `[BX+100H]` | Byte 1 = `00`. `A8` = 0 para `[BX]` y 1 para `[BX+100H]`. Dirección efectiva `(A8 << 8) \| BX`. | opcodes `18` y `19` (`MOV`; `LD reg, [BX]` y `ST [BX], reg` son sinónimos) |
| Puerto de E/S | `[KBD]`, `[LCD]` | Sin dirección en la instrucción. El puerto sale de la cola (`F0`–`F7`) o del cursor del LCD (`F8`–`FF`). No pasa por la caché. | `IN`, `OUT` |

### Tabla completa de la ISA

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

«Micro-pasos de EX» cuenta los micro-pasos de la fase EX sin fallo de página, con la página de datos ya presente. Cada uno publica una palabra de control distinta, que está desglosada en [control-word.md](docs/control-word.md#las-señales-de-ex-instrucción-por-instrucción). En `IN` el ejemplo cuenta con una tecla ya en la cola; con la cola vacía el micro-paso 2 se repite hasta que llegue una.

### Banderas

No hay `JS`. CF de una resta es 1 si el resultado es negativo antes de quedarse en 8 bits. En la suma, CF es 1 si el resultado pasa de 255. SF es el bit 7 del resultado. ZF es el resultado en cero. `MOV`, `LD`, `ST`, `IN`, `OUT` y los saltos no tocan las banderas. `AND` y `OR` actualizan ZF y SF y dejan CF como estaba. `CMP` calcula como `SUB` pero no escribe el registro.

### Reglas de direcciones

- `LD`, `ST`, los saltos y `DB` rechazan la ventana `1E0`–`1FF` (VPN 15, la E/S). Para el teclado y el LCD se usan `IN` y `OUT`.
- **Indirecto por BX (#93).** `MOV reg, [BX]` (opcode `18`) lee la memoria en la dirección que hay en BX y `MOV [BX], reg` (opcode `19`) la escribe. Como BX tiene 8 bits, `[BX]` cubre `000`–`0FF` y `[BX+100H]` pone A8 = 1 y cubre `100`–`1FF`. En EX, el primer micro-paso es `En_BX` y `Ld_MAR` (BX viaja por el bus interno de direcciones a MAR); después va igual que `LD`/`ST`: MMU, caché L1D/L2 y RAM. Si la dirección efectiva cae en `1E0`–`1FF`, la CPU queda en ERROR y no toca el teclado ni el LCD.
- El ensamblador rechaza `[CX]`, `[BX+50H]`, memoria a memoria y `LD [BX], reg` con un mensaje de línea.
- Inmediatos de `00H` a `FFH`; direcciones de `000H` a `1FFH`. El ensamblador acepta `H`, `B`, `0x` y decimal.

### Ejemplos reales de codificación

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

## 8. Palabra de control

Cada micro-paso publica una palabra de control de **28 bits**: una señal por bit, en 0 o en 1. Los datos de este archivo salen del motor real (`SIM_SENALES`, `simPalabraHex` y `simBitsTexto` en `Estado.gs`; los pasos, en `CPU.gs`). Se pueden reproducir con `node docs/tools/micropalabra.js "<instrucción>" …` y `node docs/tools/isa_tabla.js es ex`.

La palabra se muestra como 28 bits (el panel los concatena sin espacios) y como **7 dígitos hexadecimales** con la `H` al final (`simPalabraHex`). 28 bits son 7 grupos de 4: el primer dígito cubre los bits 27–24 y el último los bits 3–0. El bit de la izquierda (27) es `En_PC`; el de la derecha (0) es `ALU0`. Una señal que está sola en la palabra da su máscara de la columna «Máscara»; la palabra de un paso es la suma (OR) de las máscaras de sus señales activas.

### Desglose bit a bit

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

![Fila Instr. y Palabra del panel durante `MOV [BX], AX`: Palabra 4004000H, IR C800H](docs/img/panel-instr-palabra-bx.png)

![Banda MICRO-PALABRA con Ld_MAR y En_BX en verde, y el bus interno de direcciones con BX 040H](docs/img/micropalabra-bx-4004000H.png)

*Capturas reales de la hoja, con `MOV [BX], AX` en el primer micro-paso de EX (BX = 40H). En la banda de la segunda captura, la celda PALABRA se recorta por la izquierda y se ve `004000H`; el valor completo es el que muestra la fila «Palabra» de la primera: `4004000H`.*

### Señales de las fases fijas

Estas palabras son idénticas en toda instrucción (se verificó contra el motor):

| Fase | Palabra | Señales | Qué pasa |
| --- | --- | --- | --- |
| F1 y F4 | `C000000H` | `En_PC`, `Ld_MAR` | La dirección interna sale de PC a MAR. |
| F2 y F5 | `28000C0H` | `Mem_R`, `Ld_MDR`, `En_MAR`, `INC_PC` | Lee el byte (por MMU y caché) a MDR. PC aumenta. |
| F3 | `0600000H` | `En_MDR`, `Ld_IRH` | MDR a IR alto. |
| F6 | `0500000H` | `En_MDR`, `Ld_IRL` | MDR a IR bajo. |
| DECODE | `0000000H` | ninguna | Ninguna transferencia. Publica el texto de la instrucción. |
| PF1–PF4 | `0000000H` | ninguna | El fallo de página no enciende señales: mueve bloques entre RAM y swap. |

### Las señales de EX instrucción por instrucción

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

### Ejemplo anotado: `ADD AX, DX` en P1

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

### Ejemplo anotado: `MOV [BX], AX` (la captura de arriba)

Instrucción en `VA 004` con BX = `40H`; bytes `C8 00` (opcode 25 `11001`, reg 0, A8 0), IR `C800H`. Sus tres micro-pasos de EX:

| EX | Hex | Señales | Qué ocurre |
| ---: | --- | --- | --- |
| 1 | `4004000H` | `Ld_MAR` `En_BX` | BX (`40`) por el bus interno de direcciones a MAR (`040H`). Es el micro-paso de la captura. |
| 2 | `0810000H` | `Ld_MDR` `En_AX` | AX al bus de datos y a MDR. |
| 3 | `1400080H` | `Mem_W` `En_MDR` `En_MAR` | MMU y caché; MDR se escribe en la RAM física. Si la VPN no está presente, antes hay un fallo de página (PF1–PF4, palabra `0000000H`). |

`4004000H` = bit 26 `Ld_MAR` (`4000000H`) + bit 14 `En_BX` (`0004000H`).

Un borrador anterior listaba 23 señales y un `Ld_IR` único, con códigos hexadecimales de 6 dígitos. Ese vector no es el de `SIM_SENALES`. Este archivo no repite esos hexadecimales.

## 9. Manual de uso

No hace falta una aplicación web. El manifiesto solo lleva estos dos ámbitos:

- `https://www.googleapis.com/auth/spreadsheets.currentonly`
- `https://www.googleapis.com/auth/script.container.ui`

### Archivos del proyecto de la copia

Pegue estos trece archivos en el proyecto de Apps Script de la copia, con el mismo nombre:

| Archivo | Papel |
| --- | --- |
| `Estado.gs` | Imagen única: registros, RAM, swap, tabla, caché, traza. |
| `Cache.gs` | L1I, L1D y L2. |
| `Memoria.gs` | Traducción, FIFO / LRU / RELOJ y fallo de página. |
| `ES.gs` | Cola de 8 y LCD de 8. |
| `CPU.gs` | Un micro-paso por llamada. |
| `Ensamblador.gs` | Catálogo P1, P2 y P3, y el ensamblador. |
| `Interfaz.gs` | PANEL v3d: buses animados, tri-estado, micro-palabra y alertas. |
| `Editor.gs` | Editor CRUD de la hoja PROGRAMAS, catálogo y LOAD del texto del editor. |
| `Main.gs` | Menú, controles, teclado y diálogo. |
| `Pruebas.gs` | 25 casos de motor. |
| `Laboratorio.html` | Diálogo auxiliar. |
| `Consola.html` | Barra lateral «Consola de ejecución»: encadena los tramos de Run. |
| `appsscript.json` | Zona `America/La_Paz` y los dos ámbitos de arriba. |

### Primera vez

1. Abra Extensiones, Apps Script, en la copia. No use el proyecto de una hoja original.
2. Sustituya o cree los trece archivos. Guarde.
3. En el editor elija `simPrepararEstaCopia` y pulse Ejecutar. Acepte el consentimiento de la hoja y, si sale, el de la interfaz del contenedor.
4. Si el editor de Programas no coincide con el programa que ya está en la CPU, ejecute `simAlinearEditorAlEstado`. No ejecute Load para eso.
5. Recargue la hoja. El menú Simulador aparece al abrirla.
6. El laboratorio se abre desde Simulador, Laboratorio visual. No es una página web.

`simPrepararEstaCopia` vuelve a pintar PANEL, PERIFERICOS y TRACE. Si `_ESTADO` ya tiene la marca `SIM-ESTADO-v1`, no borra la imagen.

### Controles

La interfaz se observa en la [hoja enlazada](https://docs.google.com/spreadsheets/d/1hcIen_DaTyHuWLIbG5eAKx3w5kMJ9r7pNyfO6Q0wYNo/edit?gid=1456394802#gid=1456394802): registros y ALU a la izquierda, RAM de 16×16 a la derecha, y más abajo la caché, la memoria virtual y la tabla de marcos. En una ventana de 1280 px de ancho se ven unos 750 px útiles; el resto pide scroll. No hay conmutador HEX/DEC/BIN.

| Control | Efecto |
| --- | --- |
| STEP | Un micro-paso. No es una instrucción completa. |
| RUN | Corre hasta `HLT`, `ERROR` o PAUSE. Cada ejecución de Apps Script dura como máximo 30 s, así que Run avanza en tramos de 25 s que reanudan desde `_ESTADO`. Con la **Consola de ejecución** abierta, los tramos se encadenan solos y no hay que volver a pulsar RUN. |
| LOAD | Ensambla y carga **exactamente el texto que está en el editor** (hoja PROGRAMAS, B7:B66), aunque no esté guardado. Si hay errores, los marca en la columna C y no toca la CPU. |
| PAUSE | Detiene Run tras el micro-paso en curso y corta la cadena de tramos. Registros, PC, fase y memoria se conservan; STEP o RUN siguen desde ahí. |
| RESET | Vuelve a F1 con PC 0 y conserva el programa y el swap. |
| Programa (N3) | Lista los IDs del catálogo (P1, P2, P3 y los guardados). Abre el programa elegido **en el editor**; no carga la CPU hasta LOAD. |
| En CPU | Muestra el programa guardado en `_ESTADO`. |
| DELAY (Q3) | Retardo en ms (50–5000). Con 50 ms, STEP no anima y RUN va en lotes de 20; con 1000 ms, cada micro-paso se anima en 2 cuadros de 333 ms. |

El menú repite Step, Run, Stop, Reset, Teclear, Limpiar cola, Editar memoria, Correr pruebas en memoria y Laboratorio visual. El submenú **Programas (editor)** tiene Abrir, Nuevo, Guardar, Borrar…, Ensamblar, Ensamblar y cargar (LOAD), Restaurar ejemplos P1-P3 y Alinear editor. El submenú **Alertas (demostración)** dispara las alertas de opcode desconocido, VA fuera de rango y PA fuera de rango.

### Consola de ejecución (Run continuo)

Menú Simulador ▸ **Run continuo (Consola de ejecución)** abre una barra lateral con STEP, RUN, PAUSE y RESET. Mientras está abierta, RUN (en la barra o la casilla del PANEL) encadena tramos de 25 s hasta `HLT`, `ERROR` o PAUSE; el banner B4 muestra el progreso (`RUN continuo · N micro-pasos · PC · fase`). No usa disparadores instalables ni ámbitos nuevos: la barra llama al servidor tramo a tramo. Sin la consola, la casilla RUN corre un tramo y, si el programa no terminó, el banner avisa que hay que abrir la consola o volver a pulsar RUN.

STEP lee `_ESTADO` con una sola lectura y solo reescribe los bloques que cambian (RAM, swap, tabla, caché y las filas nuevas de la traza).

P1, P2 y P3 son **código fuente que se abre en el editor**: no se inyectan por detrás. LOAD siempre ensambla lo que se ve en el editor. En la hoja PROGRAMAS, las casillas I7:I14 (ABRIR, NUEVO, GUARDAR, BORRAR, ENSAMBLAR, ENSAMBLAR Y CARGAR, RESTAURAR, PANEL) hacen lo mismo que el submenú; BORRAR y RESTAURAR piden un segundo pulso en 15 s.

### Cómo cargar un programa del catálogo

1. En el panel, elija P1, P2 o P3 en Programa (N3). El código se abre en el editor PROGRAMAS; puede cambiarlo.
2. Pulse LOAD. Ensambla el texto del editor, sustituye la imagen de la CPU y deja el PC en 000H.
3. Para P2 no hace falta teclear antes: con RUN, el programa espera en cada `IN` y el LCD se actualiza a medida que teclea en PERIFERICOS.
4. Pulse STEP (un micro-paso) o RUN (hasta `HLT`).
5. Lea registros, banderas, Historial/TRACE, HIT/MISS y, si aplica, la cola y el LCD.

`SIM_TRAZA_MAX` vale 200. La pestaña TRACE muestra esas filas. El panel enseña los 12 últimos.

## 10. Programas del catálogo

Los tres demos viven en `simCatalogo()` de `src/Ensamblador.gs` y en la hoja CATALOGO. Al elegirlos se abren en el editor; LOAD ensambla el texto del editor al swap y deja el PC en la primera instrucción. Cifras leídas en la copia después de Load y Run, y conservadas tras `9ab18d4` en el caso de P3. Veinte pruebas locales y las mismas veinte en Google: 0 fallos.

### P1. Aritmética AX BX CX DX

Calcula `AX = BX * CX` sumando DX (una copia de BX) tantas veces como diga CX.

```
MOV AX, 00H
MOV BX, 04H
MOV CX, 03H
MOV DX, BX
loop:
ADD AX, DX
DEC CX
JNZ loop
HLT
```

1. `MOV AX, 00H` deja el acumulador en 0.
2. `MOV BX, 04H` y `MOV CX, 03H` cargan los factores 4 y 3.
3. `MOV DX, BX` guarda una copia de 4 en DX. BX no se vuelve a tocar, así se puede leer el factor original al final.
4. El lazo `loop` hace `AX ← AX + DX` y `CX ← CX - 1`. Mientras CX no sea cero, `JNZ loop` vuelve a la etiqueta.

| Vuelta | Antes: AX, CX | ADD AX, DX | DEC CX | ¿Salta JNZ? |
| --- | --- | --- | --- | --- |
| 1 | 00, 03 | AX = 04 | CX = 02 | sí |
| 2 | 04, 02 | AX = 08 | CX = 01 | sí |
| 3 | 08, 01 | AX = 0C | CX = 00, ZF = 1 | no |

5. `HLT` termina. Hay ocho instrucciones de 2 bytes, así que PC queda en `010`. Resultado medido: AX `0C` (12, que es 4 por 3), BX `04`, CX `00`, DX `04`, ZF 1. L1I: 26 aciertos y 2 fallos.

### P2. Eco teclado LCD

Copia ocho bytes del teclado al LCD. Con la cola vacía, cada `IN` espera una tecla (#94): se puede pulsar RUN primero y teclear después en PERIFERICOS, y el LCD se va llenando. También se puede encolar antes, como en las cifras de abajo.

```
MOV CX, 08H
echo:
IN AX, [KBD]
OUT [LCD], AX
DEC CX
JNZ echo
HLT
```

1. `MOV CX, 08H` fija ocho vueltas.
2. En cada vuelta, `IN AX, [KBD]` saca un byte de la cola circular `F0`–`F7` y `OUT [LCD], AX` lo escribe en `F8` más el cursor.
3. `DEC CX` y `JNZ echo` repiten hasta que CX llega a 0.

Si antes se pulsan H, O, L y A, la cola muestra 72, 79, 76 y 65 (ASCII de esas letras) y la cuenta es 4.

| Vuelta | IN lee | OUT escribe en el LCD |
| --- | --- | --- |
| 1 a 4 | 48H, 4FH, 4CH, 41H (H O L A) | `48 4F 4C 41` |
| 5 | cola vacía: `IN` espera («ESPERANDO TECLA»), PC y AX sin cambios | nada todavía |
| 5 a 8 (tras teclear `1234`) | 31H, 32H, 33H, 34H | `31 32 33 34` |

Al terminar, la cola queda vacía y el LCD es `48 4F 4C 41 31 32 33 34` (`HOLA1234`). Un noveno carácter no habría entrado en la cola ni en el LCD. Borrar, si se usa antes de Run, saca la última tecla que aún no se leyó.

### P3. Accesos dispersos

Recorre nueve páginas distintas sin usar la VPN 15 (la de E/S, `1E0H`–`1FFH`). El código queda en la página 0. Los datos se plantan con `ORG` / `DB` y luego algunas direcciones se pisan con `ST`. Hay 8 marcos paginables y nueve páginas, así que FIFO termina desalojando páginas (incluso el código); habría write-back si la víctima estuviera sucia.

```
LD AX, [40H]
LD BX, [A0H]
ADD AX, BX
ST [120H], AX
ST [1C0H], BX
LD CX, [60H]
ST [E0H], CX
LD DX, [160H]
ST [180H], DX
LD AX, [80H]
HLT
```

Datos iniciales (dirección virtual → VPN → valor):

| Dirección | VPN (`dir >> 5`) | Valor inicial | Qué hace el programa |
| --- | --- | --- | --- |
| `40H` | 2 | `01H` | `LD AX` lee 01. |
| `A0H` | 5 | `02H` | `LD BX` lee 02. |
| `60H` | 3 | `03H` | `LD CX` lee 03. |
| `80H` | 4 | `0AH` | El último `LD AX` deja AX en `0A` y tapa la suma. |
| `E0H` | 7 | `05H` | `ST CX` escribe 03. Es la página virtual 7, no la ventana de E/S `1E0H`–`1FFH`. |
| `120H` | 9 | `06H` | `ST AX` escribe la suma 03. Esta página queda sucia. |
| `160H` | 11 | `04H` | `LD DX` lee 04. |
| `180H` | 12 | `09H` | `ST DX` escribe 04. |
| `1C0H` | 14 | `07H` | `ST BX` escribe 02. |

Recorrido:

1. `LD AX, [40H]` pone AX = 01. `LD BX, [A0H]` pone BX = 02.
2. `ADD AX, BX` deja AX = 03. Esa suma no es el valor final de AX.
3. `ST [120H], AX` guarda 03 en la VPN 9 (la página queda dirty). `ST [1C0H], BX` guarda 02 en la VPN 14.
4. `LD CX, [60H]` pone CX = 03. `ST [E0H], CX` guarda 03 en la VPN 7.
5. `LD DX, [160H]` pone DX = 04. `ST [180H], DX` guarda 04 en la VPN 12.
6. `LD AX, [80H]` pone AX = 0A. Por eso al final AX no es 03.
7. `HLT` está en `014H`–`015H`. El fetch ya sumó los dos bytes, así que PC queda en `016`, MAR en `015` e IR en `0800` (`08 00` es HLT).

Fallos de página medidos, en este orden de VPN: 0, 2, 5, 9, 14, 3, 7, 11, 12, 0, 4. Los ocho primeros llenan los marcos 0 a 7 (código en la VPN 0 y datos en 2, 5, 9, 14, 3, 7 y 11; la VPN 11 usa el octavo marco). Los tres siguientes reemplazan. El 0 que se repite es el código: FIFO lo llegó a desalojar y hubo que volver a traerlo. Ya no hay write-back: la VPN 9, sucia, sigue en RAM al terminar.

Resultado medido: `HLT`, PC `016`, AX `0A`, BX `02`, CX `03`, DX `04`, MAR `015`, IR `0800`, banderas en 0. 140 micro-pasos. Caché: L1I 18 aciertos y 4 fallos (81,8 %), L1D 0 aciertos y 9 fallos (5 lecturas y 4 escrituras), L2 0 aciertos y 13 fallos.

Detalle y límites: [docs/program-traces.md](docs/program-traces.md) y [docs/matriz.md](docs/matriz.md). Guía oral: [docs/GUIA_DEFENSA.md](docs/GUIA_DEFENSA.md).

## 11. Metodología Gitflow y Kanban

El trabajo se reparte en issues del repositorio y se sigue en el tablero [GitHub Projects](https://github.com/users/alainflores-T/projects/5) (Backlog, To Do, In Progress, In Review, Done).

- `main` guarda la versión estable.
- `develop` es la rama de integración.
- Cada issue se desarrolla en una rama personal `feature/<usuario-github>/<n>-slug`, por ejemplo `feature/alainflores-T/16-cpu-cycle`.
- Los commits son frecuentes y semánticos (`feat`, `fix`, …) y mencionan el issue.
- El cambio entra a `develop` por un Pull Request revisado por otro integrante. El cuerpo incluye `Closes #N` cuando el issue queda completo.
- No se trabaja directo sobre `main`. `main` recibe `develop` al cierre.

Alain (CPU, buses, palabra de control e integración de la documentación), Juan (memoria virtual, paginación y caché) y Chry (E/S, identidad visual y programas) abren ramas a su nombre para que el grafo de commits muestre el aporte de cada uno.

## 12. Límites que sí importan

- Stop de la hoja durante un Run no está validado. Pause, reanudación y Reset sí se probaron en el laboratorio HTML, quieto durante 5 segundos. No es el mismo control.
- La traza guardada es de 200 micro-pasos (`SIM_TRAZA_MAX` en `Estado.gs`). No es 80. El panel muestra los 12 últimos.
- El panel nativo ocupa unos 750 px de un ancho de 1280 y la memoria virtual se ve con scroll. No reproduce el diálogo HTML.
- No hay conmutador HEX/DEC/BIN.
- Quienes usan la copia quitaron protecciones a mano. `simPrepararEstaCopia` puede volver a ponerlas. Compartir el archivo no es lo mismo que esa protección: todas las personas ven la misma CPU.
- Los 8 marcos físicos son paginables (#92); la E/S no reserva marco.

## 13. Módulo cuántico

Fuera del simulador de Sheets. El script en [quantum/](quantum/) construye el estado de Bell $|\Phi^+\rangle$ con Qiskit (H y CNOT), lo mide 1024 veces en `AerSimulator` y guarda el histograma. Instrucciones y el resultado de la corrida versionada: [quantum/README.md](quantum/README.md). La teoría está en [docs/cuantica/teoria.md](docs/cuantica/teoria.md).

## Más

- [Módulo cuántico (estado de Bell |Φ⁺⟩)](quantum/README.md)
- [Manual de instalación y uso](docs/manual.md)
- [Arquitectura](docs/arquitectura.md)
- [ISA](docs/ISA.md)
- [Palabra de control](docs/control-word.md)
- [Resultados de P1, P2 y P3](docs/program-traces.md)
- [Matriz de evidencia y límites](docs/matriz.md)
- [Guía de defensa](docs/GUIA_DEFENSA.md)
- [Teoría de computación cuántica (G5)](docs/cuantica/teoria.md)
- [Convención de commits e historial](CONTRIBUTING.md) · English: [CONTRIBUTING_EN.md](CONTRIBUTING_EN.md)
- Diagramas sueltos: [docs/diagramas](docs/diagramas)
