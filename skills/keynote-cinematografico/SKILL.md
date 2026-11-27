---
name: keynote-cinematografico
description: Cria apresentações de palco em formato web cinematográfico 3D (o formato de palco da casa): cenas HTML standalone com motor de partículas em canvas, beats dirigidos por window.__b, orquestrador com transições de câmera 3D e gate de senha opcional. Use SEMPRE que for criar ou revisar apresentação, palestra, keynote, deck pra telão, slides de evento, aula, ou quando alguém citar "cinematográfico", "com partículas" ou "3D". Vale mesmo que a pessoa não peça o formato explicitamente: se é apresentação de palco, este é o padrão da casa. Use TAMBÉM pra construir a narrativa da palestra (promessa, mapa de atos com minutagem, roteiro cena a cena, revisão adversarial) e pra preparar o dia do evento (ensaio cronometrado, retomada após refresh, salto de cena, plano B). Inclui régua de telão, regras de motion sem flash, QA beat a beat em 1920×1080, regras de copy, foto e integridade de números, e deploy em Cloudflare Pages.
---

# Keynote cinematográfico · o formato de palco da casa

Uma apresentação neste formato não é um deck de slides. É um filme interativo em web puro: cada cena é um HTML standalone com um motor de partículas em canvas 2D, avançando por "beats" (micro-momentos dentro da cena), e um orquestrador que carrega as cenas num iframe e faz a câmera viajar em 3D entre elas. Zero build e zero dependência externa: fontes, fotos e logos moram dentro do deck, e ele roda sem internet. Referência viva: `exemplo/` dentro desta skill (uma palestra exemplo fictícia, 26 cenas, com o design aprovado da casa; os números e nomes são inventados, as fotos são lugares marcados para a sua foto). Abra `exemplo/index.html` no navegador (senha `exemplo`) pra ver o padrão rodando antes de começar.

**Antes de desenhar a primeira tela, leia `references/regua-novembro-2026.md`**: são as reprovações mais recentes (troca de tela, identidade navy, foto, ícone, aula com método desenhado, exercício, chamada pra ação). Ela vale por cima de qualquer regra antiga que conflite.

O valor deste formato está nos microdetalhes. Cada regra abaixo existe porque a versão sem ela foi reprovada em uso real. Não pule etapas por parecer perfeccionismo: perfeccionismo é o critério.

## Arquitetura em um minuto

```
deck/
├── index.html          orquestrador: SCENES, iframe ?embed=1, transições 3D, gate
├── cena1.html          cena standalone: canvas + beats via window.__b(n)
├── cena2.html
└── assets/             fotos, logos, favicon (tudo local, nada de CDN de imagem)
```

- Cada cena expõe `window.__b(n)` e liga estados por CSS (`.on`, `body[data-b]`). O JS troca estado; o CSS declara o visual. Isso torna a navegação reversível de graça.
- O orquestrador guarda `SCENES = [{file, beats, label}]` e dirige a cena via `iframe.contentWindow.__b(n)`. Entre cenas, movimento de câmera 3D com campo de partículas. Nunca fade preto, nunca flash branco.
- Standalone, cada cena funciona sozinha (clique avança, tecla f fullscreen) quando não está em embed. Isso permite desenvolver e testar cena a cena.

Todo deck novo começa copiando de `exemplo/`: o condutor `index.html` (duas molduras, câmera 3D, grade, cronômetro, retomada, portaria), `assets/kit.css`, `assets/kit.js` (ícones próprios e marca), `assets/fonts/` e `assets/favicon.svg`. Troque a lista `SCENES`, o título, a chave de posição na sessão e a lista de senhas aceitas. Toda cena nova começa copiando a cena do exemplo mais parecida com o que se quer. Os arquivos de `templates/` são a anatomia mínima antiga (uma moldura, fontes por CDN): servem pra entender o contrato, não pra começar. Não reescreva a anatomia de memória.

## O processo (nesta ordem)

1. **Narrativa antes de pixel.** Promessa em uma frase, mapa de atos com minutagem, roteiro cena a cena, revisão adversarial e decisões do dono. Nenhum arquivo de cena abre antes disso terminar. Método completo em `references/narrativa.md`; regras de número e foto em `references/copy-e-dados.md`.
2. **Skin da marca por cima do formato.** O padrão da casa é o navy Viver de IA do exemplo (skill viver-de-ia-design, com o monograma oficial em vetor). Palestra pra outra marca veste a cor de quem contrata, mas mantém partículas e câmera. Nunca invente paleta, nunca fundo claro com texto claro.
3. **Construa cena a cena.** Anatomia e contrato de embed em `references/anatomia-cena.md`. Motor de partículas e padrões prontos em `references/particulas.md`. Cada beat tem layout PRÓPRIO (a regra da variedade está em `references/telao.md`).
4. **Motion e transições.** Máquina de estados CSS e todos os gotchas em `references/motion-css.md`. Vocabulário de transições de câmera e quando usar cada uma em `references/orquestrador.md`. A transição certa conta a história do corte; escolha pela copy, não por variedade.
5. **QA beat a beat.** Nada está pronto sem a varredura de 1920×1080 e sem OLHAR screenshots das cenas com foto e com número grande. Harness pronto em `references/qa-e-deploy.md`.
6. **Deploy e verificação de produção.** Cloudflare Pages via wrangler, com as pegadinhas de verificação documentadas em `references/qa-e-deploy.md`.
7. **Ensaio cronometrado e preparo de palco.** Rodar de ponta a ponta em voz alta com o cronômetro, comparar com a minutagem do mapa de atos, testar passador e retomada. Procedimento em `references/palco.md`.

## Regras invioláveis (a régua)

Cada uma nasceu de uma reprovação real. A referência indicada explica o porquê e mostra o código.

**Narrativa** (`references/narrativa.md`)
- Nenhum arquivo de cena abre antes de promessa, mapa de atos com minutagem e roteiro cena a cena estarem aprovados pelo dono.
- Toda cena declara MENSAGEM (o que o apresentador FALA) e PROVA (o dado com fonte, ou "nenhuma, é tese"). Se a mensagem é igual ao texto da tela, o slide está roubando a fala.
- Frase dura sempre sobre si mesmo, nunca sobre a plateia. Marco de glória sempre colado ao antídoto, nessa ordem.
- Revisão adversarial antes de qualquer código, e rótulo de número confere: chamar receita reconhecida de bookings derruba mais rápido que não ter o número.

**Telão** (`references/telao.md`)
- Tudo grande. Teto em px de qualquer clamp de tamanho sempre ≥ coeficiente vw × 19.2 (ou vh × 10.8). Teto menor engaja em 1920 e encolhe o deck inteiro no telão.
- Nada relevante abaixo de ~83% da altura: cabeças e púlpito tampam o rodapé.
- Cada beat um layout único. Repetir "coluna esquerda + painel direito" em todas as cenas é o que faz parecer slide.

**Motion** (`references/motion-css.md`)
- Entrada = opacity, clip-path, blur. NUNCA flash de brilho (brightness > 1) nem escurecimento de tela.
- Delay de entrada só na regra do estado ligado, nunca na base (vaza pra saída na navegação reversa).
- Camada full-screen sempre com visibility gate além de opacity.
- Nunca animar transform de elemento que se posiciona por transform. Ancestral com transform prende filhos position:fixed.
- setTimeout de efeito: guardar o beat alvo, re-checar no disparo, clearTimeout no cleanup.

**Partículas** (`references/particulas.md`)
- Véu de fundo sempre discreto (alpha ≤ .15) e apagado atrás de texto (zonas de exclusão). Denso = poluição = reprovado.
- PRNG determinístico em float (Park-Miller). Math.imul estoura negativo e fura o array.
- Count-up com guard geracional e cancelamento ao sair do beat.

**Fotos e copy** (`references/copy-e-dados.md`)
- Foto de gente nunca em recorte letterbox. Proporção medida no BROWSER (rotação EXIF engana as ferramentas de linha de comando).
- Sem travessão em lugar nenhum (títulos usam ·), zero exclamação, zero hype. Termos-chave presos com `.nw`.
- Só número real com fonte citável. Estimativa é marcada no próprio slide. Revalidar tudo na véspera e na manhã do evento.

**QA** (`references/qa-e-deploy.md`)
- Nunca declarar pronto sem: varredura beat a beat em 1920×1080, zero erro de console, e screenshots OLHADOS das cenas com foto.
- Ao renumerar beats, grep em TODAS as comparações `beat===` e `data-nb=`. Uma esquecida deixa a tela vazia.

**Palco** (`references/palco.md`)
- Recarregar no meio da palestra volta pro ponto exato, nunca pro começo. A retomada é parte do formato, não extra.
- Toda cena alcançável em um clique pela grade (tecla `g`), com rótulo que serve na hora do aperto.
- Cronômetro nasce desligado: ele vive dentro da tela projetada, então é ferramenta de ensaio, não de palco.
- Ensaio é em voz alta e cronometrado, contra a minutagem do mapa de atos. Ler mentalmente anda o dobro da velocidade da fala e destrói a medição.

## Mapa de referências

| Arquivo | Quando ler |
|---|---|
| `references/regua-novembro-2026.md` | PRIMEIRO, junto com a narrativa: as reprovações mais recentes |
| `exemplo/` | o deck aprovado mais recente: ponto de partida de todo deck e de toda cena |
| `references/narrativa.md` | antes de qualquer decisão visual |
| `references/anatomia-cena.md` | antes de criar a primeira cena de um deck |
| `references/orquestrador.md` | ao montar o index, escolher transições, publicar |
| `references/particulas.md` | ao desenhar qualquer efeito de canvas |
| `references/motion-css.md` | ao animar entradas, saídas e estados |
| `references/telao.md` | ao definir tipografia, layout e tamanhos |
| `references/copy-e-dados.md` | ao escrever copy e ao colocar números e fotos |
| `references/qa-e-deploy.md` | antes de dizer "pronto" e ao publicar |
| `references/palco.md` | no ensaio e no dia do evento |
| `templates/cena-base.html` | anatomia mínima de cena (referência, não ponto de partida) |
| `templates/orquestrador.html` | anatomia mínima do condutor antigo (referência, não ponto de partida) |

## O que este formato NÃO é

- Não é PPTX nem deck editorial de leitura. Para esses, use a skill da marca ou o fluxo de pptx.
- Não é página de produto. É palco: uma pessoa apresentando, plateia a metros de distância, um clique por ideia.
- Não é lugar de dado inventado. Se o número não tem fonte viva, ele não sobe ao palco.
