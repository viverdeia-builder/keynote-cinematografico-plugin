# Régua de telão: tipografia, escala e layout

O deck vai ser projetado num telão de evento, visto a metros de distância, muitas vezes em 1920×1080 ou maior. Toda decisão de tamanho parte disso, não do monitor de quem desenvolve. As regras abaixo vieram de três cobranças reais do dono do deck sobre "texto pequeno" e de uma causa raiz sistêmica descoberta depois.

## A regra do teto de clamp (causa raiz real)

`clamp(min, Xvw, MAXpx)` só cresce até o teto. Se o teto foi calibrado olhando um monitor de 1280 ou 1440, ele ENGAJA em 1920 e trava o crescimento: o telão renderiza tudo menor do que o design pedia, com sobra de tela vazia. Foi exatamente isso que fez um deck inteiro parecer pequeno em produção.

Regra permanente, para props de tamanho (font-size, width, height, max-width, min-height):

```
teto px ≥ coeficiente vw × 19.2      (1920 / 100)
teto px ≥ coeficiente vh × 10.8      (1080 / 100)
```

Exemplo: `font-size:clamp(28px, 2.9vw, 56px)` está ERRADO (2.9 × 19.2 = 55.7, o teto trava em 1920 e mata qualquer tela maior). Escreva `clamp(28px, 2.9vw, 72px)` ou suba o coeficiente. O mesmo vale para `min(Xvw, Ypx)` em larguras.

Offsets de posição (top, left, margens de respiro) NÃO seguem essa regra; esses podem capar.

## Ramp tipográfico de palco

Valores de partida que funcionaram em produção (ajuste fino por cena, nunca abaixo disso):

- h1 de cena: `clamp(42px, 4.6vw, 89px)` ou maior. Cartelas centrais chegam a 5.6vw.
- Corpo de leitura: `clamp(19px, 1.85vw, 36px)`. Nunca corpo abaixo de ~17px de mínimo.
- Eyebrow/labels mono: `clamp(13px, 1.15vw, 23px)`, letter-spacing largo (.26em em eyebrows).
- Números de palco (contadores, cifras): 60px+, o número hero da cena pode passar de 100px.
- Janelas, cards e fotos protagonistas: 44 a 56vw. Preencher a tela; sobra de vazio lê como slide inacabado.

Colunas de texto ao lado de visual grande: 30 a 36vw de largura, h1 na faixa 3 a 3.7vw. Se o título não couber numa linha, quebre em lockup de duas linhas com `<br>` deliberado (nunca deixar a quebra natural criar órfã).

## Zona segura vertical

Nada relevante abaixo de ~83% da altura da tela. Em evento real, cabeças da plateia e púlpito tampam o rodapé. Todo card, legenda e rodapé de conteúdo ≤ 83%; o ideal é ≤ 75% para o que precisa ser lido. Medir sempre `bottom / innerHeight` no QA (harness em `qa-e-deploy.md`).

Atenção ao medir em preview pequeno (720p): os mínimos px inflam e a leitura engana. A régua de aprovação é 1920×1080.

## A regra da variedade (por que parece filme e não slide)

Cada beat tem um layout PRÓPRIO. Repetir o template "coluna esquerda + painel direito" em cena após cena foi reprovado com a frase "ainda está no estilo de slide". Vocabulário de layouts que funcionou:

- cartela central (título gigante centrado, com ou sem chips em fluxo)
- full-bleed de foto com mask de gradiente fundindo no fundo
- split texto + janela/foto protagonista (variando o lado; espelhar de vez em quando)
- esteira/pipeline de ponta a ponta horizontal
- constelação (hub central + satélites orbitando com linhas de luz)
- grid central de cards (3×2, 76vw)
- número de palco (uma cifra gigante que é o slide inteiro)
- mapa de pontos (clusters phyllotaxis com rótulos)

Regra prática: dois beats consecutivos nunca usam o mesmo layout; a mesma cena não repete um layout mais de duas vezes.

## Fotos em telão

- Foto de gente é protagonista: 28 a 48vw, inteira, nunca em faixa letterbox (recorte extremo decapita rosto e foi motivo de bronca real).
- `object-fit:cover` só quando a razão do frame ≈ razão natural da foto. Medir `naturalWidth/naturalHeight` NO BROWSER: rotação EXIF faz ferramenta de linha de comando (sips) reportar paisagem para foto que renderiza retrato.
- Depois de posicionar, OLHAR a foto renderizada em screenshot 1920. Medir retângulo não substitui olhar.
