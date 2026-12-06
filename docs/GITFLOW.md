# Gitflow del proyecto

> English version: [GITFLOW_EN.md](GITFLOW_EN.md)

Criterio I3 de la rúbrica SIS-131: ramas feature, código modular y comentado en inglés/español, Gitflow riguroso.

## Ramas

| Rama | Uso | Quién escribe |
|---|---|---|
| `main` | Versión entregada. Solo recibe PRs desde `develop`. | Nadie en directo |
| `develop` | Integración. Solo recibe PRs desde ramas `feature/*`, `docs/*` o `fix/*`. | Nadie en directo |
| `feature/<estudiante>/<módulo>` | Un módulo o tarea de una persona. | La persona dueña |
| `docs/<tema>`, `fix/<tema>` | Documentación o corrección puntual. | Quien la abre |

Nombre de las ramas feature: `feature/<estudiante>/<módulo>`, en minúsculas, con guiones. Ejemplos reales: `feature/gunter310/28-cache-logica`, `feature/chryzzmt/io-keyboard`, `feature/alainflores-t/qiskit-bell`. El número del issue puede ir delante del módulo (`27-cache-estructura`).

## Flujo

1. Crear la rama desde `develop` actualizada: `git checkout -b feature/<estudiante>/<módulo> origin/develop`.
2. Hacer commits semánticos (`feat(cache): ...`, `docs(...)`, `fix(...)`, `test(...)`), con la cuenta de la persona dueña de la tarea.
3. Subir la rama (`git push -u origin feature/<estudiante>/<módulo>`) y abrir un PR hacia `develop` con `Closes #N` en el cuerpo, en español e inglés.
4. Mover la tarjeta del tablero a *In review* y fusionar el PR con un merge commit (sin squash ni rebase, para conservar la historia).
5. Cuando `develop` está estable, abrir un PR `develop` → `main` y fusionarlo con un merge commit. Los issues se cierran al llegar a `main` (rama por defecto).

Prohibido: push directo a `main` o `develop`, `push --force`, reescribir historia publicada, borrar `main` o `develop`.

## Protección de ramas (activa desde el 6 dic 2026)

Aplicada con la API de GitHub (`PUT /repos/{repo}/branches/{rama}/protection`) a `develop` y `main`:

| Regla | Valor |
|---|---|
| Pull request obligatorio antes de fusionar | Sí |
| Aprobaciones requeridas | 0 (el equipo fusiona sus propios PRs; el PR deja constancia) |
| Force-push | Bloqueado |
| Borrado de la rama | Bloqueado |
| Incluir administradores (`enforce_admins`) | No: la persona administradora puede fusionar PRs sin trabas |

Se puede comprobar con `gh api repos/alainflores-T/Proyecto-SimuladorCPU-I00/branches/develop/protection`, o en *Settings → Branches*.

## Rama con nombre incorrecto: `eature/gunter310/27-cache-estructura`

- **Qué pasó:** al crear la rama de la estructura de caché (L1I, L1D, L2; commit `980126d`, 7 nov 2026) se escribió `eature/...` en lugar de `feature/...` (faltó la `f`). Los commits son de Gunter310.
- **Estado:** sus commits ya forman parte de `develop` (la rama está contenida en ella), así que no se perdió trabajo.
- **Corrección:** el 6 dic 2026 se creó `feature/gunter310/27-cache-estructura` apuntando al mismo commit `980126d`, subida con la cuenta de Gunter310. No se borró la original ni se reescribió historia; la rama `eature/...` queda solo como referencia histórica. Cualquier trabajo nuevo de ese módulo debe usar el nombre correcto.
- **Cómo evitarlo:** crear la rama con `git checkout -b feature/<estudiante>/<módulo> origin/develop` copiando el nombre, no escribiéndolo a mano.

## Comentarios bilingües

Los módulos que se muestran en la defensa (`src/CPU.gs`, `Ensamblador.gs`, `Editor.gs`, `Cache.gs`, `Memoria.gs`, `ES.gs`) llevan comentarios en español e inglés (`ES:` / `EN:`). Los cambios de comentarios no modifican la lógica; las pruebas `node test/run.js` siguen pasando.
