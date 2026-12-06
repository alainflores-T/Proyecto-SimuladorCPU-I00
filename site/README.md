# Portal GitHub Pages / GitHub Pages portal

**ES.** Sitio estático (HTML + CSS + JS, sin paso de compilación) que se publica desde `main` con el workflow `pages.yml` (ver abajo). URL: <https://alainflores-t.github.io/Proyecto-SimuladorCPU-I00/>.
Se eligió `site/` y no `docs/` porque `docs/` ya contiene la documentación en Markdown y publicarla como sitio mezclaría ambos contenidos.

**EN.** Static site (HTML + CSS + JS, no build step) deployed from `main` with the `pages.yml` workflow (see below). `site/` was chosen over `docs/` because `docs/` already holds the Markdown documentation.

| Archivo / File | Qué editar / What to edit |
| --- | --- |
| `index.html` | Texto en español (idioma base) / Spanish base text |
| `js/i18n.js` | Traducciones al inglés / English translations (`data-i18n` keys) |
| `js/team.js` | Foto, nombre, rol y bio de cada integrante (`null` = PENDIENTE) / member photo, name, role and bio |
| `js/videos.js` | `url` y `vtt` de cada una de las 16 cápsulas / `url` and `vtt` for each of the 16 capsules |
| `assets/logo-placeholder.svg` | Reemplazar por el logo oficial / replace with the official logo |
| `assets/team/` | Fotos formales / formal photos |

Para publicar un video de YouTube: `url: "https://www.youtube-nocookie.com/embed/ID"` (se pide CC en el idioma activo). Para un `.mp4` del repositorio, añade `vtt: { es: "...", en: "..." }`.

Vista local / local preview: `cd site && python3 -m http.server 8000`.

Activar Pages (una vez, requiere admin del repo) / Enable Pages (once, repo admin): **Settings ▸ Pages ▸ Build and deployment ▸ Source: GitHub Actions**.

## Workflow de despliegue / Deploy workflow

**ES.** El workflow está en `site/deploy/pages.yml` y **todavía no está activo**: GitHub rechaza que un token personal sin el permiso `workflow` suba archivos a `.github/workflows/`. Para activarlo, el dueño (o alguien con ese permiso) lo copia: `mkdir -p .github/workflows && git mv site/deploy/pages.yml .github/workflows/pages.yml`, lo sube a una rama y lo integra en `main`. Luego activa **Settings ▸ Pages ▸ Source: GitHub Actions**. (Pages "desde una rama" solo admite `/` o `/docs`, por eso hace falta el workflow para publicar `site/`.)

**EN.** The workflow lives in `site/deploy/pages.yml` and is **not active yet**: GitHub rejects pushes of files under `.github/workflows/` from a personal token without the `workflow` scope. To enable it, the owner (or anyone with that scope) moves it: `mkdir -p .github/workflows && git mv site/deploy/pages.yml .github/workflows/pages.yml`, pushes it on a branch and merges into `main`. Then set **Settings ▸ Pages ▸ Source: GitHub Actions**. (Branch-based Pages only supports `/` or `/docs`, hence the workflow is needed to publish `site/`.)
