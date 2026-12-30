# Pal Utils

Ferramentas de Palworld que rodam no navegador. Abra `index.html`; não precisa instalar nada. [Read in English](README.md).

A árvore de breeding começa pelo pal que você quer. Escolha uma combinação e os dois pais aparecem embaixo dele; depois clique em qualquer pal da árvore para continuar. Marque em Meus pals os que você já tem, e eles aparecem destacados nas combinações e na árvore. Caminho curto monta a árvore para você com poucas capturas e cruzamentos, a partir dos seus pals e de pals selvagens até o nível que você definir. O menu Arquivo exporta a árvore como imagem PNG ou JSON e importa um JSON exportado antes. A interface vem em inglês, e o português fica no fim do painel lateral.

## Arquivos

- `index.html`, `breeding-tree.css`, `breeding-tree.js`: árvore de breeding
- `breeding-tree-text.js`: textos dela em inglês e português
- `shared/`: usado por todas as ferramentas
  - `breeding.js`: regras de breeding
  - `data.js`: pals e receitas do Palworld 1.1
  - `language.js`: escolha do idioma
  - `owned.js`: pals que a pessoa tem
  - `path.js`: caminho de breeding mais curto
  - `pals.webp`, `pals-export.js`: imagens dos pals; o segundo é uma cópia em texto, usada só para exportar imagem

## Licença e créditos

O código é de Thales Castro, com a [licença MIT](LICENSE). Ela cobre só o código deste projeto, não as imagens do jogo nem os dados e fontes de terceiros:

- Palworld, os nomes e as imagens dos pals pertencem à Pocketpair, Inc. Os pals do crossover com Terraria também pertencem à Re-Logic.
- Os dados de breeding e os arquivos de imagem vêm do [PalCalc](https://github.com/tylercamp/palcalc), de Tyler Camp, licença MIT.
- Os elementos dos pals vêm do [PalSphere](https://palsphere.app), livre para uso não comercial com crédito.
- Fontes: Baloo 2 e Atkinson Hyperlegible Next, SIL Open Font License.

Os textos completos estão em [`shared/THIRD-PARTY-LICENSES.txt`](shared/THIRD-PARTY-LICENSES.txt).

Este é um projeto de fã, não oficial e sem fins comerciais, sem vínculo com a Pocketpair nem aprovação dela.
