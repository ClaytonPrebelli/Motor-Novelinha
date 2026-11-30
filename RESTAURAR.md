# RESTAURAR O MOTOR EM UM COMPUTADOR NOVO

## O que o aluno faz

1. Clone o repositório:

   `git clone https://github.com/ClaytonPrebelli/Motor-Novelinha.git`

2. Abra a pasta clonada no OpenCode, Claude Code ou outra IA que leia pastas.

3. Escreva exatamente: **leia o arquivo**

## O que a IA faz

Com prioridade sobre qualquer outra skill, leia nesta ordem: `AGENTS.md`, `CLAUDE.md` e este arquivo. Depois rode, da raiz da pasta:

1. `powershell -NoProfile -ExecutionPolicy Bypass -File Sistema/ferramentas/verificar.ps1`
2. `powershell -NoProfile -ExecutionPolicy Bypass -File Sistema/ferramentas/preparar.ps1`
3. `powershell -NoProfile -ExecutionPolicy Bypass -File Sistema/ferramentas/preparar-desenho.ps1`
4. Rode o `verificar.ps1` de novo. Só prossiga quando disser `tudo pronto para fazer videos`.

O `preparar.ps1` pode demorar de 10 a 30 minutos e precisa de internet e uns 6 GB livres. Ele baixa e reinstala:

- Node.js portátil em `Sistema/node/`
- Bibliotecas do motor em `Sistema/motor/node_modules/` e `Sistema/motor-2d/node_modules/`
- Navegador de render em `Sistema/navegador/`
- Modelo de reconhecimento de voz em `Sistema/motor/whisper.cpp/`
- Python, Kokoro e modelo da voz grátis em `Sistema/voz/`

Pode aparecer uma janela do Windows pedindo permissão para instalar o Microsoft Visual C++. O aluno deve clicar em **Sim**. Se algo falhar, siga a skill `consertar` e rode o `preparar.ps1` de novo antes de qualquer outra coisa.

## O que já vem no clone

Tudo que é histórico e não deve ser baixado de novo:

- `Meus Videos/`: roteiros, `episodio.json`, `EPISODIO.md`, votos, métricas, falas, áudios definitivos, vídeos finais, folhas de contato e capas.
- `Minha Serie/`: `SERIE.md`, personagens e estilos.
- `Meu Canal/`: regras, voz e moldes.
- `Exemplos/`, `Aulas/`, `Referencias/`: moldes e aulas.
- `.claude/skills/`: todas as skills do motor.
- `Sistema/`: scripts, documentação e os sons usados pelo motor.

Não apague nada disso. Os arquivos em `Sistema/node/`, `Sistema/navegador/`, `node_modules/`, modelos e caches são apenas reinstaláveis; o `preparar.ps1` os recria.

## Segredos

`.env` não entra no repositório. Se o aluno usar ElevenLabs ou Instagram no computador novo, ele mesmo cria o `.env` lá. Nunca peça chave, token ou senha no chat.

## Continuidade da série

A série `Perrengues do Cleitinho` está no Dia 4: vídeo final e capa prontos, legenda pronta, nada publicado. O próximo passo é contar os votos e as métricas do Dia 4 quando o aluno colar os comentários. Comece por `Minha Serie/SERIE.md` e `Meus Videos/ep04-dia4/EPISODIO.md`.
