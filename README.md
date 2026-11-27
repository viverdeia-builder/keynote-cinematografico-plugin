# keynote-cinematografico

Versão do time, aberta: qualquer pessoa da Viver de IA instala direto pelo link, sem convite. Uso interno da Viver de IA.
Sem nenhum dado real: os números, nomes e fotos do exemplo são fictícios ou lugares marcados para os seus.

Plugin do time Viver de IA para criar apresentações de palco no formato cinematográfico da casa (web 3D): cenas HTML standalone com motor de partículas em canvas, beats dirigidos por `window.__b(n)`, orquestrador com transições de câmera 3D e gate de senha opcional. Zero build e zero dependência externa: fontes, fotos e logos moram dentro do deck, que roda sem internet.

## O que vem dentro

- **Skill `keynote-cinematografico`**: o método completo e a régua de qualidade, da narrativa ao palco. Dispara sozinha quando você pede uma apresentação de palco ao Claude.
  - 9 manuais de referência: **narrativa** (promessa, mapa de atos, roteiro cena a cena, revisão adversarial), anatomia de cena, orquestrador e transições, motor de partículas, motion e máquina de estados CSS, régua de telão, copy/fotos/integridade de números, QA e deploy, e **palco** (retomada, salto de cena, ensaio cronometrado, plano B).
  - **Régua de novembro de 2026** (`references/regua-novembro-2026.md`): as reprovações mais recentes (troca de tela, identidade navy, foto, ícone, aula com método desenhado, exercício, chamada pra ação, publicar). Vale por cima de qualquer regra antiga.
  - **Exemplo aprovado** (`exemplo/`): uma palestra exemplo fictícia (26 cenas) com o design aprovado da casa; os números e nomes são inventados, as fotos são lugares marcados para a sua foto. Todo deck novo começa copiando dela o condutor, o kit e a cena mais parecida. Senha do exemplo: `exemplo`.
  - 2 templates de anatomia mínima (`cena-base.html` e `orquestrador.html`), da versão de agosto: servem pra entender o contrato, não pra começar.
- **Comando `/keynote`**: invocação explícita, com as perguntas certas de briefing.

## Instalação

Com o repositório no GitHub do time:

```
/plugin marketplace add viverdeia-builder/keynote-cinematografico-plugin
/plugin install keynote-cinematografico@viver-de-ia-keynote
```

Para testar local sem instalar:

```
claude --plugin-dir "/caminho/para/keynote-cinematografico-plugin"
```

## Como usar

Do jeito natural: peça ao Claude "monta a apresentação do evento X" e a skill entra sozinha. Ou explícito: `/keynote tema do evento, data, plateia`.

A skill cuida da régua inteira: constrói a narrativa antes de qualquer tela (promessa, mapa de atos com minutagem, roteiro cena a cena, revisão adversarial), monta as cenas, faz o QA e prepara o dia do evento. As decisões de negócio continuam sendo de quem apresenta: qual número sobe e com que rótulo, o que fica blindado, e o bastidor concreto que só quem viveu tem.

## Regras da casa que o plugin carrega

- Nenhuma tela nasce antes de promessa, mapa de atos e roteiro cena a cena estarem aprovados. Toda cena declara o que o apresentador FALA e qual é a PROVA.
- Tudo grande pra telão; teto de clamp ≥ vw × 19.2 / vh × 10.8; nada relevante abaixo de 83% da altura.
- Motion sem flash: entrada é opacity, clip-path e blur. Transição entre cenas é movimento de câmera 3D com partículas, nunca fade preto.
- Copy sem travessão, sem exclamação, sem hype. Números só com fonte viva; estimativa marcada no slide.
- Foto de gente nunca em letterbox; proporção medida no browser.
- Nada é "pronto" sem varredura beat a beat em 1920×1080 e screenshots olhados.
- Recarregar no meio da palestra volta pro ponto exato, nunca pro começo. Ensaio é em voz alta e cronometrado, contra a minutagem do mapa de atos.

## Requisitos

- Claude Code (a skill e o comando carregam automaticamente com o plugin habilitado).
- Identidade visual: instale também o plugin do design system da Viver de IA (`/plugin marketplace add viverdeia-builder/viver-de-ia-ds` e depois `/plugin install viver-de-ia@viver-de-ia-ds`).
- Para atualizar depois: `/plugin marketplace update viver-de-ia-keynote`.
- Para deploy: conta Cloudflare Pages e wrangler autenticado (instruções em `skills/keynote-cinematografico/references/qa-e-deploy.md`).
