# Motor de partículas — padrões destilados das cenas reais

Fonte dos padrões: `cine/historia.html`, `cine/abertura.html` e `cine/negocio.html` de um keynote real de produção (as três cenas com os motores mais ricos), mais `cine/foco.html` no item do PRNG. Todos os snippets abaixo vêm desses arquivos, verbatim ou levemente enxugados. Não invente variações: copie a estrutura e ajuste números.

## Anatomia comum do motor

Todas as cenas usam o mesmo esqueleto: canvas 2D fullscreen, DPR limitado a 2, array `P` de partículas com posição atual (`x,y,z`), loop `frame(now)` via `requestAnimationFrame`, e projeção perspectiva manual (`s=2/(2+Z)`). Em historia.html e abertura.html cada partícula de `P` também carrega o alvo (`tx,ty,tz`) que ela persegue; em negocio.html a esfera `P` é estática (sem alvos) e quem tem alvos e morfa é o campo 2D `FLD` (`tx,ty`). Não existe lib. O 3D inteiro é rotação Y + tilt X + divisão por profundidade.

```js
// historia.html
const P=[]; for(let i=0;i<N;i++){ const a=Math.random()*TAU, r=rnd(.6,1.6);
  P.push({x:Math.cos(a)*r, y:rnd(-1,1), z:Math.sin(a)*r, tx:0,ty:0,tz:0, sp:rnd(.55,1.35), tw:Math.random()*TAU}); }
```

Por que `sp` e `tw` por partícula: `sp` (speed) escalona o lerp e as senóides de cada ponto, `tw` (twinkle phase) defasa o cintilar. Sem esses dois, todas as partículas se movem e piscam em uníssono e o campo parece um GIF, não um organismo.

## (a) Campo dirigido por CONF por beat

Cada beat da cena tem UM objeto de configuração do campo. O loop nunca lê o beat diretamente pra decidir aparência: ele lê `CONF[beat]` e faz lerp de todos os valores. Isso é o que torna a navegação reversível e as transições contínuas.

```js
// historia.html — um objeto por beat
// ex = zonas de exclusão [x0,x1,y0,y1,fator] em frações da tela (aplicadas após a projeção)
const CONF=[
  {f:0, R:.14, spin:.22, glow:.40, al:1,   cx:.50, cy:.15, cap:1.6, rad:1},
  {f:1, R:.36, spin:.16, glow:.30, al:.7,  cx:.72, cy:.47, cap:1.4, rad:1, near:1, ex:[[.04,.48,.25,.72,.35]]},
  {f:2, R:.54, spin:.16, glow:.14, al:.55, cx:.58, cy:.45, cap:1.5, rad:1, near:1, ex:[[.04,.40,.10,.48,.3]]},
  {f:4, R:.62, spin:.04, glow:.06, al:0,   cx:.50, cy:.50, cap:1.1, stride:2},
  {f:3, R:.62, spin:.04, glow:.12, al:.35, cx:.54, cy:.50, cap:1.3, near:1, sway:1, amp:.12, ex:[[.26,.80,.24,.76,.25],[.04,.40,.06,.38,.35]]},
  ...
];
```

Significado de cada chave (todas consumidas pelo motor de historia.html: `f` no `apply()` via `setTargets(CONF[beat].f)`, as demais dentro de `frame`):

- `f`: índice da forma em `FORMS` (qual geometria as partículas perseguem).
- `R`: raio do campo em fração de H. Controla o tamanho aparente.
- `spin`: velocidade de rotação contínua em Y (rad/s, aplicada como `ang+=dt*spinV`).
- `glow`: intensidade do halo radial atrás do campo.
- `al`: multiplicador global de alpha do campo neste beat. `al:0` apaga o campo sem destruir nada (as partículas continuam integrando).
- `cx, cy`: centro do campo em frações da tela. O campo anda pela tela de beat em beat pra dividir palco com o texto.
- `cap`: teto do raio de cada partícula em px lógicos (multiplicado por DPR). Beat com conteúdo em cima usa cap menor.
- `stride`: desenha só 1 a cada N partículas (véu ralo). Ver item (b).
- `near`: se ligado, partículas muito próximas da câmera (`s>1.1`) têm alpha reduzido a 40%. Motivo: pontos gigantes na frente do texto viram sujeira.
- `rad`: liga o halo radial de fundo neste beat.
- `sway, amp`: troca rotação contínua por balanço pendular (ver item i).
- `ex`: array de zonas de exclusão (ver item b).

O consumo no loop é sempre lerp, nunca atribuição seca:

```js
// historia.html — dentro de frame(now)
const c=CONF[Math.min(beat,9)];
Rv+=(c.R-Rv)*.05; alV+=((c.al!=null?c.al:1)-alV)*.05;
cxV+=(((innerWidth<900)?0.5:c.cx)-cxV)*.05; cyV+=(c.cy-cyV)*.05; spinV+=(c.spin-spinV)*.05;
glowK*=(1-dt*2.2);
glowV+=((c.glow+glowK)-glowV)*.07;
if(c.sway){ const tgt=(c.amp||.30)*Math.sin(t*.35); ang+=(tgt-ang)*.05; } else { ang+=dt*spinV; }
```

Por que lerp a .05: trocar de beat vira um travelling de câmera, não um corte. E como o alvo é sempre `CONF[beat]`, voltar um beat desfaz o movimento com a mesma suavidade. `glowK` é um impulso transiente (kick de brilho num evento) que decai sozinho e soma por cima do glow base do beat.

Em abertura.html o mesmo padrão aparece com o nome `BEATS` e um objeto `view` que lerpa `vx, vy, R, rot, tilt, pulse, dim`. É a mesma ideia: um objeto declarativo por beat, um estado vivo que persegue esse objeto.

## (b) Zonas de exclusão pós-projeção e a regra de densidade do véu

O problema: partícula atrás de texto ou de uma janela (browser fake, telefone, card) vira ruído e compete com o conteúdo. A solução da casa não é esconder o campo: é multiplicar o alpha por um fator baixo dentro de retângulos da tela, DEPOIS de projetar o ponto pra coordenadas de tela.

```js
// historia.html — dentro do loop de partículas, após calcular px,py
if(c.ex){ const fx=px/W, fy=py/H;
  for(let e2=0;e2<c.ex.length;e2++){ const ex=c.ex[e2];
    if(fx>ex[0]&&fx<ex[1]&&fy>ex[2]&&fy<ex[3]){ al*=ex[4]; break; } } }
if(al<.015) continue;
```

Regras:

- A zona é `[x0,x1,y0,y1,fator]` em FRAÇÕES da tela, porque o texto é posicionado com vw/vh e a zona precisa acompanhar qualquer resolução.
- Tem que ser pós-projeção. A mesma partícula 3D cai em lugares diferentes da tela conforme rotação e centro do campo; filtrar no espaço do modelo não funciona.
- Fator típico: `.25` a `.35`. Não use 0: apagar de vez cria um buraco retangular visível com borda dura. Atenuar mantém a textura do campo e some o conflito com o texto. Historia usa `.5` só numa zona onde o conteúdo é leve: o texto curto do beat do parceiro, à esquerda da tela (a zona é `[.04,.48,.28,.70]`; os avatares ficam a ~71% e fora dela).
- Uma zona por bloco de conteúdo (texto à esquerda, janela central etc.), listadas no `ex` do beat.

Regra de densidade do véu (a forma `fVeil`, esfera oca grande usada como atmosfera de fundo): véu denso vira poluição e reprova no QA do dono do deck. Os três freios são usados juntos nos beats de véu de historia.html; o campo de fundo de negocio.html usa só o primeiro (não tem `cap` por beat nem `stride`):

1. Alpha global baixo: historia usa `al:.07` a `.08` nos beats de véu; negocio usa `alT=0.14` no beat aberto e `0.08` quando há conteúdo denso, `0.04` no campo de prova. Teto prático: ~`.15`, e só quando o beat é quase vazio de texto.
2. Cap de raio por beat: véu com `cap:1.0` a `1.1` (contra `1.6` do campo protagonista). Ponto grande desfocado por cima de texto lê como mancha.
3. Stride pulando pontos no desenho:

```js
// historia.html — o lerp roda pra TODAS, o desenho pula
p.x+=(p.tx-p.x)*k; p.y+=(p.ty-p.y)*k; p.z+=(p.tz-p.z)*k;
if(c.stride && (i%c.stride)) continue;
```

Detalhe que importa: o stride só pula o DESENHO, nunca a integração. Se você pular a física, ao sair do beat de véu metade das partículas estaria no lugar errado e a próxima forma nasceria quebrada.

## (c) Phyllotaxis para clusters orgânicos

Quando N pontos precisam preencher um disco de forma orgânica e uniforme (sem grade, sem aglomerado no centro), a casa usa phyllotaxis: raio proporcional a `sqrt(j/n)` e ângulo incrementado pelo ângulo áureo (2.39996 rad). É o mapa de setores dos 240 cases do negócio:

```js
// negocio.html — fldTargets(): cada cluster de setor é um disco phyllotaxis
const CLUS=[
 {n:52,x:.18,y:.40},{n:41,x:.38,y:.60},{n:30,x:.60,y:.42}, /* ...contagens do exemplo */
];
function clusR(n){ return 0.0125*H*Math.sqrt(n); }
CLUS.forEach((c,k)=>{ const R=clusR(c.n);
  for(let j=0;j<c.n;j++,i++){ const p=FLD[i];
    const r=R*Math.sqrt((j+.5)/c.n), th=j*2.39996+k*1.7;
    p.tx=c.x*W+Math.cos(th)*r+(frand(i)-.5)*.008*W;
    p.ty=c.y*H+Math.sin(th)*r*.86+(frand(i+999)-.5)*.008*H;
    p.cl=k; } });
```

Por que cada pedaço:

- `sqrt((j+.5)/c.n)`: densidade constante por área. Sem a raiz, os pontos se amontoam no centro.
- `clusR ~ sqrt(n)`: a ÁREA do cluster fica proporcional ao count. O olho compara área, então 52 cases parecem de fato ~2x mais que 25.
- `+k*1.7` no ângulo: gira cada cluster pra que os padrões não fiquem idênticos lado a lado.
- Jitter pequeno (`.008*W`) determinístico via `frand`: quebra a perfeição matemática sem bagunçar (ver item h sobre determinismo).
- `*.86` no seno: achata levemente o disco na vertical, coerente com a perspectiva do palco.

A variação 3D do mesmo princípio é a esfera de Fibonacci, usada como forma-núcleo em historia e abertura:

```js
// historia.html — fSphere
function fSphere(r){ const o=[]; for(let i=0;i<N;i++){ const y=1-(i/(N-1))*2, rr=Math.sqrt(Math.max(0,1-y*y)), th=GA*i;
  o.push([Math.cos(th)*rr*r, y*r, Math.sin(th)*rr*r]); } return o; }
```

## (d) Morph entre formas: targets tx/ty(/tz) e lerp

Nunca teleporte partículas. Todas as formas são arrays pré-computados de N pontos; trocar de forma é só reapontar os alvos, e o loop faz o resto:

```js
// historia.html
const FORMS=[fLone(), fBurst(), fRing(), fGrid(), fVeil(), fSphere(0.9), fCurve(), fDuo()];
function setTargets(f){ const F=FORMS[f]; for(let i=0;i<N;i++){ P[i].tx=F[i][0]; P[i].ty=F[i][1]; P[i].tz=F[i][2]; } }

// no loop
const k=Math.min(1,dt*(3.0+3.5*kickAmt)*p.sp);
p.x+=(p.tx-p.x)*k; p.y+=(p.ty-p.y)*k; p.z+=(p.tz-p.z)*k;
```

Por que funciona:

- Todas as formas têm exatamente N pontos, então a partícula i sempre tem um destino na forma nova. O morph é grátis.
- `k` proporcional a `dt` e clampado em 1: estável em qualquer FPS.
- `*p.sp` (speed individual): cada partícula chega num tempo diferente, o morph vira uma onda em vez de um bloco rígido.
- `kickAmt` (impulso que decai em 800ms a partir de `kickT=performance.now()` setado no `apply()` do beat): o morph começa rápido e assenta devagar. Sem o kick, trocas de forma parecem lentas; com velocidade alta fixa, parecem nervosas.

Abertura usa o mesmo par `setTargets` + lerp com `k=Math.min(1, dt*3.2*p.sp)`. Em cima da posição lerpada entra a respiração (`bz = p.z + Math.sin(t*.6*p.sp+p.tw)*0.012`), que nunca mexe no alvo: é ruído aditivo por cima, então some sozinho quando você congela o campo.

## (e) Count-up com guard geracional e cancelamento ao sair do beat

O bug real que esses guards previnem: navegação reversa (ou re-entrada no beat) dispara um segundo count-up no MESMO elemento enquanto o primeiro rAF ainda está vivo. Os dois escrevem no `textContent` alternadamente e o número fica piscando entre duas contagens (contador fantasma).

Padrão 1, guard geracional (historia.html): cada chamada incrementa `el._gen` e captura o valor; o frame antigo se auto-mata ao ver que a geração mudou.

```js
// historia.html
function countUp(el){ const tgt=+el.dataset.n||0, t0=performance.now(), dur=900, gen=(el._gen=(el._gen||0)+1);
  function s(now){ if(el._gen!==gen) return; const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3);
    el.textContent=Math.round(tgt*e); if(k<1)requestAnimationFrame(s); else el.textContent=tgt; }
  requestAnimationFrame(s); }
```

Padrão 2, registro de handles + cancel explícito (negocio.html): guarda o id do rAF por elemento e cancela tanto ao reiniciar quanto ao SAIR do beat.

```js
// negocio.html
const counters={};
function countTo(id,from,to,dur,fmt){
  cancelAnimationFrame(counters[id]);
  const el=document.getElementById(id); if(!el) return;
  const t0=performance.now();
  function s(now){ const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3);
    const v=Math.round(from+(to-from)*e);
    el.textContent=fmt?fmt(v):String(v);
    if(k<1) counters[id]=requestAnimationFrame(s); else el.textContent=fmt?fmt(to):String(to); }
  counters[id]=requestAnimationFrame(s);
}
// e no apply(), ao sair do bloco de beats:
if(counters['bigN']) cancelAnimationFrame(counters['bigN']);
```

Regras comuns aos dois: easing cúbico de saída (`1-(1-k)^3`), e snap exato no fim (`el.textContent=tgt`). O snap existe porque `Math.round` do último frame pode não bater com o valor prometido no palco, e número errado em telão é reprovação automática. Use o padrão 1 quando o count-up é disparado por elemento; use o padrão 2 quando você precisa cancelar de fora (troca de beat).

## (f) Odômetro de dígitos rolantes

A torre de custos do negócio acumula um total que muda 5 vezes. Em vez de count-up (que borra o número), o acumulado usa colunas de dígitos que ROLAM, como odômetro mecânico: cada coluna é uma tira 0..9 e mudar o dígito é transladar a tira.

```css
/* negocio.html */
.dcol{display:inline-block;width:.62em;height:1em;overflow:hidden;line-height:1;transition:width .5s var(--e),opacity .5s ease}
.dcol .dstrip{display:flex;flex-direction:column;transition:transform .85s var(--e)}
.dcol .dstrip i{font-style:normal;height:1em;line-height:1}
.dcol.z{width:0!important;opacity:0}
.dcol:nth-child(3) .dstrip{transition-delay:.08s}
.dcol:nth-child(4) .dstrip{transition-delay:.16s}
```

```js
// negocio.html
const cols=[0,1,2].map(ci=>{
  const c=document.getElementById('c'+ci);
  const strip=document.createElement('span'); strip.className='dstrip';
  for(let d=0;d<10;d++){ const el=document.createElement('i'); el.textContent=d; strip.appendChild(el); }
  c.appendChild(strip); return c;
});
function setOdo(v){ const s=String(v).padStart(3,'0');
  cols.forEach((c,i)=>{ c.querySelector('.dstrip').style.transform='translateY(-'+s[i]+'em)';
    c.classList.toggle('z', i===0 && s[0]==='0'); });
}
```

Por que cada detalhe:

- `height:1em` + `translateY(-d em)`: a rolagem é em unidades de em, então funciona em qualquer tamanho de fonte responsivo.
- A transição fica no CSS: `setOdo` é idempotente e barato, pode ser chamado em todo `apply()` com o valor certo do beat (`setOdo(ODOV[beat])`), inclusive na navegação reversa. Sem rAF, sem estado pra cancelar.
- `.z` colapsa a coluna do zero à esquerda (largura 0) em vez de mostrar "096": o número lê como 96 e cresce pra 3 dígitos quando merece.
- Delays crescentes por coluna: as casas viram em cascata, o gesto mecânico fica visível.
- `font-variant-numeric:tabular-nums` no container: dígito trocando não muda a largura da linha.

## (g) Faíscas direcionais: spawnFlow ligando causa e efeito

Quando um número nasce de outra coisa visível (a torre vira o total; a lâmina da plataforma vira o número grande; os heroes alimentam a manchete), a casa desenha o fluxo: partículas efêmeras que saem da origem e convergem no destino. Isso transforma "apareceu um número" em "esse número veio dali".

```js
// negocio.html
function spawnFlow(fx,fy,tx,ty,n,spread){
  for(let i=0;i<n;i++){ RISE.push({
    x:fx+(Math.random()-.5)*spread, y:fy+(Math.random()-.5)*spread,
    tx:tx+(Math.random()-.5)*spread*.3, ty:ty+(Math.random()-.5)*spread*.3,
    t:-Math.random()*.4}); }
}
function streamJuncao(){                      /* beat 6: blocos da torre → total */
  const tx=.6*W, ty=.36*H;
  blks.forEach(b=>{ const r=b.getBoundingClientRect();
    spawnFlow((r.left+r.width/2)*DPR,(r.top+r.height/2)*DPR,tx,ty,8,26*DPR); });
}
// no compromisso: faíscas sobem da lâmina pro número grande
spawnFlow(.58*W,.74*H,.5*W,.46*H,26,.05*W);
```

E o integrador no loop:

```js
// negocio.html
for(let i=RISE.length-1;i>=0;i--){ const m=RISE[i];
  m.t+=dt/1.15;
  if(m.t>=1){ RISE.splice(i,1); continue; }
  if(m.t<0) continue;
  m.x+=(m.tx-m.x)*dt*2.1; m.y+=(m.ty-m.y)*dt*2.1;
  ctx.fillStyle='rgba(203,220,238,'+((1-Math.max(0,m.t))*.55).toFixed(3)+')';
  const r=DPR*1.1; ctx.fillRect(m.x-r,m.y-r,r*2,r*2);
}
```

Padrões embutidos:

- `t` nasce NEGATIVO (`-Math.random()*.4`): cada faísca espera um delay aleatório antes de aparecer. É isso que faz o fluxo parecer um jato contínuo em vez de um pelotão.
- Origem tirada de `getBoundingClientRect()` do elemento DOM real, multiplicada por DPR: a faísca nasce exatamente no bloco visível, em qualquer resolução.
- Destino com spread menor que a origem (`spread*.3`): o fluxo converge, o olho lê direção.
- Alpha proporcional a `(1-t)`: a faísca morre desvanecendo perto do destino, nunca some de repente.
- Poucas partículas (8 por bloco, 26 no total do corte). Fluxo é pontuação, não chuva.

## (h) PRNG determinístico Park-Miller em FLOAT (e o bug do Math.imul)

Quando a cena precisa de aleatoriedade REPRODUTÍVEL (embaralhar pontos de uma silhueta, jitter estável entre frames e reloads), a casa usa Park-Miller minimal standard, com a multiplicação em float puro:

```js
// foco.html — embaralha p/ a nuvem preencher a forma toda de forma homogênea
let sseed=48271; const srng=()=>((sseed=(sseed*48271)%2147483647)/2147483647);
for(let i=hits.length-1;i>0;i--){const j=(srng()*(i+1))|0;const t=hits[i];hits[i]=hits[j];hits[j]=t;}
```

Aviso obrigatório, de bug real: NÃO troque a multiplicação por `Math.imul(sseed,48271)`. `Math.imul` devolve inteiro de 32 bits COM SINAL; o produto estoura e volta negativo, o módulo em JS preserva o sinal, e o gerador passa a cuspir valores negativos. Índice negativo em `hits[j]` não lança erro em JS: só deixa de trocar, e o array sai com buracos e regiões vazias na forma. O sintoma no palco foi silhueta com falhas. Em float, `sseed*48271` cabe com folga nos 53 bits de precisão do double (máximo ~2^31 * 48271 ≈ 2^46.5), então a versão float é exata E correta.

Quando não precisa de sequência (só de um hash estável por índice), negocio.html usa o hash senoidal clássico, também determinístico:

```js
// negocio.html
function frand(i){ const s=Math.sin(i*127.1+311.7)*43758.5453; return s-Math.floor(s); }
```

Regra de escolha: `Math.random()` pra nascimento de partícula e ruído que pode variar a cada load; Park-Miller quando a ORDEM importa (shuffle); `frand(i)` quando você quer o mesmo jitter pro mesmo índice em todo frame e todo resize (os alvos do campo dos 240 são recalculados no resize e não podem pular).

## (i) Silhueta de partículas nítida (a figura humana da abertura)

A abertura desenha uma figura humana amostrada de um canvas offscreen (`sampleSilhouette`). Pra silhueta LER como figura, os três números que importam são baixos:

```js
// abertura.html — beat 0 (a figura)
{ cap:'c0', form:FIGURE, vx:.66, vy:.52, R:.40, rot:.10, tilt:.10, pulse:.3, sway:1, amp:.16, dim:0, phone:0, dur:5.4 },
// e a amostragem da figura:
const FIGURE = sampleSilhouette(420,820,(o)=>{ /* elipses+polígonos do corpo */ }, 0.5, 0.5, 0.5, 0.13);
```

- `amp:.16` (sway baixo): o balanço pendular é `ang = amp*sin(t*0.42)` lerpado. O default do motor é `.5`; com `.5` a figura gira demais e a silhueta colapsa de perfil (projeção em X encolhe com o cosseno). `.16` dá vida sem nunca sair do quase-frontal.
- `depth 0.13` (o parâmetro `depth` de `sampleSilhouette` — último argumento na chamada da FIGURE; a assinatura ainda aceita um `count` opcional depois, usado pelo cenário da cidade): a espessura Z dos pontos. Cada ponto ganha `z=(Math.random()-.5)*depth`. Depth alto engorda o contorno pros lados quando há qualquer rotação, e a borda da figura vira penugem. `.13` dá o volume mínimo pro parallax existir.
- `pulse:.3`: o pulse escala R (`1 + pulse*0.05*sin(t*3.1)`) e soma brilho. Em `.3` é respiração; em valores altos a figura infla e desinfla visivelmente e o contorno borra.

O mesmo mecanismo tem o modo oposto: nos beats da ponte, `face:1` faz o campo SNAPAR pra frente (`ang` lerpa pro múltiplo de 2π mais próximo), porque a ponte é um desenho 2D que só lê de frente:

```js
// abertura.html
if(target.face){ const snap=Math.round(ang/(2*Math.PI))*2*Math.PI; ang += (snap-ang)*0.06; }
else if(target.sway){ const tgt=(target.amp||0.5)*Math.sin(t*0.42); ang += (tgt-ang)*0.05; }
```

Regra: forma abstrata (esfera, anel, véu) tolera spin contínuo; forma FIGURATIVA (pessoa, ponte, skyline, seta) exige sway baixo ou face travada. Se a plateia precisa reconhecer o desenho, o desenho não pode girar.

## (j) Força de assentamento pra medição e screenshot

Problema de QA: o motor é todo lerp, então logo após `window.__b(n)` as partículas ainda estão viajando pros alvos. E `requestAnimationFrame` é throttled (ou congelado) em aba/página em background, que é exatamente onde screenshots automatizados costumam rodar. Resultado: o screenshot captura o campo no meio do morph, ou um canvas parado no estado velho.

A receita (executada via console/eval na hora de medir; não é código que fica na cena) usa as estruturas reais do motor: como o loop persegue `tx,ty,tz` e a projeção lê `x,y,z`, forçar posição = alvo e renderizar UM frame manual dá o estado final exato.

```js
// receita de QA sobre o motor de historia.html/abertura.html (P com x..tz, frame(now))
window.__b(N_DO_BEAT);                       // aplica o beat
for(const p of P){ p.x=p.tx; p.y=p.ty; p.z=p.tz; }  // assenta o campo no alvo
frame(performance.now());                    // renderiza 1 frame agora, sem depender do rAF
```

Por que cada passo:

- Setar `p.x=p.tx` (e y, z) é seguro porque o lerp é idempotente no alvo: no próximo frame real, `(tx-x)=0` e nada se move. Você não quebra o motor, só pula a viagem.
- Chamar `frame(performance.now())` diretamente força um desenho imediato mesmo com o rAF throttled em background. O `dt` interno é clampado (`Math.min(.05, ...)`), então uma chamada manual não explode a física.
- Aviso: como o `frame` das cenas termina em `requestAnimationFrame(frame)`, a chamada manual agenda uma SEGUNDA cadeia de rAF concorrente. A física não muda de velocidade (o `dt` é compartilhado via `last`), mas gasta CPU dobrada. Use a receita só em contexto descartável de medição/screenshot, nunca deixe rodando numa sessão de apresentação real.
- Em negocio.html o equivalente pro campo dos 240 é assentar `FLD` (`p.x=p.tx; p.y=p.ty`) e, se a cena usa acumuladores lerpados (`alV, Rv, view`), setá-los no alvo (`alV=alT; Rv=RT`) antes do frame manual, senão o alpha da foto sai no meio do fade.
- Nunca conclua QA visual "esperando um tempo": em aba background o tempo não anda pro rAF. Assente e renderize.
