# Orquestrador do keynote cinematográfico

Fonte real: `cine/index.html` de um deck real de produção. Todo snippet deste documento vem desse arquivo, salvo quando citada outra cena. O orquestrador é uma página única que carrega cada cena num iframe, dirige os beats de cada cena e executa as transições de câmera 3D entre elas. As cenas não sabem que existe um deck: cada uma é um HTML standalone. O orquestrador é quem monta o filme.

## REGRA INVIOLÁVEL: transição é movimento de câmera, nunca luz

Transição de cena NUNCA usa flash de luz nem escurecimento de tela. Transição é MOVIMENTO DE CÂMERA num espaço 3D com partículas. O motivo: flash e blackout são muletas de edição que quebram a sensação de espaço contínuo. Quando a troca é um movimento de câmera (mergulho, recuo, órbita, degrau), o público sente que as cenas vivem no mesmo mundo e que a narrativa anda por ele. Naquele deck o único flash que existe pertence ao gate de senha (efeito de desbloqueio, antes do deck começar), jamais a uma troca de cena. Não copie esse flash pra transição em hipótese alguma.

## 1. O array SCENES: o roteiro do filme

O deck inteiro é declarado num array. Cada entrada tem o arquivo da cena, quantos beats ela tem, o rótulo que aparece no rodapé e o modo de cor do chrome.

```js
var SCENES=[
  {src:'capa.html',      beats:1,  label:'Nome Sobrenome', mode:'dark'},
  {src:'mudaria.html',   beats:2,  label:'a pergunta',     mode:'dark'},
  {src:'abertura.html',  beats:6,  label:'a virada',       mode:'dark'},
  {src:'historia.html',  beats:10, label:'a história',     mode:'dark'},
  // ... 18 cenas no total naquele deck
];
```

Por que um array e não navegação entre páginas: com um array, um único documento controla progresso, transições, atalhos e swipe de forma consistente, e trocar a ordem do roteiro é reordenar linhas. O campo `beats` precisa bater exatamente com o que a cena implementa: é ele que decide quando a navegação troca de cena em vez de avançar beat.

## 2. Um iframe único e o contrato ?embed=1

Existe UM iframe (`#frame`) dentro de um palco 3D (`#stage3`). A cada troca de cena o orquestrador aponta o `src` pro arquivo da cena com `?embed=1`:

```js
frame.src=SCENES[i].src+'?embed=1';
```

O parâmetro `?embed=1` avisa a cena que ela está sendo dirigida de fora. A cena usa isso pra desligar os próprios controles (clique pra avançar beat, atalho de fullscreen) e esconder marca própria, porque quem dirige agora é o orquestrador. Contrato do lado da cena (fonte: `mudaria.html`):

```js
if(!(new URLSearchParams(location.search).has('embed')||document.body.classList.contains('embed'))){
  let x=0; addEventListener('click',()=>{ x=(x+1)%2; setBeat(x); });
  addEventListener('keydown',e=>{ if(e.key.toLowerCase()==='f'){/* fullscreen */} });
}
```

Por que um iframe único em vez de dois alternando: com um só, não há estado duplicado nem risco de duas cenas rodando canvas ao mesmo tempo (custo de GPU dobrado em telão). O preço é que a cena nova só existe depois do `onload`, e o motor de transição resolve isso escondendo a saída antes de trocar o `src` (seção 5).

## 3. Direção da cena: iframe.contentWindow.__b(n)

Toda cena exporta uma função global `window.__b(n)` que leva a cena ao beat `n`. O orquestrador dirige a cena chamando essa função dentro do iframe:

```js
function setBeatInScene(b){ try{ frame.contentWindow.__b(b); }catch(e){} }
```

O `try/catch` é obrigatório: entre trocar o `src` e o `onload` disparar, `contentWindow.__b` ainda não existe, e um clique apressado do apresentador não pode quebrar o deck. O contrato do lado da cena (fonte: `mudaria.html`):

```js
function setBeat(n){ beat=Math.max(0,Math.min(1,n)); apply(); }
window.__b=setBeat; apply();
```

Cena de beat único também exporta a função, como no-op, porque o orquestrador sempre chama `__b` no load (fonte: `capa.html`):

```js
window.__b=function(){};
```

Regra de design do `__b`: ele precisa ser idempotente e aceitar qualquer inteiro (o orquestrador chama com o beat de destino direto, inclusive ao voltar de uma cena futura pro ÚLTIMO beat da anterior). Cena que só sabe avançar de um em um quebra a navegação reversa.

## 4. Navegação: beat a beat, e a cena troca quando os beats acabam

Estado central: `si` (índice da cena) e `bi` (beat dentro da cena). Avançar primeiro consome beats; só quando acabam é que troca de cena. Voltar entra na cena anterior pelo último beat dela, porque quem volta quer rever o fim do argumento anterior, não o começo:

```js
function next(){ if(!started)return;
  if(bi<SCENES[si].beats-1){ bi++; setBeatInScene(bi); paint(); }
  else if(si<SCENES.length-1){ goScene(si+1,0); } }
function prev(){ if(!started)return;
  if(bi>0){ bi--; setBeatInScene(bi); paint(); }
  else if(si>0){ goScene(si-1, SCENES[si-1].beats-1); } }
```

Quatro entradas de navegação, todas caindo em `next`/`prev`:

- Teclado: `ArrowRight`, espaço, `PageDown` e `ArrowDown` avançam; `ArrowLeft`, `PageUp` e `ArrowUp` voltam; `Home` e `End` pulam pras pontas; `f` alterna fullscreen. Cobrir PageDown/PageUp importa porque passadores de slide de palco emitem essas teclas.
- Clique em qualquer lugar da tela avança. Exceção: cliques dentro de `.nav` (senão o botão de voltar avançaria junto) e do gate.
- Swipe horizontal em touch: limiar de 44px e exigência de `|dx|>|dy|` pra não confundir com rolagem. Após um swipe, a flag `swiped` engole o clique sintético que o touch dispara em seguida, senão cada swipe andaria dois passos:

```js
addEventListener('touchend',function(e){ if(!started)return;
  var t=e.changedTouches[0]; if(!t)return;
  var dx=t.clientX-tsx, dy=t.clientY-tsy;
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)){
    swiped=true; if(dx<0)next(); else prev();
    setTimeout(function(){swiped=false;},450); } },{passive:true});
```

- Botões `‹ ›` no rodapé, com `e.stopPropagation()` pra não disparar também o clique global.

A barra de progresso conta beat, não só cena, pra dar sensação de avanço contínuo dentro de cenas longas:

```js
bar.style.width=((si + (bi+1)/s.beats)/SCENES.length*100)+'%';
```

Há também uma API de console pra depurar e ensaiar: `window.__deck={go:goScene,next:next,prev:prev,get pos(){...},get total(){...}}`. Use `__deck.go(7,0)` pra pular direto a uma cena durante QA.

## 5. Transições de câmera 3D

### O palco com perspectiva

O iframe vive num contêiner com `perspective`. É isso que faz `translateZ` e `rotateX/Y` parecerem câmera de verdade e não zoom chapado:

```css
#stage3{position:fixed;inset:0;z-index:1;perspective:1350px;perspective-origin:50% 46%}
#frame{...;opacity:0;clip-path:circle(141% at 50% 50%);will-change:transform,opacity,filter;
  transition:opacity .55s ease,transform .8s cubic-bezier(.22,1,.36,1),filter .55s ease,clip-path .6s cubic-bezier(.22,1,.36,1);
  pointer-events:none}
```

O `clip-path:circle(141%)` no estado de repouso existe pra que as transições de íris (que animam clip-path) tenham de onde partir sem pulo. `141%` cobre a diagonal inteira da tela.

### As classes tf-*-o e tf-*-i, e o porquê do !important

Cada transição tem uma classe de saída (`-o`, aplicada à cena que sai) e uma de entrada (`-i`, estado inicial da cena que chega). Todas forçam `opacity:0 !important`:

```css
#frame.tf-dive-o{opacity:0 !important;transform:translateZ(-520px);filter:blur(7px)}
#frame.tf-dive-i{opacity:0 !important;transform:translateZ(400px);filter:blur(9px)}
#frame.tf-punch-o{opacity:0 !important;transform:scale(1.07) translateZ(60px);filter:blur(5px);transition-duration:.22s !important}
#frame.tf-iris-i{clip-path:circle(0% at 50% 50%)}
#frame.tf-focus-o{clip-path:circle(0% at 50% 50%)}
```

O `!important` não é preguiça: depois da primeira revelação o motor grava `frame.style.opacity='1'` como estilo inline, e estilo inline vence classe comum. Sem `!important` a cena que sai ficaria visível durante a troca de `src`, mostrando o carregamento cru da próxima. As duas exceções de opacidade são as íris (`tf-iris-i`, `tf-focus-o`), que escondem por `clip-path` e PRECISAM da opacidade em 1 pra revelação circular aparecer. O `punch-o` ainda encurta `transition-duration` pra `.22s` porque soco tem que ser seco: a duração padrão de .8s mataria o impacto.

### O mapa TRANS: transição por FRONTEIRA, chaveada pelo índice maior

A transição pertence à fronteira entre duas cenas, não a uma cena. A chave do mapa é o índice MAIOR da fronteira, então a mesma transição vale nos dois sentidos (ir da cena 3 pra 4 e voltar da 4 pra 3 usam a chave 4). Isso é deliberado: se ir é mergulho, voltar pela mesma porta também tem que parecer a mesma porta.

```js
var TRANS={1:'punch',2:'iris',3:'emerge',4:'dive',5:'dive',6:'settle',7:'focus',8:'orbit',9:'emerge',
  10:'climb',11:'climb',12:'climb',13:'emerge',14:'punch',15:'warp',16:'dive',17:'drift'};
// resolução na troca: a chave é o maior índice entre origem e destino
var t=TFX[TRANS[Math.max(i, from==null?i:from)]]||TFX.fade;
```

Fronteira sem entrada no mapa cai em `fade`, o fallback neutro. Prefira sempre declarar: fade é ausência de intenção.

### TFX: a receita de cada transição

Cada transição é `{o, i, w, k}`: classe de saída, classe de entrada, espera em ms antes de trocar o `src` (tempo pra saída ser percebida) e o kick de partículas `k:[vx,vy,vz,dur,intensidade]`, que é a direção e a força do vento de streaks durante o movimento:

```js
var TFX={
  fade:  {o:'tf-fade-o',   i:'tf-fade-o',   w:280},
  dive:  {o:'tf-dive-o',   i:'tf-dive-i',   w:280, k:[0,0,-1.5,1050,1.35]},
  warp:  {o:'tf-dive-o',   i:'tf-dive-i',   w:330, k:[0,0,-2.5,1350,1.9]},
  emerge:{o:'tf-emerge-o', i:'tf-emerge-i', w:280, k:[0,0,1.1,1000,1.15]},
  drift: {o:'tf-emerge-o', i:'tf-emerge-i', w:380, k:[0,0,.5,1500,.85]},
  climb: {o:'tf-climb-o',  i:'tf-climb-i',  w:280, k:[0,1.0,-.3,1000,1.25]},
  orbit: {o:'tf-orbit-o',  i:'tf-orbit-i',  w:280, k:[1.0,0,-.25,1000,1.15]},
  settle:{o:'tf-settle-o', i:'tf-settle-i', w:270, k:[0,-.9,-.2,950,1.15]},
  punch: {o:'tf-punch-o',  i:'tf-punch-i',  w:170, k:[0,0,-2.6,620,1.7]},
  iris:  {o:'tf-fade-o',   i:'tf-iris-i',   w:260, k:[0,0,-.5,850,.75]},
  focus: {o:'tf-focus-o',  i:'tf-iris-i',   w:460, k:[0,0,-.5,950,.75]}
};
```

Repare que `warp` e `drift` reutilizam as classes CSS de `dive` e `emerge`: o que muda o caráter é o kick (mais velocidade e duração no warp, menos intensidade e mais tempo no drift). A identidade de uma transição é a soma de CSS mais partículas, não só o CSS. O `focus` tem `w:460` porque a íris de saída anima `clip-path` por .6s e precisa de tempo pra fechar antes da troca.

### Vocabulário narrativo: o que cada transição SIGNIFICA e quando usar

A transição conta história. Ela nunca é decorativa: escolha pela copy da cena que CHEGA. O bloco de comentário do próprio orquestrador é o mapa de intenção daquele deck e serve de jurisprudência:

```js
/* transição = MOVIMENTO DE CÂMERA num espaço 3D de partículas, por FRONTEIRA de cena:
   1 mudaria=punch (soco pra frente, a pergunta chega) · 2 abertura=iris (abre do centro) ·
   3 historia=emerge (a câmera recua no tempo) · 4 modelo=dive (mergulha nas peças) ·
   5 plataforma=dive (entra no produto) · 6 negocio=settle (cai e assenta como os blocos) ·
   7 foco=focus (a íris fecha num ponto e reabre) · 8 modos=orbit (troca de ângulo entre os dois modos) ·
   9 maturidade=emerge (sobe pro mapa claro) · 10-12 níveis=climb (cada nível é um degrau, com rotação) ·
   13 time=emerge (recua e vê a empresa inteira) · 14 demo=punch (energia de demo ao vivo) ·
   15 oportunidade=warp (voo longo pelas partículas) · 16 impossivel=dive (atravessa a muralha) ·
   17 agradecimento=drift (deriva suave final) */
```

- **punch**: soco curto pra frente (escala e translateZ, saída em .22s). Use quando a copy chega como golpe: uma pergunta direta na cara do público, o início de uma demo ao vivo. É a transição de adrenalina; usar demais anestesia.
- **iris**: fechamento e abertura circular via clip-path. Use pra revelação: a cena nova nasce de um ponto e toma a tela. Boa pra abrir o primeiro ato depois da capa.
- **emerge**: a câmera recua e a cena nova vem do fundo pra frente. Use quando a narrativa ganha perspectiva: recuar no tempo pra contar história, subir pra ver o mapa inteiro, afastar pra ver a empresa toda.
- **dive**: mergulho em translateZ pra dentro da tela. Use quando a copy entra em algo: dentro do produto, dentro das peças do modelo, atravessando um obstáculo. É o inverso exato do emerge; escolha pelo sentido do movimento da ideia.
- **settle**: a cena que chega cai de cima com leve rotateX e assenta. Use quando a copy fala de estrutura que se monta, blocos que se encaixam, algo que se estabiliza.
- **focus**: a íris fecha num ponto e reabre na cena nova. É foco de lente. Use quando a copy estreita o assunto: de tudo isso, o que importa é isto.
- **orbit**: rotateY lateral, a câmera troca de ângulo. Use quando a copy compara dois lados do mesmo objeto: copiloto ou piloto, antes e depois, opção A e opção B.
- **climb**: degrau com rotateX, a câmera sobe um nível. Use em progressões em escada: nível 1, nível 2, nível 3. Repetir climb em fronteiras consecutivas é correto, porque a repetição É a escada.
- **warp**: voo longo pelas partículas (dive com o dobro de velocidade e mais duração). Use no clímax de escala do deck, uma vez só: a oportunidade, o salto grande.
- **drift**: deriva lenta (emerge suave, kick fraco e longo). Use no fechamento: agradecimento, despedida, a câmera solta o público devagar.
- **fade**: fallback neutro. Só quando nenhuma intenção se aplica, o que deve ser raro num roteiro bem dirigido.

## 6. O campo de streaks 3D

Durante cada movimento de câmera, um canvas fixo (`#tfx`, acima do iframe, `pointer-events:none`) desenha partículas aceleradas na direção do movimento. Elas são o rastro que vende a fisicalidade da câmera.

720 partículas vivem num cubo normalizado: `x` e `y` em [-1,1], `z` (profundidade) em [0,1]. A projeção em tela é perspectiva simples, quanto menor o `z`, maior e mais central o traço:

```js
var TP=[], TPN=720, tw={run:false};
(function(){ for(var i=0;i<TPN;i++) TP.push({x:Math.random()*2-1, y:Math.random()*2-1, z:Math.random()}); })();
function tproj(p,W2,H2){ var s=.72/(.72+p.z*1.9); return [W2+p.x*W2*1.25*s, H2+p.y*H2*1.25*s, s]; }
```

`pkick(vx,vy,vz,dur,inten)` arma um empurrão: redimensiona o canvas pro devicePixelRatio (limitado a 2, telão 4K não precisa de mais e custa GPU) e grava o estado do vento. Se já havia um loop rodando, não agenda outro `requestAnimationFrame`, apenas substitui o estado, senão navegação rápida empilharia loops:

```js
function pkick(vx,vy,vz,dur,inten){
  var c=document.getElementById('tfx');
  var d=Math.min(window.devicePixelRatio||1,2);
  c.width=Math.round(innerWidth*d); c.height=Math.round(innerHeight*d);
  var was=tw.run;
  tw={run:true, t0:performance.now(), last:performance.now(), dur:dur, vx:vx, vy:vy, vz:vz, inten:inten,
      ctx:c.getContext('2d'), c:c};
  if(!was) requestAnimationFrame(tframe);
}
```

O frame desenha cada partícula como LINHA da posição anterior pra nova (streak, não ponto). O envelope `sin(PI*el)` faz o vento crescer e morrer suavemente dentro da duração, então os traços nunca aparecem nem somem de repente. Partícula que dá a volta no cubo (wrap) pula UM frame de desenho, senão a linha ligaria a borda velha à nova e riscaria a tela inteira:

```js
var env=Math.sin(Math.PI*el)*tw.inten;
for(var i=0;i<TPN;i++){ var p=TP[i];
  var a=tproj(p,W2,H2), wrapped=false;
  p.x+=tw.vx*dt*env*.6; p.y+=tw.vy*dt*env*.6; p.z+=tw.vz*dt*env*.55;
  if(p.z<0){ p.z+=1; p.x=Math.random()*2-1; p.y=Math.random()*2-1; wrapped=true; }
  if(p.z>1){ p.z-=1; p.x=Math.random()*2-1; p.y=Math.random()*2-1; wrapped=true; }
  if(p.x>1.35){p.x-=2.7;wrapped=true;} if(p.x<-1.35){p.x+=2.7;wrapped=true;}
  if(p.y>1.35){p.y-=2.7;wrapped=true;} if(p.y<-1.35){p.y+=2.7;wrapped=true;}
  if(wrapped) continue;
  var b=tproj(p,W2,H2);
  var al=env*(.08+.5*b[2]); if(al<.012) continue;
  x.strokeStyle='rgba(190,212,238,'+Math.min(.75,al).toFixed(3)+')';
  x.lineWidth=(0.6+b[2]*1.6)*lw;
  x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke();
}
```

Detalhes que importam: `dt` é limitado a .05s pra uma aba que voltou do background não teleportar partículas; a opacidade e a espessura escalam com a profundidade projetada (`b[2]`), então traços perto da câmera são fortes e os do fundo são névoa; `lw=c.width/1280` normaliza a espessura pra qualquer resolução de telão; ao terminar (`el>=1`) o canvas é limpo e o loop para, custo zero fora de transição.

## 7. loadScene: o guard loadTok e o onload com beat vivo

`loadScene` orquestra a coreografia: dispara o kick de partículas, aplica a classe de saída, espera `t.w` ms, troca o `src`, e no `onload` posiciona a cena no beat certo e executa a entrada.

```js
var loadTok=0;
function loadScene(i,beat,from){
  var t=TFX[TRANS[Math.max(i, from==null?i:from)]]||TFX.fade;
  var tok=++loadTok;
  var apply=function(){ if(tok!==loadTok) return;
    frame.onload=function(){ if(tok!==loadTok) return; try{ frame.contentWindow.__b(bi||0); }catch(e){}
      tclean(); frame.classList.add(t.i);
      if(t.i==='tf-iris-i') frame.style.opacity='1';
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ tclean(); frame.style.opacity='1'; }); });
    }; frame.src=SCENES[i].src+'?embed=1'; };
  if(frame.getAttribute('src')){
    if(t.k) pkick.apply(null, t.k);
    tclean(); frame.classList.add(t.o);
    setTimeout(apply, t.w);
  } else apply();
}
```

Três decisões deste bloco são regra, não estilo:

1. **loadTok como guard contra spam de navegação.** Cada chamada incrementa o token e captura o valor. O `apply` agendado e o `onload` só executam se o token capturado ainda for o atual. Sem isso, o apresentador que aperta a seta três vezes rápido teria três `setTimeout` e três `onload` brigando pelo mesmo iframe, com cenas piscando fora de ordem. Com o token, só a última navegação vence.

2. **O onload usa o beat VIVO `bi`, não o parâmetro `beat` capturado.** Entre o pedido de troca e o `onload` da cena nova, o apresentador pode ter avançado beats (as chamadas `setBeatInScene` nesse intervalo falham em silêncio porque `__b` ainda não existe). Se o onload aplicasse o beat capturado, a cena carregaria atrasada em relação ao que o apresentador pediu. Lendo `bi` na hora, a cena nasce exatamente onde a navegação está agora.

3. **A entrada em duplo requestAnimationFrame.** A classe `t.i` é o estado inicial (fora de posição, invisível). É preciso um frame pro navegador pintar esse estado antes de remover a classe, senão a transição CSS não acontece (o elemento apareceria já no destino). O segundo rAF garante o commit do primeiro. Só então `tclean()` remove tudo e `style.opacity='1'` deixa a transição CSS levar o frame ao repouso.

O primeiro load (quando `frame` ainda não tem `src`) pula saída e kick: não existe cena anterior pra sair de cena.

`tclean` remove todas as classes de transição de uma vez, listadas em `TFALL`, pra nunca sobrar classe órfã combinando transform de duas transições diferentes.

## 8. O chrome: barra, rótulo, contador, hint e modo de cor

O chrome é a moldura fixa por cima do iframe (`pointer-events:none`, exceto os botões de navegação): barra de progresso de 3px no topo, marca no canto superior direito, `label` da cena no rodapé esquerdo, contador `n / total` no rodapé direito e os botões `‹ ›` centrais. Cada cena declara `mode` ('dark' ou 'light') e `paint()` grava `document.body.dataset.mode`, que troca as cores do chrome via CSS (`body[data-mode="dark"] .c-label{...}` etc.). O motivo: uma cena clara com chrome claro por cima desaparece; o chrome precisa reagir à cena.

O `#hint` ("setas, swipe ou › para avançar") aparece 1.3s depois do início e some sozinho aos 6.5s. Ele existe pra primeira execução em público e não pode ficar na tela poluindo o palco.

## 9. Gate de senha opcional

O gate é uma camada `position:fixed` com `z-index:99` por cima de tudo, com senha verificada no cliente. Entenda o que ele é: teatro de acesso pra dar peso de confidencial à apresentação e barrar visitante casual. NÃO é segurança real (a senha está no fonte da página); conteúdo de fato sensível não pode depender dele.

Mecânica que importa:

- `sessionStorage.setItem('deck_ok','1')` marca a sessão autorizada; recarregar a página não pede senha de novo no meio da palestra. A leitura vem embrulhada em try/catch porque sessionStorage lança em alguns contextos (aba privada de navegadores antigos, iframes com storage bloqueado).
- A revelação é idempotente (`if(deckRevealed)return;`): marca a sessão, mostra o chrome, esconde e depois REMOVE o nó do gate do DOM (as animações do gate não podem seguir queimando GPU atrás do deck), chama `goScene(0,0)` e agenda o hint.
- **Rede de segurança por timeout.** A sequência de acesso concedido tem animação longa (scramble de texto, barra de progresso). Se qualquer passo dela falhar ou atrasar, o deck abre mesmo assim:

```js
setTimeout(revealDeck, 4200); /* rede de segurança: revela mesmo se a animação atrasar */
```

A regra por trás: animação de gate jamais pode ser um ponto único de falha entre o apresentador e o deck. O caminho feliz revela em ~950ms depois do finish; o timeout é o paraquedas.

Pra deck sem senha, remova a camada inteira e chame a inicialização direto (é o que o template desta skill faz, com o ponto de plugagem comentado).

## 10. robots, favicon e head

O deck é confidencial e não pode indexar:

```html
<meta name="robots" content="noindex,nofollow">
<link rel="icon" type="image/x-icon" href="assets/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="assets/favicon.png">
```

O favicon importa mais do que parece: a aba do navegador fica visível no telão no momento em que o apresentador abre o deck. Aba com ícone genérico quebra o cuidado antes do primeiro slide. Aquele deck também serve um `robots.txt` no diretório junto das cenas.

## 11. GOTCHA de produção: Cloudflare Pages e o redirect 308

Cloudflare Pages responde `308 Permanent Redirect` removendo o sufixo `.html` das URLs (`/capa.html` redireciona pra `/capa`), mas PRESERVA a query string, então `?embed=1` sobrevive ao redirect e o contrato do iframe continua funcionando em produção. Duas consequências práticas:

- O orquestrador pode seguir referenciando `cena.html?embed=1` no `src`; o navegador segue o 308 sozinho dentro do iframe.
- Verificação por curl PRECISA de `-sL`: sem `-L` você recebe o corpo vazio do 308 e conclui errado que a página quebrou. Cheque assim:

```bash
curl -sL 'https://SEU-DECK.pages.dev/capa?embed=1' | grep -c '__b'
```

Nunca declare um deploy no ar com base num curl sem `-L`.

## 12. Controles de palco: retomada, grade de cenas e cronômetro

O template já traz três recursos que existem por causa do que acontece no evento, não no desenvolvimento:

- **Retomada.** `savePos()` roda dentro de `paint()` e grava `cena.beat` em sessionStorage (chave com `location.pathname`, pra dois decks no mesmo domínio não se misturarem). `boot()` lê com `readPos()`, que clampa e devolve nulo se o roteiro encolheu. Sem isso, um refresh no meio da palestra devolve o apresentador pro slide 1 na frente da plateia.
- **Grade de cenas.** Tecla `g` abre o salto direto, montado a partir do array de cenas. Com a grade aberta, seta não navega e clique no fundo só fecha. Por isso o `label` de cada cena precisa ser útil pra quem está no palco.
- **Cronômetro.** Tecla `t`, total mais tempo na cena, com os parciais em `window.__deck.splits`. Nasce desligado porque está dentro da tela projetada.

Ao plugar um gate de senha, nada muda: o fluxo do gate continua chamando `boot()`, que já retoma sozinho. O flag do gate e a posição são ambos de sessão, então um refresh preserva os dois e fechar a aba zera os dois.

Operação, ensaio cronometrado e plano B em camadas estão em `palco.md`.
