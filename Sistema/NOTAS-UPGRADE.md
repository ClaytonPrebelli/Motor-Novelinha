# Notas do upgrade do Motor-Novelinha

Branch `upgrade-novelinha`. Pacote de origem: `novas skills/` (5 fases). Uma fase por commit.
Este arquivo é o diário: o que foi feito, o que foi confirmado no código e o que ficou pendente.

## Decisões do Clayton

- **01/12/2026, caixa:** um livro-caixa só, com dois tipos de lançamento (`caixinha` e `historia`). O saldo pode subir, mas **só na fala em que o evento acontece**. Nada de somar no começo do episódio.
- **01/12/2026, vozes ElevenLabs:** já tem uma voz separada por personagem, em pt-BR.
  - Narrador: Davi Andrei
  - Cleitinho: Matheus clear
  - Arnaldo: Carlos ressonante
  - Beto: Witalo
  - Falta copiar o **ID** de cada voz no painel (Vozes > três pontinhos > Copy voice ID). O nome não basta para a API.

## F1: bíblia e livro-caixa (concluída em 01/12/2026)

**Criado**
- `Minha Serie/BIBLIA.md`: premissa, personagens, linha do tempo dos 5 dias, fios abertos, piadas recorrentes, proibido, ritmo de bares e regra de atualização.
- `Minha Serie/caixa.json`: 8 lançamentos (4 caixinhas, 4 de história), com `fala` nos lançamentos que aparecem em cena.
- `Sistema/motor-2d/scripts/caixa.mjs`: `saldo`, `abertura`, `extrato`, `validar`, `aplicar`, `novo`.

**Alterado**
- `Sistema/motor-2d/lib/runtime.js`: o HUD aceita `caixaPorFala` (`inicial`, `eventos: [{fala, soma}]`, `animacao` em segundos). Sem esse campo, o comportamento antigo continua igual.
- `Meus Videos/ep02-dia2/episodio.json`, `ep03-dia3`, `ep05-dia5`: ganharam `caixaPorFala` e `caixaAnterior` corrigido.
- `Meus Videos/ep05-dia5/cenas.js`: removido o `hud` manual que somava R$ 500 no começo e a função `caixaNoTempo`. Agora o livro-caixa manda.
- `Meus Videos/ep03-dia3/episodio.json`: abertura passou de R$ 454 para R$ 524, com −R$ 70 do cabo na fala `l03`. O fechamento continua R$ 754.
- `Meus Videos/ep04-dia4/episodio.json`: abertura passou de R$ 754 para R$ 837 (caixinha do Dia 3 já contada).

**Conferido**
- `caixa.mjs validar` passa nos 5 episódios.
- Saldos: Dia 1 R$ 132 · Dia 2 R$ 524 · Dia 3 R$ 837 · Dia 4 R$ 921 · Dia 5 R$ 1.421.
- HUD do Dia 5 medido no navegador: R$ 921 até a fala `l07` (22,18 s), R$ 1.421 no fim. Antes, o cartão do `l02` mostrava R$ 1.421 antes do Beto pagar.
- Cópia de teste em `Meus Videos/_testes/ep05-caixa/` com o cartão do `l02` corrigido (só a caixinha do Dia 4, de R$ 837 para R$ 921). **Ainda não renderizada**: o roteiro falado ainda diz "mil quatrocentos e vinte e um" no `l02`, então a voz precisa ser refeita junto com a F2/F3.

**Pendente da F1**
- Atualizar `.claude/skills/desenho-episodio` e `desenho-votos` para ler `BIBLIA.md` e `caixa.json` (entra junto com a F2).
- Decidir com o Clayton se os episódios 1 a 5 serão re-renderizados com o HUD corrigido. Os MP4 atuais ficam como estão.

## F2: roteiro e ganchos (em andamento)

(A preencher.)

## F3: voz ElevenLabs (pendente)

- Falta a chave `ELEVENLABS_API_KEY` no `.env` (o `.env` já está no `.gitignore`) e os 4 IDs de voz.
- **A CONFIRMAR** no site: plano atual, limite mensal de caracteres, API liberada no plano e licença de uso comercial.
- **A CONFIRMAR** na API: `/with-timestamps` com `eleven_v3`/`eleven_v4`, `speed` aceito, tags entre colchetes no alinhamento e limite por chamada.
- Teste combinado: gerar a mesma fala em v2, v3 e v4 em `Meus Videos/_amostras-de-voz/` e ouvir às cegas.

## F4 e F5: 3D e cenários (não começaram)

- O pacote pede autorização e piloto de 15 s antes de expandir. Nada foi tocado em `Sistema/motor/`.
- O motor 3D existente só tem bichos (`Gamba.tsx`). O estilo `novelinha` ainda não existe.

## Comandos novos

```
node Sistema/motor-2d/scripts/caixa.mjs saldo 5
node Sistema/motor-2d/scripts/caixa.mjs validar
node Sistema/motor-2d/scripts/caixa.mjs aplicar 6
```
