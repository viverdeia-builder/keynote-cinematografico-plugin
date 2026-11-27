# QA beat a beat e deploy

Nada neste formato está pronto por parecer pronto no código. A regra máxima da casa é nunca afirmar feito sem evidência; aqui, evidência é a varredura completa mais screenshots olhados. Este arquivo tem o harness pronto e todas as pegadinhas de medição que já causaram diagnóstico errado.

## A varredura de 1920×1080 (rodar em TODA cena, TODO beat)

Servir o deck localmente (http.server ou preview), viewport 1920×1080, e rodar este eval por cena (ajustar o número de beats). Ele zera transições, percorre os beats e acusa texto visível estourando o rodapé (>85%) ou a lateral:

```js
(function(){ try{resize()}catch(e){}
  document.querySelectorAll('body *').forEach(e=>{ if(e.style) e.style.transitionDuration='0s'; });
  const iss=[];
  for(let b=0;b<N_BEATS;b++){
    try{ window.__b(b); }catch(e){ iss.push({b,err:e.message}); continue; }
    document.querySelectorAll('body *').forEach(el=>{
      if(!el.textContent||!el.textContent.trim()||el.children.length>2) return;
      const cs=getComputedStyle(el);
      if(cs.visibility==='hidden'||parseFloat(cs.opacity)<0.55||cs.display==='none') return;
      const r=el.getBoundingClientRect(); if(r.width<8||r.height<6||r.height>innerHeight*.88) return;
      const bp=r.bottom/innerHeight*100;
      if(bp>85&&bp<200) iss.push({b,t:el.textContent.trim().slice(0,24),bot:Math.round(bp)});
      if(r.right>innerWidth+4) iss.push({b,t:el.textContent.trim().slice(0,24),right:Math.round(r.right)});
    });
  }
  window.__b(0);
  return JSON.stringify(iss.slice(0,10));
})()
```

Interpretar com julgamento: conteúdo clipado dentro de container com overflow:hidden e rodapés aprovados são falsos positivos; o que importa é texto de leitura fora da zona segura.

## Pegadinhas de medição em preview (todas reais)

- **Aba em background PAUSA transições CSS.** getComputedStyle lê o valor congelado no meio da transição e você conclui errado (opacity 0 em elemento que estaria visível). Medir estado final exige `transitionDuration='0s'` inline em tudo, como no harness.
- **requestAnimationFrame é throttled em background.** Partículas e contadores travam no meio. Antes de screenshot, forçar assentamento: `P.forEach(p=>{p.x=p.tx;p.y=p.ty})` e chamar `frame(performance.now())` na mão.
- **Screenshot atrasa uma rodada.** O screenshot pode capturar o estado ANTERIOR ao último eval. Fazer um eval no-op entre o set do beat e o screenshot.
- **Viewport dessincroniza após location.href.** A página nova renderiza pequena num canto. Refazer o resize (preset desktop, depois 1920×1080) antes de medir ou fotografar.
- **Screenshot é obrigatório, não opcional.** Medir retângulos não pega foto cortada, layout feio nem texto ilegível. Nas cenas com foto de gente e número hero, OLHAR o screenshot em 1920. Esse passo já pegou erro que toda a medição numérica deixou passar.

## Disciplina de renumeração de beats

Ao inserir ou remover um beat, grep no arquivo por TODAS as ocorrências de `beat===`, `data-nb=`, `data-b=` e comparações equivalentes, e conferir uma a uma. Uma comparação esquecida deixa uma camada nunca ligar (tela vazia contando invisível, bug real de véspera). Depois de renumerar, rodar a varredura completa de novo.

## Console e produção

- Zero erro de console em todas as cenas, standalone e dentro do orquestrador.
- Deploy Cloudflare Pages (ajustar conta e projeto):

```bash
cd <projeto> && CLOUDFLARE_ACCOUNT_ID=<id> CLOUDFLARE_API_TOKEN=<seu-token> \
  wrangler pages deploy <pasta-do-deck> --project-name=<projeto> --branch=main --commit-dirty=true
```

- Propagação leva ~10 a 30s. Verificar produção com cache-bust E redirect: CF Pages responde **308 removendo .html** da URL, então `curl -s` sem `-L` devolve corpo vazio e o grep dá falso negativo. Sempre `curl -sL "https://dominio/cena.html?cb=$RANDOM" | grep -o "<string nova>"`.
- O 308 preserva query string, então `?embed=1` do iframe continua funcionando em produção.
- Nunca reportar "no ar" sem essa verificação de conteúdo em produção.

## Plano offline (internet de evento é risco real)

Os templates puxam a fonte Geist do CDN do Google Fonts. Num local de evento sem internet (ou com wifi instável), a fonte cai pro fallback do sistema e a tipografia do deck inteiro muda. Antes de qualquer evento:

1. Teste o deck com a rede desligada (modo avião) e OLHE a capa e uma cena de texto: se a diferença for inaceitável, self-hosteie as fontes.
2. Pra self-hostear: baixe os woff2 de Geist e Geist Mono, coloque em `assets/fonts/` e troque os `<link>` do Google Fonts por `@font-face` locais em cada cena e no orquestrador. Depois disso o deck vira 100% offline (as imagens já são locais por regra).
3. No dia, tenha o deck rodando de um servidor local (`python3 -m http.server`) como plano B do link publicado.

## Checklist de véspera de evento

1. Varredura beat a beat em 1920×1080 em todas as cenas.
2. Screenshots olhados: capa, toda cena com foto de gente, toda cena com número hero.
3. Zero erro de console.
4. Números revalidados contra as fontes vivas (queries prontas; ver copy-e-dados.md). Revalidar DE NOVO na manhã do evento.
5. Deploy + verificação de produção com curl -sL e cache-bust.
6. Teste offline feito (plano acima) se o local do evento não garante internet.
7. Testar o deck inteiro navegando de ponta a ponta no orquestrador (ida E volta: a navegação reversa é onde os bugs de estado moram).
