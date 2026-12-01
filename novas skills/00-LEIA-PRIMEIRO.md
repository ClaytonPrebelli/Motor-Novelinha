# Pacote de upgrade do Motor-Novelinha: LEIA PRIMEIRO

Para: o Claude que roda dentro do repositório Motor-Novelinha.
De: Clayton Prebelli (dono do canal "Perrengues do Cleitinho"). Análise feita em 01/12/2026.

## Missão

Melhorar o motor sem perder a história. Cinco frentes, na ordem abaixo:

| Fase | O quê | Arquivo |
|---|---|---|
| F1 | Continuidade: bíblia da série e livro-caixa | `01-BIBLIA-E-CAIXA.md` |
| F2 | Roteiro e ganchos: regras e verificador | `02-ROTEIRO-E-GANCHOS.md` |
| F3 | Voz: ElevenLabs integrada e automática | `03-VOZ-ELEVENLABS.md` |
| F4 | Bonequinho 3D com mais movimento (piloto de 15 s primeiro) | `04-PERSONAGEM-3D.md` |
| F5 | Cenários e câmera melhores | `05-CENARIOS-E-CAMERA.md` |

F1 e F2 são baratas e valem para qualquer visual. F3 resolve o trabalho manual de hoje. F4 e F5 só começam depois que o Clayton aprovar o piloto.

## Regras de trabalho

1. **Autorização.** O `CLAUDE.md` (regra 5) exige o "sim" do Clayton para mexer em `Sistema/`. Peça uma vez, no começo, listando as pastas que serão tocadas. Depois siga fase por fase.
2. **Branch e commits.** Crie a branch `upgrade-novelinha`. Um commit por fase, mensagem em português. Nunca apague nem reescreva `Meus Videos/`, `Exemplos/`, `Minha Serie/`, `Aulas/` ou `.claude/`. Cópias de teste vão para `Meus Videos/_testes/`.
3. **Aprovações.** Mantenha as 3 paradas do método (roteiro, visual, vídeo final). Cada fase termina mostrando o resultado ao Clayton e esperando o "ok".
4. **Leia antes de mexer.** `CLAUDE.md`, `Sistema/motor-2d/MOTOR.md`, `Minha Serie/SERIE.md`, `Meu Canal/voz.md`, e os scripts `Sistema/motor-2d/scripts/voz.mjs`, `comum.mjs`, `mixar.mjs`, `render.mjs`, mais `Sistema/motor/src/nucleo/*` e `Sistema/motor/src/estilos/*`. Este pacote foi escrito lendo `voz.mjs`, `MOTOR.md` e o motor 3D por cima. **Não foram lidos** `mixar.mjs`, `render.mjs`, `runtime.js` nem `personagem.js` por inteiro: confirme neles o que for dito aqui.
5. **Marcação A CONFIRMAR.** Tudo que estiver assim é afirmação que não foi verificada (documentação de terceiros, comportamento de API). Teste com 1 exemplo pequeno e registre o resultado em `Sistema/NOTAS-UPGRADE.md`.
6. **Determinismo.** O render precisa continuar determinístico: nada de `Math.random()` nem relógio. Use sementes (`M.RNG` no 2D, `aleatorio()` em `nucleo/anim.ts` no 3D).
7. **Compatibilidade.** Os episódios 1 a 5 e os `Exemplos/` têm que continuar renderizando com o motor 2D atual. O que for novo entra como opção, não como troca forçada.
8. **Texto público** (roteiro, legenda, post): sem travessão, sem clichê de IA, frases curtas e faladas (regra 8 do `CLAUDE.md`).
9. **Máquina do Clayton.** Notebook Dell Vostro 15 (P75F), Intel UHD 620, 8 GB de RAM compartilhada, Windows. Qualquer coisa 3D precisa ter prévia leve e o tempo de render medido (veja `04`).

## Decisões que o Clayton precisa tomar (pergunte no início, uma de cada vez)

1. **Caixa.** Hoje o "caixa" mistura caixinha fictícia do público com dinheiro da história (cachê, cabo, dívida). Separar em dois placares ou manter um só com livro-caixa explicando cada lançamento? (Recomendado: um livro-caixa com os dois tipos de lançamento. Veja `01`.)
2. **Dias 1 a 5.** Refazer os 5 episódios no visual novo, ou manter como estão e começar o novo visual no Dia 6? (Recomendado: manter os 5 e usar o Dia 5 refeito apenas como piloto de teste.)
3. **Referência de visual 3D.** Pedir ao Clayton 2 ou 3 exemplos (links ou prints) de personagem 3D que ele acha "suave e simples", para o piloto acertar o estilo.
4. **ElevenLabs.** Qual plano ele tem hoje, e se o canal é monetizado ou vende algo (importa para a licença de uso da voz). Veja `03`.
5. **Ritmo.** Quantos episódios por semana ele consegue aprovar. Isso define se vale automatizar mais.

## Definição de pronto de cada fase

- Funciona num episódio de teste de ponta a ponta.
- Os 5 episódios antigos continuam renderizando (ou há aviso claro do que mudou).
- `Sistema/NOTAS-UPGRADE.md` anotado: o que foi feito, o que foi confirmado, o que ficou pendente.
- `CLAUDE.md` e as skills tocadas em `.claude/skills/` atualizados (por exemplo `desenho-episodio` e `desenho-voz` passam a ler a bíblia e o livro-caixa).
