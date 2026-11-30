# Bicho novo no motor (para o Claude)

O aluno pediu um bicho que ainda não existe em `Sistema/motor/src/estilos/bicho/`. Você modela o bicho e o cenário em código (Three.js dentro do Remotion), do mesmo jeito que a traíra e o gambá foram feitos. Conte com 30 a 90 minutos de trabalho seu. Avise o aluno antes, em uma frase, e mostre prévias no caminho.

## Os moldes que já existem

| Arquivo | O que ensina |
|---|---|
| `modelos/Gamba.tsx` + `quintal.tsx` | Quadrúpede com pelo (`pelo.tsx`), corpo e patas por `loft` (`forma.ts`), poses por props (andar, tombar, boca aberta, filhotes), cenário de fim de tarde |
| `modelos/Traira.tsx` + `agua.tsx` | Peixe, água, lodo, bote com tremor de câmera, raio X |
| `modelos/Jumento.tsx`, `modelos/Veado.tsx` | Quadrúpedes simples: cavalo, cabra, jumento, veado, filhote, lobo |
| `index.tsx` | Lista `BICHOS`, a função `Cena3D` (qual cenário cada bicho usa) e o fundo de cada cena (`fundoCena`) |

## Passo a passo

1. **Escolha o molde mais parecido** (mamífero de pelo: Gamba; peixe: Traira; casco: Jumento) e leia o arquivo inteiro antes de escrever.
2. **Modelo:** crie `modelos/<Nome>.tsx` copiando a estrutura do molde. As partes do corpo que o roteiro cita (dente, glândula, pata, chifre) precisam existir e ter pose própria, porque cada fato vira uma cena.
3. **Cenário e ações:** crie `<cenario>.tsx` (copie `quintal.tsx` ou `agua.tsx`). Cada `acao` do `video.json` vira um caso nesse arquivo: posição do bicho, pose e câmera.
4. **Registre:** acrescente o nome em `BICHOS`, o `if (nome === "<nome>")` em `Cena3D` e o fundo em `fundoCena` (`index.tsx`).
5. **Confira o código:** `npx tsc --noEmit` dentro de `Sistema/motor/`.
6. **Prévia rápida:** `node Sistema/motor/scripts/quadros.mjs <tema> 15 120 300` tira fotos de quadros soltos em segundos. Abra e confira antes de mostrar ao aluno. Depois a prévia completa (`previa.mjs`).

## Regras que já custaram retrabalho

- **Câmera mais longe do que parece.** No vertical, a 2,7 m com fov 32 a largura visível é só ~0,9 m. A primeira prévia da traíra saiu com tudo cortado.
- **Câmera com propósito:** aproximação lenta (push-in) ou parada. Nada de girar em volta do bicho sem motivo.
- **Luz de dia ou fim de tarde clara.** Noite só se o aluno pedir.
- **Contraste do bicho com o fundo:** bicho escuro pede fundo claro (céu, terra clara, grama amarelada) e luz forte nas costas; bicho claro, o contrário. Evite moitas, cercas e objetos escuros logo atrás do bicho.
- **Proporção:** perna comprida demais vira "perna de pau"; mandíbula aberta mais comprida que a cabeça vira "sorriso de jacaré". Compare com foto do bicho de verdade.
- **Mancha sorteada na cor do pelo vira pinta de onça.** Prefira variação suave na raiz do pelo.
- **Bicho fino deitado parece galho** (cobra, minhoca): pescoço erguido em S, corpo mais grosso.
- **Raio X:** corpo com ~50% de opacidade e brilho azulado fraco; com 28% ele some.
- **Evento no tempo da palavra:** use `"quadros": { "bote": 13 }` na cena para o bote, o pum ou a mordida caírem no quadro em que a palavra é falada.
- **A espécie tem que ser a certa** e o fato, verdadeiro. Se o aluno pedir "piranha", modele uma piranha, não um peixe genérico.
