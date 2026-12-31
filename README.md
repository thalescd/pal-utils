# Pal Utils

Palworld tools that run in the browser. Open `index.html`; there is nothing to install. [Leia em português](README.pt-BR.md).

The breeding tree starts from the Pal you want. Pick a combination and its two parents appear below it, then click any Pal in the tree to keep going. Mark the Pals you already have in My Pals, and they stand out in the combinations and the tree. Shortest path builds the tree for you with few captures and breedings, from your Pals plus wild Pals up to the level you set. The File menu exports the tree as a PNG image or JSON, and imports a JSON exported earlier. The interface is in English, with Portuguese available at the bottom of the side panel.

## Files

- `index.html`, `breeding-tree.css`, `breeding-tree.js`: breeding tree
- `breeding-tree-text.js`: its texts in English and Portuguese
- `shared/`: shared by every tool
  - `breeding.js`: breeding rules
  - `data.js`: Pals and recipes from Palworld 1.1
  - `language.js`: language choice
  - `owned.js`: Pals the person has
  - `path.js`: shortest breeding path
  - `pals.webp`, `pals-export.js`: Pal images; the second is a text copy used only for image export

## License and credits

The code is by Thales Castro, under the [MIT license](LICENSE). That license covers only the code of this project, not the game's images or third-party data and fonts:

- Palworld, Pal names and images belong to Pocketpair, Inc. Pals from the Terraria crossover also belong to Re-Logic.
- Breeding data and image files come from [PalCalc](https://github.com/tylercamp/palcalc) by Tyler Camp, MIT license.
- Pal elements come from [PalSphere](https://palsphere.app), free for non-commercial use with credit.
- Fonts: Baloo 2 and Atkinson Hyperlegible Next, SIL Open Font License.

Full texts are in [`shared/THIRD-PARTY-LICENSES.txt`](shared/THIRD-PARTY-LICENSES.txt).

This is an unofficial, non-commercial fan project, not affiliated with or endorsed by Pocketpair.
t