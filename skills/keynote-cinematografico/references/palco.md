# Palco: o dia do evento

`qa-e-deploy.md` cobre até a véspera. Este arquivo cobre o que acontece DEPOIS que o apresentador sobe no palco, quando não existe mais chance de consertar nada e qualquer tropeço acontece na frente da plateia.

Três coisas o formato precisa garantir ali: voltar exatamente pra onde estava se a página recarregar, chegar em qualquer cena em dois segundos, e caber no tempo contratado. As duas primeiras já vêm implementadas em `templates/orquestrador.html`.

## Retomada: recarregar não pode voltar pro começo

Sem isso, um refresh acidental, um travamento do navegador ou um cabo de vídeo reconectado devolve o apresentador pro slide 1, e ele avança dezenas de vezes na frente da sala. É o pior defeito possível neste formato.

O orquestrador grava a posição (cena e beat) a cada navegação e retoma no boot:

```js
var POSKEY='deckpos:'+location.pathname;   /* pathname na chave: dois decks no mesmo domínio não se misturam */
function savePos(){ try{ sessionStorage.setItem(POSKEY, si+'.'+bi); }catch(e){} }
```

Decisões que importam:

- **`savePos()` mora dentro de `paint()`.** Toda navegação passa por lá, então não existe caminho que esqueça de gravar.
- **sessionStorage, não localStorage.** A posição vale enquanto a aba viver. Fechou a aba, o próximo ensaio começa do zero, que é o comportamento certo. Isso combina com o flag do gate de senha, que também é de sessão: um refresh mantém os dois (não repete a senha, não perde o lugar), fechar a aba zera os dois.
- **A leitura clampa.** Se o roteiro mudou entre o ensaio e o evento e a posição gravada aponta pra uma cena que não existe mais, `readPos()` devolve nulo e o deck abre na primeira cena, sem erro. Verificado com posição inválida gravada à mão.
- **O cronômetro só arma depois do `goScene` do boot**, senão a retomada gera um parcial falso de zero segundo na primeira cena.

## Salto de cena: a saída de emergência

Tecla `g` abre uma grade com todas as cenas numeradas e o rótulo de cada uma, marcando onde você está. Clique leva direto. `Esc` fecha. Com a grade aberta, seta e clique no fundo não navegam o deck (o clique no fundo só fecha), pra não avançar cena sem querer enquanto procura.

Serve pra três situações reais:

1. **Pane.** Algo travou, você recarrega. A retomada já resolve, mas se precisar ir pra outro ponto, é um clique.
2. **Q&A.** Alguém pergunta sobre o número do ato 3. Voltar àquela cena com o deck inteiro na tela é melhor que apertar a seta trinta vezes.
3. **Corte ao vivo.** O evento atrasou e você tem 10 minutos a menos. Pular um ato inteiro sem que a plateia perceba.

O rótulo de cada cena vem do array de cenas, então ele precisa ser útil pra quem está no palco: "a jornada", "ana", "fechamento". Rótulo genérico tipo "cena 7" torna o menu inútil na hora do aperto.

## Cronômetro de ensaio

Tecla `t` liga um relógio discreto no canto: tempo total e tempo na cena atual. Ao trocar de cena, o parcial da anterior é guardado. No fim do ensaio, `window.__deck.splits` devolve a lista de cenas com quantos segundos cada uma consumiu.

**Ele é ferramenta de ensaio, não de palco.** O relógio está DENTRO da tela projetada; a plateia veria. No palco, o tempo se controla pelo monitor de retorno da casa ou por um relógio fora da projeção. Por isso ele nasce desligado.

Um detalhe de medição: em aba de fundo o navegador estrangula temporizadores e o relógio atrasa alguns segundos em relação aos parciais. Em tela cheia e em primeiro plano, que é o cenário real, isso não acontece. Não diagnostique atraso de relógio a partir de aba minimizada.

## Controles de palco

| Tecla | O que faz |
|---|---|
| seta direita, espaço, page down | avança beat |
| seta esquerda, page up | volta beat |
| `g` | abre e fecha a grade de cenas |
| `esc` | fecha a grade |
| `t` | liga e desliga o cronômetro (ensaio) |
| `f` | tela cheia |
| `home` e `end` | primeira e última cena |
| clique e swipe | avança |

Page up e page down existem porque é o que quase todo apresentador de slides sem fio envia. Se o evento usar um passador, teste O PASSADOR no ensaio, não só o teclado: alguns mandam outros códigos e aí a descoberta no palco é tarde demais.

## Ensaio cronometrado: o procedimento

O mapa de atos de `narrativa.md` já definiu quantos minutos cada ato deveria durar. O ensaio existe pra comparar plano e realidade.

1. Rodar o deck inteiro de ponta a ponta, falando em voz alta, com `t` ligado. Falar em voz alta não é preciosismo: ler mentalmente anda o dobro da velocidade da fala e destrói a medição.
2. Ao terminar, ler os parciais e somar por ato.
3. Onde estourou, o problema quase nunca é a cena; é o ato ter conteúdo demais. Cortar cena, não acelerar a fala.
4. Reservar o Q&A por fora e nunca contar com "eu falo mais rápido no dia". No dia, todo mundo fala mais devagar.

## Plano B em camadas

Cada camada assume que a anterior falhou:

1. **Link publicado**, que é o padrão.
2. **Servidor local na máquina do apresentador** (`python3 -m http.server`), pra internet do local cair. Exige as fontes hospedadas junto, senão a tipografia troca; o procedimento está em `qa-e-deploy.md`.
3. **Segunda máquina com a mesma cópia**, pra pane de hardware. Se o evento é grande, isso não é exagero.

Combinado com a retomada, a recuperação mais provável no palco é: recarregar a página e continuar de onde parou, sem a plateia entender o que houve.

## Checklist do dia

1. Deck aberto em tela cheia, na resolução da casa, ANTES da plateia entrar.
2. Passador testado no equipamento do evento, avançando e voltando.
3. Teclas de palco apertadas de verdade uma vez (`g`, `esc`, seta), não só conferidas no código.
4. Um refresh de teste no meio do deck, confirmando que voltou pro mesmo ponto.
5. Cronômetro DESLIGADO antes de subir.
6. Plano B em camadas pronto e testado.
7. Números revalidados na manhã do evento, conforme `copy-e-dados.md`.
