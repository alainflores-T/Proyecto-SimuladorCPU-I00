# Project Gitflow

> Versión en español: [GITFLOW.md](GITFLOW.md)

SIS-131 rubric criterion I3: feature branches, modular code commented in English/Spanish, rigorous Gitflow.

## Branches

| Branch | Purpose | Who writes |
|---|---|---|
| `main` | Delivered version. Only receives PRs from `develop`. | Nobody directly |
| `develop` | Integration. Only receives PRs from `feature/*`, `docs/*` or `fix/*` branches. | Nobody directly |
| `feature/<student>/<module>` | One module or task of one person. | The owner |
| `docs/<topic>`, `fix/<topic>` | Documentation or a small fix. | Whoever opens it |

Feature branch naming: `feature/<student>/<module>`, lowercase, hyphenated. Real examples: `feature/gunter310/28-cache-logica`, `feature/chryzzmt/io-keyboard`, `feature/alainflores-t/qiskit-bell`. The issue number may precede the module (`27-cache-estructura`).

## Flow

1. Create the branch from an up-to-date `develop`: `git checkout -b feature/<student>/<module> origin/develop`.
2. Make semantic commits (`feat(cache): ...`, `docs(...)`, `fix(...)`, `test(...)`), using the account of the person who owns the task.
3. Push the branch (`git push -u origin feature/<student>/<module>`) and open a PR to `develop` with `Closes #N` in the body, in Spanish and English.
4. Move the board card to *In review* and merge the PR with a merge commit (no squash or rebase, to keep history).
5. When `develop` is stable, open a `develop` → `main` PR and merge it with a merge commit. Issues close when they reach `main` (the default branch).

Forbidden: direct push to `main` or `develop`, `push --force`, rewriting published history, deleting `main` or `develop`.

## Branch protection (active since 6 Dec 2026)

Applied through the GitHub API (`PUT /repos/{repo}/branches/{branch}/protection`) to `develop` and `main`:

| Rule | Value |
|---|---|
| Pull request required before merging | Yes |
| Required approvals | 0 (the team merges its own PRs; the PR leaves a record) |
| Force-push | Blocked |
| Branch deletion | Blocked |
| Include administrators (`enforce_admins`) | No: the admin can merge PRs without obstacles |

Check with `gh api repos/alainflores-T/Proyecto-SimuladorCPU-I00/branches/develop/protection`, or in *Settings → Branches*.

## Misnamed branch: `eature/gunter310/27-cache-estructura`

- **What happened:** when the cache-structure branch (L1I, L1D, L2; commit `980126d`, 7 Nov 2026) was created, it was typed `eature/...` instead of `feature/...` (the `f` is missing). The commits are by Gunter310.
- **Status:** its commits are already part of `develop` (the branch is contained in it), so no work was lost.
- **Fix:** on 6 Dec 2026 `feature/gunter310/27-cache-estructura` was created pointing to the same commit `980126d`, pushed with Gunter310's account. The original was not deleted and no history was rewritten; the `eature/...` branch stays only as a historical reference. Any new work on that module must use the correct name.
- **How to avoid it:** create branches with `git checkout -b feature/<student>/<module> origin/develop`, copying the name rather than typing it by hand.

## Bilingual comments

The modules shown at the defense (`src/CPU.gs`, `Ensamblador.gs`, `Editor.gs`, `Cache.gs`, `Memoria.gs`, `ES.gs`) carry Spanish and English comments (`ES:` / `EN:`). Comment changes do not alter logic; `node test/run.js` still passes.
