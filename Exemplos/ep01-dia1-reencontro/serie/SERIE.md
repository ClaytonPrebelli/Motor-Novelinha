# Imagenópolis (série de exemplo, estilo "contorno grosso expressivo")

> Esta é a segunda série de verdade que deu origem ao Método, aberta para você estudar.
> A sua série fica em `Minha Serie/SERIE.md`. Use esta como modelo quando escolher o estilo **contorno**.

## A premissa
**30 dias até o reencontro.** Trocado por um cara rico e afastado da filha, o Renato tem 30 dias para
mudar de aparência e de vida antes da festa de 12 anos da Sofia. Quem assiste decide o próximo passo
nos comentários, e cada ação vira dinheiro na conta dele.

## Personagens
| Quem | Papel | Arquivo |
|---|---|---|
| Renato | protagonista (tem as variantes `arrumado` e `trampo`) | `personagens/renato.json` |
| Sofia | filha, a razão da virada | `personagens/sofia.json` |
| Patrícia | ex-mulher, aumenta a pressão | `personagens/patricia.json` |
| Henrique | o rico (contraste) | `personagens/henrique.json` |

## O estilo
**Contorno grosso expressivo**: contorno escuro grosso, rosto muito expressivo (sobrancelha, olheira,
barba, suor), whip pan com borrão nas trocas, zoom e ponto de foco com círculo tracejado, legenda grande
condensada branca com destaque amarelo (narrador) e azul (personagens), tela final dividida em duas
metades coloridas e o HUD de painéis.

## O que este episódio fez de verdade
Estreia da série em 13/11/2026. O EP01 (este exemplo) teve **85.810 visualizações, 5.948 curtidas,
2.281 comentários e 1.409 salvamentos**, e o perfil chegou a **1.556 seguidores** (leitura da API do
Instagram do canal em 14/11/2026, 11h08 de Brasília). Perfil novo, sem anúncio. Isso é o resultado desta
série, não uma promessa para a sua.

## O prazo
30 dias. Um episódio por dia, sempre no mesmo horário (sugestão do Método: 18h30 de Brasília).

## O dinheiro (fictício)
A conta começa em R$ 4,50. **O dinheiro é de mentira**: "dinheiro fictício, história interativa".
Diga isso na bio e na legenda de todo post.

## Tabela do placar
| Ação de quem assiste | Vale na conta |
|---|---|
| Salvou | R$ 4,00 (destaque) |
| Compartilhou | R$ 3,00 (destaque) |
| Seguiu o perfil | R$ 2,00 |
| Curtiu | R$ 1,50 |
| Comentou | R$ 1,00 |

Aprendizado do canal: essa tabela é alta e inflou a conta já no Dia 1. Na sua série, comece com valores
menores (a tabela padrão do molde).

## O voto de cada dia (CTA)
Uma palavra: "Comenta uma palavra, porque a maioria decide amanhã." No Dia 1 foi **BARBA** ou **TRAMPO**.

## HUD (o placar fixo no alto do vídeo)
`DIAS RESTANTES 30`, barra `VIRADA 0%` e saldo `CONTA R$ 4,50`.

## Configuração do motor (o Claude mantém; não apague)
```json
{
  "configurada": true,
  "estilo": "contorno",
  "nome": "Imagenópolis",
  "premissa": "30 dias até o reencontro com a filha",
  "protagonista": "renato",
  "totalDias": 30,
  "moeda": "R$",
  "caixaInicial": 4.5,
  "meta": { "rotulo": "VIRADA", "valor": 5000 },
  "placar": [
    { "acao": "salvou", "rotulo": "SALVAR", "valor": 4.0 },
    { "acao": "compartilhou", "rotulo": "COMPARTILHAR", "valor": 3.0 },
    { "acao": "seguiu", "rotulo": "SEGUIDOR", "valor": 2.0 },
    { "acao": "curtiu", "rotulo": "CURTIDA", "valor": 1.5 },
    { "acao": "comentou", "rotulo": "COMENTÁRIO", "valor": 1.0 }
  ],
  "hud": { "nome": "IMAGENÓPOLIS", "rotuloDias": "DIAS RESTANTES", "rotuloBarra": "VIRADA", "rotuloCaixa": "CONTA", "mostrarCaixa": true, "mostrarPrazo": true, "mostrarBarra": true },
  "legenda": { "porBloco": 3 },
  "cta": "COMENTA: {A} OU {B}",
  "cenarios": ["kitnet", "mansao", "barbearia", "cidade", "banheiro"],
  "narrador": { "gratis": "pm_alex", "velocidade": 1.1, "elevenlabs": "k3f7zOv6LF88v78QHCNh" },
  "trilha": "padrao",
  "volumeTrilha": 1.0
}
```
