export interface CheckpointQuestion {
  id: string;
  prompt: { pt: string; en: string };
  options: { pt: string[]; en: string[] };
  correctIndex: number;
  explanation: { pt: string; en: string };
}

export const MODULE_CHECKPOINTS: Record<string, CheckpointQuestion[]> = {
  'module-1': [
    {
      id: 'm1-q1',
      prompt: {
        pt: 'Por que um único Perceptron trava em no máximo 75% de acurácia no problema XOR?',
        en: 'Why does a single Perceptron cap at 75% accuracy on XOR?',
      },
      options: {
        pt: [
          'Porque ele só consegue traçar um único corte reto, e os pontos positivos do XOR ficam em diagonais opostas.',
          'Porque o Learning Rate começa alto demais e impede a convergência.',
          'Porque falta normalização nos dados de entrada (0 e 1).',
        ],
        en: [
          'Because it can only draw a single straight cut, and XOR positive points sit on opposite diagonals.',
          'Because the Learning Rate starts too high and prevents convergence.',
          'Because the 0/1 inputs lack normalization.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Uma fronteira linear divide o plano em dois lados retos; para separar diagonais opostas é preciso dobrar o espaço com ativação não-linear (ReLU/Tanh) em uma camada oculta.',
        en: 'A linear boundary splits the plane into two flat halves; separating opposite diagonals requires folding the space with a non-linear activation in a hidden layer.',
      },
    },
    {
      id: 'm1-q2',
      prompt: {
        pt: 'Qual é a diferença prática entre Loss e Gradiente durante o treinamento?',
        en: 'What is the practical difference between Loss and Gradient during training?',
      },
      options: {
        pt: [
          'São sinônimos: quando a Loss chega a 0.50, o gradiente também é 0.50.',
          'A Loss mede quanto estamos errando agora; o Gradiente indica para qual lado e com quanta intensidade mexer cada peso para reduzir esse erro.',
          'O Gradiente mede a acurácia em porcentagem; a Loss controla apenas o tamanho do passo.',
        ],
        en: [
          'They are synonyms: when Loss is 0.50, the gradient is also 0.50.',
          'Loss measures how wrong we are right now; the Gradient tells us which direction and how strongly to nudge each weight to shrink that error.',
          'Gradient measures percentage accuracy; Loss only controls the step size.',
        ],
      },
      correctIndex: 1,
      explanation: {
        pt: 'A Loss é a altura na montanha do erro; o Gradiente (∂L/∂w) é a inclinação usada na regra w_novo = w_atual − η · (∂L/∂w).',
        en: 'Loss is your height on the error surface; the Gradient (∂L/∂w) is the slope used in w_new = w_old − η · (∂L/∂w).',
      },
    },
    {
      id: 'm1-q3',
      prompt: {
        pt: 'Por que o Backpropagation usa a Regra da Cadeia de trás para frente em vez de testar cada peso um por um?',
        en: 'Why does Backpropagation apply the Chain Rule backward instead of perturbing weights one by one?',
      },
      options: {
        pt: [
          'Porque calcula todos os gradientes de milhões de pesos em apenas 1 ida (Forward) e 1 volta (Backward).',
          'Porque elimina a necessidade de guardar ativações intermediárias na memória.',
          'Porque dispensa o uso de funções de ativação nas camadas ocultas.',
        ],
        en: [
          'Because it computes gradients for millions of weights in just 1 Forward pass and 1 Backward pass.',
          'Because it removes the need to store intermediate activations in memory.',
          'Because it eliminates activation functions in hidden layers.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Testar cada peso separadamente exigiria N passagens para N pesos. O Backprop reaproveita as derivadas locais de trás para frente em O(1) passagens, ao custo de guardar as ativações da ida.',
        en: 'Perturbing each weight would take N passes for N weights. Backprop reuses local derivatives backward in a single pass, at the trade-off of storing forward activations.',
      },
    },
  ],

  'module-2': [
    {
      id: 'm2-q1',
      prompt: {
        pt: 'Qual vantagem central a Convolução 2D traz em relação a esticar uma imagem 224×224×3 para uma MLP densa?',
        en: 'What is the core advantage of 2D Convolution over flattening a 224×224×3 image into a dense MLP?',
      },
      options: {
        pt: [
          'Usa localidade e compartilhamento de pesos: o mesmo filtro 3×3 desliza pela foto inteira, economizando milhões de parâmetros e preservando a geometria.',
          'Elimina completamente a necessidade de ReLU ou função de perda.',
          'Aumenta a resolução da imagem a cada camada para evitar perda de detalhes.',
        ],
        en: [
          'It uses locality and weight sharing: the same 3×3 kernel slides across the image, saving millions of parameters and preserving spatial geometry.',
          'It completely eliminates ReLU and loss functions.',
          'It increases image resolution at every layer to avoid losing details.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Um padrão aprendido em um canto (como uma borda vertical) passa a funcionar automaticamente em qualquer posição da imagem (equivariância à translação).',
        en: 'A pattern learned in one corner (such as a vertical edge) automatically works everywhere in the image (translation equivariance).',
      },
    },
    {
      id: 'm2-q2',
      prompt: {
        pt: 'Em uma Conv 3×3 sobre uma entrada 32×32, o que acontece ao usar Padding = 1 com Stride = 1 vs. Stride = 2?',
        en: 'For a 3×3 Conv on a 32×32 input, what happens with Padding = 1 and Stride = 1 vs. Stride = 2?',
      },
      options: {
        pt: [
          'Stride = 1 mantém 32×32; Stride = 2 corta altura e largura pela metade (16×16).',
          'Ambos mantêm 32×32 porque o Padding cancela o Stride.',
          'Stride = 2 dobra o tamanho da saída para 64×64.',
        ],
        en: [
          'Stride = 1 keeps 32×32; Stride = 2 halves height and width to 16×16.',
          'Both keep 32×32 because Padding cancels Stride.',
          'Stride = 2 doubles the output to 64×64.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Pela fórmula ⌊(H + 2P − K)/S⌋ + 1: com P=1 e S=1 sai 32×32; com S=2 o filtro pula 2 pixels por vez e reduz a área em ~4× (16×16).',
        en: 'By ⌊(H + 2P − K)/S⌋ + 1: P=1, S=1 yields 32×32; S=2 skips 2 pixels at a time and shrinks spatial area by ~4× (16×16).',
      },
    },
    {
      id: 'm2-q3',
      prompt: {
        pt: 'Por que a conexão residual y = F(x) + x (ResNet) permitiu treinar redes com mais de 100 camadas?',
        en: 'Why did the residual connection y = F(x) + x (ResNet) unlock training 100+ layer networks?',
      },
      options: {
        pt: [
          'Porque cria uma autoestrada para o gradiente atravessar camadas sem sumir e facilita aprender a identidade (F(x) = 0) quando uma camada não ajuda.',
          'Porque substitui todas as convoluções 3×3 por camadas lineares.',
          'Porque zera automaticamente o erro de teste.',
        ],
        en: [
          'Because it creates a gradient highway across layers and makes learning the identity (F(x) = 0) effortless when a block is not needed.',
          'Because it replaces all 3×3 convolutions with linear layers.',
          'Because it automatically zeros out test error.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'A derivada de F(x) + x contém um termo "+1" que garante fluxo direto de gradiente no Backpropagation — o mesmo princípio usado hoje em todo bloco Transformer.',
        en: 'The derivative of F(x) + x carries a "+1" term that guarantees unimpeded gradient flow — the exact same principle used in every Transformer block today.',
      },
    },
  ],

  'module-3': [
    {
      id: 'm3-q1',
      prompt: {
        pt: 'Como o BPE em nível de bytes (byte-level) evita o problema de palavras desconhecidas (<unk>)?',
        en: 'How does byte-level BPE avoid unknown word (<unk>) tokens?',
      },
      options: {
        pt: [
          'Ele começa com os 256 bytes UTF-8 como vocabulário base e funde pares frequentes, conseguindo representar qualquer palavra, acento ou emoji.',
          'Ele ignora palavras raras durante o treinamento.',
          'Ele traduz todo texto para inglês antes de tokenizar.',
        ],
        en: [
          'It starts from all 256 UTF-8 bytes as the base vocabulary and merges frequent pairs, so any word, accent, or emoji can be represented.',
          'It drops rare words during training.',
          'It translates all text to English before tokenizing.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Se uma palavra nunca foi vista antes, o BPE simplesmente a quebra em subpalavras ou bytes conhecidos (0–255), nunca falhando com <unk>.',
        en: 'Unseen words simply fall back to known subwords or raw bytes (0–255), never producing <unk>.',
      },
    },
    {
      id: 'm3-q2',
      prompt: {
        pt: 'Por que usamos Similaridade de Cosseno em vez de distância Euclidiana pura para comparar embeddings?',
        en: 'Why do we prefer Cosine Similarity over raw Euclidean distance when comparing embeddings?',
      },
      options: {
        pt: [
          'Porque o cosseno mede apenas o ângulo (direção semântica), ignorando diferenças de comprimento (norma) causadas pela frequência das palavras.',
          'Porque o cosseno só funciona em 2 dimensões.',
          'Porque a distância Euclidiana sempre retorna valores negativos.',
        ],
        en: [
          'Because cosine measures only the angle (semantic direction), ignoring vector length (norm) differences caused by word frequency.',
          'Because cosine only works in 2 dimensions.',
          'Because Euclidean distance always returns negative numbers.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Duas palavras com o mesmo sentido podem ter comprimentos diferentes; normalizar pelas normas isola puramente o alinhamento de significado.',
        en: 'Two words with the same meaning can have different vector lengths; dividing by their norms isolates pure directional alignment.',
      },
    },
    {
      id: 'm3-q3',
      prompt: {
        pt: 'Qual limitação fundamental de RNNs e LSTMs abriu caminho para a arquitetura Transformer?',
        en: 'Which fundamental limitation of RNNs and LSTMs paved the way for Transformers?',
      },
      options: {
        pt: [
          'O processamento estritamente sequencial (um token por vez), que impede paralelizar a frase inteira na GPU e dificulta dependências muito longas.',
          'Elas não conseguem usar embeddings densos como entrada.',
          'Elas exigem uma imagem 2D como entrada.',
        ],
        en: [
          'Strictly sequential processing (one token at a time), which blocks full GPU parallelization and hurts very long-range dependencies.',
          'They cannot take dense embeddings as input.',
          'They require a 2D image as input.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Como h_t depende de h_{t−1}, a GPU precisa esperar cada passo terminar. A Self-Attention elimina esse gargalo conectando todos os tokens em paralelo.',
        en: 'Because h_t depends on h_{t−1}, the GPU must wait step by step. Self-Attention removes this bottleneck by connecting all tokens in parallel.',
      },
    },
  ],

  'module-4': [
    {
      id: 'm4-q1',
      prompt: {
        pt: 'Por que dividimos o produto escalar Q · Kᵀ por √d_k antes de aplicar o Softmax?',
        en: 'Why do we divide the dot product Q · Kᵀ by √d_k before applying Softmax?',
      },
      options: {
        pt: [
          'Para evitar que scores muito grandes (quando d_k é alto) saturem o Softmax em 99.9% vs. 0%, o que mataria os gradientes no treino.',
          'Para transformar todos os scores em números negativos.',
          'Para reduzir o número de tokens da frase pela metade.',
        ],
        en: [
          'To stop large dot products (when d_k is large) from saturating Softmax into 99.9% vs. 0%, which would vanish training gradients.',
          'To turn all scores into negative numbers.',
          'To halve the number of tokens in the sentence.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'A variância de Q·Kᵀ cresce proporcionalmente a d_k. Dividir por √d_k devolve a variância para ~1, mantendo a distribuição Softmax saudável.',
        en: 'The variance of Q·Kᵀ grows linearly with d_k. Dividing by √d_k restores unit variance and keeps gradients healthy.',
      },
    },
    {
      id: 'm4-q2',
      prompt: {
        pt: 'Qual é o papel da Máscara Causal (somar −∞ acima da diagonal j > i) em modelos como GPT e Llama?',
        en: 'What is the role of the Causal Mask (adding −∞ above the diagonal j > i) in GPT and Llama?',
      },
      options: {
        pt: [
          'Impedir que cada token olhe para palavras futuras durante o treino paralelo, fazendo Softmax(−∞) = 0.00.',
          'Acelerar a tokenização BPE antes do modelo rodar.',
          'Remover a necessidade de conexões residuais no bloco Transformer.',
        ],
        en: [
          'To prevent each token from peeking at future tokens during parallel training, making Softmax(−∞) = 0.00.',
          'To speed up BPE tokenization before the model runs.',
          'To remove residual connections from the Transformer block.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Sem a máscara triangular, o modelo "colaria" a próxima palavra durante o treino em vez de aprender a prevê-la apenas a partir do passado.',
        en: 'Without the triangular mask, the model would cheat by reading the next word instead of predicting it strictly from past context.',
      },
    },
    {
      id: 'm4-q3',
      prompt: {
        pt: 'Dentro de um Bloco Transformer, qual é a divisão de trabalho entre Multi-Head Attention (MHA) e Feed-Forward (FFN)?',
        en: 'Inside a Transformer Block, how do Multi-Head Attention (MHA) and Feed-Forward (FFN) divide the work?',
      },
      options: {
        pt: [
          'MHA mistura informação ENTRE tokens diferentes (comunicação); FFN processa CADA token isoladamente de forma não-linear (computação/memória).',
          'MHA só funciona no Encoder e FFN só funciona no Decoder.',
          'Ambas fazem exatamente a mesma multiplicação de matrizes duas vezes.',
        ],
        en: [
          'MHA mixes information ACROSS tokens (communication); FFN processes EACH token independently with non-linearity (computation/memory).',
          'MHA only runs in Encoders and FFN only runs in Decoders.',
          'Both perform the exact same matrix multiplication twice.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Cerca de 2/3 dos parâmetros de um LLM moderno moram na FFN (SwiGLU), enquanto a MHA coordena quais tokens trocam contexto.',
        en: 'Roughly 2/3 of a modern LLM’s parameters live inside the FFN (SwiGLU), while MHA coordinates which tokens exchange context.',
      },
    },
  ],

  'module-5': [
    {
      id: 'm5-q1',
      prompt: {
        pt: 'Por que o KV Cache acelera drasticamente a geração de texto em LLMs?',
        en: 'Why does KV Cache dramatically speed up text generation in LLMs?',
      },
      options: {
        pt: [
          'Porque guarda os vetores Key e Value dos tokens anteriores na VRAM, evitando recomputar toda a sequência a cada novo token gerado.',
          'Porque apaga metade das camadas do modelo durante a inferência.',
          'Porque reduz a temperatura do Softmax para zero.',
        ],
        en: [
          'Because it stores past tokens’ Key and Value vectors in VRAM, avoiding recomputing the entire prefix for every new token.',
          'Because it deletes half of the model layers during inference.',
          'Because it forces Softmax temperature to zero.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'O trade-off é memória: quanto maior o contexto e o batch, mais VRAM o KV Cache consome — motivando técnicas como GQA.',
        en: 'The trade-off is memory: longer contexts and larger batches grow the KV Cache in VRAM — motivating techniques like GQA.',
      },
    },
    {
      id: 'm5-q2',
      prompt: {
        pt: 'Como o LoRA consegue adaptar um LLM de bilhões de parâmetros usando uma fração minúscula de memória?',
        en: 'How does LoRA adapt a multi-billion parameter LLM using a tiny fraction of memory?',
      },
      options: {
        pt: [
          'Congela a matriz original W e treina apenas duas matrizes pequenas de baixo posto (A e B) cuja soma ΔW = B·A ajusta o comportamento.',
          'Remove a camada de Embeddings e treina só o Softmax final.',
          'Converte todas as perguntas do usuário em regras if/else.',
        ],
        en: [
          'It freezes the original weight matrix W and trains only two small low-rank matrices (A and B) whose product ΔW = B·A adapts behavior.',
          'It removes the Embedding layer and only trains the final Softmax.',
          'It converts all user prompts into if/else rules.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Com rank r pequeno (ex.: 8 ou 16), treinamos < 1% dos parâmetros e ainda podemos fundir W + B·A após o treino sem custo extra na inferência.',
        en: 'With a small rank r (e.g. 8 or 16), you train < 1% of parameters and can merge W + B·A after training with zero inference overhead.',
      },
    },
    {
      id: 'm5-q3',
      prompt: {
        pt: 'Por que a busca vetorial pura por cosseno no RAG pode falhar em frases com negação (ex.: "NÃO inclui reembolso")?',
        en: 'Why can pure cosine vector search in RAG fail on negated sentences (e.g. "does NOT include refund")?',
      },
      options: {
        pt: [
          'Porque o texto negativo compartilha quase o mesmo vocabulário e direção semântica da pergunta afirmativa, recebendo score de cosseno alto.',
          'Porque o cosseno só aceita números inteiros.',
          'Porque o LLM ignora completamente o contexto recuperado.',
        ],
        en: [
          'Because the negated passage shares almost the same vocabulary and semantic direction as the affirmative query, scoring high on cosine.',
          'Because cosine only accepts integers.',
          'Because the LLM ignores retrieved context.',
        ],
      },
      correctIndex: 0,
      explanation: {
        pt: 'Em produção, combinamos chunking bem calibrado (com overlap) + busca híbrida/reranking para evitar que exceções e negações enganem o recuperador.',
        en: 'In production, well-calibrated chunking (with overlap) plus hybrid search / reranking prevents exceptions and negations from fooling retrieval.',
      },
    },
  ],
};
