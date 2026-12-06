# Portal GitHub Pages / GitHub Pages portal

**ES.** Sitio estático (HTML + CSS + JS, sin paso de compilación) publicado desde `main` por `.github/workflows/pages.yml`. URL: <https://alainflores-t.github.io/Proyecto-SimuladorCPU-I00/>.
Se eligió `site/` y no `docs/` porque `docs/` ya contiene la documentación en Markdown y publicarla como sitio mezclaría ambos contenidos.

**EN.** Static site (HTML + CSS + JS, no build step) deployed from `main` by `.github/workflows/pages.yml`. `site/` was chosen over `docs/` because `docs/` already holds the Markdown documentation.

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
