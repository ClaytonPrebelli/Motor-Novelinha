# Fogão da Jé (série de exemplo)

> Esta é a série de verdade que deu origem ao Método, aberta para você estudar.
> A sua série fica em `Minha Serie/SERIE.md`. Use esta como modelo de como preencher.

## A premissa
**30 dias para abrir uma marmitaria começando do zero.** A Jé cozinha muito bem, não tem dinheiro e
tem um filho pequeno. Quem assiste decide o próximo passo dela nos comentários, e cada seguidor,
curtida, salvamento e compartilhamento vira dinheiro no caixa dela.

## Personagens
| Quem | Papel | Arquivo |
|---|---|---|
| Jé | protagonista | `personagens/je.json` |
| Davi | filho, faz a pergunta que o público pensa | `personagens/davi.json` |
| Dona Neide | vizinha invejosa (a vilã) | `personagens/neide.json` |
| Mestre de obras | figurante (o cliente grande) | `personagens/mestre.json` |

## O prazo
30 dias. Um episódio por dia, sempre no mesmo horário (18h30 de Brasília).

## O estilo
**Cartoon chapado** (`"estilo": "chapado"` no bloco do fim): contorno fino, cores chapadas, sombra dura nos
cartões, HUD de pílulas e legenda arredondada. O outro estilo do Método, o **contorno grosso expressivo**, está
no exemplo do Imagenópolis (`Exemplos/ep01-dia1-reencontro`).

## O que este episódio fez de verdade
Estreia da série em 10/11/2026. O EP03 (este exemplo) teve **42.304 visualizações, 4.940 curtidas,
1.166 comentários e 1.448 envios**, e o perfil chegou a **1.523 seguidores** (leitura da API do Instagram
do canal em 14/11/2026, 11h07 de Brasília). Perfil novo, sem anúncio. Isso é o resultado desta série,
não uma promessa para a sua.

## O dinheiro (fictício)
O caixa começa em R$ 0,00. **O dinheiro é de mentira**: é um placar que conta o apoio de quem assiste.
Sempre diga isso na legenda do post.

## Tabela do placar (valendo a partir do Dia 3)
| Ação de quem assiste | Vale no caixa |
|---|---|
| Seguiu o perfil | R$ 1,00 |
| Curtiu | R$ 0,10 |
| Comentou | R$ 0,25 |
| Salvou | R$ 2,50 |
| Compartilhou | R$ 3,00 |

## O voto de cada dia (CTA)
Todo episódio termina com duas saídas para a Jé e a frase "Comenta A ou B".
No Dia 3 foi: **SINAL** (pedir metade adiantado ao mestre de obras) ou **FIADO** (pegar fiado na venda).

## HUD (o placar fixo no alto do vídeo)
`FOGÃO DA JÉ · DIA N DE 30`, pílula verde do caixa, pílula vermelha do prazo e a barra `MARMITARIA N%`.

## Configuração do motor (o Claude mantém; não apague)
```json
{
  "configurada": true,
  "estilo": "chapado",
  "nome": "Fogão da Jé",
  "premissa": "30 dias para abrir uma marmitaria começando do zero",
  "protagonista": "je",
  "totalDias": 30,
  "moeda": "R$",
  "caixaInicial": 0,
  "meta": { "rotulo": "MARMITARIA", "valor": 5000 },
  "placar": [
    { "acao": "seguiu", "rotulo": "SEGUIU", "valor": 1.0 },
    { "acao": "curtiu", "rotulo": "CURTIU", "valor": 0.1 },
    { "acao": "comentou", "rotulo": "COMENTOU", "valor": 0.25 },
    { "acao": "salvou", "rotulo": "SALVOU", "valor": 2.5 },
    { "acao": "compartilhou", "rotulo": "COMPARTILHOU", "valor": 3.0 }
  ],
  "hud": { "nome": "FOGÃO DA JÉ", "rotuloBarra": "MARMITARIA", "mostrarCaixa": true, "mostrarPrazo": true, "mostrarBarra": true },
  "legenda": { "y": 1590, "porBloco": 3 },
  "cta": "COMENTA {A} OU {B}",
  "narrador": { "gratis": "pm_alex", "velocidade": 1.1, "elevenlabs": "k3f7zOv6LF88v78QHCNh" },
  "trilha": "padrao",
  "volumeTrilha": 1.0
}
```
