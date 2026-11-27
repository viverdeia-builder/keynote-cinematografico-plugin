# Copy, fotos e integridade de dados

A plateia deste formato é qualificada (empresários, pares do apresentador). Copy inflada e número frágil destroem a credibilidade que o visual construiu. Estas regras são de aplicação obrigatória e várias são "regra pra sempre" da casa.

## Copy

- **Sem travessão no meio de frase, em NENHUM material.** Inclusive `<title>` das páginas: o separador é `·`. Use ponto, dois pontos ou parênteses.
- **Zero exclamação, zero hype, zero clichê de IA** (nada de "revolucione", "o futuro chegou", punchlines de guru). Tom: fundador falando entre pares, direto, número em vez de adjetivo.
- **Frase dura sempre sobre SI, nunca sobre a plateia.** "Eu errei X" funciona; "vocês estão errando X" queima o apresentador.
- **Quebra de linha com inteligência contextual.** Nomes e termos-chave nunca quebram no meio: envolver em `<span class="nw">` com `.nw{white-space:nowrap}`. Título que não cabe numa linha ganha lockup deliberado de duas linhas com `<br>`, nunca quebra natural criando palavra órfã.
- **Silêncio editorial.** Não repetir no slide o que o apresentador vai falar; o slide dá o número e a âncora, a fala dá o resto. Uma linha forte vale mais que três médias.
- Cada slide de dado tem UMA ideia. Se a copy precisa de duas frases explicando, o beat deve virar dois.

## Integridade de números (travas de palco)

Plateia qualificada cruza número ao vivo. Antes de qualquer número subir ao palco:

1. **Fonte viva e citável.** Cada número tem a query ou documento de origem anotado no material de trabalho. Sem fonte, não sobe.
2. **Rotular exatamente o que o número é.** Receita reconhecida não é bookings; contagem ativa não é contagem histórica. Errar rótulo é pior que não mostrar.
3. **Nunca usar agregados sujos.** Somas de campos preenchidos à mão (valores digitados à mão, como receita gerada) carregam lançamentos absurdos e duplicatas. Contagens (counts) são sólidas; somas exigem auditoria caso a caso.
4. **Estimativa é marcada NO SLIDE** (selo discreto tipo "estimativa · régua da cotação"). O apresentador decide se mantém; nunca apresentar estimativa como fato.
5. **Blindar o sensível.** Ticket exato, custo interno, nome de executivo, split de receita: decidir explicitamente com o dono da apresentação o que fica aberto e o que fica genérico ("dezenas de milhares").
6. **Revalidar na véspera E na manhã do evento.** Deixar as queries prontas e rodar de novo. Número vivo muda (contagem de clientes ativos mudou da véspera pro dia em produção real).
7. **Aritmética interna fecha.** Se o slide diz "5 de 240", o fecho diz "os outros 235". Toda conta apresentada é conferida (a razão "mais de 3x" precisa bater com a divisão real).

## Fotos

- **Gente nunca em letterbox.** Faixa panorâmica em foto de grupo decapita rostos e foi motivo de bronca real. Foto de gente entra inteira, em frame com razão próxima da natural.
- **Proporção se mede no browser** (`img.naturalWidth/naturalHeight` após carregar). Rotação EXIF faz sips e afins reportarem paisagem para foto que renderiza retrato; confiar na ferramenta de linha de comando já causou um "fix" que quebrou o layout certo.
- **object-fit:cover só com razão do frame ≈ razão da foto.** Cover com razão distante recorta demais.
- Foto real sempre que existir (praia, time, sociedade, evento). Réplica desenhada (janela de browser, dashboard, recorte de imprensa) é aceitável como fallback fiel, mas o print real substitui assim que o dono enviar.
- Tratamento: fotos fundem no fundo navy com mask de gradiente ou frame com borda e sombra; logos de terceiros em knockout branco (`filter:brightness(0) invert(1)`) sobre fundo escuro, com remoção prévia de fundo do PNG (senão vira placa branca).

## Skin de marca

A paleta NUNCA nasce aqui. Cores, tipografia e tom visual vêm da skill de design da marca dona da apresentação (viver-de-ia-design, ou os tokens da marca que contrata). Este formato define estrutura, motion e régua; a marca define a pele. Em caso de conflito (ex.: a marca exige fonte que não existe no Google Fonts), resolver a favor da marca e documentar a adaptação.
