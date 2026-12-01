# F3: Voz com ElevenLabs integrada e automática

## Situação hoje (lida em `voz.mjs` e nos `EPISODIO.md`)

- `voz.mjs` já tem o modo `--motor elevenlabs`. Ele chama `POST /v1/text-to-speech/{voice_id}/with-timestamps` com `model_id: eleven_multilingual_v2` fixo e usa o alinhamento de caracteres devolvido para marcar cada palavra (tempo exato).
- Mas todos os `personagens/*.json` têm `"elevenlabs": ""`, o narrador também, e `SERIE.md` usa `"vozMotor": "gratis"`. Na prática o Clayton:
  1. grava cada voz no site da ElevenLabs e baixa o MP3;
  2. coloca em `audio/voz.mp3`;
  3. acelera 5 a 8% (`atempo`);
  4. roda `voz.mjs --so-tempos`, e o Whisper só encontra parte das palavras (141 de 158 no Dia 5, 205 de 234 no Dia 3, 234 de 254 no Dia 4);
  5. levanta o volume do Cleitinho na mão (`"ganhos": 1.35`).
- O Clayton já tem **uma voz separada para cada personagem** na ElevenLabs. Os IDs só precisam entrar no projeto.

## Objetivo

Um comando gera a voz do episódio inteiro, fala por fala, com tempo exato de palavra, volume equilibrado e sem passo manual. O Clayton continua podendo usar a voz grátis (Kokoro) ou o fluxo manual como alternativa.

## 1. Configuração por personagem

Em `Minha Serie/personagens/<id>.json`, campo `voz`:

```json
"voz": {
  "gratis": "pm_santa",
  "elevenlabs": "<ID DA VOZ NA ELEVENLABS>",
  "modelo": "eleven_v3",
  "estabilidade": 0.4,
  "estilo": 0.5,
  "velocidade": 1.0,
  "ganhoDb": 0
}
```

- Peça os IDs ao Clayton (painel da ElevenLabs > Vozes > copiar ID), um por personagem e um para o narrador (`SERIE.md > narrador.elevenlabs`).
- `modelo` por personagem sobrescreve `SERIE.md > elevenlabs.modelo`, que sobrescreve o padrão do motor.
- A API key vai em `.env` (`ELEVENLABS_API_KEY=...`). O `.env` precisa estar no `.gitignore`. **Nunca** escreva a chave em arquivo versionado nem a mostre no chat.

## 2. Modelo: testar antes de trocar

O código fixa `eleven_multilingual_v2`. A página de modelos da ElevenLabs lista hoje também `eleven_v3`, `eleven_v4` e `eleven_v4_turbo`, com tags de emoção no texto (os exemplos em português da própria ElevenLabs usam tags em inglês, como `[whispers]`).

**A CONFIRMAR antes de adotar** (a documentação consultada não diz):
- se o endpoint `/with-timestamps` funciona com `eleven_v3` / `eleven_v4`;
- se `voice_settings.speed` funciona em cada modelo e qual a faixa;
- se as tags entre colchetes aparecem no alinhamento de caracteres (e portanto precisam ser removidas das palavras da legenda);
- limite de caracteres por chamada de cada modelo (a página lista 5.000 para v3 e 100.000 para v4; isso não é problema para falas curtas, mas registre).

Procedimento: gerar a **mesma fala curta** (`l01` do Dia 5) em v2, v3 e v4 para o mesmo personagem, guardar os 3 MP3 em `Meus Videos/_amostras-de-voz/` e pedir ao Clayton que ouça às cegas. Também conferir em cada um se o alinhamento veio. Registre em `Sistema/NOTAS-UPGRADE.md` e só então escolha o padrão.

## 3. Tags de direção nas falas

No `roteiro.txt`, aceite tags de direção entre colchetes, na frente ou no meio da fala:

```
cleitinho: [nervoso] Se o playback falhar, ninguém ouve o violão.
arnaldo: [seco] Quero você no meu bar já no sábado.
```

- O `voz.mjs` envia as tags à ElevenLabs quando o modelo suporta; com modelo que não suporta ou com a voz grátis, **remove** as tags antes de gerar.
- A legenda (`legenda.js`) e `palavrasDe()` em `comum.mjs` **nunca** mostram nem contam as tags.
- Mantenha um glossário em `Meu Canal/direcao-de-voz.md` (nervoso, seco, rindo, sussurrando, gritando, cansado, debochado), com a tag em inglês equivalente que funcionou nos testes.
- Para voz de personagem sem suporte a tags, a direção vem de `estabilidade` e `estilo` por fala em `episodio.json > falas`.

## 4. Gerar fala por fala, com cache e estimativa

O `voz.mjs` já guarda uma fala por arquivo com assinatura (texto + voz + velocidade). Mantenha e acrescente:

- `--estimar`: conta caracteres do que seria enviado e **não chama a API**. Mostra o total e quanto falta no plano, se a API informar.
- `--teste l03`: gera só essa fala, para o Clayton ouvir antes de gastar o resto.
- A assinatura passa a incluir `modelo`, `estabilidade`, `estilo`, `tags`, para não reaproveitar cache errado.
- Antes de qualquer chamada, mostre o número de caracteres e peça confirmação quando passar de 2.000 (créditos são limitados no plano grátis).

## 5. Plano grátis: o que é preciso checar

O Clayton falou em "ElevenLabs grátis". **A CONFIRMAR no site da ElevenLabs** (não verificado aqui): o limite mensal de caracteres do plano grátis, se a API está liberada nele e **se o plano grátis permite uso comercial** ou exige atribuição. O canal hoje não vende nada, mas é público e pode ser monetizado. Mostre ao Clayton o que a página de preços e os termos dizem e anote a conclusão em `Sistema/NOTAS-UPGRADE.md`.

Enquanto isso, ofereça um **modo manual assistido** para gastar menos e continuar de graça:

- `voz.mjs <ep> --exportar-texto` gera `audio/para-gravar.md`: uma seção por personagem com as falas dele (já com tags), na ordem, e o nome da voz a escolher.
- O Clayton gera no site e salva os arquivos como `l01.mp3`, `l02.mp3`... numa pasta.
- `voz.mjs <ep> --importar-pasta <pasta>` copia para `audio/falas/`, corta silêncio de ponta e **roda o Whisper em cada fala curta** (muito mais preciso que rodar no episódio inteiro) para marcar as palavras.

## 6. Tempo de palavra

- Via API com timestamps: use o alinhamento de caracteres (já implementado).
- Sem timestamps (modelo que não devolve, ou fala importada): Whisper **por fala**, não pelo episódio inteiro. Corrigir o caso atual: ele erra números e gírias; para esses, case por posição entre palavras vizinhas (a lógica já existe em `--so-tempos`).
- Regravar `falas.json` e `palavras.json` no mesmo formato de hoje.

## 7. Volume e ritmo: acabar com os remendos

- **Normalização por fala:** depois de gerar ou importar, medir o volume de cada fala e igualar (ex.: `loudnorm` do ffmpeg por arquivo, ou RMS) antes de juntar. O Cleitinho deixa de precisar de `ganhos: 1.35`. Mantenha `ganhos` em `episodio.json` como ajuste fino opcional.
- **Velocidade:** parar de usar `atempo` depois de gravar. Preferir `velocidade` da própria API (se confirmada) ou escrever o ritmo no texto. Se `atempo` for necessário, limite a 1,05 e avise no `EPISODIO.md`.
- Pausa entre falas: o padrão é 0,08 s. Permita `pausas` por fala (já existe) e sugira pausas de 0,2 a 0,35 s antes de punchline.

## 8. Fala-para-fala (opcional, A CONFIRMAR)

A ElevenLabs tem o recurso "Voice Changer" (fala para fala): o Clayton grava a fala atuando e o serviço converte para a voz do personagem, mantendo ritmo e emoção. Para humor, o tempo de comédia do Clayton costuma render mais que texto. Implemente como modo opcional:

- `voz.mjs <ep> --gravacoes <pasta>`: cada arquivo `l07.m4a` é enviado ao endpoint de speech-to-speech com o `voice_id` do personagem daquela fala.
- Sem alinhamento vindo da API: usar Whisper por fala (item 6).
- Confirme o nome do endpoint, o `model_id` aceito e o formato de saída na documentação antes de codar.

## 9. Arquitetura (para poder trocar de serviço depois)

Separe o `voz.mjs` em provedores, para o Clayton testar outros serviços sem reescrever tudo:

```
Sistema/motor-2d/scripts/voz.mjs               # orquestra: lê roteiro, cache, junta, grava falas.json
Sistema/motor-2d/scripts/voz-provedores/
  kokoro.mjs        # grátis, local (já existe como código no voz.mjs)
  elevenlabs.mjs    # API com timestamps
  manual.mjs        # importar pasta, Whisper por fala
  fala-para-fala.mjs
```

Interface de cada provedor: `gerar(fala, cfg, destino) -> { arquivo, alinhamento? }`. O orquestrador não sabe qual é.

## 10. Compatibilidade e testes

- A saída (`audio/voz.mp3`, `falas.json`, `palavras.json`) tem que continuar no mesmo formato, para o `render.mjs`, o `mixar.mjs` e o futuro motor 3D lerem sem mudar.
- Teste de ponta a ponta com o Dia 5: gerar a voz em `Meus Videos/_testes/ep05-dia5/`, comparar duração e número de palavras com o original, e rodar a prévia da legenda.
- Rode o fluxo manual atual (`--so-tempos`) e confirme que continua funcionando.

## Critérios de aceite

- Com `ELEVENLABS_API_KEY` e os IDs preenchidos, `node Sistema/motor-2d/scripts/voz.mjs _testes/ep05-dia5 --motor elevenlabs --estimar` mostra o custo; sem `--estimar`, gera o episódio todo.
- 100% das palavras com tempo (via alinhamento da API ou Whisper por fala).
- Nenhuma tag aparece na legenda.
- Volume entre personagens equilibrado sem `ganhos`.
- Amostras v2 x v3 x v4 ouvidas pelo Clayton e a escolha registrada.
