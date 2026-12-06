# Guía de contribución

Este documento fija la **convención de commits** del repositorio y declara, sin reescribir la historia, los commits irregulares que ya están en `main` y `develop`. El flujo de ramas (Gitflow) se resume en la sección 11 del [README](README.md) y se detalla, cuando esté publicado, en `docs/GITFLOW.md` (issue #113). Aquí no se duplica esa guía: el alcance es el mensaje de commit, el autor y el historial.

Idioma hermano: [CONTRIBUTING_EN.md](CONTRIBUTING_EN.md).

## 1. Nombre de las ramas

No se trabaja directo sobre `main` ni sobre `develop`. Cada cambio sale de `develop` en una rama personal:

```text
feature/<usuario-github>/<n>-slug
feature/<usuario-github>/<slug>
```

Ejemplos reales de este repositorio:

- `feature/alainflores-T/16-cpu-cycle`
- `feature/alainflores-t/direccionamiento-bx`
- `feature/gunter310/marcos-paginables`
- `feature/chryzzmt/simulador-v3d-mejoras`
- `docs/readme-en-ingles` (documentación puntual)

`<usuario-github>` es la cuenta de quien es responsable del issue (`alainflores-T` / `alainflores-t`, `Gunter310` / `gunter310`, `ChryzzMT` / `chryzzmt`). El número del issue es opcional si el slug ya lo identifica con claridad.

## 2. Flujo de Pull Request

1. Crear la rama desde `origin/develop` actualizado.
2. Hacer commits semánticos (sección 3) con el autor de un miembro del equipo (sección 5).
3. Abrir el Pull Request **hacia `develop`**, no hacia `main`.
4. En el cuerpo del PR incluir `Closes #N` cuando el issue queda completo. GitHub cierra el issue al fusionar a la rama por defecto (`main`); el cierre efectivo ocurre cuando `develop` entra a `main`.
5. Otro integrante revisa el PR. Quien lo abre no lo fusiona.
6. `main` solo recibe `develop` en un PR de cierre, cuando el equipo lo decida.
7. **No** se hace force-push, rebase interactivo ni filtro de historia sobre `main` o `develop` (ni sobre cualquier rama ya publicada que otras personas usen).

Hay una plantilla en [`.github/pull_request_template.md`](.github/pull_request_template.md).

## 3. Conventional Commits

Seguimos [Conventional Commits 1.0.0](https://www.conventionalcommits.org/es/v1.0.0/). La rúbrica del examen (criterio I3) pide commits semánticos y penaliza mensajes del tipo `fix`, `update` o equivalentes vacíos.

### Formato

```text
<tipo>(<ámbito>): <descripción>

[cuerpo opcional]

Refs: #<issue>
```

- `<tipo>` en minúsculas.
- `<ámbito>` opcional, en minúsculas, sin espacios. Varios ámbitos se separan con coma: `feat(es,memoria): …`.
- La descripción es un resumen en español o en inglés, en imperativo o en infinitivo, **sin punto final**.
- El cuerpo explica el porqué cuando el asunto no basta.
- La referencia al issue va en el asunto (`(#93)`) o en el pie (`Refs: #93` / `Closes #93`).

### Tipos

| Tipo | Uso |
| --- | --- |
| `feat` | Nueva funcionalidad visible (ISA, memoria, E/S, interfaz, scripts). |
| `fix` | Corrección de un defecto. |
| `docs` | Solo documentación (README, manuales, esta guía). |
| `refactor` | Cambio interno sin alterar el comportamiento observable. |
| `test` | Pruebas nuevas o corregidas. |
| `chore` | Mantenimiento (configuración, archivos de soporte, plantillas). |
| `style` | Formato que no cambia el significado (espacios, nombres de archivo). |
| `perf` | Mejora de rendimiento. |
| `ci` | Integración continua (solo si el equipo añade flujos de Actions). |
| `revert` | Revierte un commit anterior. |

No usamos `fix` o `update` como mensaje completo. `fix(panel): alinea el editor al demo` sí es válido; `Update README.md` no lo es.

### Ámbitos usados en este repositorio

`cpu`, `isa`, `memoria` / `memory`, `es`, `ejecucion`, `simulador`, `panel`, `lab`, `assembler`, `catalog`, `programs`, `cache`, `docs`, `contrib`, `quantum` / `cuantica`. Si aparece un módulo nuevo, se elige un ámbito corto y estable.

### Ejemplos reales (buenos)

Tomados del historial publicado en `main` y `develop`. Este es el estilo a seguir:

| Commit | Mensaje |
| --- | --- |
| [`e25ba41`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/e25ba41) | `feat(isa): direccionamiento indirecto con [BX] (#93)` |
| [`05c0b97`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/05c0b97) | `feat(memoria): 8 marcos paginables de 32 B y E/S sin marco (#92)` |
| [`66ade8b`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/66ade8b) | `feat(es,memoria): IN interactivo y política de reemplazo Reloj (#94)` |
| [`8c8795e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/8c8795e) | `feat(ejecucion): Run continuo encadenado y Step más rápido (#91)` |
| [`e91521f`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/e91521f) | `feat(simulador): incorporar v3d con editor CRUD, alertas y buses animados` |
| [`9ab18d4`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/9ab18d4) | `fix(panel): alinea el editor al demo y fija las etiquetas` |
| [`b7c8f7f`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/b7c8f7f) | `refactor(cpu): centraliza el borrado de RAM en resetCPU` |
| [`80de77e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/80de77e) | `feat(memory): añade acceso físico a RAM y pruebas` |
| [`c75eace`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/c75eace) | `feat(cpu): add tri-state buffers and bus conection (#31).` |
| [`9c0ba6d`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/9c0ba6d) | `docs: update Google Sheets simulator link in English docs` |
| [`1f7337e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/1f7337e) | `chore: add Parcial 1 base code (Apps Script + Excel)` |

Los merges que GitHub escribe al aceptar un PR (`Merge pull request #97 from …`) son aceptables en la rama de integración. El trabajo de la rama feature sí debe llevar mensajes semánticos.

### Ejemplos reales que no debemos repetir

Estos commits ya están en `main` / `develop`. **No se reescriben ni se borran.** Sirven de contrajemplo.

| Commit | Mensaje | Por qué no basta |
| --- | --- | --- |
| [`618b683`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/618b683) | `$(cat <<'EOF')` | El asunto es un fragmento de shell, no un mensaje. El commit siguiente, [`ccac921`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/ccac921), lo admite: «the previous commit doesnt have a name properly because a mistake.» |
| [`5cb167d`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/5cb167d) | `assembler.gs` | Solo un nombre de archivo. |
| [`3f75403`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/3f75403) | `Assembler.gs, Disassembler.gs and Cpu.gs` | Lista de archivos, sin tipo ni intención. |
| [`ec4e8d5`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/ec4e8d5) | `call in cpu.gs` | Demasiado vago. |
| [`a98d5b9`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/a98d5b9) | `programs and catalog` | No dice qué se añadió ni por qué. |
| [`637b24e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/637b24e) | `Update README.md` | El típico mensaje que la rúbrica penaliza. |
| [`0379aca`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/0379aca) | `Update README.md` | Igual que el anterior. |
| [`843de34`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/843de34) | `Update README with resource links` | Mejor que un `Update` solo, pero sigue sin tipo Conventional Commits. Preferible: `docs: add resource links to the README`. |
| [`1024fd7`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/1024fd7) | `Fix formatting in README.md` | `Fix` como verbo suelto, sin tipo `fix(docs):`. |
| [`03e6423`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/03e6423) | `Delete README_Spanish.md` | Acción + archivo, sin tipo. |
| [`562f32e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/562f32e) | `Revise README for advanced computer architecture simulator` | Verbo genérico (`Revise`), sin tipo. |
| [`4d798a4`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/4d798a4) | `Revise README for advanced CPU simulator` | Igual. |
| [`f0d6a11`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/f0d6a11) | `Delete MarcosRAM.gs` | Sin tipo ni motivo (en la práctica era un renombre). |
| [`88e9b81`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/88e9b81) | `Rename MarconRAM.gs to MarcosRAM.gs` | Preferible `style` o `chore` con el typo corregido. |
| [`20329e9`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/20329e9) | `Rename MUU,gs to MUU.gs` | Igual: es un arreglo de nombre, no un mensaje semántico completo. |
| [`399bd9c`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/399bd9c) | `Add CacheVisual.gs for cache management` | Empieza con `Add…` y no usa `feat(cache):`. |
| [`f74fa27`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/f74fa27) | `Add confirmarCache function for cache confirmation` | Igual. |
| [`1521e7c`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/1521e7c) | `Add CacheEstructura.gs with cache management functions` | Igual. |
| [`fafc79f`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/fafc79f) | `Add CacheLogica.gs for cache management` | Igual. |
| [`b8c3e6e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/b8c3e6e) | `Add marcarAcceso function to MMU` | Igual. |
| [`2a6e827`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/2a6e827) | `Add FIFO and LRU page replacement logic` | Describe el qué, pero no sigue Conventional Commits. |
| [`77d75a5`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/77d75a5) | `Invoke resetContadoresCache function if available` | Suena a nota de implementación, no a commit semántico. |
| [`0250444`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/0250444) | `Refactor CPU functions to use hojaDeLaCpu_()` | Debería ser `refactor(cpu): …`. |
| [`bf641a8`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/bf641a8) | `Enhance page management and animation features` | `Enhance` es tan vago como `update`. |
| [`f5d4f45`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/f5d4f45) | `fix 2: ST accepts inmediate values, add[addr] sintax , AND/OR #15` | El tipo no puede ser `fix 2`. Un segundo arreglo del mismo tema sigue siendo `fix(isa): …`. |
| [`6dffa28`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/6dffa28) | `Feat (contro-word): Changing the file's type of the control-word of txt to md.` | Tipo capitalizado, ámbito mal escrito y descripción en gerundio. Preferible: `docs(control-word): change the control-word notes from txt to md`. |

`Initial commit` ([`b3400f5`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/b3400f5)) se deja como está: es el arranque del repositorio, no un patrón a repetir.

## 4. Historial irregular (no se reescribe)

En `main` y `develop` hay commits poco semánticos y un merge cuyo autor no es un miembro del equipo. **No se puede «quitar» eso del pasado.** Un rebase interactivo o un force-push reescribiría SHA ya publicados, rompería las ramas de las demás personas y violaría este issue. La corrección es esta nota, más la política de la sección 5 para todo commit nuevo.

### El merge `9cd7caf` (autor «Cursor Agent»)

| Campo | Valor |
| --- | --- |
| SHA completo | [`9cd7caffc2146b8d5132d6ce693066c89dd6cbfb`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/9cd7caffc2146b8d5132d6ce693066c89dd6cbfb) |
| Fecha | 7 de noviembre de 2026, 12:13 America/La_Paz (16:13 UTC) |
| Autor y committer | `Cursor Agent <cursoragent@cursor.com>` |
| Padres | `48947b5` y `20329e9` |
| Asunto | `Merge branch 'develop' into feature/gunter310/24-vm-mmu` |
| Trailer | `Co-authored-by: J.Escalante <Gunter310@users.noreply.github.com>` |

El cuerpo explica un conflicto real: `develop` había renombrado `src/MUU,gs` a `src/MUU.gs` con la fachada del issue #24, y la rama de Gunter310 ya tenía en ese archivo la MMU con fallo de página. Se conservó ese contenido y entraron Editor, ProgramLoader y cambios de Assembler y Catalog. El trabajo es de un integrante; la identidad «Cursor Agent» quedó grabada porque el merge se hizo con esa herramienta. Esa identidad **no se reescribe**. A partir de ahora el autor tiene que ser el estudiante (sección 5), y no se añaden trailers automáticos de Cursor ni de otras herramientas.

Este es el único commit de `main` / `develop` cuyo autor o committer es «Cursor Agent».

### Lista de commits poco semánticos en `main` y `develop`

Además de `9cd7caf`, estos asuntos (hash corto y mensaje literal) no siguen Conventional Commits o son demasiado vagos. Están en la historia publicada y se documentan, no se alteran:

- `618b683` — `$(cat <<'EOF')`
- `5cb167d` — `assembler.gs`
- `3f75403` — `Assembler.gs, Disassembler.gs and Cpu.gs`
- `ec4e8d5` — `call in cpu.gs`
- `a98d5b9` — `programs and catalog`
- `637b24e` — `Update README.md`
- `0379aca` — `Update README.md`
- `843de34` — `Update README with resource links`
- `1024fd7` — `Fix formatting in README.md`
- `03e6423` — `Delete README_Spanish.md`
- `562f32e` — `Revise README for advanced computer architecture simulator`
- `4d798a4` — `Revise README for advanced CPU simulator`
- `f0d6a11` — `Delete MarcosRAM.gs`
- `88e9b81` — `Rename MarconRAM.gs to MarcosRAM.gs`
- `20329e9` — `Rename MUU,gs to MUU.gs`
- `399bd9c` — `Add CacheVisual.gs for cache management`
- `f74fa27` — `Add confirmarCache function for cache confirmation`
- `1521e7c` — `Add CacheEstructura.gs with cache management functions`
- `fafc79f` — `Add CacheLogica.gs for cache management`
- `b8c3e6e` — `Add marcarAcceso function to MMU`
- `2a6e827` — `Add FIFO and LRU page replacement logic`
- `77d75a5` — `Invoke resetContadoresCache function if available`
- `0250444` — `Refactor CPU functions to use hojaDeLaCpu_()`
- `bf641a8` — `Enhance page management and animation features`
- `f5d4f45` — `fix 2: ST accepts inmediate values, add[addr] sintax , AND/OR #15`
- `6dffa28` — `Feat (contro-word): Changing the file's type of the control-word of txt to md.`

Inventario tomado del grafo de `origin/main` y `origin/develop` en el momento de escribir esta guía (punta de `develop`: `6bd54d1`, merge del PR #97).

## 5. Política a partir de ahora

1. **Autor y committer = un miembro del equipo**, nunca una herramienta. Identidades a usar:

   | Integrante | Usuario | `Name <email>` |
   | --- | --- | --- |
   | Alain Flores | alainflores-T | `alainflores-T <279850922+alainflores-T@users.noreply.github.com>` |
   | J. Escalante | Gunter310 | `Gunter310 <199812529+Gunter310@users.noreply.github.com>` |
   | Christian Mt | ChryzzMT | `ChryzzMT <chryztianmt@gmail.com>` |

   En el pasado también aparecen `alain.flores@ucb.edu.bo` y `juanvirgilioes@gmail.com` para las mismas personas; son autores humanos válidos. Lo que no se admite es `Cursor Agent <cursoragent@cursor.com>` ni identidades equivalentes de Copilot u otros agentes.

2. **Mensajes semánticos** según la sección 3, con tipo, descripción clara y referencia al issue cuando exista.

3. **Sin trailers de herramientas.** No se dejan `Co-authored-by: Cursor`, `Co-authored-by: Cursor Agent`, `Made-with:`, ni pies que inserte un IDE o un agente. Un `Co-authored-by` solo es válido si nombra a otra persona del equipo que realmente participó.

4. **No se reescribe** la historia ya publicada en `main` o `develop`. Los commits de las secciones 3 (contrajemplos) y 4 se quedan como están.

Para configurar la identidad en un clon local (ejemplo de Alain):

```bash
git config user.name "alainflores-T"
git config user.email "279850922+alainflores-T@users.noreply.github.com"
```

## 6. Plantilla de mensaje

El archivo [`.gitmessage`](.gitmessage) en la raíz del repo sirve como plantilla. En un clon:

```bash
git config commit.template .gitmessage
```

Al hacer `git commit` (sin `-m`) se abre el editor con el formato esperado.
