---
name: desenho-personagem
description: Cria ou muda um personagem da série (Minha Serie/personagens/<id>.json) no estilo da série (cartoon chapado ou contorno grosso expressivo) e mostra o look para aprovação (parada 2). Use quando o aluno pedir "cria um personagem", "muda a roupa", "deixa ela de óculos", "quero ver como ficou" ou depois da nova-serie.
---

# Criar um personagem

Referência de todos os campos: `Sistema/motor-2d/MOTOR.md` (seção Personagens).
Exemplos prontos: `Exemplos/ep03-dia3-vizinha/serie/personagens/` (Jé, Davi, Dona Neide, mestre de obras;
estilo chapado) e `Exemplos/ep01-dia1-reencontro/serie/personagens/` (Renato com as variantes `arrumado` e
`trampo`, Sofia, Patrícia, Henrique; estilo contorno).
O mesmo JSON serve a todos os estilos (os 2 do Método e os novos de `Minha Serie/estilos/`): quem muda contorno,
rosto, proporção da cabeça, sobrancelha, mão e textura é o `"estilo"` do SERIE.md.

## Passo a passo

1. Pergunte só o que importa, com sugestões: nome; adulto ou criança; tom de pele; cabelo (estilo e cor);
   um acessório que vira marca (faixa, boné, laço, óculos, avental com inicial); cor principal da roupa;
   gente ou bicho (orelhas de gato, urso, cachorro, coelho).
2. Escreva `Minha Serie/personagens/<id>.json` (id curto, minúsculo, sem acento: `tonho`, `dona-rosa`).
   Dicas de traço: protagonista com uma cor forte só dele (camisa) e um acessório amarelo ou vermelho
   da paleta; vilão com roupa escura ou roxa e óculos; criança com `corpo: crianca`.
   No estilo contorno, o rosto conta a história: `olheira: true` (cansado, largado), barba `cheia`
   (desgrenhada) ou `rente`, `roupa.manchas` e `roupa.numero` (camiseta velha), `bermuda` e chinelo
   (`sapato.tipo: chinelo`), e o rico de `blazer`, óculos `escuro` e `relogio`.
   Personagem que muda ao longo da série (antes e depois, uniforme): use `variantes` no JSON
   (ver `renato.json`) e, na cena, `variante: 'arrumado'`.
3. Voz grátis: `pm_alex` (homem), `pm_santa` (homem grave), `pf_dora` (mulher). Para diferenciar
   personagens com a mesma voz, use `tom` (criança 1.25 a 1.35; idosa 0.88 a 0.92). Ouvir as vozes:
   `node Sistema/motor-2d/scripts/voz.mjs amostras` (gera em `Minha Serie/amostras-de-voz`).
   ElevenLabs: o aluno escolhe a voz no site e passa o id; vai em `voz.elevenlabs`.
4. Gere o look: `node Sistema/motor-2d/scripts/look.mjs` (ou `--personagem <id>`).
   Abra `Minha Serie/look.png` com Read. Confira: rosto visível, acessório não cobre os olhos, cores
   diferentes entre personagens, contraste com os cenários. Conserte o que estiver feio antes de mostrar.
5. **Parada de aprovação (look)**: mostre a imagem e pergunte "aprovado ou quer mudar algo?".
   Ajuste e gere de novo até aprovar.
6. Se for o protagonista, confira `"protagonista": "<id>"` no bloco json do `SERIE.md`.
