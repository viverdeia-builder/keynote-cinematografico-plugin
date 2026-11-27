# Anatomia de uma cena · keynote cinematográfico

Este documento disseca uma cena do formato cinematográfico da casa a partir de três cenas de um deck real de produção (pasta `cine/`): `impossivel.html` (cena simples completa, 2 beats), `mudaria.html` (2 beats com geometria de caminhos) e `capa.html` (beat único com `__b` no-op). Todo snippet abaixo cita de qual cena veio. O template mínimo derivado desta anatomia está em `templates/cena-base.html`.

A regra de leitura: entenda o porquê de cada parte antes de mexer nela. Nenhuma dessas decisões é estética gratuita, cada uma resolve um problema de palco.

## 1. O que é uma cena

Uma cena é UM arquivo HTML completo: markup, CSS e JS juntos, sem build, sem import, sem dependência além do Google Fonts. Cada cena conta uma ideia só e expõe uma função global `window.__b(n)` que o orquestrador chama pra avançar os beats (os momentos internos da cena).

## 2. Estrutura de pastas do deck

```
cine/
  index.html          orquestrador: lista de cenas, iframe, navegação, contagem de beats
  capa.html           uma cena por arquivo
  mudaria.html
  impossivel.html
  ...
  assets/             fotos, logos e imagens, referenciadas por caminho relativo
```

Por que assim: as cenas referenciam assets por caminho relativo (`capa.html` usa `assets/fotos/foto-palco.jpg`), então o deck inteiro funciona aberto de `file://`, de um servidor local ou de uma CDN, sem mudar uma linha. Não existe pipeline: deploy é copiar a pasta.

O orquestrador declara cada cena com sua contagem de beats. Excerto (3 das 18 entradas) do `index.html` desse deck:

```js
var SCENES=[
  {src:'capa.html',      beats:1, label:'Nome Sobrenome', mode:'dark'},
  {src:'mudaria.html',   beats:2, label:'a pergunta',     mode:'dark'},
  {src:'impossivel.html',beats:2, label:'cultura',        mode:'dark'},
];
```

A cena não sabe quantos beats o deck acha que ela tem: quem navega é o index. Se a cena ganha um beat novo, atualize os dois lados (o `setBeat` da cena e o `beats:` do `SCENES`).

## 3. O contrato de embed com o orquestrador

O orquestrador carrega cada cena num iframe e conversa com ela por exatamente duas vias: a URL e uma função global. De `index.html`:

```js
function setBeatInScene(b){ try{ frame.contentWindow.__b(b); }catch(e){} }
...
frame.src=SCENES[i].src+'?embed=1';
```

O contrato tem quatro cláusulas:

1. **`window.__b(n)` é obrigatório em toda cena.** É o único ponto de entrada do orquestrador. O `try/catch` do index engole cena quebrada ou ainda carregando, então uma cena sem `__b` não derruba nada, mas também não avança beat.
2. **Cena de beat único define `__b` como no-op.** De `capa.html`: `window.__b=function(){};`. O contrato se mantém uniforme e o orquestrador nunca precisa saber se a cena tem estados internos.
3. **`?embed=1` e `body.embed` marcam o modo embutido.** As cenas do deck já nascem com `<body class="embed">` hardcoded, e o index ainda anexa `?embed=1` na URL. Qualquer um dos dois desliga a interatividade local (seção 9). Pra ensaiar uma cena sozinha no browser, remova a classe `embed` do body.
4. **`body.embed` esconde o chrome da cena.** A assinatura de canto some quando o index já provê a moldura. De `impossivel.html`:

```css
.brand{position:fixed;top:clamp(22px,3.4vh,38px);right:clamp(28px,3.4vw,52px);z-index:5;...}
body.embed .brand{display:none!important}
```

## 4. Cabeça do arquivo

```html
<title>O impossível é execução · VIVER DE IA</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:ital,wght@0,300..800&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
```

(de `impossivel.html`)

O título usa o separador `·`, nunca travessão: é o padrão editorial da casa e vale até na aba do browser. As fontes são Geist (texto) e Geist Mono (rótulos técnicos, eyebrows, legendas), com `preconnect` pra cortar a latência do primeiro paint. Esta é a única dependência externa da cena inteira: se a fonte falhar, o fallback `-apple-system,sans-serif` segura o palco.

## 5. A paleta no :root

```css
:root{ --navy:#0A1F3B; --ice:#9FBEDF; --frost:#CBDCEE; --e:cubic-bezier(.22,1,.36,1); }
```

(de `impossivel.html` e `mudaria.html`; `capa.html` chama a mesma curva de `--spring`, o nome consolidado é `--e`)

Por que vars: a marca troca num lugar só. `--navy` é o fundo, `--ice` é o azul de destaque, `--frost` é o quase branco frio, e `--e` é a curva de easing assinatura das animações de entrada de texto (todo `animation:rise` usa ela). Transições de estado (`.on`) e loops de ambiente (órbitas, ken burns) usam `ease`/`ease-in-out`/`linear` próprios. Uma curva única de entrada em todo o deck é o que faz cenas diferentes parecerem o mesmo filme.

Atenção: as cenas também usam valores rgba literais derivados dessa paleta (fundos, sombras de texto e as cores do canvas). Ao trocar a marca, ajuste esses tons junto com o `:root`. No template, os canais rgb do canvas estão isolados em constantes `DIM` e `LIT` no topo do script pra facilitar isso.

## 6. O palco: reset, fundo, camadas

```css
*{margin:0;padding:0;box-sizing:border-box}
html,body{height:100%;overflow:hidden;font-family:'Geist',-apple-system,sans-serif;color:#fff;
  background:radial-gradient(62% 62% at 50% 46%, rgba(28,56,92,.5), rgba(8,18,33,0) 62%),radial-gradient(120% 120% at 50% 122%, rgba(12,32,58,.5), rgba(6,14,28,0) 60%),linear-gradient(178deg,#0a1c34 0%, #07101f 60%, #060d1a 100%);}
canvas#stage{position:fixed;inset:0;width:100%;height:100%;z-index:1}
.wrap{position:fixed;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 clamp(30px,8vw,140px);pointer-events:none}
```

(de `impossivel.html`)

Os porquês, um por um:

- **Reset universal**: margem default de `h1` ou `body` vazando no telão denuncia página web. Zera tudo e declare cada espaçamento.
- **`height:100%; overflow:hidden`**: cena é palco, não página. Nunca existe scroll. Se o conteúdo não cabe, o conteúdo está errado.
- **Fundo em três gradientes empilhados** (duas radiais mais uma linear sobre navy): dá profundidade de cenário sem nenhuma imagem, ou seja, zero request e zero risco de asset faltando. Cada cena varia levemente a posição das radiais pra iluminar o lado onde o conteúdo vive (compare `impossivel.html`, centrado, com `mudaria.html`, luz a 70% da largura).
- **`canvas#stage` em `z-index:1`, texto em `z-index:4`**: o campo de partículas é cenografia, o texto é o ator. A ordem de camadas garante legibilidade sempre, e os `text-shadow` escuros nos textos reforçam o contraste sobre pontos brilhantes.
- **`pointer-events:none` no `.wrap`**: o texto não pode engolir clique. Standalone, o clique atravessa até o listener global que avança o beat; embutida, quem cuida de input é o orquestrador.
- **Tudo em `clamp()`**: a mesma cena serve notebook de ensaio e telão de LED. `clamp(min, preferido-em-vw, max)` escala tipografia e espaçamento sem media query pra cada tamanho.

## 7. O motor de partículas

O boilerplate é praticamente idêntico em todas as cenas (`capa.html` só omite o `TAU` e guarda o `last` do dt em `frame._l`). De `impossivel.html`:

```js
const cv=document.getElementById('stage'), ctx=cv.getContext('2d');
const DPR=Math.min(window.devicePixelRatio||1,2);
let W=2,H=2; function resize(){ W=cv.width=Math.round(innerWidth*DPR); H=cv.height=Math.round(innerHeight*DPR); }
resize(); addEventListener('resize',resize);
const TAU=Math.PI*2, rnd=(a,b)=>a+Math.random()*(b-a);
```

- **Por que canvas 2D e não WebGL nem lib externa**: a cena precisa ser autossuficiente e rodar de `file://` a CDN. WebGL adiciona shaders, boilerplate de contexto e o risco de contexto perdido, tudo isso pra mover o que aqui são no máximo 1400 pontos (`capa.html` usa `N=1400`), carga que o canvas 2D entrega a 60fps de sobra. Lib externa (three, gsap) significa peso, versionamento e uma CDN que pode falhar no dia da palestra. Zero dependência é uma decisão de confiabilidade de palco, não de purismo.
- **Por que `DPR` com cap em 2**: o canvas é medido em pixels físicos (`innerWidth*DPR`) pra ficar nítido em tela retina. Mas o custo de desenho cresce com o quadrado da resolução, e celulares chegam a DPR 3 ou 4 sem ganho visível num campo de pontos. Cap em 2 dá nitidez de retina pagando no máximo 4x os pixels, nunca 9x ou 16x.
- **`resize()` refaz `W/H`**: atribuir `cv.width` também limpa o canvas, então o frame seguinte redesenha tudo já no tamanho novo. Nada mais precisa saber que a janela mudou porque toda geometria é calculada por frame a partir de `W` e `H`.
- **`TAU` e `rnd(a,b)`**: helpers mínimos. `rnd` alimenta fase (`ph`), velocidade (`sp`) e jitter individuais de cada partícula do array `P`. É essa dessincronização por partícula que faz o campo parecer orgânico: nada pisca em uníssono.

O loop, de `impossivel.html`:

```js
let last=performance.now();
function frame(now){
  const t=now/1000, dt=Math.min(.05,(now-last)/1000); last=now;
  open += (((beat>=1)?1:0)-open)*0.035;
  ctx.clearRect(0,0,W,H);
  /* ...desenho... */
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

- **Por que `dt` clampado em `.05`**: `requestAnimationFrame` congela quando a aba perde o foco. Ao voltar, `now-last` pode valer segundos, e tudo que integra por `dt` daria um salto violento na frente da plateia. Com o clamp, o pior frame do mundo vale 50ms e a cena retoma suave. `mudaria.html` mostra o uso real: os viajantes avançam com `p.t+=p.sp*dt*1.6`.
- **Por que a perseguição exponencial** (`open += (alvo-open)*0.035`): o beat muda de forma instantânea, mas o visual persegue o alvo com easing. É o que garante que nenhuma transição corta seco, mesmo que o apresentador pule beats rápido. `mudaria.html` usa o mesmo padrão com dois perseguidores (`branch` e `dim`) pra animar coisas diferentes em velocidades diferentes.
- **Por que `fillRect` pros pontos**: mais barato que `arc` mais `fill`, e a diferença entre quadrado e círculo é invisível em pontos de 2 a 4 px (`impossivel.html` e `capa.html`, as cenas de grade/nuvem densa, usam `fillRect`). `mudaria.html` usa `arc` em tudo que desenha redondo — o nó da decisão, a ponta da curva e até os 64 viajantes pequenos — porque lá são poucos elementos e o custo não importa; a economia do `fillRect` vale quando são centenas ou milhares de pontos por frame.

## 8. Beats: estado em CSS declarativo, JS só troca classe

De `impossivel.html`:

```js
let beat=0, open=0;
const ctxEl=document.getElementById('ctx');
function setBeat(n){ beat=Math.max(0,Math.min(1,n)); ctxEl.classList.toggle('on', beat>=1); }
window.__b=setBeat;
```

```css
.ctx{...;opacity:0;transition:opacity .8s ease;...}
.ctx.on{opacity:1;transition-delay:.6s}
```

O padrão: `setBeat` clampa o número no intervalo válido da cena e faz duas coisas só. Liga ou desliga classes nos elementos de texto e deixa uma variável alvo pro canvas perseguir. Por que assim:

- **Timing mora no CSS.** Duração, curva e delay ficam declarados onde são fáceis de afinar sem tocar em lógica. O `transition-delay:.6s` do `.on` segura a legenda até a reação do canvas assentar: coreografia entre camadas feita só com CSS.
- **`setBeat` é idempotente e aceita qualquer ordem.** No load da cena o orquestrador chama `__b(bi||0)` — beat 0 quando se avança, o último beat quando se volta de uma cena adiante — e chama qualquer beat intermediário ao navegar. Como o estado é `classList.toggle(condição)` e perseguição de alvo, chegar no mesmo beat duas vezes ou de trás pra frente dá sempre o mesmo resultado. Nunca escreva beat como sequência de efeitos disparados uma vez.
- **Beat 0 não precisa de JS.** A entrada inicial (eyebrow, título) roda por `animation` com delay direto no CSS, disparada pelo load. JS só entra do beat 1 em diante.

Quando vários elementos reagem ao mesmo beat, centralize num `apply()`. De `mudaria.html`:

```js
function apply(){ plSame.classList.toggle('on', beat>=1); plUp.classList.toggle('on', beat>=1); }
function setBeat(n){ beat=Math.max(0,Math.min(1,n)); apply(); }
window.__b=setBeat; apply();
```

O `apply()` chamado uma vez no load garante que o DOM reflete o estado inicial mesmo antes do primeiro `__b`.

Nota: nas três fontes lidas o estado é dirigido por classe `.on` em elementos específicos. Se preferir um seletor global por beat, o mecanismo equivalente é um atributo no body, mas esse padrão não aparece nessas fontes.

## 9. O guard de standalone

Idêntico em `impossivel.html` e `mudaria.html` (aqui de `impossivel.html`); `capa.html` usa o mesmo guard mas sem o listener de clique:

```js
if(!(new URLSearchParams(location.search).has('embed')||document.body.classList.contains('embed'))){
  let x=0; addEventListener('click',()=>{ x=(x+1)%2; setBeat(x); });
  addEventListener('keydown',e=>{ if(e.key.toLowerCase()==='f'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();} });
}
```

Por que: dentro do orquestrador o clique pertence ao index (é a navegação global do deck), então a cena não pode disputar input, e o iframe já chega com `?embed=1` além da classe no body. Fora do orquestrador, o mesmo arquivo vira bancada de ensaio: clique cicla os beats (`(x+1)%2` porque a cena tem 2) e a tecla f alterna fullscreen. Em `capa.html`, que tem beat único, o guard mantém só o atalho de fullscreen.

## 10. Por que cada cena é um HTML standalone

- **Isolamento total.** Um erro de JS numa cena morre dentro do iframe dela. O orquestrador segue vivo (`setBeatInScene` engole a exceção) e as outras cenas nem ficam sabendo. Uma cena quebrada nunca derruba o deck no palco.
- **Testável sozinha.** Abra o arquivo no browser, remova a classe `embed`, ensaie com clique e f. Sem subir o deck inteiro.
- **Edição segura.** Mexer em `impossivel.html` não tem como quebrar `capa.html`. O diff de uma mudança é sempre um arquivo.
- **Portátil.** Sem build e sem dependência, a cena roda de `file://`, de um servidor qualquer ou de CDN. O deploy do deck é copiar a pasta `cine/`.

## 11. Checklist pra criar uma cena nova

1. Copie `templates/cena-base.html` e renomeie pro assunto da cena.
2. Título com `·`, nunca travessão.
3. Uma ideia por cena. Se precisa de duas ideias, são duas cenas.
4. Mapeie os beats: beat 0 é o que entra sozinho no load; cada beat seguinte liga uma classe e move um alvo do canvas.
5. Clampe o `setBeat` no último beat da cena.
6. Registre a cena no `SCENES` do `index.html` com o `beats:` correto.
7. Teste standalone (classe `embed` removida) e depois embutida no orquestrador, beat a beat, em 1920x1080.
