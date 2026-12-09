; PF1. Page Fault con desalojo de una pagina sucia (usar LRU en J47)
MOV AX, 55H
ST [20H], AX
LD BX, [40H]
LD BX, [60H]
LD BX, [80H]
LD BX, [A0H]
LD BX, [C0H]
LD BX, [E0H]
IN CX, [KBD]
LD CX, [100H]
IN CX, [KBD]
LD DX, [20H]
HLT
