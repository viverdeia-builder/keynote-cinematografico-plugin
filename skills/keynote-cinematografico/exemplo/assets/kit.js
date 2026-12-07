/* ==========================================================================
   PALESTRA EXEMPLO · motor das cenas (assets/kit.js)
   Motor de cenas com corpo de luz, vestido pro "dia da IA".
   API (global V):
     V.cena({beats, on(n, prev), init()})  registra window.__b(n); fora do condutor clique/setas avançam e 'f' tela cheia
     V.estado(n)        liga .on em [data-in]/[data-out] e .at em [data-at]
     V.depois(ms, fn)   timer que morre na troca de beat
     V.conta(el, alvo, {dur, casas, pre, suf, de})  contador com guarda
     V.digita(el, txt, {cps, fim, atraso}) · V.cheio(el, txt)
     V.prng(seed)       Park-Miller em float (determinístico)
     V.ceu(hora)        monta o céu (só fora do condutor; dentro, o céu é do condutor) · V.hora(h) troca a hora
     V.ico(nome)        SVG de um ícone de traço
     V.fundo({corpo, zonas, desenha})  canvas de tela cheia pro corpo de luz e desenhos da cena
     V.corpo({n, seed}) corpo de luz (milhares de pontos) que muda de forma; cor neutra e destaque vêm da hora
   Coordenadas de palco: 1920x1080.
   ========================================================================== */
(function(){
  var V = window.V = {};
  var TAU = 6.2832;
  V.base = (document.currentScript && document.currentScript.src || 'assets/kit.js').replace(/kit\.js.*$/, '');
  V.embed = /[?&]embed=1/.test(location.search);
  if (V.embed) document.documentElement.classList.add('embed');

  /* ---------- palco ---------- */
  V.fit = function(){ var k = Math.min(innerWidth/1920, innerHeight/1080); V.k = k; document.documentElement.style.setProperty('--k', k); };
  V.fit(); addEventListener('resize', V.fit);
  V.pausa = function(p){ (V._pausas || []).forEach(function(f){ f(p); }); };
  V.prng = function(seed){ var s = Math.floor(seed) % 2147483647; if (s <= 0) s += 2147483646; return function(){ s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; };

  /* ---------- a luz da cena ---------- */
  V.CORES = { azul:'10,132,255', verde:'48,209,88', ambar:'255,159,10', vermelho:'255,69,58', violeta:'145,89,254', magenta:'255,48,155', laranja:'255,103,0', ciano:'0,188,166', grafite:'29,29,31', amarelo:'255,152,0', cinza:'134,134,139' };
  V.luz = function(a, b){ var r = document.documentElement.style; r.setProperty('--lz', V.CORES[a] || a); r.setProperty('--lz2', V.CORES[b] || b || V.CORES[a] || a); };

  /* ---------- o céu e a hora ----------
     Cinco céus empilhados (um por hora), o sol e as estrelas. A hora certa acende; a troca leva ~2s.
     As estrelas só existem de madrugada (e somem com a aurora). */
  V.HORAS = ['noite', 'aurora', 'manha', 'dia', 'pleno'];
  var ESTRELA_AL = { noite: .26, aurora: .1, manha: 0, dia: 0, pleno: 0 };   /* poucas estrelas, só nas aberturas de noite (reprovação de 07/12/2026: estrelas em excesso) */
  V.hora = function(h){ if (V.HORAS.indexOf(h) < 0) return; document.documentElement.dataset.era = h;
    if (V.embed){ try { if (parent !== window && parent.V && parent.V.hora) parent.V.hora(h); } catch(e){} }
    if (V._ceu){ V._ceu.querySelectorAll('.c').forEach(function(c){ c.classList.toggle('on', c.dataset.h === h); }); V._estAlvo = ESTRELA_AL[h]; } };
  function novo(tag, cls){ var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  V.ceu = function(h){
    if (V._ceu) { V.hora(h); return V._ceu; }
    var c = novo('div'); c.id = 'ceu';
    V.HORAS.forEach(function(x){ var l = novo('div', 'c c-' + x); l.dataset.h = x; c.appendChild(l); });
    var cv = novo('canvas'); c.appendChild(cv); c.appendChild(novo('div', 'sol'));
    document.body.insertBefore(c, document.body.firstChild);
    var g = novo('div'); g.id = 'grao'; document.body.appendChild(g);
    V._ceu = c;
    /* estrelas: determinísticas, piscando devagar, com uma deriva quase parada */
    var x = cv.getContext('2d'), rnd = V.prng(2022), E = [], al = 0, W, H, d = Math.min(1.5, devicePixelRatio || 1);
    for (var i = 0; i < 110; i++){ var m = rnd(); E.push({ x: rnd(), y: Math.pow(rnd(), 1.35) * .92, r: .45 + rnd() * .6, f: rnd() * 6.28, s: .3 + rnd() * .8, q: false }); }
    function medir(){ W = innerWidth; H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); }
    medir(); addEventListener('resize', medir);
    var last = performance.now(), t = 0;
    (function q(now){
      var dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; t += dt;
      al += ((V._estAlvo || 0) - al) * (1 - Math.exp(-dt * 1.2));
      x.clearRect(0, 0, W, H);
      if (al > .01){
        for (var i = 0; i < E.length; i++){ var e = E[i], tw = .55 + .45 * Math.sin(t * e.s + e.f), a = al * tw * (e.q ? 1 : .8) * (1 - e.y * .55);
          var px = ((e.x + t * .0016) % 1) * W, py = e.y * H;
          x.fillStyle = 'rgba(222,234,248,' + a.toFixed(3) + ')'; x.beginPath(); x.arc(px, py, e.r, 0, 6.2832); x.fill();
          if (e.q){ var gg = x.createRadialGradient(px, py, 0, px, py, e.r * 7); gg.addColorStop(0, 'rgba(203,220,238,' + (a * .35).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(203,220,238,0)'); x.fillStyle = gg; x.beginPath(); x.arc(px, py, e.r * 7, 0, 6.2832); x.fill(); }
        }
      }
      requestAnimationFrame(q);
    })(last);
    V.hora(h || document.documentElement.dataset.era || 'pleno');
    return c;
  };

  /* ---------- palavras ---------- */
  V.palavras = function(root){
    (root || document).querySelectorAll('.pal').forEach(function(el){
      if (el._split) return; el._split = 1; var i = 0;
      (function walk(node){
        Array.prototype.slice.call(node.childNodes).forEach(function(c){
          if (c.nodeType === 3){
            var parts = c.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
            parts.forEach(function(p){ if (!p) return;
              if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
              else { var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = p; frag.appendChild(s); } });
            node.replaceChild(frag, c);
          } else if (c.nodeType === 1){
            if (c.tagName === 'BR') return;
            if (c.classList.contains('grad') || c.classList.contains('nw') || c.classList.contains('uno')){ c.classList.add('w'); c.style.setProperty('--i', i++); }
            else walk(c);
          }
        });
      })(el);
    });
  };

  /* ---------- estados ---------- */
  V.estado = function(n){
    document.body.dataset.b = n;
    document.querySelectorAll('[data-in]').forEach(function(el){
      var a = +el.dataset.in, z = el.dataset.out != null ? +el.dataset.out : 999;
      el.classList.toggle('on', n >= a && n < z);
    });
    document.querySelectorAll('[data-at]').forEach(function(el){
      var lst = el.dataset.at.split(/\s+/).map(Number);
      el.classList.toggle('at', lst.indexOf(n) >= 0);
    });
  };

  /* ---------- timers presos ao beat ---------- */
  var timers = [];
  V.depois = function(ms, fn){ var id = setTimeout(function(){ var j = timers.indexOf(id); if (j >= 0) timers.splice(j, 1); fn(); }, ms); timers.push(id); return id; };
  V.limpa = function(){ timers.forEach(clearTimeout); timers.length = 0; };

  /* ---------- contador ---------- */
  function fmt(v, casas){ var s = v.toFixed(casas || 0).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); }
  V.fmt = fmt;
  V.conta = function(el, alvo, o){
    o = o || {}; var g = el._g = (el._g || 0) + 1; var de = o.de != null ? o.de : 0, dur = o.dur != null ? o.dur : 1600, t0 = performance.now();
    var pre = o.pre || '', suf = o.suf || '';
    if (dur <= 0){ el.textContent = pre + fmt(alvo, o.casas) + suf; return; }
    (function f(now){ if (el._g !== g) return; var p = Math.min(1, Math.max(0, (now - t0) / dur)); var e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + fmt(de + (alvo - de) * e, o.casas) + suf; if (p < 1) requestAnimationFrame(f); else if (o.fim) o.fim(); })(t0);
  };
  V.para = function(el){ el._g = (el._g || 0) + 1; };

  /* ---------- digitação ---------- */
  V.digita = function(el, txt, o){
    o = o || {}; var g = el._g = (el._g || 0) + 1, cps = o.cps || 40, t0 = performance.now() + (o.atraso || 0), i = -1;
    el.textContent = ''; el.classList.add('cursor');
    (function f(now){ if (el._g !== g) return; var n = Math.max(0, Math.min(txt.length, Math.floor((now - t0) / 1000 * cps)));
      if (n !== i){ i = n; el.textContent = txt.slice(0, i); }
      if (i < txt.length) requestAnimationFrame(f); else { if (!o.cursor) el.classList.remove('cursor'); if (o.fim) o.fim(); } })(performance.now());
  };
  V.cheio = function(el, txt){ el._g = (el._g || 0) + 1; el.textContent = txt; el.classList.remove('cursor'); };


  /* ---------- o trilho das cinco regras (telas do método): V.regras(3) acende a terceira ---------- */
  V.REGRAS = ['Meça antes de mexer', 'Uma dor por vez', 'Peça pronta antes de projeto', 'Freio antes de volume', 'Dono, data e número'];
  V.regras = function(atual){
    var palco = document.querySelector('.palco'); if (!palco || palco.querySelector('.trilho5')) return;
    var t = document.createElement('div'); t.className = 'trilho5'; t.dataset.in = '0';
    V.REGRAS.forEach(function(nome, i){ var s = document.createElement('span'), b = document.createElement('b');
      b.textContent = '0' + (i + 1); s.appendChild(b); s.appendChild(document.createTextNode(nome));
      if (i + 1 === atual) s.className = 'at'; else if (i + 1 < atual) s.className = 'feito'; t.appendChild(s); });
    palco.appendChild(t);
  };

  /* ---------- cena ---------- */
  V.cena = function(cfg){
    var cur = -1, total = cfg.beats || 1;
    V.palavras(); V.monta();
    function ir(n){
      n = Math.max(0, Math.min(total - 1, n | 0));
      if (n === cur) return;
      var prev = cur; cur = n; V.b = n;
      V.limpa(); V.estado(n);
      if (cfg.on) try { cfg.on(n, prev); } catch(e){ console.error(e); }
    }
    window.__b = ir;
    if (!V.embed) V.ceu(document.documentElement.dataset.era);
    if (cfg.init) cfg.init();
    if (!V.embed){
      addEventListener('click', function(){ ir(cur + 1); });
      addEventListener('keydown', function(e){
        if (['ArrowRight','ArrowDown',' ','PageDown','Enter'].indexOf(e.key) >= 0){ e.preventDefault(); ir(cur + 1); }
        else if (['ArrowLeft','ArrowUp','PageUp'].indexOf(e.key) >= 0){ e.preventDefault(); ir(cur - 1); }
        else if (e.key === 'f'){ if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); }
      });
      var go = function(){ ir(0); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
      var d = document.createElement('div'); d.className = 'so-solo'; d.textContent = 'clique · setas · f'; document.body.appendChild(d);
    }
    return { get b(){ return cur; } };
  };

  /* abertura de capítulo: mede o ano e calcula pra onde ele desliza no clique 1 (borda esquerda em 140) */
  V.abre = function(){
    var mv = document.querySelector('.abre-an .mv'); if (!mv) return;
    var faz = function(){ var s = parseFloat(getComputedStyle(mv).getPropertyValue('--s')) || .72, w = mv.offsetWidth;
      mv.style.setProperty('--tx', Math.round(140 + w * s / 2 - 960) + 'px'); };
    faz(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(faz);
  };

  /* monta os bonecos e os ícones declarados no HTML */
  V.monta = function(root){
    (root || document).querySelectorAll('[data-ico]').forEach(function(el){ if (el._ok) return; el._ok = 1; el.innerHTML = V.ico(el.dataset.ico); });
  };


  /* ---------- ícones da casa (24x24) · família "sólido em duas camadas" ----------
     Cada ícone é feito de formas cheias: a camada principal em currentColor e a camada de apoio
     na mesma cor com opacidade .38. Geometria: cantos de raio 2.5, círculos e cortes retos de 45°.
     Assinatura: o canto de cima à direita cortado em 45° (o corte do "Λ" do monograma).
     A marca da casa é o monograma oficial (ver V.ico). Estrela, brilho, raio e cérebro não existem aqui. */
  function nn(v){ return Math.round(v * 100) / 100; }
  function P(d){ return '<path d="' + d + '"/>'; }                    /* camada principal */
  function S(d){ return '<path opacity=".38" d="' + d + '"/>'; }      /* camada de apoio */
  function T(d, apoio){ return '<path' + (apoio ? ' opacity=".38"' : '') + ' d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="butt" stroke-linejoin="miter"/>'; }  /* traço, só onde não tem jeito */
  /* retângulo da casa: cantos de raio r e o canto de cima à direita cortado em 45° (c) */
  function Q(x, y, w, h, c, r){ c = c == null ? 5 : c; r = r == null ? 2.5 : r;
    return 'M' + nn(x + r) + ' ' + y + 'H' + nn(x + w - c) + 'L' + nn(x + w) + ' ' + nn(y + c) + 'V' + nn(y + h - r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'H' + nn(x + r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'V' + nn(y + r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'z'; }
  /* retângulo comum (r = 0 dá canto vivo) e círculo, pra compor e pra vazar (fill-rule evenodd) */
  function R(x, y, w, h, r){ if (!r) return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'z';
    return 'M' + nn(x + r) + ' ' + y + 'h' + nn(w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + nn(h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + nn(2 * r - w) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + nn(2 * r - h) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'z'; }
  function O(cx, cy, r){ return 'M' + nn(cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + nn(2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + nn(-2 * r) + ' 0z'; }
  var BUSTO = 'M3.5 20V19L9 13.5h6L20.5 19v1a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 20z';
  var OLHO = 'M1.5 12A12.12 12.12 0 0 1 22.5 12 12.12 12.12 0 0 1 1.5 12z';
  var ICO = {

    doc: S(R(3.5, 5.6, 14, 16.4, 2.5)) + P(Q(6, 2, 14.5, 17.6, 5) + R(9.2, 9.8, 8.1, 1.9) + R(9.2, 13.6, 5.2, 1.9)),
    usuario: P(O(12, 7, 4.4)) + S(BUSTO),
    pasta: S('M2 6.5A2.5 2.5 0 0 1 4.5 4H9l2.5 2.5h8A2.5 2.5 0 0 1 22 9v8.5H2z') + P(Q(2, 10, 20, 10.5, 4)),
    seta: S(R(3, 10.6, 11, 2.8)) + P('M14 5l7 7-7 7z'),
    mao: P('M6.6 6.35a1.35 1.35 0 0 1 2.7 0V12H6.6zM10.2 3.85a1.35 1.35 0 0 1 2.7 0V12h-2.7zM13.8 4.75a1.35 1.35 0 0 1 2.7 0V12h-2.7zM17.4 7.55a1.35 1.35 0 0 1 2.7 0V12h-2.7z') +
         P('M6.6 11.5h13.5V13a5 5 0 0 1-5 5h-3.5a5 5 0 0 1-5-5z') + P('M10.45 14.55L5.15 9.25A1.35 1.35 0 0 0 3.25 11.15l5.3 5.3z') + S(R(8.4, 19.2, 9.9, 2.8, .8)),
    livro: P('M4.5 4h4.9l1.9 1.9v15.6l-1.9-1.9H4.5A2.5 2.5 0 0 1 2 17.1V6.5A2.5 2.5 0 0 1 4.5 4z') + S('M12.7 5.9L14.6 4h3.9L22 7.5v9.6a2.5 2.5 0 0 1-2.5 2.5h-4.9l-1.9 1.9z'),
    chat: S('M11 8.5h8.5A2.5 2.5 0 0 1 22 11v5a2.5 2.5 0 0 1-2.5 2.5V22L16 18.5h-5A2.5 2.5 0 0 1 8.5 16v-5A2.5 2.5 0 0 1 11 8.5z') + P('M4.5 2.5h9L18 7v4.5a2.5 2.5 0 0 1-2.5 2.5h-7l-4 4v-4A2.5 2.5 0 0 1 2 11.5V5a2.5 2.5 0 0 1 2.5-2.5z'),
    alvo: S(O(12, 12, 10)) + P(O(12, 12, 6.6) + O(12, 12, 4.1)) + P(O(12, 12, 1.9)),
    lupa: S(O(10.5, 10.5, 5.6)) + P(O(10.5, 10.5, 8.2) + O(10.5, 10.5, 5.6)) + P('M16.73 14.47l5.3 5.3-2.26 2.26-5.3-5.3z'),
    lapis: P('M4 20l2.19-.64-1.55-1.55z') + S('M4.64 17.81l.95-3.29 3.89 3.89-3.29.95z') + P('M5.59 14.52l7.92-7.92 3.89 3.89-7.92 7.92z') + S('M14.36 5.75l2.76-2.76 3.89 3.89-2.76 2.76z'),
    time: S(O(17.2, 8.6, 3.1)) + S('M14 14.8h5.2l3.3 3.3V20a1.5 1.5 0 0 1-1.5 1.5h-3.3v-3z') + P(O(9, 7.5, 3.8)) + P('M1.5 20V19l5-5h5l5 5v1a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 20z'),
    relogio: S(O(12, 12, 7.6)) + P(O(12, 12, 10) + O(12, 12, 7.6)) + T('M12 6.8V12l3.4 3.4'),
    olho: P(OLHO + O(12, 12, 4.7)) + S(O(12, 12, 4.7)) + P(O(12, 12, 2.2)),
    olhoNao: S(OLHO + O(12, 12, 4.7)) + S(O(12, 12, 2.2)) + T('M4.2 3.2l16.6 16.6'),
    grafico: S(Q(2.5, 13, 5, 8.5, 2.5, 1.2)) + P(Q(9.5, 8, 5, 13.5, 2.5, 1.2)) + P(Q(16.5, 2.5, 5, 19, 2.5, 1.2)),
    cadeado: S('M6.4 14V8.1a5.6 5.6 0 0 1 11.2 0V14h-2.7V8.1a2.9 2.9 0 0 0-5.8 0V14z') + P(Q(3.5, 10, 17, 12, 4) + 'M12 13.2a1.9 1.9 0 0 1 .95 3.55V19h-1.9v-2.25A1.9 1.9 0 0 1 12 13.2z'),
    mic: P(R(8.4, 2, 7.2, 12.4, 3.6)) + T('M4.8 9.5v3l4.5 4.5h5.4l4.5-4.5v-3M12 17v3.7M7.8 20.7h8.4', 1),
    lista: S(R(2.5, 4, 3.2, 3.2, .8) + R(2.5, 10.4, 3.2, 3.2, .8) + R(2.5, 16.8, 3.2, 3.2, .8)) + P(Q(8, 4, 13.5, 3.2, 2, .8)) + P(Q(8, 10.4, 13.5, 3.2, 2, .8)) + P(Q(8, 16.8, 13.5, 3.2, 2, .8)),
    globo: S(O(12, 12, 7.7)) + P(O(12, 12, 10) + O(12, 12, 7.7)) + P(R(3, 10.85, 18, 2.3)) + P('M12 3a4.9 9 0 0 1 0 18a4.9 9 0 0 1 0-18zM12 5.6a2.6 6.4 0 0 1 0 12.8a2.6 6.4 0 0 1 0-12.8z'),
    coracao: P('M12 21.5L3.73 13.23A5.85 5.85 0 0 1 12 4.96z') + S('M12 4.96a5.85 5.85 0 0 1 8.27 8.27L12 21.5z'),
    x: T('M5.5 5.5l13 13M18.5 5.5l-13 13'),
    tomada: S(R(7.6, 2, 2.8, 6) + R(13.6, 2, 2.8, 6) + R(10.6, 17, 2.8, 5)) + P('M6.5 8h11A1.5 1.5 0 0 1 19 9.5v3L14.5 17h-5L5 12.5v-3A1.5 1.5 0 0 1 6.5 8z'),
    tela: P(Q(2, 3, 20, 13.5, 4.5)) + S('M10.3 16.5h3.4v2.6H17v2.4H7v-2.4h3.3z'),
    repete: T('M3.6 12.6V9.9L7 6.5h9') + P('M15.8 2.1l4.4 4.4-4.4 4.4z') + T('M20.4 11.4v2.7L17 17.5H8.2', 1) + S('M8.2 13.1l-4.4 4.4 4.4 4.4z'),
    escudo: P('M12 3H6a2.5 2.5 0 0 0-2.5 2.5v7L12 21z') + S('M12 3h4l4.5 4.5v5L12 21z'),
    check: T('M4.6 12.4l5.3 5.3 9.6-9.6'),
    camada: P('M12 1.6l10 5.2-10 5.2L2 6.8z') + T('M3.2 11.8l8.8 4.6 8.8-4.6', 1) + T('M3.2 16l8.8 4.6 8.8-4.6', 1),
    agenda: S(Q(2.5, 4.5, 19, 17, 3.5)) + P('M5 4.5h13L21.5 8v2.4h-19V7A2.5 2.5 0 0 1 5 4.5z') + P(R(7.2, 2, 2.6, 4) + R(14.2, 2, 2.6, 4)) + P(Q(13, 13.2, 5.2, 5.2, 1.8, .8)),
    /* o resto do mapa, no mesmo desenho */
    mais: T('M12 4.5v15M4.5 12h15'),
    chave: P(O(7.5, 16.5, 5.2) + O(7.5, 16.5, 2)) + P('M9.65 12.45l9.6-9.6 1.91 1.91-9.6 9.6z') + S('M18.59 7.33l1.42-1.42 1.7 1.7-1.42 1.42zM15.69 10.23l1.42-1.42 1.7 1.7-1.42 1.42z'),
    email: S('M4.5 4.5H19l3 3-10 6.4L2 7.5V7a2.5 2.5 0 0 1 2.5-2.5z') + P('M2 9.9l10 6.4 10-6.4V17a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17z'),
    nuvem: S(O(15.8, 8.6, 5.6)) + P('M7 19.5a5 5 0 0 1-.9-9.92A6.5 6.5 0 0 1 18.6 10.6a4.5 4.5 0 0 1-1.1 8.9z'),
    cursor: P('M4 3l16 6.3-6.6 2.8-2.8 6.6z') + S('M12.6 14.5l1.9-1.9 6.5 6.5-1.9 1.9z'),
    aviao: P('M2.5 10.8l19-8.3-10.9 10.9z') + S('M21.5 2.5l-8.3 19-2.6-8.1z'),
    telefone: P(Q(6.5, 2, 11, 20, 3.5, 2.5) + R(8.7, 6.4, 6.6, 9.8)) + S(R(8.7, 6.4, 6.6, 9.8)),
    sino: P('M12 2.5A6.5 6.5 0 0 1 18.5 9v5.5l3 3h-19l3-3V9A6.5 6.5 0 0 1 12 2.5z') + S('M8.8 19h6.4a3.2 3.2 0 0 1-6.4 0z'),
    lixo: S('M9 2h6v2.2h6v2.6H3V4.2h6z') + P('M5 8.3h14l-1 11.4a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8z' + R(9.2, 11, 1.7, 7.3) + R(13.1, 11, 1.7, 7.3)),
    cartao: P(Q(2, 4.5, 20, 15, 4.5) + R(2, 9.6, 20, 2.8) + R(5, 15, 5, 1.8)) + S(R(2, 9.6, 20, 2.8)),
    pausa: P(Q(5, 3.5, 5, 17, 2.2, 1.2)) + P(Q(14, 3.5, 5, 17, 2.2, 1.2)),
    play: P('M7 3.2L20.5 12 7 20.8z'),
    moeda: S(O(12, 12, 7.6)) + P(O(12, 12, 10) + O(12, 12, 7.6)) + P('M12 7.8l4.2 4.2-4.2 4.2-4.2-4.2z'),
    qr: P(R(2.6, 2.6, 7.6, 7.6, 1.4) + R(4.8, 4.8, 3.2, 3.2)) + P(R(13.8, 2.6, 7.6, 7.6, 1.4) + R(16, 4.8, 3.2, 3.2)) + P(R(2.6, 13.8, 7.6, 7.6, 1.4) + R(4.8, 16, 3.2, 3.2)) + S(R(13.8, 13.8, 3.2, 3.2) + R(18.2, 18.2, 3.2, 3.2) + R(13.8, 18.2, 3.2, 3.2))
  };
  /* apelidos: nomes antigos que as telas ainda chamam. Brilho, estrela, raio e cérebro viram a marca IΛ */
  ICO.envia = ICO.aviao;
  /* o monograma oficial do Viver de IA (arquivo do designer, em vetor). É a marca da casa: entra onde é a casa
     ou um agente da casa. Nunca redesenhar. Nomes antigos (ia, faisca, estrela, raio, cerebro) caem nele. */
  var VIA = 'M108.0 161.4C114.5 170.5 129.1 166.0 129.1 154.7L129.1 4.3L112.9 4.3L112.9 139.7L20.6 4.3L0.0 4.3L107.9 161.1L108.0 161.4M160.3 4.4L160.3 166.1L143.7 166.1L143.7 4.4L160.3 4.4M196.0 9.2C189.5 0.0 174.9 4.5 174.9 15.8L174.9 166.3L191.1 166.3L191.1 30.9L283.4 166.3L304.0 166.3L196.1 9.4L196.0 9.2';
  var MARCA = { ia: 1, via: 1, faisca: 1, cerebro: 1, estrela: 1, raio: 1 };
  V.ico = function(n){
    if (MARCA[n] || !ICO[n]) return '<svg class="ico-via" viewBox="0 0 304 170.5" fill="currentColor" aria-label="Viver de IA"><path d="' + VIA + '"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="currentColor"><g fill="currentColor" fill-rule="evenodd">' + ICO[n] + '</g></svg>'; };

  /* ==========================================================================
     fundo: um canvas de tela cheia pro corpo de pontos e pros desenhos da cena.
     No tema claro o fundo é liso: nada de linha, nada de poeira.
     ========================================================================== */
  V.fundo = function(o){
    o = o || {};
    var cv = document.createElement('canvas'); cv.className = 'fx'; document.body.appendChild(cv);
    if (o.frente) cv.style.zIndex = 20;
    var ctx = cv.getContext('2d'), dpr = Math.min(o.dpr || 1.5, window.devicePixelRatio || 1);
    var W, H, k, ox, oy, F = { k: 1 };
    F.p2s = function(x, y){ return [x * k + ox, y * k + oy]; };
    function medir(){
      W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      k = Math.min(W / 1920, H / 1080); ox = (W - 1920 * k) / 2; oy = (H - 1080 * k) / 2; F.k = k;
    }
    medir(); addEventListener('resize', medir);
    var t = 0, last = performance.now(), parado = false;
    function quadro(now){
      if (parado) return;
      var dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; t += dt;
      ctx.clearRect(0, 0, W, H);
      var M = { W: W, H: H, k: k, ox: ox, oy: oy };
      if (o.corpo) o.corpo.desenha(ctx, t, dt, F, M);
      if (o.desenha) o.desenha(ctx, t, dt, F, M);
      requestAnimationFrame(quadro);
    }
    document.addEventListener('visibilitychange', function(){ if (document.hidden) parado = true; else if (parado){ parado = false; last = performance.now(); requestAnimationFrame(quadro); } });
    (V._pausas = V._pausas || []).push(function(p){ if (p) parado = true; else if (parado){ parado = false; last = performance.now(); requestAnimationFrame(quadro); } });
    requestAnimationFrame(quadro);
    return F;
  };

  /* ==========================================================================
     CORPO DE PONTOS · milhares de pontos de tinta que mudam de forma a cada clique.
     É o motor das palestras (o corpo de luz), no tema claro: tinta sobre branco.
     O ponto colorido (cor da cena) é o que importa; o grafite é o contexto.
     Formas (V.formas.*) devolvem pontos [x, y, z, cor]: maior dimensão de -1 a 1, y pra baixo, cor 1 = cor da cena, 0 = grafite.
     Campos da vista: f, cx, cy, R, tilt, modo ('frente' | 'gira' | 'balanca'), spin, amp, pulse, al, zonas [[x,y,w,h]], cor 'r,g,b'.
     ========================================================================== */
  V.fontes = (document.fonts && document.fonts.load) ? Promise.all([
    document.fonts.load('650 100px "Geist"'), document.fonts.load('300 100px "Geist"'), document.fonts.load('italic 330 100px "Geist"'), document.fonts.load('500 100px "Geist Mono"')
  ]).then(function(){ V.fontesOK = true; }, function(){ V.fontesOK = true; }) : (V.fontesOK = true, { then: function(f){ f(); } });

  V.formas = (function(){
    var A = {}, rnd = V.prng(4242), NP = 4200;
    A.semente = function(s){ rnd = V.prng(s); return A; };
    function ent(a, b){ return a + rnd() * (b - a); }
    A.silhueta = function(SW, SH, desenhar, op){
      op = op || {};
      var oc = document.createElement('canvas'); oc.width = SW; oc.height = SH;
      var o = oc.getContext('2d'); o.fillStyle = '#fff'; o.strokeStyle = '#fff'; o.lineJoin = 'round'; o.lineCap = 'round';
      desenhar(o, SW, SH);
      var d = o.getImageData(0, 0, SW, SH).data, hits = [], x, y;
      for (y = 0; y < SH; y++) for (x = 0; x < SW; x++){ var q = (y * SW + x) * 4; if (d[q + 3] > 120) hits.push(x, y, d[q] > 200 ? 1 : 0); }
      var out = [], n = hits.length / 3, M = op.n || NP, half = Math.max(SW, SH) / 2, prof = op.prof != null ? op.prof : .1;
      if (!n) return A.nuvem({ n: M });
      for (var i = 0; i < M; i++){
        var j = Math.floor(rnd() * n) * 3;
        out.push([(hits[j] + rnd() - .5 - SW / 2) / half, (hits[j + 1] + rnd() - .5 - SH / 2) / half, (rnd() - .5) * prof, op.cor != null ? op.cor : hits[j + 2]]);
      }
      return out;
    };
    A.texto = function(txt, op){
      op = op || {};
      var f = function(){
        var px = 260, font = op.serif ? ('italic ' + (op.peso || 300) + ' ' + px + 'px "Geist"') : ((op.peso || 650) + ' ' + px + 'px "Geist"');
        var mc = document.createElement('canvas').getContext('2d'); mc.font = font;
        var linhas = String(txt).split('\n'), w = 10;
        linhas.forEach(function(l){ w = Math.max(w, mc.measureText(l).width); });
        var SW = Math.ceil(w + 60), LH = px * 1.02, SH = Math.ceil(LH * linhas.length + 80);
        return A.silhueta(SW, SH, function(o){
          o.font = font; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = op.cor === 0 ? '#888' : '#fff';
          if (o.letterSpacing !== undefined) o.letterSpacing = op.serif ? '-8px' : '-12px';
          linhas.forEach(function(l, i){ o.fillText(l, SW / 2, 40 + LH * (i + .5)); });
        }, { prof: op.prof != null ? op.prof : .06, n: op.n });
      };
      f._fonte = true; return f;
    };
    A.nuvem = function(op){ op = op || {}; var out = [], M = op.n || NP, rx = op.rx || 1.5, ry = op.ry || .9, rz = op.rz || 1.2;
      for (var i = 0; i < M; i++){ var a = rnd() * TAU, r = Math.sqrt(rnd()); out.push([Math.cos(a) * r * rx, ent(-ry, ry), Math.sin(a) * r * rz, rnd() < (op.cor != null ? op.cor : .5) ? 1 : 0]); }
      return out; };
    A.esfera = function(op){ op = op || {}; var out = [], M = op.n || NP, GA = Math.PI * (3 - Math.sqrt(5)), q0 = op.raio || .7;
      for (var i = 0; i < M; i++){ var y = 1 - (i / (M - 1)) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), th = GA * i, q = q0 * (.9 + .1 * rnd());
        out.push([Math.cos(th) * r * q, y * q, Math.sin(th) * r * q, 1]); }
      return out; };
    A.anel = function(op){ op = op || {}; var out = [], M = op.n || NP, r0 = op.r || .8, e = op.esp || .05;
      for (var i = 0; i < M; i++){ var a = rnd() * TAU, r = r0 + (rnd() + rnd() - 1) * e; out.push([Math.cos(a) * r, (rnd() - .5) * e, Math.sin(a) * r, 1]); }
      return out; };
    A.grade = function(cols, rows, op){ op = op || {}; var out = [], M = op.n || NP, ac = op.acesos, w = 2, h = 2 * rows / cols * (op.prop || 1), raio = op.raio || .32;
      for (var i = 0; i < M; i++){ var c = Math.floor(rnd() * cols), r = Math.floor(rnd() * rows), a = rnd() * TAU, rr = Math.sqrt(rnd()) * raio;
        var cw = w / cols, ch = h / rows;
        out.push([-1 + (c + .5) * cw + Math.cos(a) * rr * cw, -h / 2 + (r + .5) * ch + Math.sin(a) * rr * cw, (rnd() - .5) * .06, (!ac || ac.indexOf(r * cols + c) >= 0) ? 1 : 0]); }
      return out; };
    A.caminho = function(pts, op){ op = op || {}; var out = [], M = op.n || NP, e = op.esp || .012, seg = [], tot = 0;
      for (var i = 1; i < pts.length; i++){ var L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(L); tot += L; }
      for (var k = 0; k < M; k++){ var u = rnd() * tot, j = 0; while (j < seg.length - 1 && u > seg[j]){ u -= seg[j]; j++; } var t = seg[j] ? u / seg[j] : 0;
        out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t + (rnd() - .5) * e, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t + (rnd() - .5) * e, (rnd() - .5) * (op.prof || .05), 1]); }
      return out; };
    return A;
  })();

  V.corpo = function(o){
    o = o || {};
    var N = Math.round((o.n || 4200) * 1.2), rnd = V.prng(o.seed || 77), P = [], C = {};
    for (var n = 0; n < N; n++){ var a0 = rnd() * TAU, r0 = .8 + rnd() * 1.1;
      P.push({ x: Math.cos(a0) * r0, y: rnd() * 2 - 1, z: Math.sin(a0) * r0, tx: 0, ty: 0, tz: 0, c: 1, sp: .55 + rnd() * .8, tw: rnd() * TAU, jx: (rnd() - .5) * .011, jy: (rnd() - .5) * .011 }); }
    var base = { cx: 960, cy: 540, R: 380, tilt: 0, modo: 'frente', spin: .12, amp: .14, pulse: 0, al: 1, zonas: [], cor: null };
    var alvo = null, vw = { cx: 960, cy: 540, R: 380, tilt: 0, pulse: 0, al: 0, ang: 0 }, formaAtual = null, kickT = -1e9, prim = true;
    function resolve(f){ if (typeof f !== 'function') return f; if (!f._c || (f._fonte && !f._ok && V.fontesOK)){ f._c = f(); f._ok = !!V.fontesOK; } return f._c; }
    function alvos(Fm){ if (!Fm || Fm === formaAtual) return; formaAtual = Fm; kickT = performance.now(); var M = Fm.length, ant = -1;
      for (var i = 0; i < N; i++){ var j = N > M ? Math.floor(i * M / N) : i % M, q = Fm[j], d = j === ant ? 1 : 0; ant = j;
        P[i].tx = q[0] + d * P[i].jx; P[i].ty = q[1] + d * P[i].jy; P[i].tz = q[2]; P[i].c = q[3] == null ? 1 : q[3]; } }
    C.vista = function(v){
      var nv = {}, k; for (k in base) nv[k] = base[k]; for (k in (v || {})) nv[k] = v[k];
      if (!v || !v.f){ nv.al = v && v.al != null ? v.al : 0; nv.f = alvo ? alvo.f : null; }
      alvo = nv; if (nv.f) alvos(resolve(nv.f));
      if (nv.f && nv.f._fonte && !V.fontesOK) V.fontes.then(function(){ if (alvo === nv){ formaAtual = null; alvos(resolve(nv.f)); } });
      if (prim){ prim = false; vw.cx = nv.cx; vw.cy = nv.cy; vw.R = nv.R * .86; vw.tilt = nv.tilt; }
      return C;
    };
    C.n = N; C.pontos = P;
    var lotes = []; for (var li = 0; li < 24; li++) lotes.push([]);
    function poe(cor, al, x, y, r){ if (al < .014) return; var l = Math.min(11, Math.floor(al / .95 * 12)); lotes[cor * 12 + l].push(x, y, r); }
    function zonaF(x, y, Z){ for (var z = 0; z < Z.length; z++){ var q = Z[z]; if (x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[3]) return .1; } return 1; }
    C.desenha = function(ctx, t, dt, Fd, m){
      if (!alvo) return;
      var c = alvo, e = 1 - Math.exp(-dt * 2.4), k = m.k;
      vw.cx += (c.cx - vw.cx) * e; vw.cy += (c.cy - vw.cy) * e; vw.R += (c.R - vw.R) * e; vw.tilt += (c.tilt - vw.tilt) * e;
      vw.pulse += (c.pulse - vw.pulse) * e; vw.al += (c.al - vw.al) * (1 - Math.exp(-dt * 3));
      var giro = Math.round(vw.ang / TAU) * TAU;
      if (c.modo === 'gira') vw.ang += dt * c.spin;
      else if (c.modo === 'balanca') vw.ang += (giro + c.amp * Math.sin(t * .42) - vw.ang) * (1 - Math.exp(-dt * 3));
      else vw.ang += (giro - vw.ang) * (1 - Math.exp(-dt * 3.2));
      if (vw.al < .012 && c.al < .012) return;
      var Z = c.zonas || [], kick = Math.max(0, 1 - (performance.now() - kickT) / 900);
      var cosA = Math.cos(vw.ang), sinA = Math.sin(vw.ang), cosT = Math.cos(vw.tilt), sinT = Math.sin(vw.tilt);
      var R = vw.R * (1 + vw.pulse * .04 * Math.sin(t * 2.6));
      for (var i = 0; i < N; i++){
        var p = P[i], kk = Math.min(1, dt * (3 + 3.6 * kick) * p.sp);
        p.x += (p.tx - p.x) * kk; p.y += (p.ty - p.y) * kk; p.z += (p.tz - p.z) * kk;
        var bz = p.z + Math.sin(t * .6 * p.sp + p.tw) * .012;
        var X2 = p.x * cosA - bz * sinA, Z2 = p.x * sinA + bz * cosA, Y2 = p.y * cosT - Z2 * sinT; Z2 = p.y * sinT + Z2 * cosT;
        var s = 2 / (2 + Z2), qx = vw.cx + X2 * R * s, qy = vw.cy + Y2 * R * s;
        var tw = .74 + .26 * Math.sin(t * 1.5 * p.sp + p.tw);
        var al = Math.min(.95, Math.max(.06, (s - .6) * 1.5) * tw) * vw.al * zonaF(qx, qy, Z) * (p.c ? 1 : .5);
        poe(p.c ? 1 : 0, al, qx * k + m.ox, qy * k + m.oy, (.42 + s * .92) * k);
      }
      var cs = getComputedStyle(document.documentElement), cores = [c.neutro || cs.getPropertyValue('--pt').trim() || '110,147,191', c.cor || cs.getPropertyValue('--lz').trim() || '159,190,223'];
      for (var cc = 0; cc < 2; cc++) for (var l = 0; l < 12; l++){ var arr = lotes[cc * 12 + l]; if (!arr.length) continue;
        ctx.fillStyle = 'rgba(' + cores[cc] + ',' + ((l + .5) / 12 * .95).toFixed(3) + ')'; ctx.beginPath();
        for (var q = 0; q < arr.length; q += 3){ ctx.moveTo(arr[q] + arr[q + 2], arr[q + 1]); ctx.arc(arr[q], arr[q + 1], arr[q + 2], 0, TAU); }
        ctx.fill(); arr.length = 0; }
    };
    return C;
  };
})();
