---
name: desenho-voz
description: Gera a voz do episódio (grátis com Kokoro no PC do aluno, ElevenLabs com a chave dele no .env, ou a gravação do próprio aluno) e marca o tempo de cada palavra para a legenda e a boca dos personagens. Use quando o aluno disser "gera a voz", "quero ouvir as vozes", "muda a voz da vilã", "vou usar ElevenLabs" ou "gravei minha voz".
---

# Gerar a voz

Cada fala do `roteiro.txt` vira um arquivo em `audio/falas/`. O motor junta tudo em `audio/voz.mp3`,
grava `audio/falas.json` (início e fim de cada fala) e `audio/palavras.json` (tempo de cada palavra).
Mudou uma fala? Rodar de novo refaz só as falas que mudaram.

## Voz grátis (padrão)
`node Sistema/motor-2d/scripts/voz.mjs <ep>`
- Vozes: `pm_alex`, `pm_santa`, `pf_dora`, escolhidas em `SERIE.md` (narrador) e em `personagens/<id>.json` (voz).
  `tom` muda a altura (criança 1.3, idosa 0.9). `velocidade` padrão 1.1.
- Os tempos das palavras saem do Whisper (instalado pelo preparar). Sem ele, o motor estima pelo ritmo e avisa.
- Ouvir antes de escolher: `node Sistema/motor-2d/scripts/voz.mjs amostras`.

## ElevenLabs (opcional, pago pelo aluno)
1. O aluno cria a conta e a chave no site da ElevenLabs. **Ele mesmo** cria o arquivo `.env` na pasta do
   Método com a linha `ELEVENLABS_API_KEY=...` (você pode criar o arquivo vazio e abrir para ele colar).
   Nunca peça a chave no chat e nunca escreva a chave em outro arquivo.
2. Ids das vozes em `voz.elevenlabs` (personagens) e `narrador.elevenlabs` (SERIE.md). Com `"vozMotor": "elevenlabs"` no SERIE.md, o motor já usa a ElevenLabs sem o `--motor`.
   O `tom` e a `velocidade` do personagem são da voz grátis e não valem na ElevenLabs (ajuste opcional: `voz.elevenlabsTom`, `voz.elevenlabsVelocidade`).
3. Avise o custo antes: a ElevenLabs cobra por caractere (o script mostra quantos enviou).
4. `node Sistema/motor-2d/scripts/voz.mjs <ep> --motor elevenlabs` (tempos exatos, vindos da própria ElevenLabs).

## A própria voz do aluno
Ele grava o roteiro inteiro no celular, de uma vez, e coloca em `audio/voz.mp3` do episódio.
`node Sistema/motor-2d/scripts/voz.mjs <ep> --so-tempos` marca os tempos (Whisper, ou estimativa).

## Conferir
- A saída mostra duração, palavras por minuto e o método dos tempos. Duração ideal: 35 a 55 s.
- Palavra lida errado (sigla, nome): escreva como se fala no roteiro e rode `--refazer l03`.
- Ritmo de uma fala: `episodio.json`, `"falas": {"l01": {"velocidade": 1.2}}`.
- Pausa maior antes de uma fala: `"pausas": {"l07": 0.2}`.
