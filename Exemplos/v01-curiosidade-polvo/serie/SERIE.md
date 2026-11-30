# Curiosidades de Papel (exemplo de canal de vídeos avulsos)

> Exemplo de canal sem série: cada vídeo é uma curiosidade solta, sem HUD, sem placar e sem voto.
> O estilo é um estilo novo, criado por descrição ("papel recortado colorido") com a skill `novo-estilo`,
> e fica em `estilos/papel-recortado.json`.

## O formato
Vídeos avulsos de curiosidade, 10 a 30 s, um fato por vídeo, gancho na primeira frase.

## O estilo
Papel recortado colorido: peças sem contorno forte, sombra macia embaixo de cada peça, textura de papel,
animação em 12 quadros por segundo (cara de stop motion), legenda numa faixa de papel.

## Personagens
Nenhum fixo: cada vídeo desenha o bicho ou o objeto do assunto.

## Configuração do motor (o Claude mantém; não apague)
```json
{
  "configurada": true,
  "formato": "avulso",
  "estilo": "papel-recortado",
  "nome": "Curiosidades de Papel",
  "protagonista": "",
  "cenarios": ["liso"],
  "legenda": { "porBloco": 3 },
  "narrador": { "gratis": "pm_alex", "velocidade": 1.1, "elevenlabs": "" },
  "vozMotor": "gratis",
  "trilha": "padrao",
  "volumeTrilha": 1.0
}
```
