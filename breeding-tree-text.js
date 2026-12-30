// Breeding tree texts. Both lists must have the same keys.
window.TREE_TEXT = {
  en: {
    title: "Breeding tree - Pal Utils", palSelection: "Pal selection",
    whichPal: "Which Pal do you want?", back: "Back to the tree", nameOrNumber: "Name or number",
    changeTarget: "Change final Pal", remove: "Remove parents", filter: "Filter by a parent",
    sortBy: "Sort by", byLevel: "lowest capture level", byName: "name",
    empty: "Pick a Pal from the list. It becomes the top of the tree, and its parents appear below it.",
    myPals: (n) => (n ? `My Pals (${n})` : "My Pals"), myPalsTitle: "My Pals", myPalsHelp: "Click the Pals you already have.",
    done: "Done", have: "I have this Pal", owned: "you have it", byOwned: "Pals I have",
    marked: (n, t) => `${n} of ${t} marked`, ready: (n) => `, ${n} with both parents ready`,
    shortestPath: "Shortest path", captureUpTo: "catch up to Lv.",
    pathHelp: "Fewest captures and breedings from My Pals plus wild Pals up to this level. Use 0 for My Pals only.",
    pathNeeds: (p, l, n) => `Your Pals and captures up to Lv. ${l} aren't enough to breed ${p}. It works from Lv. ${n}.`,
    useLevel: (n) => `Use Lv. ${n}`, noPath: (p) => `There's no way to breed ${p} without already having one, or a Pal that can't be caught.`,
    breedingCount: (n) => `${n} ${n === 1 ? "breeding" : "breedings"}. `, youHave: "You have: ", toGet: "Still to get: ",
    file: "File", exportImage: "Export image", exportJson: "Export JSON", importJson: "Import JSON",
    undo: "Undo", fit: "Show whole tree", zoomOut: "Zoom out", zoomIn: "Zoom in",
    noLevel: "no capture level", level: (a, b) => (a === b ? `wild Lv. ${a}` : `wild Lv. ${a} to ${b}`),
    noCapture: "no capture", lv: (n) => `Lv. ${n}`, number: (n) => `No. ${n}`,
    F: "female", M: "male",
    pals: (n) => `${n} ${n === 1 ? "Pal" : "Pals"}`, noPal: "No Pal with that name.",
    noPair: (p) => `No pair hatches ${p}. You can only get it another way.`,
    noCombination: "No combination with that Pal.",
    combinations: (n) => `${n} ${n === 1 ? "combination" : "combinations"}`, combinationsOf: (n, t) => `${n} of ${t} combinations`,
    needs: (p) => `Needs ${p} to start with`, above: (p) => `${p} is already above in the tree`,
    breedings: (n) => `${n} ${n === 1 ? "breeding" : "breedings"}. Pals to start with: `, used: (n) => `, used ${n} times`,
    fileName: "breeding-tree", reused: "reused", reusedHelp: "Already bred elsewhere in this tree. Use the same Pal.",
    jsonInvalid: "That file isn't valid JSON.", jsonForeign: "That JSON isn't a tree exported by this tool.",
    jsonNewer: "That tree was exported by a newer version of this tool.",
    unknownPal: (p) => `The file has a Pal that isn't in the data: ${p}.`, noId: "no id",
    twoParents: (p) => `${p} needs exactly two parents in the file.`,
    doesNotHatch: (a, b, p, v) => `${a} + ${b} doesn't hatch ${p} in version ${v}.`,
    imageError: "Couldn't create the image. Check that shared/pals-export.js is in the folder.",
    language: "Language", credits: "Credits", close: "Close",
    footer: "Unofficial fan project, not affiliated with Pocketpair.",
    imageFooter: "Unofficial fan project. Palworld and Pal images © Pocketpair, Inc.",
    creditsHtml: `<p>Pal Utils is an unofficial, non-commercial fan project. It is not affiliated with or endorsed by Pocketpair.</p>
      <dl><dt>Palworld, Pal names and images</dt><dd>Property of Pocketpair, Inc. Pals from the Terraria crossover also belong to Re-Logic.</dd>
      <dt>Breeding data and image files</dt><dd><a href="https://github.com/tylercamp/palcalc" target="_blank" rel="noopener">PalCalc</a> by Tyler Camp, MIT license</dd>
      <dt>Pal elements</dt><dd><a href="https://palsphere.app" target="_blank" rel="noopener">PalSphere</a>, free for non-commercial use with credit</dd>
      <dt>Fonts</dt><dd>Baloo 2 and Atkinson Hyperlegible Next, SIL Open Font License</dd>
      <dt>Pal Utils code</dt><dd>Thales Castro, MIT license</dd></dl>
      <p><a href="shared/THIRD-PARTY-LICENSES.txt" target="_blank">Full third-party licenses</a></p>`,
  },
  pt: {
    title: "Árvore de breeding - Pal Utils", palSelection: "Escolha de pals",
    whichPal: "Qual pal você quer?", back: "Voltar para a árvore", nameOrNumber: "Nome ou número",
    changeTarget: "Trocar resultado final", remove: "Remover pais", filter: "Filtrar por um dos pais",
    sortBy: "Ordenar por", byLevel: "menor nível de captura", byName: "nome",
    empty: "Escolha um pal na lista. Ele vira o topo da árvore, e os pais vão aparecendo embaixo.",
    myPals: (n) => (n ? `Meus pals (${n})` : "Meus pals"), myPalsTitle: "Meus pals", myPalsHelp: "Clique nos pals que você já tem.",
    done: "Pronto", have: "Eu tenho este pal", owned: "você tem", byOwned: "pals que eu tenho",
    marked: (n, t) => `${n} de ${t} marcados`, ready: (n) => `, ${n} com os dois pais prontos`,
    shortestPath: "Caminho curto", captureUpTo: "captura até nv.",
    pathHelp: "Menos capturas e cruzamentos, a partir dos Meus pals e de pals selvagens até este nível. Use 0 para só os Meus pals.",
    pathNeeds: (p, l, n) => `Seus pals e capturas até o nv. ${l} não bastam para gerar ${p}. Dá certo a partir do nv. ${n}.`,
    useLevel: (n) => `Usar nv. ${n}`, noPath: (p) => `Não há como gerar ${p} sem já ter um, ou sem um pal que não dá para capturar.`,
    breedingCount: (n) => `${n} ${n === 1 ? "cruzamento" : "cruzamentos"}. `, youHave: "Você tem: ", toGet: "Falta conseguir: ",
    file: "Arquivo", exportImage: "Exportar imagem", exportJson: "Exportar JSON", importJson: "Importar JSON",
    undo: "Desfazer", fit: "Ver árvore inteira", zoomOut: "Diminuir zoom", zoomIn: "Aumentar zoom",
    noLevel: "sem nível de captura", level: (a, b) => (a === b ? `selvagem nv. ${a}` : `selvagem nv. ${a} a ${b}`),
    noCapture: "sem captura", lv: (n) => `nv. ${n}`, number: (n) => `Nº ${n}`,
    F: "fêmea", M: "macho",
    pals: (n) => `${n} ${n === 1 ? "pal" : "pals"}`, noPal: "Nenhum pal com esse nome.",
    noPair: (p) => `Nenhum par gera ${p}. Ele só pode ser obtido de outro jeito.`,
    noCombination: "Nenhuma combinação com esse pal.",
    combinations: (n) => `${n} ${n === 1 ? "combinação" : "combinações"}`, combinationsOf: (n, t) => `${n} de ${t} combinações`,
    needs: (p) => `Precisa de ${p} para começar`, above: (p) => `${p} já está acima na árvore`,
    breedings: (n) => `${n} ${n === 1 ? "cruzamento" : "cruzamentos"}. Pals para começar: `, used: (n) => `, usado ${n} vezes`,
    fileName: "arvore", reused: "repetido", reusedHelp: "Já é gerado em outro ponto desta árvore. Use o mesmo pal.",
    jsonInvalid: "Esse arquivo não é um JSON válido.", jsonForeign: "Esse JSON não é uma árvore exportada por esta ferramenta.",
    jsonNewer: "Essa árvore foi exportada por uma versão mais nova da ferramenta.",
    unknownPal: (p) => `O arquivo tem um pal que não existe nos dados: ${p}.`, noId: "sem id",
    twoParents: (p) => `${p} precisa ter exatamente dois pais no arquivo.`,
    doesNotHatch: (a, b, p, v) => `${a} + ${b} não gera ${p} na versão ${v}.`,
    imageError: "Não foi possível gerar a imagem. Confira se o arquivo shared/pals-export.js está na pasta.",
    language: "Idioma", credits: "Créditos", close: "Fechar",
    footer: "Projeto de fã, não oficial e sem vínculo com a Pocketpair.",
    imageFooter: "Projeto de fã, não oficial. Palworld e imagens dos pals © Pocketpair, Inc.",
    creditsHtml: `<p>O Pal Utils é um projeto de fã, não oficial e sem fins comerciais. Não tem vínculo com a Pocketpair nem é aprovado por ela.</p>
      <dl><dt>Palworld, nomes e imagens dos pals</dt><dd>Pertencem à Pocketpair, Inc. Os pals do crossover com Terraria também pertencem à Re-Logic.</dd>
      <dt>Dados de breeding e arquivos de imagem</dt><dd><a href="https://github.com/tylercamp/palcalc" target="_blank" rel="noopener">PalCalc</a>, de Tyler Camp, licença MIT</dd>
      <dt>Elementos dos pals</dt><dd><a href="https://palsphere.app" target="_blank" rel="noopener">PalSphere</a>, livre para uso não comercial com crédito</dd>
      <dt>Fontes</dt><dd>Baloo 2 e Atkinson Hyperlegible Next, SIL Open Font License</dd>
      <dt>Código do Pal Utils</dt><dd>Thales Castro, licença MIT</dd></dl>
      <p><a href="shared/THIRD-PARTY-LICENSES.txt" target="_blank">Licenças completas de terceiros</a></p>`,
  },
};
