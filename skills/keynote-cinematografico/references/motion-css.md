# Motion e máquina de estados CSS

Destilado das cenas de um keynote real de produção: `cine/historia.html`, `cine/negocio.html` e `cine/nivel2.html`. Cada regra existe porque um bug real aconteceu ou porque o dono do deck reprovou o efeito alternativo. Entenda o porquê antes de aplicar.

---

## a) A máquina de estados: JS troca estado, CSS declara o resto

Cada cena é uma sequência de beats. O JS faz UMA coisa: gravar o beat atual no DOM, via classe `.on` ou atributo `body[data-*]`. Todo o visual (o que entra, o que sai, com que delay, com que easing) é declarado em CSS a partir desse estado.

De `historia.html` (o `apply()` inteiro de estado visual):

```js
function apply(){
  document.body.dataset.hb=beat;
  chs.forEach(c=> c.classList.toggle('on', +c.dataset.b===beat));
  ovs.forEach(o=> o.classList.toggle('on', +o.dataset.b===beat));
  rail.forEach((d,k)=> d.classList.toggle('on', k<=beat));
  ...
}
```

De `negocio.html` (estado no atributo do body, CSS seleciona por beat):

```css
body[data-nb="7"] .cat{opacity:1;transform:none;transition:opacity .6s ease .25s,transform .7s var(--e) .25s}
body[data-nb="8"] .cat2{opacity:1;transform:none;transition:opacity .6s ease .25s,transform .7s var(--e) .25s}
```

De `nivel2.html` (a forma mínima):

```js
function apply(){
  secs.forEach(s=> s.classList.toggle('on', +s.dataset.b===beat));
  steps.forEach((s,k)=> s.classList.toggle('on', k<=beat));
}
function setBeat(n){ beat=Math.max(0,Math.min(6,n)); apply(); }
```

Por que assim: navegação pra trás sai de graça. Se o beat 7 vira beat 6, o CSS que dependia de `data-nb="7"` simplesmente deixa de aplicar e o elemento volta ao estado base com a transição base. Não existe código de "desfazer animação". Se o JS animasse imperativo (WAAPI, timers encadeados), cada volta exigiria escrever a animação reversa à mão e sincronizar estado, e é exatamente aí que apresentação ao vivo quebra quando o operador clica pra trás.

Use classe `.on` quando o estado é por elemento (um capítulo ativo por vez) — em `negocio.html` a torre (`.blk`) e as placas (`.pl`) recebem `.on` pelo JS. Use `body[data-*]` quando vários elementos espalhados reagem ao mesmo beat com regras diferentes: odômetro, painéis do catálogo, fantasmas, rótulos dos clusters e anotações de `negocio.html` reagem todos a `data-nb`.

---

## b) REGRA: transition-delay de entrada só na regra do estado ligado

O delay de entrada mora na regra `.on` (ou `body[data-*] ...`). A regra base declara a transição SEM delay.

De `historia.html` (beat 0, legenda dos chips):

```css
.ovcap0{...;opacity:0;transition:opacity .5s ease}
.ch[data-b="0"].on .ovcap0{opacity:1;transition-delay:1.9s}
```

De `negocio.html` (placas laterais):

```css
.pl{...;opacity:0;transform:translateY(14px);transition:opacity .45s ease,transform .55s var(--e)}
.pl.on{opacity:1;transform:none;transition:opacity .55s ease .3s,transform .65s var(--e) .3s}
```

Por que: `transition` (incluindo o delay) é lida do estado de DESTINO. Na entrada, o destino é a regra `.on`, então o delay da regra `.on` vale. Na saída (navegação reversa), o destino é a regra base. Se o delay estiver na base, ele vaza pra saída: o elemento fica parado 1.9s antes de começar a sumir, sobrepondo o beat anterior. Bug real. Com o delay só na regra ligada, a saída é imediata e a entrada continua coreografada.

Nuance real das fontes: quando o elemento vive dentro de uma camada que sai INTEIRA por fade (os `.sec` de `nivel2.html`, os overlays `.ov` de `historia.html`), as cenas declaram o delay na regra base mesmo — `.fadec` (`.15s`), `.smain .mono2` (`.35s`), os reveals de clip-path (`.1s` a `.8s`). O vazamento na saída fica mascarado pelo fade do pai, que já escondeu tudo. A regra é obrigatória quando o elemento entra e sai DENTRO de uma camada que continua visível (chips, legendas, rótulos de cluster): aí delay na base vira o bug descrito acima.

O stagger de listas segue a mesma disciplina: delays por `nth-child` apenas dentro do seletor de estado. De `negocio.html`:

```css
.clab{...;opacity:0;transition:opacity .5s ease,transform .6s var(--e)}
body[data-nb="11"] .clab{opacity:1;transform:translate(-50%,0)}
body[data-nb="11"] .clab:nth-child(1){transition-delay:.5s}
body[data-nb="11"] .clab:nth-child(2){transition-delay:.75s}
...
body[data-nb="12"] .clab{opacity:0;transform:translate(-50%,0)}
```

No beat 12 os rótulos somem todos juntos e sem espera, porque as regras de delay pertencem ao seletor `data-nb="11"` e pararam de aplicar.

---

## c) Camada de tela inteira: visibility gate além de opacity

Camada `position:fixed;inset:0` que representa um "ato" ganha `visibility` junto com `opacity`, e a transição inclui `visibility 0s .6s` no estado desligado. Em `negocio.html` todas as camadas de ato fazem isso (`.tzone` e `.comp` com o delay coreografado; `.dock`, `.prova`, `.clabs` e `.heroes` com gate simples). Exceção real: os `.sec` de `nivel2.html` ficam só com `opacity` + `pointer-events:none` — conteúdo leve, sem filtro pesado empilhado. O gate é o padrão seguro; dispensá-lo é decisão consciente de custo.

De `negocio.html` (a zona da torre e a cartela do compromisso):

```css
.tzone{position:fixed;inset:0;z-index:4;opacity:0;visibility:hidden;
  transition:opacity .6s ease,visibility 0s .6s;pointer-events:none}
body[data-nb="1"] .tzone, ... ,body[data-nb="9"] .tzone{
  opacity:1;visibility:visible;transition:opacity .6s ease,visibility 0s}

.comp{position:fixed;inset:0;z-index:4;opacity:0;visibility:hidden;
  transition:opacity .6s ease,visibility 0s .6s;pointer-events:none}
body[data-nb="10"] .comp{visibility:visible;transition:opacity .6s ease,visibility 0s}
```

Como ler os tempos: na saída, `visibility 0s .6s` segura a camada visível durante os .6s do fade de opacity e só então corta pra `hidden`. Na entrada, a regra ligada troca pra `visibility 0s` (sem delay), então a camada existe imediatamente e o fade de opacity roda por cima.

Por que: `opacity:0` sozinho deixa a camada fantasma sobreposta. Ela continua renderizada e empilhada sobre o ato atual: filtros, sombras e blends dela seguem pesando no paint, e qualquer descuido com `pointer-events` faz ela engolir cliques de uma camada que "não existe". O gate de `visibility` tira a camada do jogo de verdade quando o fade termina, sem matar a transição (visibility é transicionável por delay, display não é).

---

## d) `.fadec`: entrada só-opacity pra elementos posicionados por transform

Elemento centralizado com `transform:translateY(-50%)` (ou com perspective/rotate no transform) nunca recebe uma classe genérica de entrada que anima transform (como `.rise`). O caminho mais simples é `.fadec`, que só toca opacity.

De `nivel2.html`:

```css
.fadec{opacity:0;transition:opacity .75s ease .15s}
.sec.on .fadec{opacity:1}

.split .win{position:absolute;right:clamp(30px,3.4vw,70px);top:47%;transform:translateY(-50%);width:min(56vw,1060px)}
.browser{position:absolute;right:clamp(34px,3.6vw,76px);top:48%;transform:translateY(-50%) perspective(1500px) rotateY(-5deg);...}
```

O contraste é a classe `.rise`, da mesma cena, que anima transform e por isso só serve pra elementos cujo layout não depende de transform:

```css
.rise{opacity:0;transform:translateY(18px);transition:opacity .6s ease,transform .7s var(--e)}
.sec.on .rise{opacity:1;transform:none}
```

Por que: `transform` não compõe entre regras, a última declaração vence inteira. Se a classe de entrada declara `transform:none` (ou `translateY(18px)`) num elemento que dependia de `translateY(-50%)` pra se centralizar, a centralização morre junto. Bug real: o dashboard de dados entrou com classe de rise e apareceu colado na borda de baixo, porque o `translateY(-50%)` foi sobrescrito pelo `transform:none` do estado ligado. Regra prática: nunca deixe uma regra de estado declarar transform parcial (ou `transform:none`) em elemento cujo layout depende de transform. As fontes usam dois caminhos seguros: (1) animar só opacity (`.fadec`) ou clip-path; (2) redeclarar o transform COMPLETO nos dois estados — o `.snode` de `nivel2.html` anima `translate(-50%,-50%) translateY(12px)` → `translate(-50%,-50%)`, e `.clab`/`.dock` de `negocio.html` fazem o mesmo. O caminho 2 exige repetir a pilha inteira em TODA regra que tocar transform; esquecer um pedaço reproduz o bug.

---

## e) Ancestral com transform prende `position:fixed`: centralize por flex

Um ancestral com `transform` (também `filter` ou `will-change:transform`) vira containing block dos descendentes `position:fixed`. O filho "fixed" passa a se posicionar em relação ao ancestral, não ao viewport. Isso aconteceu duas vezes em `historia.html` durante a construção: cartelas que deviam ocupar a tela ficavam presas dentro da coluna.

A solução aplicada: o container que envolve os capítulos centraliza por flex, sem nenhum transform, e os capítulos que precisam de tela cheia escapam com `position:fixed` livremente.

De `historia.html`:

```css
.left{position:fixed;left:clamp(40px,5.5vw,100px);top:0;bottom:0;
  display:flex;flex-direction:column;justify-content:center;
  padding-bottom:8vh;width:min(44vw,845px);z-index:4;pointer-events:none}

.ch[data-b="0"]{position:fixed;left:0;right:0;top:30%;margin:auto;width:min(1229px,64vw);text-align:center;transform:none}
.ch[data-b="0"].on{transform:none}
```

Repare em dois cuidados: a centralização vertical de `.left` é `justify-content:center`, não `top:50%` + `translateY(-50%)`. E toda variante `.ch[data-b="N"]` que vira `position:fixed` zera o transform nos DOIS estados (`transform:none` na regra base do beat e na regra `.on`), porque a classe base `.ch` carrega `transform:translateY(16px)` de animação e ela deslocaria a cartela fixa.

Por que a regra existe: o comportamento é da spec CSS e não tem workaround. Ou o ancestral fica limpo de transform, ou o fixed não é fixed. Centralizar por flex custa zero e não cria containing block.

---

## f) REGRA DE ENTRADA: opacity, clip-path e blur. Nunca brightness como flash

Os três canais de entrada permitidos, todos presentes nas cenas:

1. `opacity` (fade puro ou com translate curto em elemento sem transform de layout);
2. `clip-path` (reveals de superfície: íris, cortina, moldura);
3. `filter:blur(...)` indo pra `filter:none` (foco de palavra, texto que "revela").

De `historia.html` (blur de palavra):

```css
.ch[data-b="0"] h1 .w{display:inline-block;opacity:0;filter:blur(5px);transition:opacity .5s ease,filter .55s ease}
.ch[data-b="0"].on h1 .w1{opacity:1;filter:none;transition-delay:.3s}
```

PROIBIDO: `filter:brightness(>1)` como flash de entrada (elemento que entra "estourado" de luz e assenta). O dono do deck reprovou flashes. Nenhuma cena usa. O brilho de destaque nas fontes é `text-shadow`/`drop-shadow` estático, o sheen do item (h), e no máximo o varrido lento de gradiente do `.shine` de `historia.html` (background-position animado no texto, 5.5s em loop) — nunca um pico animado de brightness.

Exceção que não é exceção: `brightness(0) invert(1)` em `negocio.html` recolore logos pra branco. É filtro estático de cor, não animação de luz. Permitido.

---

## g) Reveals canônicos

Três reveals com nome, todos por clip-path ou blur, sempre com a forma fechada na regra base e a forma aberta na regra ligada.

Íris (círculo que abre do centro). De `historia.html`, beat 2, foto de destaque:

```css
.ov-foto .ph{...;clip-path:circle(0% at 50% 50%);transition:clip-path .8s var(--e) .1s}
.ov-foto.on .ph{clip-path:circle(72% at 50% 50%)}
```

Emerge (inset que abre de baixo pra cima, a imagem "sobe da areia"). De `historia.html`, beat 1:

```css
.ov-b2c .ph{...;clip-path:inset(100% 0 0 0);transition:clip-path .7s var(--e) .25s}
.ov-b2c.on .ph{clip-path:inset(0 0 0 0)}
```

A variante invertida (cortina que desce, revela de cima) usa o mesmo mecanismo com o inset no outro lado, e aceita `round` pra preservar o raio da moldura durante o reveal. De `historia.html`, o recorte de imprensa:

```css
.press{...;clip-path:inset(0 0 100% 0 round 14px);transition:clip-path .75s var(--e) .25s}
.ov-soc.on .press{clip-path:inset(0 0 0 0 round 14px)}
```

Palavra a palavra (blur + stagger manual). De `historia.html`, a promessa do beat 5:

```css
.promise .w{display:inline-block;opacity:0;filter:blur(8px);transition:opacity .5s ease,filter .5s ease}
.ch[data-b="5"].on .promise .w:nth-child(1){opacity:1;filter:none;transition-delay:.75s}
.ch[data-b="5"].on .promise .w:nth-child(2){opacity:1;filter:none;transition-delay:.89s}
/* ...passo de ~.14s por palavra */
```

Cada palavra é um `<span class="w">` no HTML. O stagger é escrito à mão por `nth-child`, na regra ligada (regra b). Passos observados nas cenas: .08s a .14s pra palavras (.08s no h1 do beat 6, .12s nos chips, .14s na promessa), .06s a .35s pra cards e rótulos (.06s nas sessões do CRM de `nivel2.html`, .17s nos planos e .35s nas anotações dos heroes de `negocio.html`).

---

## h) Sheen de vidro: `::after` com gradiente a 115deg

Toda superfície de vidro (browser, janela, bloco da torre) ganha um reflexo diagonal estático via pseudo-elemento, por cima do conteúdo e sem capturar eventos.

De `nivel2.html` (o mesmo padrão está em `historia.html` no `.browser::after`; em `negocio.html`, `.blk .f::after` e `.blade .f::after` usam a faixa em 42% a 58%, sem `z-index`/`pointer-events` porque o bloco não tem conteúdo empilhado):

```css
.win::after,.browser::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:9;
  background:linear-gradient(115deg,transparent 40%,rgba(231,240,252,.055) 50%,transparent 60%)}
```

Por que: o sheen dá materialidade de vidro com custo zero de animação. A faixa clara é estreita (40% a 60%) e fraquíssima (alpha .055 a .12 dependendo da superfície). `z-index:9` garante que fica por cima do conteúdo interno da janela; `pointer-events:none` garante que não bloqueia nada.

---

## i) Corte com lâmina dentro de cena (cutTo6 de historia.html)

A transição do beat 5 pro 6 não é um fade: uma lâmina de luz corta a frase da promessa ao meio e as metades caem. Anatomia:

1. Clones em metades com clip-path polygon caindo. O elemento real é clonado duas vezes; cada clone recebe um polígono que mostra só a metade de cima ou a de baixo (o corte é diagonal, 44% de um lado e 56% do outro), e uma animação de queda com rotação e blur:

```css
.half{position:fixed;z-index:5;pointer-events:none;will-change:transform,opacity}
.half-top{clip-path:polygon(0 0,100% 0,100% 44%,0 56%);animation:fallTop 1.15s cubic-bezier(.5,0,.75,.2) .42s forwards}
.half-bot{clip-path:polygon(0 56%,100% 44%,100% 100%,0 100%);animation:fallBot 1.3s cubic-bezier(.5,0,.75,.2) .42s forwards}
@keyframes fallTop{30%{transform:translateY(-2.4vh) rotate(-.9deg);opacity:1}100%{transform:translateY(-8vh) rotate(-2.6deg);opacity:0;filter:blur(1.5px)}}
```

No JS, os clones são medidos por `getBoundingClientRect()` do original, o original vira `visibility:hidden` (não display:none, pra não colapsar layout), e os clones ganham os estilos de palavra já resolvidos:

```js
const mk=(cls)=>{ const d=document.createElement('div'); d.className='half '+cls;
  d.style.left=rect.left+'px'; d.style.top=rect.top+'px'; d.style.width=rect.width+'px'; d.style.height=rect.height+'px';
  const c=pr.cloneNode(true); c.removeAttribute('id');
  c.querySelectorAll('.w').forEach(w=>{w.style.opacity='1';w.style.filter='none';w.style.transition='none';});
  d.appendChild(c); document.body.appendChild(d); return d; };
```

2. O véu de partículas se parte: as partículas do canvas acima do corte sobem, as de baixo descem, sincronizadas com a queda das metades:

```js
cutT3=setTimeout(()=>{ if(!(cutting||beat===6)) return;
  for(const p of P){ if(p.y<0) p.ty-=.35; else p.ty+=.35; } glowK=.3; }, 420);
```

3. Disciplina de setTimeout. Todo timer de efeito segue três regras, porque clique rápido durante o efeito corrompe o estado se você pular qualquer uma:

- Guardar o beat alvo (ou a flag de efeito) no momento do agendamento.
- Re-checar no disparo: o callback só age se o estado ainda é o esperado (`if(beat!==forBeat) return;` ou `if(!(cutting||beat===6)) return;`).
- clearTimeout no cleanup: a função que interrompe o efeito limpa os timers guardados em variável e remove os nós temporários. (Em `historia.html` sobram uns setTimeout anônimos que não são limpos — mas ou re-checam o beat no disparo, ou só repetem remoções já feitas, que são no-op. Timer que faz efeito destrutivo SEM re-checar precisa estar em variável e ser limpo.)

De `historia.html`:

```js
function cleanupCut(){
  clearTimeout(cutT3);
  document.querySelectorAll('#blade,.half').forEach(e=>e.remove());
  const pr=document.getElementById('promise'); if(pr) pr.style.visibility='';
  clearTimeout(cutT); SPARKS.length=0; cutting=false;
}
function setBeat(n){
  const tgt=Math.max(0,Math.min(9,n));
  if(cutting){ if(tgt===6) return; cleanupCut(); beat=tgt; apply(); return; }
  if(beat===5 && tgt===6){ cutTo6(); return; }
  clearTimeout(cutT);
  beat=tgt; apply();
}
```

O mesmo padrão de guardar-e-rechecar aparece em `negocio.html` no pouso dos blocos da torre:

```js
function land(i){ const b=blks[i]; b.classList.add('set');
  clearTimeout(landT); const forBeat=i+1;
  landT=setTimeout(()=>{ if(beat!==forBeat) return;
    ...spawnDust(...); sw.classList.add('shk'); }, 600);
}
```

E o `cutTo6` inteiro roda dentro de `try/catch` com fallback que pula direto pro beat 6 (`catch(e){ cutting=false; beat=6; apply(); }`): se o efeito falhar por qualquer motivo no palco, a apresentação segue.

---

## j) A régua de clamp pra telão

Todo `clamp(min, Xvw, maxpx)` de TIPOGRAFIA obedece: teto em px maior ou igual a X vezes 19.2. Pra coeficiente em vh, teto maior ou igual a X vezes 10.8. Tamanhos de foto e janela seguem a régua na quase totalidade; já offsets de borda (`left:clamp(40px,5.5vw,100px)`), sidebars internas de browser e a largura da torre (`--bw:clamp(190px,16.5vw,258px)`) saturam ANTES de propósito — margem e moldura não precisam crescer junto com o telão. A régua é inegociável onde saturar cedo significa texto pequeno.

A conta: em 1920x1080, `1vw = 19.2px` e `1vh = 10.8px`. Se o teto for menor que `coeficiente x 19.2`, o clamp já engajou o teto ANTES de chegar em 1920, e num telão maior que full HD tudo para de crescer e parece encolhido em relação à tela. Causa raiz real de texto pequeno no telão.

Exemplos reais de `historia.html`, todos passando na régua:

```css
.ch h1{font-size:clamp(38px,4.3vw,83px)}        /* 4.3 x 19.2 = 82.56 <= 83 */
.promise{font-size:clamp(44px,5.6vw,108px)}      /* 5.6 x 19.2 = 107.5 <= 108 */
.dt{font-size:clamp(15px,1.35vw,26px)}           /* 1.35 x 19.2 = 25.9 <= 26 */
.chs{min-height:clamp(300px,44vh,476px)}         /* 44 x 10.8 = 475.2 <= 476 (régua vh) */
```

Na prática os tetos de fonte das cenas são o coeficiente vezes 19.2 arredondado pra cima: o clamp só satura exatamente no full HD ou depois dele. Ao escrever um clamp novo, faça a conta antes de fechar o valor.

---

## k) `.nw`: quebra de linha contextual em termos-chave

Classe utilitária de um só par propriedade-valor, usada pra proibir quebra dentro de termos que não podem partir no meio (nome de marca, valor monetário, expressão de efeito).

De `historia.html`:

```css
.nw{white-space:nowrap}
```

```html
<h1>Nasce a <span class="nw">Empresa Exemplo.</span> <em class="nw">Uma escola.</em></h1>
...com faturamento de <span class="nw">R$ [valor] milhões</span> no período...
<h1>Deixa de ser <em class="nw">um homem só</em>.</h1>
```

Por que: em largura de telão as linhas quebram em pontos imprevisíveis. Sem `.nw`, "Empresa / Exemplo" ou "R$ [valor] / milhões" pode partir e destruir a leitura do termo. Exemplo NUNCA carrega número real da empresa: manual é material que circula. Marcar o termo (e não a linha inteira) deixa o navegador quebrar em qualquer outro lugar, que é o comportamento desejado.

---

## l) Easing padrão e springs

Toda cena declara as curvas em variáveis no `:root` e as transições referenciam `var(--e)`, nunca a curva inline repetida.

```css
/* historia.html */
:root{ --e:cubic-bezier(.22,1,.36,1); --spring:cubic-bezier(.34,1.4,.5,1); }
/* negocio.html */
:root{ --e:cubic-bezier(.22,1,.36,1); --spring:cubic-bezier(.34,1.56,.64,1); }
/* nivel2.html */
:root{ --e:cubic-bezier(.22,1,.36,1); }
```

`--e` `cubic-bezier(.22,1,.36,1)` é o easing padrão de TUDO que entra ou se move: saída rápida, chegada longa e macia, sem overshoot. Opacity costuma usar `ease` simples; transform, clip-path e movimentos usam `var(--e)`.

`--spring` tem overshoot (segundo parâmetro acima de 1) e é reservado pra chegadas com peso e personalidade: o logo do parceiro que desce (`transition:... .45s var(--spring) .25s`), o total que voa da torre pra manchete (`transform .75s var(--spring)`), o preço do plano Pro que assenta (`transform .7s var(--spring) 1.25s`). Note que cada cena calibra o próprio spring: `negocio.html` usa 1.56 (mais elástico) porque os elementos que chegam são números de impacto.

Curvas especiais fora das variáveis, só pra física específica:

```css
#blade.go{animation:bladeGo .38s cubic-bezier(.7,0,.2,1) forwards}      /* lâmina: acelera forte e freia, golpe */
.half-top{animation:fallTop 1.15s cubic-bezier(.5,0,.75,.2) .42s forwards} /* queda: acelera até o fim, gravidade */
.blk{transition:transform .72s cubic-bezier(.3,.9,.42,1),...}            /* bloco da torre caindo e assentando */
```

Regra: o par `--e` + `--spring` cobre 95% da cena. Curva inline só quando o movimento simula física própria (lâmina, queda, impacto). Os comentários do bloco acima são anotação deste guia, não do fonte — nas cenas as curvas vivem sem comentário; nas suas, documente.
