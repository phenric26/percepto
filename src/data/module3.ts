import { Lesson } from '../types/curriculum';

export const MODULE_3_LESSONS: Lesson[] = [
  {
    id: 'bpe-tokenization',
    moduleId: 'module-3',
    number: '3.1',
    title: 'Tokenização e BPE (Byte Pair Encoding)',
    subtitle: 'Como qualquer frase, acento ou emoji vira uma sequência de IDs inteiros sem tokens desconhecidos.',
    duration: '5 min',
    visualizer: 'bpe-tokenization',
    pytorchCode: [
      '# Inspirado em karpathy/minbpe e tiktoken (GPT-4):',
      'text = "olá mundo 🚀"',
      'raw_bytes = list(text.encode("utf-8"))  # base 0..255 (sem <unk>!)',
      '',
      '# Cada fusão BPE cria um novo token ID >= 256:',
      '#   pair = par_mais_frequente(ids)',
      '#   ids = merge(ids, pair, new_id=256 + step)',
      '# GPT-4 (cl100k_base): 100.277 tokens no vocabulário final',
    ],
    steps: [
      {
        id: 'bpe-1',
        title: 'Por que LLMs não leem letras nem palavras inteiras',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'No Módulo 1 lidamos com vetores de números e no Módulo 2 com grades RGB de pixels. Em linguagem natural, porém, a entrada é texto livre — e redes neurais não aceitam strings como "olá mundo". Precisamos quebrar o texto em pedaços chamados tokens e dar a cada token um ID inteiro.',
            'As duas opções ingênuas quebram rápido: dividir por palavras inteiras explode o vocabulário (precisaríamos de IDs separados para "correr", "correndo", "correria", erros de digitação e emojis) e gera tokens desconhecidos (<unk>); já dividir por letras individuais deixa as frases longas demais e sem significado por pedaço. O algoritmo BPE (Byte Pair Encoding), popularizado no minbpe e no GPT-2/GPT-4, resolve esse equilíbrio aprendendo subpalavras frequentes diretamente dos bytes UTF-8.',
          ],
          anatomyType: 'bpe-tokenization',
          anatomyCaption:
            'O texto cru primeiro vira bytes UTF-8 (base 0–255). Em seguida, fusões iterativas juntam os pares mais frequentes em novos IDs (256, 257, 258…), comprimindo a sequência sem perder nenhum caractere.',
          equation: 'Vocabulário = 256 bytes UTF-8  +  M fusões BPE   |   Texto → [id₁, id₂, …, id_T]',
          theory: [
            'No Byte-Level BPE (exatamente como no repositório minbpe de Andrej Karpathy), a base nunca falha porque qualquer caractere — português com acentos, japonês, código Python ou emoji — pode ser escrito usando os 256 bytes possíveis do padrão UTF-8 (0 a 255).',
            'O treinamento do tokenizador repete apenas 3 passos simples até atingir o tamanho de vocabulário desejado (ex.: 50.257 no GPT-2 ou ~100 mil no GPT-4):',
            'Passo 1 — Contar pares adjacentes: percorre todos os tokens vizinhos da sequência e conta quantas vezes cada par aparece.',
            'Passo 2 — Fundir o par campeão: escolhe o par mais frequente e o substitui por um único novo ID (256 na 1ª fusão, 257 na 2ª, e assim por diante).',
            'Passo 3 — Repetir: a cada rodada, sequências comuns (como "ão", "ing", "def ") viram um único token, encurtando a frase sem perder a capacidade de soletrar palavras raras.\nExemplo clássico do minbpe em "aaabdaaabac" (11 bytes):\nMATH: Início (bytes)  →  [a, a, a, b, d, a, a, a, b, a, c]  (11 tokens)\nMATH: Fusão 1: a+a→256  →  [256, a, b, d, 256, a, b, a, c]  (9 tokens)\nMATH: Fusão 2: 256+a→257  →  [257, b, d, 257, b, a, c]       (7 tokens)\nMATH: Fusão 3: 257+b→258  →  [258, d, 258, a, c]             (5 tokens)',
            'Limite e próximo passo: agora sabemos transformar qualquer texto em IDs inteiros limpos [id₁, id₂, …, id_T]. Mas IDs inteiros ainda não carregam significado (o ID 257 não é "maior" nem "parecido" com o 256) — na Lição 3.2 transformaremos cada ID em um vetor denso com Embeddings.',
          ],
          guidedExample: {
            title: 'BPE ao vivo: teste com qualquer texto (3 fusões)',
            intro:
              'O exemplo começa em "aaabdaaabac" (do repositório minbpe), mas você pode digitar qualquer frase, código ou emoji no campo abaixo para ver os bytes UTF-8 e cada fusão recalculados na hora:',
            interactiveDemo: 'bpe-walkthrough',
            dictionary: [
              'Byte UTF-8 = Número de 0 a 255 que representa qualquer texto/emoji',
              'Fusão (Merge) = Substituir um par frequente por um novo ID ≥ 256',
              'T = Comprimento final da sequência em tokens',
            ],
            calculations: [],
          },
        },
        codeHighlight: [3, 6, 7],
      },
    ],
  },
  {
    id: 'embeddings',
    moduleId: 'module-3',
    number: '3.2',
    title: 'One-Hot Encoding vs. Embeddings Densos',
    subtitle: 'Como a camada nn.Embedding converte IDs inteiros em vetores cheios de significado.',
    duration: '6 min',
    visualizer: 'embeddings',
    pytorchCode: [
      'import torch',
      'import torch.nn as nn',
      '',
      'vocab_size = 50257  # ex.: GPT-2',
      'd_model = 256       # dimensão densa de cada token',
      '',
      'emb = nn.Embedding(vocab_size, d_model)  # shape E: [50257, 256]',
      'ids = torch.tensor([[12, 48, 7, 99]])    # shape: [B=1, T=4]',
      'x = emb(ids)                             # shape: [1, 4, 256]',
    ],
    steps: [
      {
        id: 'emb-1',
        title: 'Da tabela de consulta ao espaço semântico contínuo',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'A Lição 3.1 transformou qualquer frase em IDs inteiros como [12, 48, 7, 99] — pense nesses IDs apenas como etiquetas de arquivo (como o CEP de uma rua ou o número na camisa de um jogador). O problema aparece quando colocamos esse ID diretamente como entrada numérica x de um neurônio (lembra de z = w · x + b na Lição 1.1?): o neurônio não sabe que "2" é só um código e passa a multiplicá-lo pelo peso w como se fosse uma quantidade real (como temperatura ou preço).',
            'Se "gato = 1", "carro = 2" e "cão = 3", o neurônio calcula w·1 + b para "gato", o dobro (w·2 + b) para "carro" e o triplo (w·3 + b) para "cão" — tratando matematicamente "carro" como a média exata entre "gato" e "cão", o que não faz sentido algum.',
            'A primeira correção é o one-hot encoding (um vetor de zeros com um único "1" na posição do ID). Ele elimina essa ordem falsa, mas gera vetores gigantes e totalmente isolados: em 50.257 tokens (GPT-2), cada palavra gasta 50.256 zeros e não compartilha nada com palavras parecidas. Os Embeddings Densos (nn.Embedding) resolvem os dois problemas mapeando cada token para um vetor pequeno e contínuo de números reais aprendidos no treino.',
          ],
          anatomyType: 'embeddings',
          anatomyCaption:
            'Clique nas palavras acima para ver o vetor one-hot (vermelho) multiplicar a matriz 3D E [6 × 4] e extrair exatamente a linha densa correspondente — sem desperdiçar cálculo com os zeros.',
          equation: 'Shape: [B, T] → [B, T, C]   |   x = one-hot(id) × E  ≡  E[id]',
          theory: [
            'Relembrando o papel dos parâmetros treináveis (Módulo 1): os números dentro da tabela E não são escritos à mão por humanos. Eles começam aleatórios (Lição 1.10) e são atualizados pelo Backpropagation (Lição 1.5) junto com o resto do modelo durante o treinamento.',
            'Na notação do UDL Book (Cap. 12) e do LLMs-from-scratch (Cap. 2.7), V é o tamanho do vocabulário, C (ou d_model) é a dimensão densa escolhida para cada token, B é o batch e T é o comprimento da frase em tokens.',
            'Por que one-hot × E equivale a uma simples consulta na tabela E[id]\nQuando multiplicamos um vetor cheio de zeros (com apenas um 1 na linha k) pela matriz E, todos os zeros apagam as outras linhas e sobra exclusivamente a k-ésima linha de E:\nMATH: one-hot("rainha") = [0, 1, 0, 0, 0, 0]\nMATH: [0, 1, 0, 0, 0, 0] × E  =  linha 1 de E  =  [0.95, −0.90, 0.00, 0.00]',
            'Trade-off real de memória: no GPT-2 (V = 50.257, C = 768), a tabela E guarda 50.257 × 768 = 38.597.376 pesos — mas em compensação toda palavra passa a morar em um espaço contínuo onde conceitos parecidos podem se aproximar.',
            'Limite e próximo passo: aqui já temos vetores densos individuais para cada palavra, mas ainda precisamos aprender como medir se duas palavras são parecidas e como o significado vira geometria — tema da Lição 3.3 (Similaridade de Cosseno e Word2Vec).',
          ],
          guidedExample: {
            title: 'Comparando ID inteiro vs. one-hot vs. Embedding denso',
            intro:
              'Alterne entre as 3 representações abaixo e avance pelas 4 etapas para fixar por que todo LLM moderno começa por uma camada nn.Embedding:',
            interactiveDemo: 'embedding-walkthrough',
            dictionary: [
              'V = Tamanho do vocabulário (ex.: 50.257 tokens no GPT-2)',
              'C (d_model) = Quantidade de números no vetor denso de cada token',
              'E[id] = Linha extraída diretamente da matriz de embeddings',
            ],
            calculations: [],
          },
        },
        codeHighlight: [7, 8, 9],
      },
    ],
  },
  {
    id: 'cosine-word2vec',
    moduleId: 'module-3',
    number: '3.3',
    title: 'Similaridade de Cosseno e Word2Vec',
    subtitle: 'Como palavras viram direções no espaço e como "rei − homem + mulher" aponta para "rainha".',
    duration: '6 min',
    visualizer: 'cosine-word2vec',
    pytorchCode: [
      'import torch.nn.functional as F',
      '',
      '# Similaridade de cosseno entre vetores densos:',
      'sim = F.cosine_similarity(vec_gato, vec_cao, dim=-1)',
      '',
      '# Analogia clássica (Word2Vec):',
      'target = vec_rei - vec_homem + vec_mulher',
      'scores = F.cosine_similarity(target.unsqueeze(0), E_matrix)',
      'best_id = scores.argmax()  # -> "rainha"',
    ],
    steps: [
      {
        id: 'cos-1',
        title: 'Significado como geometria: ângulo entre vetores',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Uma vez que cada palavra vira um vetor denso (Lição 3.2), precisamos medir se duas palavras têm significados próximos. Apenas medir distância em linha reta pode ser enganado pelo tamanho (comprimento) dos vetores — palavras muito frequentes (como "cão") costumam ter normas maiores que palavras raras (como "felino"). Imagine "cão" = [4, 0], "felino" = [1, 0] (exatamente a mesma direção!) e "mesa" = [0, 1]: em linha reta, "felino" fica mais perto de "mesa" (1.41) do que de "cão" (3.00).',
            'A Similaridade de Cosseno resolve isso medindo exclusivamente o ângulo θ entre duas setas no espaço: vetores na mesma direção têm cosseno +1; perpendiculares (sem relação) dão 0; opostos dão −1. Quando embeddings são treinados prevendo vizinhança em frases (Word2Vec), relações reais como gênero e realeza emergem como direções geométricas somáveis.',
          ],
          anatomyType: 'cosine-word2vec',
          anatomyCaption:
            'À esquerda, "gato" e "cão" apontam quase para a mesma direção (cosseno alto) enquanto "geladeira" fica quase a 90° (cosseno ~0). À direita, o deslocamento de "homem" para "mulher" aplicado a "rei" cai exatamente em "rainha".',
          equation: 'cos(θ) = (A · B) / (‖A‖ · ‖B‖)   |   rei − homem + mulher ≈ rainha',
          theory: [
            'Na equação acima, A · B é o produto escalar (soma das multiplicações coordenada a coordenada) e ‖A‖, ‖B‖ são os comprimentos (normas euclidianas) dos vetores. Dividir pelo produto das normas elimina o efeito do tamanho e deixa apenas o ângulo θ (entre −1 e +1).',
            'Exemplo numérico: por que linha reta engana e cosseno acerta\nCom vetores 2D [animal, objeto], compare a palavra rara "felino" = [1, 0] contra "cão" = [4, 0] (muito frequente, mesma direção) e "mesa" = [0, 1] (sem relação, 90°):\nMATH: Linha reta (felino → mesa)  =  √((1−0)² + (0−1)²) = √2 ≈ 1.41  (falso mais perto!)\nMATH: Linha reta (felino → cão)   =  √((1−4)² + (0−0)²) = √9 = 3.00  (enganada pela norma 4)\nMATH: cos(felino, cão)            =  (1×4 + 0×0) / (1 × 4) = 1.00  (mesma direção · 0°!)\nMATH: cos(felino, mesa)           =  (1×0 + 0×1) / (1 × 1) = 0.00  (sem relação · 90°)\nVISUAL3D:cosine-vs-euclidean',
            'Passo 1 — Como o Word2Vec aprende esses vetores (Jay Alammar): deslizando uma janela sobre milhões de textos, existem duas receitas clássicas:\n• CBOW (Continuous Bag of Words): usa as palavras vizinhas para prever a palavra do meio (ex.: ["O gato", ___, "no sofá"] → "dorme"). Mais rápido para treinar.\n• Skip-gram: usa a palavra do meio para prever as vizinhas. Funciona melhor em datasets menores e com palavras raras.',
            'Passo 2 — Conta de cosseno feita na mão (eixos [realeza, gênero, animal, objeto]):\nMATH: gato = [0.00, 0.00, 0.95, 0.05]   |   cão = [0.00, 0.05, 0.92, 0.05]\nMATH: gato · cão = (0) + (0) + (0.874) + (0.0025) = 0.8765\nMATH: cos(gato, cão) ≈ 0.998  (direção quase idêntica!)',
            'Passo 3 — Aritmética vetorial (rei − homem + mulher)\nComo os vetores são listas de atributos, somar e subtrair combina conceitos:\nMATH: rei − homem + mulher  =  [0.95, 0.90] − [0.05, 0.90] + [0.05, −0.90]\nMATH: Resultado             =  [0.95, −0.90]  ≡  "rainha"!',
            'Limite e próximo passo: o Word2Vec gera exatamente o mesmo vetor para uma palavra onde quer que ela apareça — ele ignora completamente a ordem e o contexto imediato ("banco" de praça vs. "banco" financeiro). Na Lição 3.4 começamos a resolver isso injetando posição na sequência.',
          ],
          guidedExample: {
            title: 'Ângulo entre palavras e a analogia rei − homem + mulher',
            intro:
              'Explore as 4 etapas abaixo alternando entre "gato vs. cão" e "gato vs. geladeira" para sentir o ângulo θ, e depois acompanhe o paralelogramo da analogia real:',
            interactiveDemo: 'cosine-walkthrough',
            dictionary: [
              'cos(θ) = +1 (mesma direção), 0 (sem relação / 90°), −1 (opostos)',
              'CBOW / Skip-gram = Métodos para aprender embeddings pela vizinhança',
              'Dimensões [realeza, gênero, animal, objeto] = Versão didática 4D de um embedding real',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Se dois vetores apontam exatamente na mesma direção, mas um tem o dobro do comprimento do outro, quanto vale a similaridade de cosseno?',
          options: ['0.50 (cai pela metade)', '1.00 (idêntica, pois só o ângulo importa)', '2.00 (dobra também)'],
          correctIndex: 1,
          explanation:
            'A similaridade de cosseno divide pelas normas (‖a‖·‖b‖), ignorando magnitude e medindo apenas o alinhamento angular entre os vetores.',
        },
        codeHighlight: [4, 7, 8, 9],
      },
    ],
  },
  {
    id: 'positional-encoding',
    moduleId: 'module-3',
    number: '3.4',
    title: 'Positional Encoding: Ensinando a Ordem',
    subtitle: 'Por que "o gato caçou o rato" e "o rato caçou o gato" exigem vetores de posição.',
    duration: '5 min',
    visualizer: 'positional-encoding',
    pytorchCode: [
      'import torch',
      'import torch.nn as nn',
      '',
      'tok_emb = nn.Embedding(vocab_size, d_model)   # identidade do token',
      'pos_emb = nn.Embedding(max_len, d_model)      # identidade da posição',
      '',
      'pos_ids = torch.arange(len(input_ids))        # [0, 1, 2, ..., T-1]',
      'x = tok_emb(input_ids) + pos_emb(pos_ids)     # soma -> [B, T, d_model]',
    ],
    steps: [
      {
        id: 'pe-1',
        title: 'Identidade + Posição: distinguindo quem agiu sobre quem',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Embeddings puros (Lição 3.2) são agnósticos em relação à ordem: a palavra "gato" devolve exatamente o mesmo vetor seja na 1ª ou na última posição da frase. Em "O gato caçou o rato" e "O rato caçou o gato", os tokens são exatamente os mesmos — apenas a ordem inverte completamente quem é o predador.',
            'Para arquiteturas paralelas que olham todos os tokens de uma vez (como veremos nos Transformers do Módulo 4), essa cegueira à ordem (invariância à permutação, UDL Book Cap. 12) seria fatal. A solução elegante é o Positional Encoding: criamos um vetor exclusivo para cada posição (0, 1, 2, …) e o somamos diretamente ao embedding do token — sem aumentar a dimensão do tensor.',
          ],
          anatomyType: 'positional-encoding',
          anatomyCaption:
            'O vetor de significado E_tok("gato") é somado elemento a elemento com a assinatura de posição PE(pos), produzindo uma entrada final [B, T, d_model] única para cada par (palavra, lugar).',
          equation: 'x_final[t] = E_tok(id[t]) + PE(t)   |   PE(pos, 2k) = sin(pos / 10000^{2k/d})',
          theory: [
            'Na equação acima, t (ou pos) é o índice da palavra na frase (0, 1, 2, …), d (ou d_model) é a dimensão do embedding e k indexa pares de dimensões que oscilam em frequências diferentes — como os ponteiros de horas, minutos e segundos de um relógio!',
            'Passo 1 — Por que somar em vez de concatenar: somar E_tok + PE mantém exatamente o mesmo shape [B, T, d_model] e economiza parâmetros nas camadas seguintes. Como d_model é grande (ex.: 256 a 4096), o modelo aprende facilmente a separar conteúdo e posição.',
            'Passo 2 — Duas formas clássicas de gerar PE(t):\n• Aprendido (GPT-2 / LLMs-from-scratch Cap. 2.8): uma segunda tabela nn.Embedding(max_len, d_model) atualizada no treino.\n• Sinusoidal (Attention Is All You Need / UDL Book): ondas fixas de seno (posições pares) e cosseno (posições ímpares) em frequências crescentes, permitindo generalizar para posições além do treino (LLMs atuais evoluíram para RoPE, que codifica distância relativa).',
            'Conta rápida para o token "gato" (vetor didático 4D):\nMATH: E_tok("gato")  =  [0.20,  0.80,  0.40, −0.30]\nMATH: PE(pos = 1)    =  [0.84,  0.54,  0.01,  1.00]\nMATH: x_final (pos 1) = [1.04,  1.34,  0.41,  0.70]',
            'Limite e próximo passo: o Positional Encoding marca *onde* cada palavra está, mas ainda precisamos de um mecanismo que combine palavras ao longo da frase usando o contexto. Antes dos Transformers, a solução clássica foram as Redes Recorrentes (RNNs) — tema da Lição 3.5.',
          ],
          guidedExample: {
            title: 'Injetando ordem: Token Embedding + Positional Encoding',
            intro:
              'Alterne entre "Gato caçou rato" e "Rato caçou gato" e veja a assinatura de onda sen/cos mudar de lugar acompanhando a nova posição da palavra "gato":',
            interactiveDemo: 'positional-walkthrough',
            dictionary: [
              'pos = Índice do token na frase (começando em 0)',
              'E_tok = Vetor de significado puro (fixo para a palavra)',
              'PE(pos) = Vetor de assinatura espacial (fixo para a posição)',
            ],
            calculations: [],
          },
        },
        codeHighlight: [4, 5, 7, 8],
      },
    ],
  },
  {
    id: 'rnn',
    moduleId: 'module-3',
    number: '3.5',
    title: 'RNNs e a Memória de Curto Prazo',
    subtitle: 'Como um estado oculto hₜ percorre a frase palavra por palavra — e por que esquece o passado distante.',
    duration: '6 min',
    visualizer: 'rnn',
    pytorchCode: [
      'import torch.nn as nn',
      '',
      '# RNN lê 1 passo de tempo por vez carregando h_t:',
      'rnn = nn.RNN(input_size=256, hidden_size=128, batch_first=True)',
      'out, h_last = rnn(x)  # x: [B, T, 256] -> out: [B, T, 128]',
      '# Limite: passo t precisa esperar o passo t-1 terminar!',
    ],
    steps: [
      {
        id: 'rnn-1',
        title: 'Carregando um resumo da frase ao longo do tempo',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Uma MLP comum (Lição 1.3) sempre exige um tamanho fixo de entrada e esquece tudo entre uma chamada e outra. Mas em frases reais — como "Cresci na França e hoje falo fluentemente ___" — a rede precisa carregar o contexto de palavras anteriores para prever a próxima.',
            'As RNNs (Recurrent Neural Networks) resolvem isso criando um laço de memória chamado estado oculto (hₜ). Em cada palavra nova, o mesmo neurônio (pesos compartilhados no tempo) combina a palavra atual xₜ com a memória hₜ₋₁ do passo anterior. A consequência grave (e o motivo pelo qual precisamos de LSTMs e Transformers) é que essa memória sofre duas dores: ela se apaga rapidamente em frases longas (vanishing gradient no tempo) e impede treinar em paralelo na GPU.',
          ],
          anatomyType: 'rnn',
          anatomyCaption:
            'Desenrolando o laço no tempo: a mesma célula (pesos W_h e W_x) processa uma palavra por vez, passando o resumo hₜ adiante — até a informação antiga ficar diluída.',
          equation: 'hₜ = tanh(W_h · hₜ₋₁ + W_x · xₜ + b)   |   Shape: [B, T, d_in] → [B, T, d_h]',
          theory: [
            'Relembrando a Tanh (Lição 1.2) e o Backpropagation (Lição 1.5): como a RNN aplica tanh e multiplica por W_h em todo passo de tempo, na hora de treinar o gradiente precisa voltar multiplicando passo por passo (Backpropagation Through Time — BPTT).',
            'Passo 1 — Quando a memória curta basta (Christopher Olah): em frases curtas como "As nuvens estão no ___" (céu), a pista está apenas 2–3 passos atrás, então hₜ ainda guarda a informação com força.',
            'Passo 2 — Por que a memória se apaga em frases longas\nImagine "Cresci na França... (20 palavras depois) ... falo fluentemente ___". Se cada passo preserva apenas ~52% da força do sinal antigo, veja o que sobra após apenas 4 passos:\nMATH: Passo 1: 1.00 × 0.52 = 0.52  (52%)\nMATH: Passo 2: 0.52 × 0.52 = 0.27  (27%)\nMATH: Passo 3: 0.27 × 0.52 = 0.14  (14%)\nMATH: Passo 4: 0.14 × 0.52 = 0.07  (só 7%!)',
            'Passo 3 — O gargalo de velocidade na GPU: diferente de uma CNN (que processa todos os pixels ao mesmo tempo), na RNN h₄ depende de h₃, que depende de h₂ — obrigando a processar 1 palavra por vez.',
            'Limite e próximo passo: a RNN básica esquece informações importantes quando a distância aumenta. Na Lição 3.6 veremos a solução clássica de Hochreiter & Schmidhuber (explicada brilhantemente por Christopher Olah): a LSTM e sua esteira de memória longa.',
          ],
          guidedExample: {
            title: 'Cadeia temporal da RNN: memória de "França" se diluindo',
            intro:
              'Clique em "Animar sequência" (ou clique em cada barra) para ver o sinal da primeira palavra encolhendo passo a passo dentro do estado oculto hₜ:',
            interactiveDemo: 'rnn-walkthrough',
            dictionary: [
              'xₜ = Embedding do token atual no tempo t',
              'hₜ = Estado oculto (memória resumida até o passo t)',
              'W_h, W_x = Pesos compartilhados reutilizados em todas as posições',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Por que uma RNN simples perde a pista de "França" quando a frase fica muito longa?',
          options: [
            'Porque ela apaga a entrada após cada vírgula',
            'Porque o mesmo peso é multiplicado repetidamente, diluindo o sinal e o gradiente a cada passo',
            'Porque o vocabulário BPE só aceita 8 palavras',
          ],
          correctIndex: 1,
          explanation:
            'Sem uma esteira separada de memória longa (como na LSTM), o estado oculto hₜ é reescrito e comprimido a cada palavra, apagando referências distantes.',
        },
        codeHighlight: [4, 5],
      },
    ],
  },
  {
    id: 'lstm',
    moduleId: 'module-3',
    number: '3.6',
    title: 'LSTMs: a Esteira de Memória Longa e os 3 Portões',
    subtitle: 'Como o Cell State Cₜ e os portões Forget, Input e Output preservam lembranças por centenas de palavras.',
    duration: '6 min',
    visualizer: 'lstm',
    pytorchCode: [
      'import torch.nn as nn',
      '',
      '# LSTM adiciona a esteira de memória longa C_t:',
      'lstm = nn.LSTM(input_size=256, hidden_size=128, batch_first=True)',
      'out, (h_last, c_last) = lstm(x)',
      '# c_last: memória longa | h_last: saída filtrada atual',
    ],
    steps: [
      {
        id: 'lstm-1',
        title: 'Controlando o que lembrar, esquecer e expor',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Na Lição 3.5 vimos a RNN simples perder o começo de frases longas porque o mesmo estado hₜ era esmagado e sobrescrito a cada passo. A LSTM (Long Short-Term Memory) resolve isso criando uma via expressa separada para a memória de longo prazo: o Cell State (Cₜ).',
            'Pense no Cₜ como a esteira transportadora de uma fábrica (analogia famosa de Christopher Olah): ela atravessa toda a frase em linha reta com pouquíssimas alterações, enquanto três "portões" aprendidos (usando Sigmoid entre 0 e 1, Lição 1.2) decidem o que apagar, o que gravar e o que expor. O custo (trade-off) é ter 4× mais parâmetros do que uma RNN simples — e continuar sendo sequencial palavra por palavra.',
          ],
          anatomyType: 'lstm',
          anatomyCaption:
            'A linha verde no topo é a esteira Cₜ. Abaixo, três portões controlados por Sigmoid (0 = fechado, 1 = aberto) operam sobre ela: Forget (×), Input (+) e Output (× tanh).',
          equation: 'Cₜ = fₜ·Cₜ₋₁ + iₜ·C̃ₜ   |   hₜ = oₜ·tanh(Cₜ)',
          theory: [
            'Relembrando a Sigmoid (Lição 1.2) e a ResNet (Lição 2.7): cada portão usa Sigmoid para gerar um número entre 0 ("feche totalmente") e 1 ("deixe passar tudo"). E assim como a conexão residual (+ x) da ResNet salvou redes profundas em visão, a soma em Cₜ cria um corredor quase reto para o gradiente atravessar o tempo!',
            'Passo 1 — Forget Gate (fₜ): decide o que jogar fora da memória antiga. Se o sujeito da frase mudou ("Os gatos dormem... O cachorro late"), fₜ cai perto de 0 para apagar o plural antigo; caso contrário, fica perto de 1.',
            'Passo 2 — Input Gate (iₜ) e candidato (C̃ₜ): decide qual informação nova merece entrar na esteira e com quanta força. O produto iₜ · C̃ₜ é somado em Cₜ.',
            'Passo 3 — Output Gate (oₜ): decide qual parte da esteira Cₜ revelar agora no estado oculto hₜ (ex.: informar que o sujeito atual é singular na hora de prever o próximo verbo).',
            'Conferindo os dois extremos na mão (Cₜ₋₁ = +0.90, C̃ₜ = −0.80, oₜ = 0.90):\nMATH: Manter (f=1.0, i=0.0)   →  Cₜ = (1.0×0.90) + (0.0×−0.80) = +0.90\nMATH: Trocar (f=0.05, i=0.95) →  Cₜ = (0.05×0.90) + (0.95×−0.80) = −0.715\nMATH: Saída exposta (troca)   →  hₜ = 0.90 × tanh(−0.715) = −0.55',
            'Limite e próximo passo (a dor que destrava os Transformers!): mesmo a LSTM ainda lê a frase em fila indiana (1 token por vez) e precisa espremer todo o sentido do texto inteiro dentro de um único vetor de tamanho fixo Cₜ. No Módulo 4 (Attention & Transformers) eliminaremos esse gargalo permitindo que cada palavra olhe diretamente para todas as outras em paralelo!',
          ],
          guidedExample: {
            title: 'A esteira de memória longa Cₜ e os 3 portões',
            intro:
              'Alterne entre "Manter memória (f = 1)" e "Trocar sujeito (f = 0)" e percorra os 4 estágios para ver cada portão se acender sobre a esteira Cₜ:',
            interactiveDemo: 'lstm-walkthrough',
            dictionary: [
              'Cₜ = Esteira de memória de longo prazo (Cell State)',
              'fₜ = Forget Gate (0 apaga tudo, 1 mantém tudo)',
              'iₜ · C̃ₜ = Nova informação autorizada a entrar na esteira',
              'oₜ = Output Gate (filtra o que sai em hₜ)',
            ],
            calculations: [],
          },
        },
        codeHighlight: [4, 5],
      },
    ],
  },
  {
    id: 'seq-lab',
    moduleId: 'module-3',
    number: '3.7',
    title: 'Laboratório de Sequências: BPE & Espaço Semântico',
    subtitle: 'Experimente um Mini-Tiktokenizer BPE real e teste analogias vetoriais por cosseno ao vivo.',
    duration: 'Livre',
    visualizer: 'seq-lab',
    pytorchCode: [
      '# Fluxo completo antes do bloco Transformer (Módulo 4):',
      'ids = tokenizer.encode("O gato caçou o rato")   # 3.1 BPE',
      'tok_vec = tok_emb(ids)                          # 3.2 Embedding [B, T, d]',
      'pos_vec = pos_emb(torch.arange(len(ids)))       # 3.4 Posição',
      'x = tok_vec + pos_vec                           # pronto para Attention!',
    ],
    steps: [
      {
        id: 'slab-1',
        title: 'Síntese do Módulo 3: do texto cru ao vetor pronto para Attention',
        body: '',
        blocks: {
          context: [
            'Você concluiu o coração da representação de linguagem! Agora todas as peças que aprendeu em 3.1 a 3.6 estão disponíveis ao vivo no laboratório abaixo: transforme qualquer texto em tokens UTF-8/BPE coloridos (estilo Tiktokenizer + minbpe) e explore a geometria semântica de vetores 4D com similaridade de cosseno (estilo Illustrated Word2Vec).',
            'Lembre do grande gargalo que descobrimos em 3.5 e 3.6: RNNs e LSTMs ainda processam 1 token por vez e comprimem a história inteira em um único vetor fixo. Tudo o que construímos aqui (tokens → embeddings → posição) é exatamente a entrada que o Módulo 4 (Attention & Transformers) usa para conectar todas as palavras em paralelo.',
          ],
          anatomyType: 'seq-lab',
          anatomyCaption:
            'Use as duas abas do laboratório logo abaixo: na Aba 1 teste fusões BPE reais em qualquer texto; na Aba 2 explore analogias A − B + C por similaridade de cosseno.',
          equation: 'x_entrada = E_tok(BPE(texto)) + PE(posição)   |   Shape: [B, T, d_model]',
          theory: [
            'Como explorar as duas ferramentas abaixo:',
            '• Aba 1 — Mini-Tiktokenizer (BPE ao vivo): digite sua própria frase (ou escolha PT-BR, minbpe, Python ou emojis) e arraste o slider de fusões de 0 até 12 para ver a contagem de tokens cair e cada par fundido aparecer no histórico.',
            '• Aba 2 — Explorador Semântico (Cosseno & Analogias): combine qualquer trio A − B + C (comece com "rei − homem + mulher" ou teste "príncipe − homem + mulher") e confira o ranking das palavras mais próximas por cos(θ).',
            'Próximo módulo: no Módulo 4 (Attention & Transformers) usaremos exatamente x_entrada [B, T, d_model] para construir Self-Attention (Queries, Keys e Values), Multi-Head Attention e entender como modelos como GPT e Llama geram texto.',
          ],
          guidedExample: {
            title: 'Três experimentos rápidos no laboratório',
            intro:
              'Reproduza estes três cenários abaixo para consolidar o Módulo 3:',
            dictionary: [
              'Bytes UTF-8 = Contagem bruta antes de qualquer fusão BPE',
              'chars/tok = Quantos caracteres em média cabem em 1 token (maior = melhor compressão)',
              'cos = Similaridade de cosseno (−1 a +1)',
            ],
            calculations: [],
            groups: [
              {
                heading: 'Testes sugeridos',
                description: 'Execute diretamente nas duas abas logo abaixo:',
                cases: [
                  {
                    label: '1) Compressão BPE em português',
                    formula: 'Preset PT-BR repetitivo  |  Fusões: 0 → 8',
                    outcome: 'Queda forte de tokens',
                    outcomeTone: 'positive',
                    note: 'Veja palavras e trechos repetidos como "o gato" e "rato" virarem tokens únicos ID ≥ 256.',
                  },
                  {
                    label: '2) Custo de emojis e acentos',
                    formula: 'Preset Acentos & emoji  |  Fusões: 0',
                    outcome: '1 emoji = 4 bytes!',
                    outcomeTone: 'neutral',
                    note: 'UTF-8 gasta mais bytes em acentos (2 bytes) e emojis (4 bytes) antes das fusões.',
                  },
                  {
                    label: '3) Analogia alternativa na Aba 2',
                    formula: 'príncipe − homem + mulher  →  ranking',
                    outcome: 'princesa em 1º',
                    outcomeTone: 'positive',
                    note: 'A mesma direção de gênero que levou rei → rainha leva príncipe → princesa!',
                  },
                ],
              },
            ],
          },
          simulatorBridge:
            'Use as duas abas do laboratório abaixo:\n\n• Aba 1 (Mini-Tiktokenizer): edite o texto e arraste o slider "Fusões BPE" para ≥ 3 em qualquer frase com pares repetidos para concluir a missão.\n• Aba 2 (Explorador Semântico): altere A, B e C nos menus para testar analogias e comparar cossenos.',
        },
        mission: {
          id: 'mission-seq-bpe',
          objective: 'Execute ao menos 3 fusões BPE comprimindo a contagem de tokens em relação aos bytes UTF-8.',
        },
        codeHighlight: [2, 3, 4, 5],
      },
    ],
  },
];
