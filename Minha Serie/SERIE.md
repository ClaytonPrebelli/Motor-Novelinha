# Perrengues do Cleitinho

## O formato
**Série interativa** (`"formato": "serie"`). HUD com placar, voto A ou B no fim de cada episódio e
caixa que acumula ao longo dos 30 dias. Dá para misturar um vídeo avulso de vez em quando, se o
`episodio.json` disser o formato.

## A premissa
**30 dias para tocar em 10 bares.** Cleitinho já toca em poucos bares fiéis, cerca de 2 shows por mês,
com violão, guitarra e playback. O cachê de agora é R$ 300 por show e a ideia é subir. Ele quer fechar
10 bares em 30 dias. Quem assiste decide o próximo passo nos comentários, e cada interação entra como
caixinha fictícia no caixa. Os custos de equipamento também aparecem: corda, cabo, pedal, conserto do
playback e gasolina. Nenhum número é promessa de renda.

## O estilo
**Cartoon chapado, variante do Cleitinho** (`"estilo": "chapado-cleitinho"` no bloco do fim): contorno
fino, cores chapadas, sombra dura nos cartões, HUD de pílulas e legenda arredondada. É o chapado do
Método com o rosto um pouco mais largo, mais quadrado, e o cabelo mais curto. O outro estilo do Método,
o contorno grosso expressivo, fica em `Exemplos/ep01-dia1-reencontro`.
O cenário `sala` representa o salão do bar; `loja` é a loja de equipamento.

## Personagens
| Quem | Papel | Arquivo |
|---|---|---|
| Cleitinho | protagonista; canta com violão ou guitarra e playback, já tem 2 shows por mês | `personagens/cleitinho.json` |
| Seu Beto | dono do bar da esquina, irmão do Arnaldo; quer sábado fixo sem exclusividade e escondeu o aluguel atrasado | `personagens/beto.json` |
| Seu Arnaldo | dono de outro bar, irmão do Beto, dono do imóvel do bar dele; quer exclusividade e oferece perdoar o aluguel | `personagens/arnaldo.json` |
| Cliente, vendedor de equipamento | coadjuvantes que mudam conforme o episódio | criados quando o episódio pedir |

O narrador fica fora da câmera e faz a pergunta A ou B. Não há vilão fixo: o conflito vem do perrengue,
do cachê e do equipamento. IDs de personagens: `cleitinho`, `beto`, `arnaldo`. O ID antigo
`dono-do-bar` virou `beto`.

## O prazo
30 dias. Um episódio por dia, sempre no mesmo horário (18h30 de Brasília).

## O dinheiro (fictício)
O caixa do desafio começa em **R$ 0,00**, mesmo com os 2 shows que ele já tem. Cada show entra por
**R$ 300** por enquanto. As caixinhas são **de mentira**: são o placar do apoio de quem assiste no
enredo, não um pedido de dinheiro real. É só engajamento com a série. Sempre diga isso na legenda do post.

## Tabela do placar (caixinhas fictícias)
| Ação de quem assiste | Vale no caixa |
|---|---|
| Seguiu o perfil | R$ 5,00 |
| Curtiu | R$ 1,00 |
| Comentou | R$ 2,00 |
| Salvou | R$ 5,00 |
| Compartilhou | R$ 10,00 |

## O voto de cada dia (CTA)
Todo episódio termina com duas saídas e a frase **"Comenta A ou B"**. O assunto muda conforme o
episódio: aceitar ou negociar o cachê, comprar ou guardar, bar da praça ou bar da avenida. Sempre são
duas saídas com risco.

## HUD (o placar fixo no alto do vídeo)
Chapado: `CLEITINHO · DIA N DE 30`, pílula verde `CAIXA R$ ...`, pílula vermelha `FALTAM N DIAS` e a
barra `BARES N%` (de 0 a 10).

## Configuração do motor (o Claude mantém; não apague)
```json
{
  "configurada": true,
  "formato": "serie",
  "estilo": "chapado-cleitinho",
  "nome": "Perrengues do Cleitinho",
  "premissa": "30 dias para tocar em 10 bares",
  "protagonista": "cleitinho",
  "totalDias": 30,
  "moeda": "R$",
  "caixaInicial": 0,
  "meta": { "rotulo": "BARES", "valor": 10 },
  "placar": [
    { "acao": "seguiu", "rotulo": "SEGUIU", "valor": 5.0 },
    { "acao": "curtiu", "rotulo": "CURTIU", "valor": 1.0 },
    { "acao": "comentou", "rotulo": "COMENTOU", "valor": 2.0 },
    { "acao": "salvou", "rotulo": "SALVOU", "valor": 5.0 },
    { "acao": "compartilhou", "rotulo": "COMPARTILHOU", "valor": 10.0 }
  ],
  "hud": { "nome": "CLEITINHO", "rotuloBarra": "BARES", "rotuloCaixa": "CAIXA", "rotuloDias": "DIA N DE 30", "mostrarCaixa": true, "mostrarPrazo": true, "mostrarBarra": true },
  "legenda": { "y": 1590, "porBloco": 3 },
  "cta": "COMENTA {A} OU {B}",
  "cenarios": ["sala", "rua", "quarto", "loja"],
  "narrador": { "gratis": "pm_alex", "velocidade": 1.1, "elevenlabs": "" },
  "vozMotor": "gratis",
  "trilha": "padrao",
  "volumeTrilha": 1.0
}
```
