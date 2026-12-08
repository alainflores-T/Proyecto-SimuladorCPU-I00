# Video 14 · Kanban y Gitflow en la práctica: Tablero Cuántico, ramas feature, PR y merge

> **Borrador para grabar.** El guion y los subtítulos los preparó el equipo con base en el código y los docs reales de `main`. Los tiempos son **estimados** (~2,5 palabras por segundo más pausas de acción). **Los subtítulos `.srt` son un borrador generado desde la narración y hay que resincronizarlos después de grabar** (por ejemplo, con el editor de subtítulos de YouTube o Aegisub), y revisar el inglés.

| Dato | Valor |
| --- | --- |
| Par | 7 · Práctica |
| Responsable | alainflores-T |
| Issue | #107 (G3), sub-issue #124 |
| Duración objetivo | 4:00–4:40 (límite de la rúbrica: 5:00) |
| Duración estimada de este guion | **4:28** (434 palabras de narración ≈ 2:54, más pausas de acción) |
| Idioma | Narración en español. Subtítulos CC en español (`subtitulos_es.srt`) y en inglés (`subtitulos_en.srt`) |

## Objetivo

Mostrar el Tablero Cuántico de GitHub Projects (columnas, tarjeta con evidencia, mover una tarjeta de prueba) y, en la terminal, el flujo Gitflow con la historia real del repositorio: ramas feature, commits semánticos, PR con `Closes #N` y merge commit.

## Expositor en pantalla

El expositor **debe verse en una esquina** (recuadro de cámara en la esquina inferior derecha) durante todo el video, sin tapar la zona de la hoja, la terminal o el tablero que se está explicando.

## Antes de grabar

1. Navegador con sesión de GitHub abierta, en pestañas: el tablero https://github.com/users/alainflores-T/projects/5 (vista **Priority board**, que es un tablero), el issue https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/issues/113 y el PR https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/pull/121.
2. Terminal (fuente grande, ≥ 18 pt) en una carpeta vacía. Preparar el clon de práctica **fuera de cámara** o mostrarlo rápido:
   ```bash
   git clone https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00.git demo-gitflow
   cd demo-gitflow
   git remote set-url --push origin DISABLED   # evita cualquier push por accidente
   git switch develop
   git config user.name "Tu Nombre" && git config user.email "tu@correo"   # solo en este clon
   ```
3. No se hace push ni se abre ningún PR real durante la práctica; el clon se borra al final (`cd .. && rm -rf demo-gitflow`).
4. La tarjeta de prueba del tablero es un **borrador** (draft) que se crea y se elimina del proyecto durante el video: no crea ningún issue ni cambia tarjetas reales.
5. El menú de límite de columna (`Set column limit`) solo se abre y se cierra con **Cancel**: el límite es por vista y no se debe guardar uno sin acordarlo con el equipo.
6. Cámara del expositor en la **esquina inferior derecha**, sin tapar la terminal ni las columnas.

## Escenas

| # | Tiempo | Escena | Qué se ve en pantalla |
| ---: | --- | --- | --- |
| 1 | 0:00–0:20 | Introducción | Título a pantalla completa 3 s; luego el Tablero Cuántico, vista Priority board. Expositor en la esquina. |
| 2 | 0:20–0:47 | El tablero y sus vistas | Tablero Cuántico. Mostrar las pestañas de vistas (`Backlog`, `Priority board`, `Team items`, `Roadmap`, `My items`) y las columnas `Backlog`, `Ready`, `In progress`, `In review`, `Done`. En una tarjeta, señalar los campos `Priority` y `Size`. |
| 3 | 0:47–1:17 | Una tarjeta con evidencia | Abrir el issue #113 («Gitflow y calidad del código», I3): responsable `alainflores-T`, etiquetas `module:management`, `rubric:I3`, `fuera-simulador`, estado cerrado. Bajar al primer comentario («Evidencia / Evidence — #113 (I3)», que enlaza el PR #121) y al comentario de cierre. |
| 4 | 1:17–2:00 | Mover una tarjeta y el límite de columna | En el tablero: **+ Add item** en `Backlog`, escribir `Demo Kanban` (borrador). Arrastrarlo `Backlog` → `Ready` → `In progress` → `In review` → `Done`. Luego `⋯` de la tarjeta → **Delete from project**. Después, en el encabezado de `In progress`: `⋯` → **Set column limit**, mostrar el campo y pulsar **Cancel**. |
| 5 | 2:00–2:48 | La historia real en la terminal | Terminal, dentro de `demo-gitflow`. Ejecutar en orden:<br>   `git branch -r --list 'origin/feature/alainflores-t/*'`<br>   `git log --graph --oneline -12 8ea17ea`<br>   `git log --format='%h %an %s' 5a94e99^1..5a94e99^2`<br>   `git show --stat --format='%h %an <%ae>%n%s' 8709fa6`<br>   Señalar: ramas `feature/alainflores-t/…`; las líneas `Merge pull request #…` con una rama que se une a `develop`; los 7 commits de `#113` con prefijos `docs(…)`; el autor `alainflores-T` y el correo `…@users.noreply.github.com`. |
| 6 | 2:48–3:36 | Práctica: rama, commit y merge | Terminal, en el clon de práctica (el push está deshabilitado). Ejecutar:<br>   `git switch develop`<br>   `git switch -c feature/alainflores-t/demo-video`<br>   `echo demo > demo-video.txt`<br>   `git add demo-video.txt`<br>   `git commit -m "docs(demo): nota de prueba para el video"`<br>   `git switch develop`<br>   `git merge --no-ff -m "Merge feature/alainflores-t/demo-video" feature/alainflores-t/demo-video`<br>   `git log --oneline --graph -4`<br>   Mostrar el rombo del grafo: el commit feature y el merge commit sobre `develop`. Verificado: la salida muestra `Merge feature/alainflores-t/demo-video` con una rama lateral `docs(demo): nota de prueba para el video`. |
| 7 | 3:36–4:10 | El Pull Request real | Navegador: PR #121. Mostrar: base `develop` ← `feature/alainflores-t/gitflow-calidad`, el texto `Closes #113` en la descripción en español e inglés, la pestaña Commits (7), estado **Merged**. Luego el issue #113 cerrado y su tarjeta en `Done`. |
| 8 | 4:10–4:28 | Limpieza y cierre | Terminal: `cd .. && rm -rf demo-gitflow`. Volver al tablero. |

## Narración literal

### Escena 1 · Introducción (0:00–0:20)

> En el video anterior vimos la teoría de Kanban y Gitflow. Ahora la aplicamos con el trabajo real de este proyecto: primero el tablero en GitHub Projects, y después la terminal con ramas, commits, Pull Requests y merge.

### Escena 2 · El tablero y sus vistas (0:20–0:47)

> Este es el Tablero Cuántico. Tiene varias vistas: unas son tableros, otras son tablas y una es un cronograma. Las columnas son Backlog, Ready, In progress, In review y Done. Cada tarjeta es un issue del repositorio, con responsable, etiquetas y los campos Priority y Size.

### Escena 3 · Una tarjeta con evidencia (0:47–1:17)

> Abramos una tarjeta terminada: el issue 113, de Gitflow y calidad del código. Tiene responsable, etiquetas de la rúbrica y, lo más importante, un comentario de evidencia que enlaza el Pull Request que lo resolvió. Así la tarjeta no es solo una nota: demuestra que el trabajo se hizo.

### Escena 4 · Mover una tarjeta y el límite de columna (1:17–2:00)

> Para ver el flujo creo una tarjeta de prueba, un borrador que no es un issue real. La arrastro de columna en columna, de Backlog a Done, y GitHub cambia su estado en cada paso. La elimino al terminar. Y aquí está el límite de columna, el WIP de la teoría: se fija desde el menú de la columna, avisa en rojo si te pasas y no bloquea. Yo lo dejo sin guardar.

### Escena 5 · La historia real en la terminal (2:00–2:48)

> Ahora la terminal, con la historia real del repositorio. Estas son mis ramas feature. El grafo de develop muestra cada Pull Request como un merge commit que une una rama feature. Aquí están los siete commits del issue 113, cada uno atómico y con un tipo de Conventional Commits, como docs, y el ámbito entre paréntesis. Y este commit del script de Qiskit muestra el autor, mi cuenta, y el mensaje feat, quantum.

### Escena 6 · Práctica: rama, commit y merge (2:48–3:36)

> Ahora lo hago yo, en un clon de práctica donde el push está deshabilitado. Creo la rama feature desde develop, agrego un archivo y hago un commit semántico. Vuelvo a develop y fusiono con no fast-forward, para que quede un merge commit. El grafo muestra el rombo: la rama feature y el merge. En el repositorio real este paso no se hace en local: se abre un Pull Request y GitHub fusiona.

### Escena 7 · El Pull Request real (3:36–4:10)

> Este es el Pull Request real de esa rama, el 121. Va hacia develop, dice Closes número 113, tiene los siete commits y está fusionado. El issue 113 se cierra cuando develop llega a main, y la tarjeta queda en Done. Eso es Kanban y Gitflow juntos: del tablero al merge, con todo el rastro.

### Escena 8 · Limpieza y cierre (4:10–4:28)

> Borro el clon de práctica y listo. Recuerden: una tarjeta por tarea, una rama feature por tarjeta, commits semánticos, un Pull Request hacia develop y un merge commit.

## Cómo se verificó

- Los comandos de git se ejecutaron contra un clon real de `https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00.git`: `git log --graph --oneline -12 8ea17ea` (merge #123 de develop), `git log --format='%h %an %s' 5a94e99^1..5a94e99^2` (7 commits de `#113`, todos de alainflores-T), `git show --stat 8709fa6` (autor alainflores-T, `feat(quantum): script Qiskit del estado de Bell |Φ⁺⟩ (#112)`).
- La práctica local (rama, commit, `git merge --no-ff`) se ejecutó en un clon temporal: el grafo mostró el merge commit con su rama lateral. Con `git remote set-url --push origin DISABLED`, `git push` falla (comprobado).
- PR #121: base `develop`, rama `feature/alainflores-t/gitflow-calidad`, 7 commits, estado MERGED, cuerpo con `Closes #113` (la API no lista el cierre porque la base no es la rama por defecto). Issue #113: cerrado, con el comentario de evidencia y el de cierre. PR #118 (develop → main) fusionado.
- Vistas del proyecto 5 por la API de GitHub: Backlog y Priority board (tableros), Team items y My items (tablas) y Roadmap. Campos: Status (Backlog, Ready, In progress, In review, Done), Priority (P0 a P2) y Size (XS a XL).
- Pendiente al grabar: la salida de `git branch -r` cambia cuando se creen ramas nuevas; el grafo con el hash fijo `8ea17ea` no cambia. La interfaz de GitHub Projects (menú `⋯`, Delete from project, Set column limit) se describe según la documentación oficial; comprobar los nombres exactos de los menús en pantalla.

## Subtítulos

- `subtitulos_es.srt` (40 bloques) y `subtitulos_en.srt` (41 bloques): generados desde la narración, máximo 2 líneas de 42 caracteres por bloque. El inglés es la traducción de la misma narración y usa los mismos tiempos.
- Son un **borrador con tiempos estimados**: después de grabar, ajustar el inicio y el fin de cada bloque al audio real y comprobar que ningún bloque pase de unos 7 s ni de ~20 caracteres por segundo.
- Al subir el video, cargar las dos pistas como subtítulos (CC) en español e inglés.
