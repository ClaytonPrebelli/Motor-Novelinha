# Motor da Série: referência para o Claude

Tudo é desenhado num `<canvas>` 1080x1920 por funções puras do tempo `t` (segundos). O mesmo `t` desenha
sempre o mesmo quadro, então o render é determinístico e pode ser feito em partes paralelas.
**Nunca use `Math.random()` nem relógio**: use `M.RNG(semente)`.

Em palavras simples: o motor desenha qualquer vídeo vertical 2D (série interativa, curiosidade, história,
esquete, explicação, humor) em qualquer estilo. Os 2 estilos do Método são pontos de partida; o aluno cria
outros (`Minha Serie/estilos/`). Vídeo de referência vira molde e, se ele quiser, estilo novo.

Arquivos: `lib/base.js` (formas, texto, tempo, textura), `lib/estilos.js` (os 2 estilos, os presets e o
registro dos estilos novos), `lib/efeitos.js` (whip pan,
lupa, foco), `lib/personagem.js`, `lib/cenarios.js`, `lib/objetos.js`, `lib/cartoes.js`, `lib/hud.js`,
`lib/legenda.js`, `lib/runtime.js` (liga tudo). `player.html` carrega na ordem.
Exemplos completos e comentados: `Exemplos/ep03-dia3-vizinha/cenas.js` (série, chapado),
`Exemplos/ep01-dia1-reencontro/cenas.js` (série, contorno) e `Exemplos/v01-curiosidade-polvo/cenas.js`
(curiosidade avulsa, estilo novo papel recortado, polvo e fundo do mar desenhados do zero).

## Os 2 estilos (`SERIE.md`, campo `"estilo"`)

| | `chapado` (Fogão da Jé) | `contorno` (Imagenópolis) |
|---|---|---|
| Contorno | fino (`traco` 1) | grosso e mais escuro (`traco` 1,15, tinta `#181726`) |
| Cartões | sombra dura embaixo | sem sombra (`sombra` 0) |
| Fontes | Fredoka (títulos) e Nunito | Archivo Black (títulos e cartões) e Anton (legenda, números grandes), todas OFL |
| Rosto | bochecha rosada, sobrancelha 9 | sem bochecha, sobrancelha 10,5, mão com polegar, `preocupado` sua sozinho |
| HUD | pílulas: `NOME · DIA N DE 30`, caixa, prazo, barra (y 168 a 330) | painéis: `DIAS RESTANTES` · barra `VIRADA %` · `CONTA R$` (y 250 a 352) |
| Legenda | y 1590, centro x 540, destaque amarelo | y 1456, centro x 500, condensada grande, amarelo no narrador e azul (`destaqueFala`) nos personagens |
| Selo, pergunta, CTA | arredondados com sombra; CTA em y 1760 | chapados com contorno grosso; CTA em y 1300 (acima da legenda) |
| Tela dividida | a câmera vai para o lado em foco | duas metades coloridas paradas, brilho atrás do lado em foco |
| Trilha "padrao" | `trilha` (alegre) | `trilha-drama` (tensa) |

As mesmas funções servem a todos; elas leem `M.ESTILO`. Na cena, `M.ESTILO.nome` diz qual está valendo e
`M.familia()` diz a base (`chapado` ou `contorno`).

## Estilos novos (`Minha Serie/estilos/<id>.json`)

Um estilo novo é um JSON pequeno: ele parte de uma **base** (`chapado` ou `contorno`, que decide o desenho
de selo, pergunta, CTA e tela dividida) e de um **preset** opcional, e muda só o que precisar. Comandos:
`node Sistema/motor-2d/scripts/estilo.mjs novo <id> --preset papel` (ou `--de-referencia <nome>`,
`--cores "amarelo=#hex"`, `--hud`, `--base`), `estilo.mjs look <id>` (folha para aprovar) e `estilo.mjs usar <id>`.

```json
{
  "id": "papel-recortado", "titulo": "papel recortado colorido", "preset": "papel", "base": "chapado",
  "cores": { "amarelo": "#f7c548", "vermelho": "#e2553b" },
  "traco": 0.35, "sombra": 0, "recorte": { "x": 5, "y": 9, "blur": 9, "cor": "rgba(40,25,10,0.32)" },
  "textura": "papel", "texturaForca": 0.55, "quadrosPorSegundo": 12, "tremor": 1.5,
  "cabeca": 1.05, "rosto": [124, 134], "sobrancelha": 8, "bochecha": true,
  "fontes": { "titulo": "\"Fredoka\"", "texto": "\"Nunito\"", "legenda": "\"Fredoka\"" },
  "legenda": { "y": 1560, "tam": 84, "fam": "titulo", "fundo": "#fffaf0", "cor": "#3d2f2a", "contorno": null, "destaque": "#e2553b" },
  "hud": "nenhum", "trilha": "trilha", "fundoLook": ["liso", { "cor": "#f0dcb4" }]
}
```
(Com `"preset": "papel"` quase tudo isso já vem pronto; escreva só o que quiser mudar.)

| Campo | O que muda |
|---|---|
| `preset` | ponto de partida: `papel` (papel recortado), `massinha` (stop motion), `anime` (traço fino, cabeça grande, base contorno), `marca` (só cores) |
| `cores` | a paleta `M.COR` (`tinta` é contorno e texto escuro; `amarelo` é destaque e manchete; `vermelho` é selo) |
| `traco` · `sombra` | grossura do contorno (0,3 a 1,3) · sombra dura dos cartões (0 tira) |
| `recorte` | sombra macia embaixo de cada peça pintada com `M.fs` (cara de papel ou massinha) |
| `textura` · `texturaForca` | grão por cima da cena: `papel`, `massinha`, `granulado` (0 a 1) |
| `quadrosPorSegundo` | a cena só muda N vezes por segundo (12 = "em dois", stop motion); voz e legenda seguem normais |
| `tremor` | a cena treme uns pixels a cada quadro desenhado (traço vivo, 1 a 3) |
| `cabeca` · `rosto` · `sobrancelha` · `bochecha` · `polegar` | proporção e rosto dos personagens |
| `fontes` · `fontesArquivos` | fontes de título, texto e legenda; fonte própria: `[{ "familia": "X", "arquivo": "X.ttf" }]` na pasta `estilos/` (só fonte de licença livre) |
| `legenda` | `y`, `tam`, `fam`, `largura`, `fundo` (faixa atrás), `cor`, `destaque`, `destaqueFala`, `contorno` (`null` tira) |
| `hud` | `pilulas`, `paineis` ou `nenhum` |
| `centro` · `cta` · `tela` | centro dos textos (540 ou 500), y do CTA, tela dividida `camera` ou `metades` |
| `trilha` | trilha padrão do estilo (`trilha` ou `trilha-drama`) |
| `referencia` | de onde vieram as cores (o `estilo.mjs` grava sozinho com `--de-referencia`) |

O vídeo pode usar outro estilo só para ele: `"estilo": "<id>"` no `episodio.json`.

## Formatos: série ou vídeo avulso

`SERIE.md` → `"formato": "serie"` (padrão) ou `"avulso"`; `episodio.json` → `"formato": "curiosidade"`
(ou `historia`, `esquete`, `explicacao`, `humor`) vale para aquele vídeo. Fora de `serie`: o HUD some, a capa
padrão vira o `titulo` grande (sem DIA N e sem caixa) e não há placar nem voto. `M.formato()` e `M.ehSerie()`
dizem o que vale na cena. `novo-video.mjs <nome> --formato curiosidade --titulo "..."` cria a pasta com um
roteiro e um `cenas.js` de partida para o formato (`--molde Referencias/<nome>`, `--estilo <id>`).

## O episódio (`Meus Videos/<nome>/`)

| Arquivo | O quê |
|---|---|
| `roteiro.txt` | Uma fala por linha: `quem: texto`. `quem` = `narrador` ou o id de um personagem. As falas viram `l01`, `l02`... na ordem |
| `episodio.json` | `formato` (avulso: `curiosidade`...), `estilo` (opcional), `capa` (`titulo`, `subtitulo`, `cenario`, `personagem`), `dia`, `titulo`, `caixaAnterior`, `caixa`, `progresso` (0 a 100), `prazo` (texto opcional), `voto: {a, b}`, `trilha` (true/false/arquivo), `volumeTrilha`, `sons`, `falas` (ajuste por fala: velocidade, tom), `pausas`, `ganhos` (ex.: `{"l04": 1.5}` reforça uma fala na mixagem) |
| `cenas.js` | As cenas (abaixo) |
| `audio/` | `voz.mp3`, `falas.json` (início e fim de cada fala), `palavras.json` (`[palavra, início, fim, idDaFala]`), `falas/` (uma por arquivo) |
| `saida/` | `contact-sheet.png`, `video.mp4`, `trecho.mp4`, `capa.png`, `capa-4x5.png` |
| `votos/` | `comentarios.txt` (colado ou lido pela API), `metricas-api.json` (quando usa `--api`), `RESULTADO.md`, `resultado.json` |

Sem voz ainda, o motor estima os tempos (2,6 palavras por segundo) para a prévia funcionar.

## `cenas.js`

```js
const { COR } = M;
episodio({
  hud: (t) => ({ caixa: 19.25, progresso: 10, alerta: t > F.l07.t0 }), // opcional: HUD que muda no tempo
  cenas: [
    cena('l01', (g, t) => { /* começa 0,05 s antes da fala l01 e vai até a próxima cena */ }),
    cena('l05+0.4', (g, t) => { ... }),        // ou fala + segundos, ou um número (12.5)
    cena('l09', (g, t) => { ... }, { semHud: true, semLegenda: false }),
  ],
  depois: (g, t) => M.cta(g, 'COMENTA A OU B', t, F.l14.t0),  // por cima de tudo
  capa: (g) => { ... },                                        // opcional (senão, capa padrão)
});
```
`F.l03.t0` / `F.l03.t1`: início e fim da fala l03 em segundos. `t` é o tempo absoluto do vídeo.
`M.ep` = episodio.json, `M.serie` = config da série, `M.elenco` = personagens.

Áreas do quadro, **chapado**: HUD de y 168 a 330; selos/manchetes em y 440 a 640; personagem com o chão em
y 1600 a 1760; legenda em y 1590; CTA em y 1760.
**Contorno**: tudo entre x 60 e 940 (centro x 500); HUD de y 250 a 352; selo logo abaixo (y ~410);
personagem com o chão em y 1230 a 1380 (escala ~0,88); cartões entre y 380 e 1300; CTA em y 1300; legenda em
y 1456. Instagram cobre o lado direito (botões, x > 960) e o rodapé (y > 1700) com a legenda do post.

## Personagens (`Minha Serie/personagens/<id>.json`)

```json
{
  "nome": "Tonho", "papel": "protagonista", "descricao": "...",
  "corpo": "adulto | crianca", "porte": 1.0, "altura": 1.0,
  "pele": "#8a5a3c", "bochecha": true, "cilios": false, "sardas": false,
  "cabelo": { "estilo": "coque | coque-lado | curto | espetado | longo | rabo | franja | cacheado | black | raspado | careca", "cor": "#1d1a24" },
  "acessorio": { "tipo": "faixa | bone | capacete | laco | lenco | chef", "cor": "#ffd23a" },
  "oculos": { "cor": "#e8323c", "forma": "redondo | quadrado" },
  "brinco": "#f7c531", "barba": { "tipo": "bigode | barba", "cor": "#2b1d14" },
  "orelhas": "gato | urso | cachorro | coelho",
  "roupa": { "tipo": "camisa | vestido | regata", "cor": "#f39a3d", "estampa": { "tipo": "bolinhas | listras | xadrez", "cor": "#fff" },
             "alcas": "#1f8f74", "avental": "#2fae8f", "emblema": "J", "colete": "#ffe36b" },
  "calca": "#2f4f8f", "sapato": { "cor": "#ffffff", "solado": "#e8323c" },
  "voz": { "gratis": "pm_alex | pm_santa | pf_dora", "tom": 1.0, "velocidade": 1.1, "elevenlabs": "<id da voz>" }
}
```
Campos que vieram com o Imagenópolis (servem aos dois estilos):
`"olheira": true` · barba `"cheia"` (desgrenhada) ou `"rente"` (feita) · cabelo `"baguncado"`, `"degrade"`,
`"topete"`, `"longo-lado"`, `"chiquinhas"` (com `"laco": "#cor"`) · acessório `"oculos-cabeca"` · óculos
`{"forma": "escuro"}` (escuros, ponte dourada) · roupa `"polo"` (com `"gola"`), `"blazer"` (com `"gravata"`),
`"vestido-alca"`, `"manchas": true`, `"numero": "10"`, `"manga": "longa"` · `"bermuda": true` ·
sapato `"tipo": "chinelo" | "salto" | "social" | "tenis"` · `"relogio": "#cor"` ·
`"costas": {"tipo": "mochila", "cor": "#cor", "texto": "ENTREGA"}` · criança com `"vestido"`.
**Variantes** (o mesmo personagem em outra versão, como antes e depois):
`"variantes": { "arrumado": { "barba": {"tipo": "rente"}, "roupa": {"tipo": "polo"} } }` e, na cena,
`{ variante: 'arrumado' }`. Para trocar algo só numa cena: `{ muda: { roupa: { cor: '#f00' } } }`.
Campos que faltarem usam o padrão. `orelhas` transforma em bicho (gato, urso...). `tom` 1.3 deixa a voz de
criança, 0.9 mais grave. Use cores da paleta da série sempre que der.

```js
M.personagem(g, 'je', x, yDoChao, escala, {
  expressao: 'neutro | feliz | triste | bravo | surpreso | preocupado | confiante | esnobe | cansado',
  boca: 'auto (padrão: mexe sozinha quando a voz dele toca) | fala | sorriso | triste | o | neutra | brava | seria',
  suor: true, lagrima: true, olheira: true,   // detalhes do rosto (contorno: preocupado já sua)
  variante: 'arrumado',  // versão do JSON (campo "variantes")
  pose: 'normal | acenando | comemorando | apontando | celular | pensando',
  bracos: 0.3,          // abre os braços (radianos)
  olhar: -12..12,       // para onde olha
  virado: -1,           // espelha
  andar: t * 3,         // anda no lugar (fase)
  segura: 'marmita | moeda | nota | sacola | cartaz | coracao',
  inclina: 0.1,         // inclina a cabeça
});
M.rostoPersonagem(g, 'je', x, y, escala, { expressao: 'feliz' }); // só a cabeça (avatar)
M.retrato(g, 'sofia', x, y, raio, { borda: '#a855f7', expressao: 'feliz' }); // retrato redondo com ombros
```
Escala 1.0 = adulto com ~1.000 px de altura. Piscar e respirar são automáticos.

## Cenários

`M.cenario(g, nome, opcoes)` com `nome`: `cozinha`, `rua`, `quarto`, `loja`, `sala`, `obra`, `atacado`,
`azulejo` (fundo creme da marca), `liso` (`{ cor, raios: true }`).
Do Imagenópolis (desenhados além da borda, aguentam zoom e pan): `kitnet` (`{ moscas, louca, colchao, noite }`),
`mansao` (rua rica no fim de tarde, `{ carro, noite }`), `banheiro` (espelho rachado; o reflexo vai dentro de
`M.espelhoBanheiro(g, () => {...})`), `barbearia` e `cidade` (`{ notas: true }`), feitos para as metades da tela dividida.
Opções úteis: `{ noite: true }`, rua `{ placa: 'TEXTO', portao: false, casa: '#cor' }`,
loja `{ letreiro: 'BARBEARIA', corLetreiro: COR.azul }` (ou `letreiro: false`), quarto `{ parede, lencol }`.
Cenário novo: `M.novoCenario('praia', (g, o) => { ... })` no começo do `cenas.js`.

## Câmera e efeitos (a cara do estilo contorno; funcionam nos dois)

| Função | Uso |
|---|---|
| `M.cameraEm(g, zoom, px, py, () => {...})` | Põe o ponto (px, py) no centro da tela com zoom. Mexa px/py no tempo para pan e push-in |
| `M.camera(g, cx, cy, zoom, () => {...})` | Zoom em volta de um ponto que fica parado |
| `M.whipPan(g, t, F.l04.t0 - 0.05, 1)` | Borrão de movimento na entrada da cena (chame no fim da cena; `-1` inverte) |
| `M.lupa(g, x, y, r, 'LOUÇA DE TERÇA', t, cor, 'cima' \| 'baixo')` | Lupa com círculo tracejado girando e rótulo |
| `M.foco(g, x, y, r, rotulo, t, cor)` | Só o círculo tracejado (ponto de foco) |
| `M.lembranca(g, 'LEMBRANÇA')` | Filtro frio de flashback com etiqueta |
| `M.brilhoFoco(g, x, y)` · `M.mosca(g, x, y, t)` | Luz atrás de quem está em destaque · mosquinha voando |

## Cartões de UI (todos com `t` e `t0` para entrar com "pop")

| Função | Uso |
|---|---|
| `M.selo(g, x, y, texto, cor, rot, escala)` | Manchete inclinada. `escala = M.pop(t, t0)` |
| `M.celular(g, x, y, s, { inicial, nome, linhas: [[texto, cor, t0]], t })` | Celular com métricas que aparecem |
| `M.extrato(g, x, y, s, { titulo, anterior, linhas: [[rótulo, valor]], total, t, t0 })` | Extrato do dia (caixa conta até o total) |
| `M.comentario(g, x, y, s, { nome, inicial, texto, vezes, cor, t, t0 })` | Comentário de quem assiste (nome inventado) |
| `M.placarVoto(g, x, y, s, { a: {nome, votos}, b: {...}, t, t0, titulo })` | Barras do voto crescendo |
| `M.tabelaPlacar(g, x, y, s, { titulo, itens: [[rótulo, valor, cor, t0]], t, t0 })` | Quanto vale cada ação |
| `M.pergunta(g, x, y, linha1, linha2, t, t0)` | "COMO A JÉ VIRA / NO DIA 4?" |
| `M.telaDividida(g, { t, foco, focoAnterior, tFoco, a: {titulo, risco, cor, desenha(g, t, ativo)}, b })` | Voto A x B, a câmera vai para o lado em foco (0 = A, 1 = B, -1 = os dois) |
| `M.cta(g, texto, t, t0, y)` | Chamada final pulsando |
| `M.cartao(g, x, y, w, h, raio, cor, sombra, borda)` | Cartão com borda e sombra dura (sem sombra no contorno) |
| `M.conversa(g, { nome, status, cor, linhas, audio, corBalao, t, t0 })` | Janela de mensagem ou áudio no celular |
| `M.notificacao(g, x, y, { nome, texto, cor, t, t0 })` | Celular vibrando que cresce com a notificação |
| `M.saldo(g, x, y, s, { titulo, valor, cor, t, t0 })` | Número grande num cartão escuro (saldo do banco) |
| `M.quadro(g, x, y, w, h, { legenda, desenha(g), t, t0 })` | Quadro com uma cena dentro (0,0 = centro) e legenda |
| `M.cartaoInfo(g, x, y, w, h, { linha1, linha2, borda })` | Cartão escuro de 2 linhas (convite, aviso) |
| `M.retrato(g, id, x, y, r, { borda, ... })` | Retrato redondo do personagem (a boca fala sozinha) |

Cartões para vídeo avulso (servem à série também):

| Função | Uso |
|---|---|
| `M.manchete(g, texto, x, y, { largura, tam, cor, corTexto, rot, t, t0 })` | Título grande num cartão, quebra em até 3 linhas |
| `M.balao(g, x, y, texto, { largura, tam, cor, lado, t, t0 })` | Balão de fala; `lado`: `esq`, `dir` ou `baixo` (para onde vai o rabinho) |
| `M.contador(g, x, y, { de, ate, t, t0, dur, prefixo, sufixo, rotulo, decimais })` | Número grande que conta até o valor |
| `M.seta(g, x1, y1, x2, y2, { cor, lw, t, t0 })` | Seta que cresce para apontar algo |

`M.tabelaPlacar`: um 5º item na linha (`['SALVAR', 4, cor, t0, 'VALE MAIS!']`) destaca a linha com halo e selo.
`M.telaDividida` no contorno: cada lado aceita `cenario: 'barbearia'` (+ `opcoes`), `desenha(g, t, ativo)` por
cima do brilho, `titulo`, `risco` (pílula) e `cor`.

Objetos: `M.moeda`, `M.nota`, `M.chuvaMoedas(g, t, n, vel, alfa)`, `M.brilho`, `M.pote(g, x, y, s, { rotulo })`,
`M.cartaz`, `M.caixaPapelao(g, x, y, s, rotulo, preco)`, `M.sacola`, `M.marmita`, `M.coracao`.

Base: `M.rr`, `M.ell`, `M.fs` (pinta + contorna; no estilo com `recorte` ganha a sombra macia), `M.textura(g, tipo, forca)`, `M.txt`, `M.textoAjustado`, `M.quebrar`, `M.F(peso, tamanho)`,
`M.pop`, `M.entra`, `M.ease`, `M.lerp`, `M.onda`, `M.camera(g, cx, cy, zoom, desenha)`, `M.flash(g, t, t0)`,
`M.escurece(g, alfa)`, `M.dinheiro(valor)`, `M.RNG(semente)`, `M.tom(cor, fator)`. Paleta: `M.COR`
(`tinta`, `creme`, `amarelo`, `verde`, `vermelho`, `laranja`, `azul`, `azulEscuro`, `roxo`, `rosa`, `noite`).

## HUD e legenda

Vêm do `SERIE.md` (`hud`, `legenda`) e do `episodio.json` (`dia`, `caixa`, `progresso`, `prazo`).
O tipo de HUD vem do estilo (pílulas ou painéis). Rótulos dos painéis: `hud.rotuloDias` (DIAS RESTANTES),
`hud.rotuloBarra` (VIRADA), `hud.rotuloCaixa` (CONTA); o saldo fica vermelho abaixo de `hud.caixaBaixo` (10).
`hud: (t) => ({...})` no `cenas.js` muda qualquer campo no tempo (caixa contando, barra caindo, `alerta: true`
deixa a barra vermelha e o prazo pulsando). `{ mostrar: false }` esconde.
Legenda: blocos de 3 palavras por fala, a palavra falada em destaque. `legenda: { y, tam, porBloco,
destaque, destaqueFala }` (o estilo já traz os valores; só mude se precisar).

## Sons

`episodio.json` → `"sons": [["pop", "l02+0.15", 0.8], ...]`. Pacote grátis (sintetizado pelo próprio motor):
`pop`, `whoosh`, `ding`, `moedas`, `caixa`, `carimbo`, `flash`, `queda`, `brilho`, `vitoria`, `erro`, `tampa`,
`sacola`, `tique`, `notificacao` (celular vibrando), `impacto` (pancada grave), a `trilha` (alegre, loop de 34 s)
e a `trilha-drama` (tensa, ~46 s). A trilha "padrao" segue o estilo. Som próprio: coloque o arquivo em `Minha Serie/sons/` ou
`<episodio>/sons/` e use o nome. A trilha abaixa sozinha quando alguém fala. Volume final: -14 LUFS.

## Vídeo avulso: bicho, objeto ou lugar desenhado do zero

O motor não está limitado aos personagens e cenários prontos. No `cenas.js`, crie o que o roteiro pede
(resumo de `Exemplos/v01-curiosidade-polvo/cenas.js`):

```js
M.novoCenario('fundo-do-mar', (g, o) => {      // lugar novo: desenhe além da borda se for usar zoom
  ['#7fc8e8', '#4596cc', '#23629a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-400, -400 + i * 800, 1880, 840); });
  M.rr(g, -400, 1640, 1880, 700, 0); M.fs(g, '#e9cf98', 0);   // areia (M.fs pinta no estilo da série)
});
function polvo(g, x, y, s, t) {                 // bicho novo: formas + movimento em função de t
  g.save(); g.translate(x, y + M.onda(t, 0.6, 14)); g.scale(s, s);
  g.beginPath(); g.ellipse(0, -40, 220, 250, 0, 0, Math.PI * 2); M.fs(g, '#ef8fb0', 7);
  g.restore();
}
episodio({ cenas: [cena('l01', (g, t) => {
  M.cenario(g, 'fundo-do-mar'); polvo(g, 540, 1180, 1, t);
  M.manchete(g, 'O POLVO TEM 3 CORAÇÕES', 540, 470, { t, t0: F.l01.t0 + 0.1 });
})] });
```

## Vídeo de referência (`Referencias/<nome>/`)

`node Sistema/motor-2d/scripts/referencia.mjs "<link ou arquivo>" <nome>` (link: precisa do yt-dlp, instalado com
`referencia.mjs baixador` depois do "sim" do aluno). Sai: `video.mp4`, `gancho/` (4 fotos por segundo nos
3 primeiros segundos), `quadros/` (uma a cada 2 s), `folha-gancho.jpg` e `folha.jpg` (grades para olhar de uma
vez), `fala.txt` (frases com tempo, pelo Whisper do motor, em qualquer língua), `dados.json` (`duracao_s`,
`cortes_s`, `plano_medio_s`, `movimento_por_3s`, `quadros_repetidos`, `paleta`, `luz_media`, `saturacao_media`,
`lingua`, `palavras_por_minuto`, `primeira_fala_s`) e um rascunho de `MOLDE.md`. O Claude escreve
`ANALISE.md` e completa o `MOLDE.md` depois de olhar as fotos. `novo-video.mjs ... --molde Referencias/<nome>`
liga o vídeo ao molde; `estilo.mjs novo <id> --de-referencia <nome>` tira as cores da referência.
Copiamos o formato, nunca personagem, marca, arte, falas ou trecho do vídeo do outro criador.
