# A régua de novembro de 2026 · o que foi reprovado e o que passou

Lições de novembro de 2026, em sete decks reais (eventos de cliente, aulas, masterclass e palestra de bastidores). Cada item foi uma reprovação dita em palavras pelo dono do deck. Vale pra qualquer apresentador da casa. Ler junto com o SKILL.md, antes de desenhar a primeira tela.

O gabarito vivo é `exemplo/` (uma palestra exemplo fictícia, 26 cenas, com o design aprovado da casa; os números e nomes são inventados, as fotos são lugares marcados para a sua foto). Na dúvida entre duas soluções, faça como o exemplo faz.

## 1. Sempre com movimento

- Deck de palco nasce no formato com movimento: corpo de luz de partículas nas telas-chave e câmera viajando entre as telas. Versão "contida" (só texto entrando sobre fundo) foi reprovada na véspera e custou um dia de retrabalho.
- Nunca mandar PDF como primeira amostra. Mostrar a apresentação viva, rodando. PDF só no fim, pra arquivo.
- Formas do corpo de luz sempre concretas (pessoa, ponte, documento, logo), nunca diagrama abstrato nem desenho fofo.

## 2. Troca de tela é câmera, não cortina

- Movimento de câmera em 3D entre dois planos (mergulho, recuo, deslize, degrau, foco), com um rastro de traços finos gelo dando profundidade. Escolhido pelo sentido da história.
- PROIBIDO: cortina de luz varrendo a tela, bolhas de vidro, mola com quique, flash, escurecer a tela. Foram chamados de "extremamente infantis".
- O condutor do exemplo usa DUAS molduras: a cena nova nasce por cima da atual, então a tela nunca fica vazia. O fundo (o "céu") mora no condutor e é contínuo; as cenas são transparentes. Copie o `exemplo/index.html` em vez do `templates/orquestrador.html` (que é a anatomia antiga, de uma moldura só).

## 3. Identidade: navy da casa

- Padrão Viver de IA: navy profundo (#0a1c34 a #060d1a), Geist com destaque em itálico leve e degradê gelo (#CBDCEE a #9FBEDF), sobrancelha em Geist Mono maiúscula espaçada, vidro escuro com fio fino.
- "Identidade nova" significa variação DENTRO do navy (luz, composição, motivo). Céu claro, fonte serifada e cores quentes (âmbar, rosa, laranja) foram reprovados mesmo com o pedido de identidade nova.
- Texto claro só sobre fundo escuro. Conferir contraste tela a tela.
- Palestra pra outra marca (cliente, parceiro, evento de terceiros): veste a cor e a tipografia de quem contrata, mas leva junto o motor de partículas e as trocas de câmera.
- Fontes locais dentro do deck (`assets/fonts`), não CDN: o deck tem que rodar sem internet no evento.

## 4. Fundo limpo, foto grande

- Fundo liso: o navy com um foco de luz suave e grão fino. Sem textura de linhas, ondas ou curvas de nível em todas as telas.
- Capa: foto do apresentador fundida no fundo ou dentro de um portal/painel navy, título enorme, no máximo um detalhe de luz. Capa só com título e relevo de pontos foi chamada de "feia demais".
- Foto de gente grande, de cima a baixo, dissolvendo na borda. Nunca cartão pequeno com sombra.
- Tela de visão geral ou agenda: forma + nome + duas palavras. A frase fica na fala.
- Títulos em duas vozes (romano claro + itálico na cor de destaque).

## 5. Foto do apresentador

- Escolher pela expressão e postura (bonito, com autoridade, de frente, sorrindo ou composto), nunca pela conveniência técnica (fundo fácil, alta resolução).
- Foto de palco no meio de uma fala (boca aberta) não serve pra capa. Braços cruzados e rosto sério também não.
- Primeiro, reaproveitar fotos de decks que o apresentador já aprovou. Foto de fundo escuro vai dentro de painel navy, sem recorte. Nunca figura de camiseta clara sobre fundo claro.
- Não confiar no próprio gosto: mostrar a escolhida aplicada e duas alternativas, e pedir a palavra do apresentador antes de espalhar pelo deck.

## 6. Ícone e marca

- Sparkle (brilho de quatro pontas) é PROIBIDO. Também: estrela, varinha, raio mágico, robozinho, cérebro, lâmpada pra representar IA. E ícone genérico de biblioteca de traço fino.
- Iconografia própria, de forma cheia e com peso. A família pronta está em `exemplo/assets/kit.js`.
- Marca Viver de IA: sempre o monograma oficial em vetor (`monogram-white.svg`) e a assinatura completa (`lockup-white.svg`) da skill viver-de-ia-design. Nunca redesenhar, nunca meio logo, nunca PNG pequeno no telão. A marca entra na casa e nos agentes da casa; pra "IA" em geral, ícone neutro.
- Tela que fala de ferramenta mostra o logo de verdade, grande, como ícone de aplicativo, com o nome e duas ou três palavras. Cartão de texto com nome e frase foi reprovado.

## 7. Aula e palestra: caso, método desenhado, prática

- Começar pelo garimpo de casos reais da casa, não por tese. "Encheção de linguiça e teoria" foi reprovado.
- Cada caso: antes, como funciona, o número, e "é o seu caso se".
- Só exemplos também não basta: a aula precisa de UM método com nome de passos e um framework DESENHADO por passo (diagrama que se monta clique a clique e que a plateia copia), um trilho dos passos no alto das telas práticas e "o método numa página" pra fotografar. Desenhar o método entra no roteiro desde o começo.
- Toda aula prática leva um mapa de como a solução se monta: a coisa no centro, as peças em volta ligadas por fios, entrando uma por clique.

## 8. Exercício

- Sem relógio na tela. O tempo o apresentador controla falando.
- Um exercício (no máximo dois), que produz algo que muda a empresa do aluno, não texto genérico. Tem que servir pra turma heterogênea.
- Antes de soltar a sala: demonstração visual longa (exemplo preenchido aos poucos, caso real ligado ao exemplo, conversa de exemplo na IA, uma troca por clique).
- Tela de exercício: passos, "o que você leva", QR e o endereço escrito embaixo do QR.

## 9. Chamada pra ação só com destino conferido

- QR, endereço ou "mande tal palavra" só entra na tela depois de conferido de ponta a ponta: ler o QR de volta, abrir o destino, ver se quem recebe está pronto pra aquela mensagem.
- Se depende de algo que ainda não existe, isso vai no topo do relatório como risco principal, não numa linha no fim. O destino muda por evento: perguntar a cada evento.

## 10. Telão e controles

- Rótulo, contador e setas só aparecem quando o mouse se mexe; com o mouse parado a tela fica limpa (bom pra gravação).
- Grade de cenas na tecla `g`, cronômetro de ensaio na `t` (nasce desligado), tela cheia na `f`, retomada no ponto exato após recarregar. Tudo isso já está no condutor do exemplo.

## 11. Publicar

- "Publica" já inclui o endereço definitivo e curto (`evento.seudominio.com`), não só o endereço provisório. Conferir no endereço final: senha, ida e volta das cenas, funcionando sem internet depois de carregar.
- Antes de entregar: procurar sparkle no código e nas imagens, conferir contraste, olhar screenshots das telas com foto e com número grande.

## 12. Palestra pra empresário: ensina, não conta a história da casa (dezembro de 2026)

Lição de dezembro de 2026, na véspera de um palco grande de empresários: "tem que ser um conteúdo não da nossa história e não falando da gente e sim um conteúdo que ensina a pessoa, de forma prática, que gera insights"; "o cara tira um monte de bloco de notas e leva pra executar na empresa dele".

- A história da empresa e do apresentador cabe em três batidas de credencial no começo da fala dele (de onde saiu, o que fez, o número de hoje). O resto é conteúdo pra executar. Quatorze minutos de história antes do primeiro "como fazer" foram reprovados.
- Quem mostra soluções monta uma fila de casos no molde de quatro cliques: **a dor · a solução · como eu fiz · o resultado**, com um trilho no alto mostrando o passo.
  - A dor: a frase do dono, enorme, e um desenho concreto dela.
  - A solução: a coisa funcionando (conversa no celular, janela de sistema).
  - Como eu fiz: uma fila de 3 a 6 peças ligadas por um fio de luz, com o logo de verdade de cada ferramenta e de duas a quatro palavras do que a peça faz. Nada técnico.
  - O resultado: um número gigante, a etiqueta do lado da conta ("vende mais" ou "gasta menos") e a faixa "é o seu caso se".
- "Como eu fiz" só onde foi o apresentador que fez. Senão, "como foi feito" ou "como fizeram".
- O apresentador tem de parecer bom de negócio, não técnico: dor de negócio primeiro, no máximo três logos de construção por tela, nenhum termo de programador.
- Quem fala de estratégia e cultura organiza o bloco pelas perguntas do empresário (por onde começar, o que é prioridade, quem faz, como começar, a cultura, o que não fazer), com o trilho das perguntas no alto, uma passagem por pergunta e uma tela "pra anotar" fechando cada uma.
- Exemplo do tamanho da sala. Exemplo de lojinha em sala de CEO foi reprovado.
- Dois apresentadores: cada um com o seu bloco inteiro, não blocos alternados.
- No fim, mini pitch curto: o que a plateia viu "já existe pronto" (pelo nome que tem no catálogo), o produto inteiro em telas reais com destaque pro que é copiar e adaptar, e o QR com o endereço escrito.
- A revisão crítica independente lê o roteiro contra as fontes e contra o site no dia. Aceitar quando ela disser "muita história" ou "exemplo pequeno pra essa sala". O que ela costuma pegar: número de site que mudou de um dia pro outro, sinal apresentado como efeito, logo de ferramenta que a fonte não confirma, foto antiga de produto que desmente a tela, e frase sobre contratação sem "não é pra demitir" na própria tela.

## 13. Tela técnica não é tela cheia (dezembro de 2026)

Lição de dezembro de 2026, numa aula técnica cheia de fluxograma e quadro comparativo: "gostei mas dá um upgrade no design, ta muito poluído, preciso de uma evolução no design na apresentação toda... e essas estrelas no fundo acho que podem estar em excesso e atrapalhando também". O conteúdo passou; o excesso, não.

- Um herói por tela. Vidro só nele; o resto é texto solto, separado por espaço. Exceção: quando o cartão é o conteúdo (agenda, passos, dias da semana), uma fileira de cartões iguais.
- Rótulo de item até 3 palavras; descrição até 6, e só quando a fala não dá conta. Quadro comparativo: logo de verdade + nome no cabeçalho, uma marca (sim, com limite, não) e no máximo 2 palavras por célula, sem grade; a coluna do assunto da aula com um vidro leve, o único da tela.
- Nada abaixo de 26px. Linha de fonte no pé da tela sai e fica no roteiro.
- Sobrancelha em letra de máquina só onde abre parte. Rótulo mono maiúsculo dentro de diagrama ou tabela vira texto normal ou some.
- Pontilhado ligando tudo a tudo foi o maior ruído. Fluxo só onde o fluxo é a mensagem, com um caminho de pontos discreto ou um traço de 1px. Partículas de fundo pela metade.
- Diagrama que se monta clique a clique: o item da vez aceso, os anteriores a ~45%. No clique da frase final, o desenho baixa e a frase vira o herói.
- Estrelas: 520 em todas as horas do céu foram reprovadas. No kit do exemplo agora são 110, fracas, só nas telas de noite e aurora; nas outras horas o céu é liso.
- Trilho de método no alto: números ligados por um traço, com o nome só no passo da vez. Cinco pílulas com nome eram ruído.
- Antes de mostrar, montar uma folha com a última etapa de cada tela e olhar o deck inteiro de uma vez. Tela que parece planilha volta.

## 14. Fecho com prova e a palavra "segurança" (dezembro de 2026)

Lição de dezembro de 2026, numa palestra pra gestores de tecnologia, na antevéspera do evento.

- A tela "Segunda-feira, três coisas" (três conselhos pra plateia aplicar na volta) foi reprovada: "eu quero tirar esse tipo de conteúdo genérico da apresentação... não gosto, muito raso". Conselho solto, lista de "o que fazer amanhã" e recomendação que serviria em qualquer palestra não entram. O fecho amarra cada lição a um caso que a plateia acabou de ver aberto, com o número dele ("de cada caso, uma regra").
- No mesmo retorno veio o pedido de mais fundo no que é da casa: quem é a fonte citada (uma linha de "quem é" antes do dado), o processo inteiro com cada sistema que participa, a tecnologia por trás do produto. Raso é o que não vem de dentro.
- Palavra: o que limita e protege uma solução de IA se chama "segurança" ou "guardrails". "Freios" e "travas" não entram em tela nem em fala ("vamos trocar sempre os termos 'travas' 'freios' por segurança ou guardrails, sempre"). Antes de entregar, procurar "frei" e "trav" no texto das telas e do roteiro.

## 15. Capricho é desenho, não texto (dezembro de 2026)

Reprovação de 14/12/2026, num deck pra vídeo em 16:9, depois de duas rodadas que só arrumaram o quadro e aumentaram os elementos: "cade aquele CAPRICHO? tanto no design quando na copy quanto a lógica total... lembra de sempre trazer as coisas de forma bem visual. tenta ilustrar, de forma premium, minimalista, impecável... mas evita ficar colocando muito texto... lembra de implementar animações e transições criativas". As telas ainda eram frase comprida com desenho pequeno, caixa de números e subtítulo repetindo o título.

- Cada clique tem um desenho herói que conta a ideia sozinho. O texto é legenda: título de até umas seis palavras, rótulos de uma a três. Subtítulo que repete o título sai.
- Número vira imagem: campo de pontos na proporção, barra na escala certa, curva que se desenha. Não vira tabela nem caixa de texto.
- Todo clique tem movimento coreografado (desenhar, ligar, contar, um pulso de luz que percorre o caminho), não só aparecer.
- A troca de tela muda com a história, sempre em câmera: dar a volta por fora quando muda de assunto, inclinar e mergulhar quando entra numa máquina, viagem longa antes de uma demonstração ao vivo, assentar no fim. Uma troca só repetida o deck inteiro conta como falta de capricho.
- A capa precisa de uma ideia, não só título e foto. A que entrou: o nome do programa em letra gigante, e uma das letras se abre numa janela de vidro com o apresentador dentro enquanto as vizinhas se afastam.
- Tela de "ao vivo" leva o desenho da própria coisa que vai ser aberta (o mesmo traço usado antes no deck), não um enfeite genérico.
- Foto do apresentador em tela cheia sai do original em resolução alta; recorte pequeno ampliado fica borrado no telão e na gravação.
- Pegadinha de conferência: opacidade fixa na regra base de um elemento que entra por clique (por exemplo `.x{opacity:.6}` junto de `.rv`) vence o estado escondido, e o elemento aparece borrado em todos os cliques. A opacidade parcial vai no filho (`.x img{opacity:.6}`). Fotografar cada clique com a animação já terminada pra pegar isso.
