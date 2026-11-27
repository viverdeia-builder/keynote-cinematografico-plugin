# Narrativa: a palestra antes do pixel

O resto desta skill garante que o deck fique bonito e sobreviva ao telão. Este arquivo garante que a PALESTRA seja boa. São coisas diferentes, e a segunda vale mais: um deck impecável defendendo um argumento morno é um fracasso caro.

Nenhuma linha de HTML antes desta fase terminar. O método abaixo foi extraído do que já funcionou em produção (um keynote de bastidores real, com `NARRATIVA.md`, `ROTEIRO.md`, `CRITICA.md`, `DECISOES.md` na raiz do projeto). Não é teoria de storytelling; é o que sobreviveu ao palco.

## A ordem inegociável

1. Promessa em uma frase
2. Mapa de atos com minutagem e picos
3. Roteiro cena a cena (MENSAGEM e PROVA)
4. Revisão adversarial
5. Decisões do dono

Cada etapa produz um documento na raiz do projeto, versionado junto com o deck. Se a etapa 4 derruba a etapa 2, volta pra 2. Isso é barato em texto e caríssimo depois que virou cena animada.

## 1. A promessa (uma frase, dita no minuto 1)

Antes de qualquer estrutura, escreva o contrato com a sala em uma frase: o que a pessoa leva embora. Se não couber em uma frase, a palestra ainda não existe.

Formato que funcionou:

> Você vai sair com o critério que separa um funcionário de IA que dá resultado de um que só gera custo, e com a pergunta exata que eu faria antes de colocar o primeiro no ar.

Junto da promessa, fixe duas coisas:

- **Título e subtítulo.** O título é a espinha, não um enfeite. "A IA fez a parte fácil. O resto nós tivemos que construir" já contém o arco inteiro.
- **Registro de tom (regra inviolável da casa).** Fundador entre pares, nunca palestrante diminuindo a plateia. Toda frase dura é dita sobre SI MESMO. "Eu tinha um negócio que dependia de mim" funciona; "vocês não têm empresa" queima o apresentador na hora.

Escolha UMA metáfora espinha e rebaixe as concorrentes a menção única. Três metáforas empilhadas no fechamento (onda, água, estrada) competem entre si e diluem as três.

## 2. Mapa de atos: minutagem e picos

Tabela com ato, tema, faixa de minutos e onde está o pico. O slot do evento é dado de entrada, não descoberta do ensaio.

| Ato | Tema | Min | Pico |
|---|---|---|---|
| 1 | a confissão de abertura | 0 a 8 | |
| 2 | a primeira decisão | 8 a 17 | |
| 3 | o modelo | 17 a 26 | PICO 1 numérico |
| 4 | onde quase quebrei | 26 a 37 | PICO 2 confessional |
| 5 | a empresa sem mim | 37 a 46 | |
| 6 | o que você aplica segunda | 46 a 53 | PICO 3 silencioso |

Regras de ritmo que já provaram valor:

- **Abertura quase sem número.** O cold open contraria a expectativa de "ele vai abrir o faturamento" e compra atenção.
- **Picos alternam natureza.** Numérico, depois confessional, depois silencioso. Três picos do mesmo tipo achatam a curva.
- **O ato mais longo é o das cicatrizes**, não o das conquistas. É onde a sala qualificada presta atenção de verdade.
- **Marco de glória sempre seguido do antídoto.** A curva de crescimento vem colada na confissão do que quebrou. Nunca inverter a ordem: glória sozinha lê como humblebrag.
- **Fechamento sem CTA** quando a plateia é de pares. Pedir algo no fim de uma palestra de bastidores cobra o preço da confiança que você acabou de construir.

Somar os minutos e reservar o Q&A explicitamente. A minutagem vira o alvo do ensaio cronometrado (ver `palco.md`).

## 3. Roteiro cena a cena: MENSAGEM e PROVA

Cada cena é uma ficha de três linhas, sempre no mesmo formato. É isso que depois vira o array de cenas e os beats.

```
[12] MANIFESTO · Funcionário de IA sem dono vira custo. Não resultado.
MENSAGEM: o que o apresentador FALA por cima (a fala, não o texto da tela).
PROVA: o dado com fonte, ou "nenhuma, é tese plantada pra ser cobrada no ato 6".
```

- **TIPO da cena** puxa o layout depois: capa, manifesto, citação, bastidor, transição, seção, número de palco, prova. Tipos diferentes em beats consecutivos é o que garante a regra da variedade de `telao.md`.
- **MENSAGEM é a fala, não a tela.** Se a mensagem e o texto do slide forem a mesma coisa, o slide está roubando a fala. O slide dá o número e a âncora; a fala dá o resto.
- **PROVA declarada como "nenhuma" é decisão, não esquecimento.** Cena de tese sem número é legítima e precisa estar marcada como tal.
- **Uma ideia por cena.** Se a mensagem precisa de duas frases pra ser explicada, vire dois beats.

Este documento é o que o dono da apresentação lê e aprova. Ele nunca lê código.

## 4. Revisão adversarial (antes de qualquer código)

Um passe hostil no roteiro, feito com contexto limpo, cruzando contra as fontes vivas. Cinco frentes, nesta ordem:

**a) Cobertura.** Se houve briefing do organizador, tabela bloco a bloco com status (forte, diluído, ausente) e veredito de defensabilidade. Bloco ausente que a sala mais saberia julgar é a maior lacuna possível: a plateia sente que você fugiu justamente da parte dela.

**b) Ressonância.** Onde a sala vai sentir genérico. Frase de efeito solta soa clichê de rede social e só se salva colada ao número honesto. Bordão que quem acompanha o apresentador já viu entra uma vez, com torção, nunca empilhado.

**c) Riscos.** Três tipos, todos reais:
- *Humblebrag*: número de glória sem autodepreciação no mesmo fôlego. Marcar quais precisam de ensaio de entonação.
- *Hype*: cena de tecnologia que escorrega pra demonstração de ferramenta. Cada sistema se conta como DECISÃO de negócio, nunca como feature.
- *Exposição*: sala com possíveis concorrentes. Ticket exato, custo interno, nome de executivo e split de receita saem ou viram faixa ("assinatura anual de ticket alto", "dezenas de milhares por mês"). Projeção entra como ambição discreta, jamais como fato: projeção em palco de pares vira cobrança.

**d) Checagem anti-invenção.** Cada número do roteiro classificado em vermelho (errado ou sem fonte), amarelo (existe mas com rótulo trocado) e verde (verificado). Rótulo trocado derruba mais que número ausente: chamar receita reconhecida de bookings é factualmente errado e a sala cruza ao vivo. Esta checagem é pré-requisito de palco, não sugestão.

**e) Top 5 ajustes em ordem de impacto.** Fechando com o que fazer primeiro. Se o item 1 não for a trava de integridade, a lista está errada.

## 5. Decisões do dono

Fecha a fase narrativa. Um documento curto separando o que EU executo do que só o dono decide. Três blocos:

- **Travas de integridade**: qual número e qual rótulo sobem ao palco, quando as fontes divergem. Escolha dele, com minha recomendação explícita.
- **Blindagens**: o que fica aberto e o que fica genérico. Minha recomendação, a confirmação é dele.
- **Dados que só ele tem**: o bastidor concreto que transforma tese em história (o gatilho real da decisão, o que especificamente quebrou, quanto custou recusar). Pedir cedo; é o que mais demora a chegar e o que mais enriquece.

Regra da casa que vale aqui inteira: nada disso eu invento.

## Anti-fórmula

O maior risco deste arquivo é virar molde. Se toda palestra passar a ter confissão de abertura, três picos e fechamento sem CTA, todas ficam iguais e o formato perde o efeito.

O que é fixo: a ORDEM das cinco etapas, a ficha MENSAGEM e PROVA, a revisão adversarial e a checagem anti-invenção. O que é variável: arco, número de atos, tipo de abertura, existência de CTA, tom. Uma aula técnica de duas horas não tem a mesma curva de uma keynote de bastidores de 50 minutos, e não deve ter.

Ao começar uma apresentação nova, pergunte primeiro qual é o gênero (keynote de bastidores, aula, pitch institucional, abertura de evento), e só depois puxe a estrutura. Reusar a curva de uma keynote de bastidores numa aula é o erro que este parágrafo existe pra evitar.

## Checklist de saída da fase narrativa

1. Promessa em uma frase escrita e aprovada pelo dono.
2. Mapa de atos com minutagem somada e slot do evento respeitado.
3. Roteiro completo cena a cena com MENSAGEM e PROVA em toda cena.
4. Revisão adversarial feita, com as cinco frentes cobertas.
5. Zero número vermelho em aberto. Amarelos com rótulo já decidido.
6. Documento de decisões do dono respondido nos itens que travam o palco.

Só depois disso abre o primeiro arquivo de cena.
