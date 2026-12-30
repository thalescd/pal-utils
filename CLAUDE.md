# Pal Utils

Small Palworld tools that run in the browser. Planned to be published as a static site (GitHub Pages); no repository yet.

## Decisions

- **Static web only.** Plain HTML, CSS and JavaScript, with no build step, server or dependencies. Every page must work when opened from disk (`file://`), so load data with `<script>` tags, not `fetch` or ES modules.
- **Code in English.** File names, identifiers, comments, JSON keys and `README.md`.
- **Interface in English by default, with Portuguese as an option.** No visible text in the code: add it to the tool's text file (`breeding-tree-text.js`) under both `en` and `pt`, with the same keys. `shared/language.js` stores the choice.
- **Breeding rules live in `shared/breeding.js`.** Reuse them in new tools instead of copying.
- **Owned Pals live in `shared/owned.js`.** By species only, no gender or quantity, saved in the browser. Exported images and JSON leave them out, since they are personal.
- **Shortest path lives in `shared/path.js`.** Fewest captures + breedings from owned Pals plus wild Pals up to the chosen level (0 = owned only). Do not force owned-only paths: with few weak Pals they reach 50+ breedings. A Pal bred once is reused, so breedings count distinct Pals. The search is a close approximation, not a proven minimum.
- **Look:** dark and compact, inspired by palbreed.com/breeding-tree. Green marks actions and selection, yellow marks the target Pal, and portrait rings use element colors.
- **Non-commercial.** No ads, payments or Palworld logo. Keep the unofficial notice and the credits visible on every page and in exported images.
- **License:** MIT for the code (Thales Castro). It does not cover game images, third-party data or fonts. Credit new sources in the credits dialog, both READMEs and `shared/THIRD-PARTY-LICENSES.txt`.

## Data

- Palworld 1.1.0.106683, from PalCalc (`PalCalc.Model/db.json` and `breeding.json`). Elements come from PalSphere.
- `shared/data.js` keeps the game table order, because it breaks ties. `pals.webp` is a sprite sheet in the same order: 18 columns, 17 rows, 112 px cells.
- `shared/pals-export.js` is `pals.webp` as base64, because browsers block canvas export of images read from disk. Regenerate it whenever `pals.webp` changes.
- After a data update, compare every pair with PalCalc's `breeding.json`. Version 1.1 has 45,452 rows and all match.
- Panthalus, Astralym, Golden Chikipi and Gumoss (Flower) do not hatch themselves when paired with the same species. This follows PalCalc and has not been checked in the game.

## Compatibility

- Browser storage belongs to one address: what is saved while opened from disk does not carry over to the published site.
- Exported trees use `format: "pal-utils/breeding-tree"`, `version: 1`. The import also accepts the first format, which had Portuguese keys.
