# Video 13 · Kanban y Gitflow: organizar el trabajo y ordenar los cambios

> **Borrador para grabar.** El guion y los subtítulos los preparó el equipo con base en el código y los docs reales de `main`. Los tiempos son **estimados** (~2,5 palabras por segundo más pausas de acción). **Los subtítulos `.srt` son un borrador generado desde la narración y hay que resincronizarlos después de grabar** (por ejemplo, con el editor de subtítulos de YouTube o Aegisub), y revisar el inglés.

| Dato | Valor |
| --- | --- |
| Par | 7 · Teoría |
| Responsable | alainflores-T |
| Issue | #107 (G3), sub-issue #124 |
| Duración objetivo | 4:00–4:40 (límite de la rúbrica: 5:00) |
| Duración estimada de este guion | **4:15** (435 palabras de narración ≈ 2:54, más pausas de acción) |
| Idioma | Narración en español. Subtítulos CC en español (`subtitulos_es.srt`) y en inglés (`subtitulos_en.srt`) |

## Objetivo

Explicar los fundamentos de Kanban (tablero, columnas, WIP, lead time) y de Gitflow (main, develop, ramas feature, Pull Requests), y cómo se conectan en este proyecto: tarjeta del tablero, rama, commit semántico, PR y cierre del issue.

## Expositor en pantalla

El expositor **debe verse en una esquina** (recuadro de cámara en la esquina inferior derecha) durante todo el video, sin tapar la zona de la hoja, la terminal o el tablero que se está explicando.

## Antes de grabar

1. Abrir en pestañas: el Tablero Cuántico https://github.com/users/alainflores-T/projects/5 (vista **Backlog** o **Priority board**, que son tableros), https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/blob/main/docs/GITFLOW.md y https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/91 (issue #91, para el ejemplo de lead time).
2. Anotar justo antes de grabar cuántas tarjetas hay en cada columna del tablero y cuántas hay en `In progress` (el contador está en el encabezado de la columna; si hay límite se ve como `n / límite`). La narración no da cifras del tablero que cambien con el tiempo.
3. Opcional: preparar 2 o 3 diapositivas simples (columnas de Kanban; ramas `main`, `develop`, `feature/*`) para las escenas «Kanban» y «Gitflow»; si no, usar el tablero y `docs/GITFLOW.md` directamente.
4. Cámara del expositor en la **esquina inferior derecha**, sin tapar las columnas del tablero.

## Escenas

| # | Tiempo | Escena | Qué se ve en pantalla |
| ---: | --- | --- | --- |
| 1 | 0:00–0:21 | Introducción | Título a pantalla completa 3 s; luego el Tablero Cuántico (vista Board). Expositor en la esquina. |
| 2 | 0:21–0:55 | Kanban: el tablero | Tablero Cuántico, vista Board: señalar con el cursor las columnas `Backlog`, `Ready`, `In progress`, `In review` y `Done` de izquierda a derecha. |
| 3 | 0:55–1:36 | El límite de trabajo en curso (WIP) | Tablero: resaltar la columna `In progress` y su contador de tarjetas. Si hay diapositiva, mostrar una columna con 2 tarjetas y un candado «WIP = 2» como ejemplo, marcado como ejemplo. |
| 4 | 1:36–2:21 | Lead time | Abrir el issue #91 («Simulador: Run continuo sin cortes»): mostrar la fecha de apertura y la de cierre en la línea de tiempo del issue. Datos verificados de la API (UTC): abierto 2026-12-06 00:17:00Z, cerrado 2026-12-06 01:20:59Z, es decir 1 h 4 min. GitHub muestra las horas en la zona del navegador; leer la diferencia en pantalla. |
| 5 | 2:21–2:54 | Gitflow: las ramas | `docs/GITFLOW.md`, tabla «Ramas» (`main`, `develop`, `feature/<estudiante>/<módulo>`, `docs/<tema>`, `fix/<tema>`). Opcional: diapositiva con las ramas. |
| 6 | 2:54–3:43 | Reglas del repositorio | `docs/GITFLOW.md`: sección «Flujo» y tabla «Protección de ramas». Señalar «Prohibido: push directo a `main` o `develop`, `push --force`». |
| 7 | 3:43–4:15 | Cómo se conectan | Mostrar en el tablero una tarjeta con su issue; luego el mismo número en el nombre de una rama (`feature/alainflores-t/gitflow-calidad`, issue #113). |

## Narración literal

### Escena 1 · Introducción (0:00–0:21)

> Un buen proyecto no es solo código: también hay que organizar el trabajo y ordenar los cambios. Hoy vemos dos métodos ágiles que usamos aquí: Kanban, para el trabajo, y Gitflow, para las ramas de Git.

### Escena 2 · Kanban: el tablero (0:21–0:55)

> Kanban es un método visual. El trabajo se dibuja como tarjetas en un tablero, y las columnas son las etapas por las que pasa. En nuestro Tablero Cuántico las columnas son Backlog, Ready, In progress, In review y Done. Una tarjeta avanza de izquierda a derecha, y todo el equipo ve en qué está cada tarea.

### Escena 3 · El límite de trabajo en curso (WIP) (0:55–1:36)

> El principio clave es limitar el trabajo en curso, WIP, por work in progress. Si cada persona empieza muchas tareas a la vez, ninguna termina. Con un límite, por ejemplo dos tarjetas en In progress por persona, se termina antes de empezar algo nuevo, y los cuellos de botella se ven. GitHub permite fijar ese límite en cada columna del tablero: no bloquea nada, pero el contador se pone en rojo cuando te pasas.

### Escena 4 · Lead time (1:36–2:21)

> Para medir el flujo se usa el lead time: el tiempo desde que se pide una tarea hasta que se termina. Su variante, el cycle time, cuenta desde que alguien empieza a trabajar. Un ejemplo real: el issue 91, el Run continuo del simulador, se abrió y se cerró en poco más de una hora. Mientras más corto y más estable es el lead time, más predecible es el equipo.

### Escena 5 · Gitflow: las ramas (2:21–2:54)

> Gitflow es una estrategia de ramas. Hay dos ramas permanentes: main, con la versión entregada, y develop, donde se integra el trabajo. Cada tarea vive en una rama feature que sale de develop, con el formato feature, usuario, módulo. El Gitflow completo también define ramas release y hotfix; este repositorio no tiene ninguna.

### Escena 6 · Reglas del repositorio (2:54–3:43)

> Las reglas: nadie escribe directo en main ni en develop; todo entra por Pull Request. Los commits siguen Conventional Commits, por ejemplo feat, docs o fix, con el número del issue. El PR lleva Closes y el número del issue, y se fusiona con un merge commit, sin squash, para conservar la autoría de cada persona. GitHub cierra el issue cuando el cambio llega a main. Nada de force push. Y esto lo protege GitHub: develop y main exigen Pull Request y bloquean el force push y el borrado.

### Escena 7 · Cómo se conectan (3:43–4:15)

> Los dos métodos se conectan. La tarjeta del tablero es el issue; la rama feature y sus commits llevan su número; el Pull Request lo cierra, y la tarjeta pasa a Done. Así cada cambio se puede rastrear desde la idea hasta el merge. En el siguiente video lo vemos en el tablero y en la terminal.

## Cómo se verificó

- Columnas del tablero: campo Status del proyecto 5 consultado por la API de GitHub (Backlog, Ready, In progress, In review, Done). El límite de columna (WIP) es una función de GitHub Projects por vista (documentación oficial «Customizing the board layout»): avisa en rojo y no bloquea. No se pudo consultar por API si alguna vista del proyecto 5 tiene un límite puesto; comprobar en pantalla al grabar y, si existe, mencionarlo.
- Lead time: issue #91, `createdAt` 2026-12-06T00:17:00Z y `closedAt` 2026-12-06T01:20:59Z (API de GitHub), 1 h 3 min 59 s.
- Gitflow y reglas: `docs/GITFLOW.md` y `CONTRIBUTING.md`; protección de `develop` activa (PR obligatorio, 0 aprobaciones, force-push y borrado bloqueados) comprobada con `gh api repos/…/branches/develop/protection`. No existen ramas `release/*` ni `hotfix/*` en el remoto.

## Subtítulos

- `subtitulos_es.srt` (43 bloques) y `subtitulos_en.srt` (39 bloques): generados desde la narración, máximo 2 líneas de 42 caracteres por bloque. El inglés es la traducción de la misma narración y usa los mismos tiempos.
- Son un **borrador con tiempos estimados**: después de grabar, ajustar el inicio y el fin de cada bloque al audio real y comprobar que ningún bloque pase de unos 7 s ni de ~20 caracteres por segundo.
- Al subir el video, cargar las dos pistas como subtítulos (CC) en español e inglés.
