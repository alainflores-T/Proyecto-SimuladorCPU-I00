# Contributing guide

This document sets the repository **commit convention** and, without rewriting history, discloses irregular commits already present on `main` and `develop`. The branch flow (Gitflow) is summarized in section 11 of the [README](README_EN.md) and, once published, is detailed in `docs/GITFLOW_EN.md` (issue #113). This guide does not repeat that material: its scope is the commit message, the author, and the history.

Spanish version: [CONTRIBUTING.md](CONTRIBUTING.md).

## 1. Branch names

Do not work directly on `main` or `develop`. Every change starts from `develop` on a personal branch:

```text
feature/<github-username>/<n>-slug
feature/<github-username>/<slug>
```

Real examples from this repository:

- `feature/alainflores-T/16-cpu-cycle`
- `feature/alainflores-t/direccionamiento-bx`
- `feature/gunter310/marcos-paginables`
- `feature/chryzzmt/simulador-v3d-mejoras`
- `docs/readme-en-ingles` (documentation-only work)

`<github-username>` is the account of the person responsible for the issue (`alainflores-T` / `alainflores-t`, `Gunter310` / `gunter310`, `ChryzzMT` / `chryzzmt`). The issue number is optional when the slug already identifies the work clearly.

## 2. Pull Request flow

1. Create the branch from an up-to-date `origin/develop`.
2. Make semantic commits (section 3) authored by a team member (section 5).
3. Open the Pull Request **into `develop`**, not into `main`.
4. Include `Closes #N` in the PR body when the issue is complete. GitHub closes the issue when the work reaches the default branch (`main`); the effective close happens when `develop` is merged into `main`.
5. Another teammate reviews the PR. The author does not merge it.
6. `main` receives `develop` only in a closing PR, when the team decides to do so.
7. **Do not** force-push, interactively rebase, or history-filter `main` or `develop` (or any already published branch that other people use).

A template lives at [`.github/pull_request_template.md`](.github/pull_request_template.md).

## 3. Conventional Commits

We follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). The exam rubric (criterion I3) asks for semantic commits and penalizes messages such as `fix`, `update`, or other empty equivalents.

### Format

```text
<type>(<scope>): <description>

[optional body]

Refs: #<issue>
```

- `<type>` is lowercase.
- `<scope>` is optional, lowercase, with no spaces. Multiple scopes are comma-separated: `feat(es,memoria): …`.
- The description is a summary in Spanish or English, in the imperative or infinitive, **with no trailing period**.
- The body explains why when the subject is not enough.
- The issue reference goes in the subject (`(#93)`) or in a footer (`Refs: #93` / `Closes #93`).

### Types

| Type | Use |
| --- | --- |
| `feat` | User-visible new behavior (ISA, memory, I/O, UI, scripts). |
| `fix` | A defect fix. |
| `docs` | Documentation only (README, manuals, this guide). |
| `refactor` | Internal change with no observable behavior change. |
| `test` | New or fixed tests. |
| `chore` | Maintenance (config, supporting files, templates). |
| `style` | Formatting that does not change meaning (whitespace, file names). |
| `perf` | A performance improvement. |
| `ci` | Continuous integration (only if the team adds Actions workflows). |
| `revert` | Reverts a previous commit. |

Do not use `fix` or `update` as the entire message. `fix(panel): alinea el editor al demo` is valid; `Update README.md` is not.

### Scopes already used in this repository

`cpu`, `isa`, `memoria` / `memory`, `es`, `ejecucion`, `simulador`, `panel`, `lab`, `assembler`, `catalog`, `programs`, `cache`, `docs`, `contrib`, `quantum` / `cuantica`. If a new module appears, pick a short, stable scope.

### Real examples (good)

Taken from the history published on `main` and `develop`. This is the style to follow:

| Commit | Message |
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

The merge commits GitHub writes when a PR is accepted (`Merge pull request #97 from …`) are acceptable on the integration branch. Work on the feature branch itself must still use semantic messages.

### Real examples we should not repeat

These commits are already on `main` / `develop`. **They are not rewritten or deleted.** They are counterexamples.

| Commit | Message | Why it falls short |
| --- | --- | --- |
| [`618b683`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/618b683) | `$(cat <<'EOF')` | The subject is a shell fragment, not a message. The next commit, [`ccac921`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/ccac921), admits it: “the previous commit doesnt have a name properly because a mistake.” |
| [`5cb167d`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/5cb167d) | `assembler.gs` | A file name only. |
| [`3f75403`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/3f75403) | `Assembler.gs, Disassembler.gs and Cpu.gs` | A file list, with no type or intent. |
| [`ec4e8d5`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/ec4e8d5) | `call in cpu.gs` | Too vague. |
| [`a98d5b9`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/a98d5b9) | `programs and catalog` | Does not say what was added or why. |
| [`637b24e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/637b24e) | `Update README.md` | The kind of message the rubric penalizes. |
| [`0379aca`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/0379aca) | `Update README.md` | Same as above. |
| [`843de34`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/843de34) | `Update README with resource links` | Better than a bare `Update`, but still not Conventional Commits. Prefer `docs: add resource links to the README`. |
| [`1024fd7`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/1024fd7) | `Fix formatting in README.md` | `Fix` used as a loose verb, not `fix(docs):`. |
| [`03e6423`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/03e6423) | `Delete README_Spanish.md` | Action + file, no type. |
| [`562f32e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/562f32e) | `Revise README for advanced computer architecture simulator` | Generic verb (`Revise`), no type. |
| [`4d798a4`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/4d798a4) | `Revise README for advanced CPU simulator` | Same. |
| [`f0d6a11`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/f0d6a11) | `Delete MarcosRAM.gs` | No type or reason (it was effectively a rename). |
| [`88e9b81`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/88e9b81) | `Rename MarconRAM.gs to MarcosRAM.gs` | Prefer `style` or `chore` and mention the typo fix. |
| [`20329e9`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/20329e9) | `Rename MUU,gs to MUU.gs` | Same: a filename fix, not a full semantic message. |
| [`399bd9c`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/399bd9c) | `Add CacheVisual.gs for cache management` | Starts with `Add…` and does not use `feat(cache):`. |
| [`f74fa27`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/f74fa27) | `Add confirmarCache function for cache confirmation` | Same. |
| [`1521e7c`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/1521e7c) | `Add CacheEstructura.gs with cache management functions` | Same. |
| [`fafc79f`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/fafc79f) | `Add CacheLogica.gs for cache management` | Same. |
| [`b8c3e6e`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/b8c3e6e) | `Add marcarAcceso function to MMU` | Same. |
| [`2a6e827`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/2a6e827) | `Add FIFO and LRU page replacement logic` | Describes what changed, but is not Conventional Commits. |
| [`77d75a5`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/77d75a5) | `Invoke resetContadoresCache function if available` | Reads like an implementation note, not a semantic commit. |
| [`0250444`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/0250444) | `Refactor CPU functions to use hojaDeLaCpu_()` | Should be `refactor(cpu): …`. |
| [`bf641a8`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/bf641a8) | `Enhance page management and animation features` | `Enhance` is as vague as `update`. |
| [`f5d4f45`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/f5d4f45) | `fix 2: ST accepts inmediate values, add[addr] sintax , AND/OR #15` | The type cannot be `fix 2`. A second fix on the same topic is still `fix(isa): …`. |
| [`6dffa28`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/6dffa28) | `Feat (contro-word): Changing the file's type of the control-word of txt to md.` | Capitalized type, misspelled scope, and a gerund description. Prefer `docs(control-word): change the control-word notes from txt to md`. |

`Initial commit` ([`b3400f5`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/b3400f5)) is left as is: it is the start of the repository, not a pattern to repeat.

## 4. Irregular history (it is not rewritten)

`main` and `develop` contain weakly semantic commits and a merge whose author is not a team member. **That cannot be “removed” from the past.** An interactive rebase or a force-push would rewrite already published SHAs, break other people’s branches, and violate this issue. The correction is this note, plus the policy in section 5 for every new commit.

### Merge `9cd7caf` (author “Cursor Agent”)

| Field | Value |
| --- | --- |
| Full SHA | [`9cd7caffc2146b8d5132d6ce693066c89dd6cbfb`](https://github.com/alainflores-T/Proyecto-SimuladorCPU-I00/commit/9cd7caffc2146b8d5132d6ce693066c89dd6cbfb) |
| Date | 7 November 2026, 12:13 America/La_Paz (16:13 UTC) |
| Author and committer | `Cursor Agent <cursoragent@cursor.com>` |
| Parents | `48947b5` and `20329e9` |
| Subject | `Merge branch 'develop' into feature/gunter310/24-vm-mmu` |
| Trailer | `Co-authored-by: J.Escalante <Gunter310@users.noreply.github.com>` |

The body describes a real conflict: `develop` had renamed `src/MUU,gs` to `src/MUU.gs` with the issue #24 façade, and Gunter310’s branch already had the page-fault MMU in that file. That content was kept, and Editor, ProgramLoader, and Assembler and Catalog changes came in. The work is a teammate’s; the “Cursor Agent” identity was recorded because the merge was made with that tool. That identity **is not rewritten**. From now on the author must be the student (section 5), and automatic trailers from Cursor or other tools are not added.

This is the only commit on `main` / `develop` whose author or committer is “Cursor Agent”.

### Weakly semantic commits on `main` and `develop`

Besides `9cd7caf`, these subjects (short hash and literal message) are not Conventional Commits or are too vague. They are in the published history and are documented, not altered:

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

Inventory taken from the `origin/main` and `origin/develop` graph when this guide was written (`develop` tip: `6bd54d1`, merge of PR #97).

## 5. Policy from now on

1. **Author and committer = a team member**, never a tool. Identities to use:

   | Teammate | Username | `Name <email>` |
   | --- | --- | --- |
   | Alain Flores | alainflores-T | `alainflores-T <279850922+alainflores-T@users.noreply.github.com>` |
   | J. Escalante | Gunter310 | `Gunter310 <199812529+Gunter310@users.noreply.github.com>` |
   | Christian Mt | ChryzzMT | `ChryzzMT <chryztianmt@gmail.com>` |

   In the past, `alain.flores@ucb.edu.bo` and `juanvirgilioes@gmail.com` also appear for the same people; those are valid human authors. What is not accepted is `Cursor Agent <cursoragent@cursor.com>` or equivalent identities from Copilot or other agents.

2. **Semantic messages** as in section 3, with a type, a clear description, and an issue reference when one exists.

3. **No tool trailers.** Do not leave `Co-authored-by: Cursor`, `Co-authored-by: Cursor Agent`, `Made-with:`, or footers inserted by an IDE or an agent. A `Co-authored-by` is valid only when it names another teammate who actually took part.

4. **Do not rewrite** history already published on `main` or `develop`. The commits in sections 3 (counterexamples) and 4 stay as they are.

To set the identity in a local clone (Alain’s example):

```bash
git config user.name "alainflores-T"
git config user.email "279850922+alainflores-T@users.noreply.github.com"
```

## 6. Commit message template

The [`.gitmessage`](.gitmessage) file at the repository root is a commit template. In a clone:

```bash
git config commit.template .gitmessage
```

Running `git commit` (without `-m`) opens the editor with the expected format.
