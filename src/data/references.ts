export type ReferenceKind = 'Lab interativo' | 'Artigo' | 'Paper' | 'Código' | 'Vídeo' | 'Livro';

export interface CuratedReference {
  title: string;
  author: string;
  kind: ReferenceKind;
  url: string;
  why: string;
}

const BY_LESSON: Record<string, CuratedReference[]> = {
  // ===== Módulo 1 — Fundamentos =====
  perceptron: [
    {
      title: 'nn-zero-to-hero',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/nn-zero-to-hero',
      why: 'Construção do zero (micrograd, backpropagation e evolução até GPT em PyTorch).',
    },
    {
      title: 'AI-For-Beginners',
      author: 'Microsoft',
      kind: 'Artigo',
      url: 'https://github.com/microsoft/AI-For-Beginners',
      why: 'Lições curtas e visuais em PT-BR cobrindo Perceptron, MLP, CNNs e NLP.',
    },
    {
      title: 'Perceptrons (1969)',
      author: 'Minsky & Papert',
      kind: 'Artigo',
      url: 'https://en.wikipedia.org/wiki/Perceptrons_(book)',
      why: 'Contexto histórico da prova geométrica de que um único Perceptron trava no XOR.',
    },
  ],
  activation: [
    {
      title: 'Understanding Deep Learning',
      author: 'Simon J.D. Prince (udlbook)',
      kind: 'Livro',
      url: 'https://github.com/udlbook/udlbook',
      why: 'Progressão visual rigorosa de redes rasas e ativações até Transformers.',
    },
    {
      title: 'stat453-deep-learning-ss21',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/stat453-deep-learning-ss21',
      why: 'Progressão prática em PyTorch (Perceptron → MLP → CNNs → arquiteturas modernas).',
    },
  ],
  mlp: [
    {
      title: 'Understanding Deep Learning',
      author: 'Simon J.D. Prince (udlbook)',
      kind: 'Livro',
      url: 'https://github.com/udlbook/udlbook',
      why: 'Mostra geometricamente como camadas ocultas dobram o espaço de entrada.',
    },
    {
      title: 'stat453-deep-learning-ss21',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/stat453-deep-learning-ss21',
      why: 'Implementação prática de MLPs e Forward Pass em PyTorch.',
    },
    {
      title: 'AI-For-Beginners',
      author: 'Microsoft',
      kind: 'Artigo',
      url: 'https://github.com/microsoft/AI-For-Beginners',
      why: 'Lições curtas e visuais em PT-BR para revisar redes multicamadas.',
    },
  ],
  'gradient-descent': [
    {
      title: 'nn-zero-to-hero',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/nn-zero-to-hero',
      why: 'Evolução prática de otimização e descida do gradiente em código puro.',
    },
    {
      title: 'Gradient descent, how neural networks learn',
      author: '3Blue1Brown',
      kind: 'Vídeo',
      url: 'https://www.3blue1brown.com/lessons/gradient-descent',
      why: 'Reforço visual em vídeo sobre como a rede desce a paisagem da função de custo.',
    },
  ],
  backprop: [
    {
      title: 'nn-zero-to-hero (micrograd)',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/nn-zero-to-hero',
      why: 'Construção de um motor de autograd e Backpropagation escalar do zero.',
    },
    {
      title: 'annotated_deep_learning_paper_implementations',
      author: 'labml.ai',
      kind: 'Código',
      url: 'https://github.com/labmlai/annotated_deep_learning_paper_implementations',
      why: 'Implementações comentadas lado a lado com a matemática e artigos originais.',
    },
  ],
  bce: [
    {
      title: 'Understanding Deep Learning',
      author: 'Simon J.D. Prince (udlbook)',
      kind: 'Livro',
      url: 'https://github.com/udlbook/udlbook',
      why: 'Dedução visual de funções de perda probabilísticas (BCE e Cross-Entropy).',
    },
    {
      title: 'pytorch/tutorials',
      author: 'PyTorch',
      kind: 'Código',
      url: 'https://github.com/pytorch/tutorials',
      why: 'Notebooks oficiais mostrando losses de classificação e treinamento em PyTorch.',
    },
  ],
  'feature-engineering': [
    {
      title: 'fastbook',
      author: 'fast.ai',
      kind: 'Livro',
      url: 'https://github.com/fastai/fastbook',
      why: 'Abordagem prática top-down com exemplos reais de dados tabulares e features.',
    },
    {
      title: 'TensorFlow Playground',
      author: 'Google',
      kind: 'Lab interativo',
      url: 'https://playground.tensorflow.org/',
      why: 'Teste como x₁², x₂² e x₁·x₂ simplificam fronteiras não-lineares em 2D.',
    },
  ],
  regularization: [
    {
      title: 'Understanding Deep Learning',
      author: 'Simon J.D. Prince (udlbook)',
      kind: 'Livro',
      url: 'https://github.com/udlbook/udlbook',
      why: 'Cobertura clara de generalização, viés-variância e regularização.',
    },
    {
      title: 'fastbook',
      author: 'fast.ai',
      kind: 'Livro',
      url: 'https://github.com/fastai/fastbook',
      why: 'Exemplos práticos de validação, overfitting e weight decay.',
    },
  ],
  optimizers: [
    {
      title: 'annotated_deep_learning_paper_implementations',
      author: 'labml.ai',
      kind: 'Código',
      url: 'https://github.com/labmlai/annotated_deep_learning_paper_implementations',
      why: 'SGD, Momentum, Adam e AdamW comentados linha a linha junto aos papers.',
    },
    {
      title: 'Decoupled Weight Decay Regularization (AdamW)',
      author: 'Loshchilov & Hutter',
      kind: 'Paper',
      url: 'https://arxiv.org/abs/1711.05101',
      why: 'O paper que separou weight decay do passo adaptativo e consolidou o AdamW.',
    },
  ],
  'weight-init': [
    {
      title: 'Understanding the difficulty of training deep feedforward neural networks',
      author: 'Glorot & Bengio',
      kind: 'Paper',
      url: 'https://proceedings.mlr.press/v9/glorot10a.html',
      why: 'Origem da inicialização Xavier para manter a variância estável entre camadas.',
    },
    {
      title: 'Delving Deep into Rectifiers',
      author: 'He et al.',
      kind: 'Paper',
      url: 'https://arxiv.org/abs/1502.01852',
      why: 'Apresenta a inicialização He/Kaiming calibrada especificamente para ReLU.',
    },
  ],
  'lr-schedules': [
    {
      title: 'pytorch/tutorials',
      author: 'PyTorch',
      kind: 'Código',
      url: 'https://github.com/pytorch/tutorials',
      why: 'Uso oficial de schedulers (Warmup, CosineAnnealingLR) em loops de treino.',
    },
    {
      title: 'fastbook',
      author: 'fast.ai',
      kind: 'Livro',
      url: 'https://github.com/fastai/fastbook',
      why: 'Exemplos práticos de learning rate finder e cronogramas modernos.',
    },
  ],
  debugging: [
    {
      title: 'nn-zero-to-hero',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/nn-zero-to-hero',
      why: 'Diagnóstico prático de ativações, gradientes e inicialização em redes reais.',
    },
    {
      title: 'stat453-deep-learning-ss21',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/stat453-deep-learning-ss21',
      why: 'Boas práticas e depuração de pipelines de treino em PyTorch.',
    },
  ],
  sandbox: [
    {
      title: 'TensorFlow Playground',
      author: 'Google',
      kind: 'Lab interativo',
      url: 'https://playground.tensorflow.org/',
      why: 'Compare datasets com ruído e regularização em outro laboratório 2D clássico.',
    },
    {
      title: 'pytorch/tutorials',
      author: 'PyTorch',
      kind: 'Código',
      url: 'https://github.com/pytorch/tutorials',
      why: 'Notebooks oficiais para levar o que você experimentou aqui para código real.',
    },
    {
      title: 'ai-engineering-from-scratch',
      author: 'Rohit Ghumare',
      kind: 'Código',
      url: 'https://github.com/rohitg00/ai-engineering-from-scratch',
      why: 'Próximo passo em código: implemente redes, RAG, MCP e agentes do zero.',
    },
  ],

  // ===== Módulo 2 — Visão Computacional & CNNs =====
  'image-tensors': [
    {
      title: 'stat453-deep-learning-ss21',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/stat453-deep-learning-ss21',
      why: 'Rastreio sistemático de shapes [B, C, H, W] e tensores de imagem em PyTorch.',
    },
    {
      title: 'cs231n.github.io',
      author: 'Stanford CS231n',
      kind: 'Artigo',
      url: 'https://cs231n.github.io/convolutional-networks/',
      why: 'Notas clássicas sobre representação de imagens e normalização.',
    },
  ],
  conv2d: [
    {
      title: 'cnn-explainer',
      author: 'Polo Club / Georgia Tech',
      kind: 'Lab interativo',
      url: 'https://github.com/poloclub/cnn-explainer',
      why: 'Referência principal de simulador interativo de CNNs no navegador.',
    },
    {
      title: 'cs231n.github.io',
      author: 'Stanford CS231n',
      kind: 'Artigo',
      url: 'https://github.com/cs231n/cs231n.github.io',
      why: 'Por que MLPs falham com imagens e como calcular dimensões de saída.',
    },
  ],
  'conv-arithmetic': [
    {
      title: 'conv_arithmetic',
      author: 'Vincent Dumoulin',
      kind: 'Código',
      url: 'https://github.com/vdumoulin/conv_arithmetic',
      why: 'Referência geométrica e visual definitiva para padding, stride e convoluções.',
    },
    {
      title: 'cs231n.github.io',
      author: 'Stanford CS231n',
      kind: 'Artigo',
      url: 'https://cs231n.github.io/convolutional-networks/',
      why: 'Fórmulas completas de dimensão de saída e contagem de parâmetros.',
    },
  ],
  'receptive-field': [
    {
      title: 'conv_arithmetic',
      author: 'Vincent Dumoulin',
      kind: 'Código',
      url: 'https://github.com/vdumoulin/conv_arithmetic',
      why: 'Visualizações de dilation, stride e alcance espacial de filtros empilhados.',
    },
    {
      title: 'stat453-deep-learning-ss21',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/stat453-deep-learning-ss21',
      why: 'Rastreio de shapes [B, C, H, W] ao longo de blocos convolucionais.',
    },
  ],
  'cnn-arch': [
    {
      title: 'stat453-deep-learning-ss21',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/stat453-deep-learning-ss21',
      why: 'Implementações em PyTorch de LeNet-5, AlexNet, VGG e arquiteturas modernas.',
    },
    {
      title: 'cs231n.github.io',
      author: 'Stanford CS231n',
      kind: 'Artigo',
      url: 'https://github.com/cs231n/cs231n.github.io',
      why: 'Notas de aula comparando a evolução de arquiteturas de visão computacional.',
    },
  ],
  resnet: [
    {
      title: 'Deep Residual Learning for Image Recognition',
      author: 'He et al.',
      kind: 'Paper',
      url: 'https://arxiv.org/abs/1512.03385',
      why: 'O paper da ResNet que introduziu conexões residuais e destravou redes profundas.',
    },
    {
      title: 'annotated_deep_learning_paper_implementations',
      author: 'labml.ai',
      kind: 'Código',
      url: 'https://github.com/labmlai/annotated_deep_learning_paper_implementations',
      why: 'Implementação comentada de blocos residuais lado a lado com o artigo.',
    },
  ],
  'cnn-lab': [
    {
      title: 'cnn-explainer',
      author: 'Polo Club / Georgia Tech',
      kind: 'Lab interativo',
      url: 'https://poloclub.github.io/cnn-explainer/',
      why: 'Simulador interativo com kernel deslizando, ReLU e Pooling sobre fotos reais.',
    },
    {
      title: 'conv_arithmetic',
      author: 'Vincent Dumoulin',
      kind: 'Código',
      url: 'https://github.com/vdumoulin/conv_arithmetic',
      why: 'Referência geométrica rápida para padding, stride e convoluções.',
    },
    {
      title: 'cs231n.github.io',
      author: 'Stanford CS231n',
      kind: 'Artigo',
      url: 'https://github.com/cs231n/cs231n.github.io',
      why: 'Notas de aula sobre convolução, canais e dimensões de saída.',
    },
  ],

  // ===== Módulo 3 — Sequências, Tokenização e Embeddings =====
  'bpe-tokenization': [
    {
      title: 'minbpe',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/minbpe',
      why: 'Algoritmo Byte Pair Encoding (BPE) limpo em Python para fazer na mão.',
    },
    {
      title: 'Tiktokenizer',
      author: 'tiktokenizer.vercel.app',
      kind: 'Lab interativo',
      url: 'https://tiktokenizer.vercel.app',
      why: 'Destaque visual de tokens e IDs numéricos lado a lado em textos reais.',
    },
  ],
  embeddings: [
    {
      title: 'LLMs-from-scratch (Cap. 2)',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      why: 'Ponte Texto → Token IDs → nn.Embedding → Positional Embeddings com shapes.',
    },
    {
      title: 'The Illustrated Word2vec',
      author: 'Jay Alammar',
      kind: 'Artigo',
      url: 'https://jalammar.github.io/illustrated-word2vec/',
      why: 'Referência visual para embeddings densos e proximidade geométrica.',
    },
  ],
  'cosine-word2vec': [
    {
      title: 'The Illustrated Word2vec',
      author: 'Jay Alammar',
      kind: 'Artigo',
      url: 'https://jalammar.github.io/illustrated-word2vec/',
      why: 'Referência visual clássica para embeddings, ângulos e analogias vetoriais.',
    },
    {
      title: 'Efficient Estimation of Word Representations in Vector Space',
      author: 'Mikolov et al.',
      kind: 'Paper',
      url: 'https://arxiv.org/abs/1301.3781',
      why: 'O paper original do Word2Vec (CBOW, Skip-gram e aritmética semântica).',
    },
  ],
  'positional-encoding': [
    {
      title: 'LLMs-from-scratch (Cap. 2)',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      why: 'Ponte prática somando Token Embeddings + Positional Embeddings em PyTorch.',
    },
    {
      title: 'Attention Is All You Need',
      author: 'Vaswani et al.',
      kind: 'Paper',
      url: 'https://arxiv.org/abs/1706.03762',
      why: 'Apresenta o Positional Encoding senoidal para modelos sem recorrência.',
    },
  ],
  rnn: [
    {
      title: 'Understanding LSTM Networks',
      author: 'Christopher Olah',
      kind: 'Artigo',
      url: 'https://colah.github.io/posts/2015-08-Understanding-LSTMs/',
      why: 'Explica visualmente o fluxo sequencial e o limite de memória que motiva Attention.',
    },
    {
      title: 'stat453-deep-learning-ss21',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/stat453-deep-learning-ss21',
      why: 'Implementação prática de redes recorrentes em PyTorch.',
    },
  ],
  lstm: [
    {
      title: 'Understanding LSTM Networks',
      author: 'Christopher Olah',
      kind: 'Artigo',
      url: 'https://colah.github.io/posts/2015-08-Understanding-LSTMs/',
      why: 'Fluxo sequencial, portões da célula LSTM e o limite que motiva Attention.',
    },
  ],
  'seq-lab': [
    {
      title: 'minbpe',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/minbpe',
      why: 'Reproduza em Python o algoritmo BPE testado no laboratório.',
    },
    {
      title: 'Tiktokenizer',
      author: 'tiktokenizer.vercel.app',
      kind: 'Lab interativo',
      url: 'https://tiktokenizer.vercel.app',
      why: 'Compare tokens e IDs numéricos lado a lado usando tokenizadores reais.',
    },
    {
      title: 'LLMs-from-scratch (Cap. 2)',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      why: 'Ponte Texto → Token IDs → nn.Embedding → Positional Embeddings com shapes.',
    },
  ],

  // ===== Módulo 4 — Attention & Transformers =====
  'self-attention': [
    {
      title: 'Attention in transformers, step-by-step',
      author: '3Blue1Brown',
      kind: 'Vídeo',
      url: 'https://www.3blue1brown.com/lessons/attention',
      why: 'Analogia geométrica de Query, Key e Value alterando o contexto das palavras.',
    },
    {
      title: 'LLMs-from-scratch (Cap. 3)',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      why: 'Rastreio de shapes de Self-Attention simples até Multi-Head Attention.',
    },
  ],
  qkv: [
    {
      title: 'The Illustrated Transformer',
      author: 'Jay Alammar',
      kind: 'Artigo',
      url: 'https://jalammar.github.io/illustrated-transformer/',
      why: 'Referência visual clássica para diagramas de Q, K, V e scaling por √d_k.',
    },
    {
      title: 'nn-zero-to-hero (Let’s build GPT)',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/nn-zero-to-hero',
      why: 'Evolução da média simples até Q, K, V, escala por √d_k e máscara causal.',
    },
    {
      title: 'Attention in transformers, step-by-step',
      author: '3Blue1Brown',
      kind: 'Vídeo',
      url: 'https://www.3blue1brown.com/lessons/attention',
      why: 'Analogia geométrica de Query, Key e Value em vídeo.',
    },
  ],
  'multi-head': [
    {
      title: 'LLMs-from-scratch (Cap. 3)',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      why: 'Rastreio explícito de shapes de Self-Attention até Multi-Head e máscara causal.',
    },
    {
      title: 'nn-zero-to-hero (Let’s build GPT)',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/nn-zero-to-hero',
      why: 'Implementação prática de máscara causal e cabeças em paralelo em PyTorch.',
    },
  ],
  'transformer-block': [
    {
      title: 'annotated-transformer',
      author: 'Harvard NLP',
      kind: 'Código',
      url: 'https://github.com/harvardnlp/annotated-transformer',
      why: 'Ordem real das operações do bloco Transformer (Attention + Residual + LayerNorm + FFN).',
    },
    {
      title: 'Attention Is All You Need',
      author: 'Vaswani et al.',
      kind: 'Paper',
      url: 'https://arxiv.org/abs/1706.03762',
      why: 'O paper fundador da arquitetura Transformer (2017).',
    },
  ],
  'transformer-lab': [
    {
      title: 'transformer-explainer',
      author: 'Polo Club / Georgia Tech',
      kind: 'Lab interativo',
      url: 'https://poloclub.github.io/transformer-explainer/',
      why: 'Referência principal de simulador interativo de Transformers (Q, K, V, Softmax, Multi-Head).',
    },
    {
      title: 'The Illustrated Transformer',
      author: 'Jay Alammar',
      kind: 'Artigo',
      url: 'https://jalammar.github.io/illustrated-transformer/',
      why: 'Revisão visual dos diagramas estáticos de Q, K, V e múltiplas cabeças.',
    },
    {
      title: 'annotated-transformer',
      author: 'Harvard NLP',
      kind: 'Código',
      url: 'https://github.com/harvardnlp/annotated-transformer',
      why: 'Ordem real das operações do bloco Transformer comentada em PyTorch.',
    },
  ],
};

const BY_MODULE_FALLBACK: Record<string, CuratedReference[]> = {
  'module-1': [
    {
      title: 'nn-zero-to-hero',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/nn-zero-to-hero',
      why: 'Construção do zero (micrograd, backpropagation e evolução até GPT).',
    },
    {
      title: 'Understanding Deep Learning',
      author: 'Simon J.D. Prince (udlbook)',
      kind: 'Livro',
      url: 'https://github.com/udlbook/udlbook',
      why: 'Progressão visual de redes rasas até Transformers.',
    },
    {
      title: 'AI-For-Beginners',
      author: 'Microsoft',
      kind: 'Artigo',
      url: 'https://github.com/microsoft/AI-For-Beginners',
      why: 'Lições curtas e visuais em PT-BR (Perceptron → MLP → CNNs → NLP).',
    },
  ],
  'module-2': [
    {
      title: 'cnn-explainer',
      author: 'Polo Club / Georgia Tech',
      kind: 'Lab interativo',
      url: 'https://poloclub.github.io/cnn-explainer/',
      why: 'Simulador interativo de CNNs no navegador (kernel, ReLU, Pooling).',
    },
    {
      title: 'conv_arithmetic',
      author: 'Vincent Dumoulin',
      kind: 'Código',
      url: 'https://github.com/vdumoulin/conv_arithmetic',
      why: 'Referência geométrica e visual para padding, stride e convoluções.',
    },
    {
      title: 'cs231n.github.io',
      author: 'Stanford CS231n',
      kind: 'Artigo',
      url: 'https://github.com/cs231n/cs231n.github.io',
      why: 'Notas de aula sobre CNNs, shapes e cálculo de dimensões de saída.',
    },
  ],
  'module-3': [
    {
      title: 'minbpe',
      author: 'Andrej Karpathy',
      kind: 'Código',
      url: 'https://github.com/karpathy/minbpe',
      why: 'Algoritmo BPE limpo para exemplos de tokenização feitos na mão.',
    },
    {
      title: 'The Illustrated Word2vec',
      author: 'Jay Alammar',
      kind: 'Artigo',
      url: 'https://jalammar.github.io/illustrated-word2vec/',
      why: 'Referência visual para embeddings e proximidade geométrica.',
    },
    {
      title: 'LLMs-from-scratch (Cap. 2)',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      why: 'Ponte Texto → Token IDs → nn.Embedding → Positional Embeddings.',
    },
  ],
  'module-4': [
    {
      title: 'transformer-explainer',
      author: 'Polo Club / Georgia Tech',
      kind: 'Lab interativo',
      url: 'https://poloclub.github.io/transformer-explainer/',
      why: 'Simulador interativo de Transformers (Q, K, V, Softmax, Multi-Head).',
    },
    {
      title: 'annotated-transformer',
      author: 'Harvard NLP',
      kind: 'Código',
      url: 'https://github.com/harvardnlp/annotated-transformer',
      why: 'Ordem real das operações do bloco Transformer em PyTorch.',
    },
    {
      title: 'Attention in transformers, step-by-step',
      author: '3Blue1Brown',
      kind: 'Vídeo',
      url: 'https://www.3blue1brown.com/lessons/attention',
      why: 'Analogia geométrica de Query, Key e Value.',
    },
  ],
  'module-5': [
    {
      title: 'LLMs-from-scratch',
      author: 'Sebastian Raschka',
      kind: 'Código',
      url: 'https://github.com/rasbt/LLMs-from-scratch',
      why: 'Implementação completa de decodificação, KV Cache e fine-tuning em PyTorch.',
    },
    {
      title: 'LoRA: Low-Rank Adaptation of Large Language Models',
      author: 'Hu et al.',
      kind: 'Paper',
      url: 'https://arxiv.org/abs/2106.09685',
      why: 'O artigo original que popularizou adaptação eficiente de LLMs com matrizes B·A.',
    },
    {
      title: 'ai-engineering-from-scratch',
      author: 'Rohit Ghumare',
      kind: 'Código',
      url: 'https://github.com/rohitg00/ai-engineering-from-scratch',
      why: 'Aprofundamento prático em RAG, avaliação, serving e agentes em produção.',
    },
  ],
};

export function getReferencesForLesson(lessonId: string, moduleId: string): CuratedReference[] {
  return BY_LESSON[lessonId] ?? BY_MODULE_FALLBACK[moduleId] ?? [];
}
