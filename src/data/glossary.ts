export interface GlossaryEntry {
  term: string;
  summary: string;
  shape?: string;
  lessonId: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Perceptron',
    summary: 'Neurônio linear que soma entradas ponderadas pelos pesos mais o bias e decide 0 ou 1.',
    shape: '[2] → [1]',
    lessonId: 'perceptron',
  },
  {
    term: 'Bias (b)',
    summary: 'Deslocamento aprendido que ajusta o rigor necessário para o neurônio ativar.',
    lessonId: 'perceptron',
  },
  {
    term: 'XOR',
    summary: 'Porta lógica não-linearmente separável; um único Perceptron trava em 75% nela.',
    lessonId: 'perceptron',
  },
  {
    term: 'ReLU',
    summary: 'Função de ativação max(0, z): zera negativos e mantém positivos sem saturar.',
    lessonId: 'activation',
  },
  {
    term: 'Sigmoid (σ)',
    summary: 'Esmaga qualquer número real para (0, 1), ideal para ler a saída como probabilidade.',
    lessonId: 'activation',
  },
  {
    term: 'Tanh',
    summary: 'Ativação suave centrada em zero, variando entre −1 e +1.',
    lessonId: 'activation',
  },
  {
    term: 'MLP',
    summary: 'Multi-Layer Perceptron: camadas empilhadas com não-linearidade capazes de dobrar o espaço.',
    shape: '[2] → [H] → [1]',
    lessonId: 'mlp',
  },
  {
    term: 'Forward Pass',
    summary: 'Fluxo dos dados da entrada até a previsão ŷ, guardando ativações intermediárias.',
    lessonId: 'mlp',
  },
  {
    term: 'Gradiente Descendente',
    summary: 'Atualiza cada peso na direção oposta à inclinação da Loss: w ← w − η · ∂L/∂w.',
    lessonId: 'gradient-descent',
  },
  {
    term: 'Learning Rate (η)',
    summary: 'Tamanho do passo de atualização dos pesos; baixo demais é lento, alto demais diverge.',
    lessonId: 'gradient-descent',
  },
  {
    term: 'Backpropagation',
    summary: 'Aplica a regra da cadeia de trás para frente para achar a culpa (∂L/∂w) de cada peso.',
    lessonId: 'backprop',
  },
  {
    term: 'BCE (Binary Cross-Entropy)',
    summary: 'Loss de classificação binária que pune fortemente erros cometidos com alta confiança.',
    lessonId: 'bce',
  },
  {
    term: 'Feature Engineering',
    summary: 'Transformar entradas (ex.: x₁², x₂², x₁·x₂) para simplificar o problema antes da rede.',
    lessonId: 'feature-engineering',
  },
  {
    term: 'Overfitting / Regularização (L1, L2)',
    summary: 'Quando o modelo decora o treino e piora no teste; L1/L2 penalizam pesos excessivos.',
    lessonId: 'regularization',
  },
  {
    term: 'SGD / Momentum / Adam / AdamW',
    summary: 'Otimizadores que usam o gradiente com embalo e escala adaptativa; AdamW desacopla weight decay.',
    lessonId: 'optimizers',
  },
  {
    term: 'Inicialização Xavier e He',
    summary: 'Escalam pesos iniciais pelo fan_in para evitar sinais explodindo ou sumindo em redes fundas.',
    lessonId: 'weight-init',
  },
  {
    term: 'Warmup & Cosine Decay',
    summary: 'Cronograma que sobe o LR no início e reduz suavemente até convergir perto do mínimo.',
    lessonId: 'lr-schedules',
  },
  {
    term: 'Matriz de Confusão / Recall / Precision',
    summary: 'Avaliam tipos de erro (FP vs. FN) conforme o limiar de corte da probabilidade.',
    lessonId: 'threshold',
  },
  {
    term: 'HWC vs. CHW',
    summary: 'Ordem dos eixos de imagem: bibliotecas visuais usam [H, W, C]; PyTorch usa [C, H, W].',
    shape: '[3, H, W]',
    lessonId: 'image-tensors',
  },
  {
    term: 'Convolução 2D (Conv2D)',
    summary: 'Filtro/kernel pequeno deslizando pela imagem com pesos compartilhados para detectar padrões locais.',
    shape: '[C_in, H, W] → [C_out, H_out, W_out]',
    lessonId: 'conv2d',
  },
  {
    term: 'Padding, Stride e Dilation',
    summary: 'Controlam bordas, passo de deslocamento e espaçamento do filtro convolucional.',
    lessonId: 'conv-arithmetic',
  },
  {
    term: 'Campo Receptivo',
    summary: 'Região total da imagem original que influencia um único valor em uma camada profunda.',
    lessonId: 'receptive-field',
  },
  {
    term: 'MaxPool, Flatten e Softmax',
    summary: 'Reduzem dimensão espacial, achatam mapas 2D em vetor e convertem logits em probabilidades.',
    lessonId: 'pooling-softmax',
  },
  {
    term: 'ResNet (y = F(x) + x)',
    summary: 'Conexão residual (atalho) que permite o gradiente fluir sem desaparecer em dezenas de camadas.',
    lessonId: 'resnet',
  },
  {
    term: 'Transfer Learning',
    summary: 'Reaproveita um backbone pré-treinado congelado e treina apenas a nova cabeça final para o seu problema.',
    shape: '[3, 224, 224] → [512] → [K]',
    lessonId: 'transfer-learning',
  },
  {
    term: 'BPE (Byte Pair Encoding)',
    summary: 'Tokenização de subpalavras que funde iterativamente os pares de bytes mais frequentes.',
    lessonId: 'bpe-tokenization',
  },
  {
    term: 'Embedding denso',
    summary: 'Vetor contínuo aprendido que representa o significado de cada token no espaço geométrico.',
    shape: '[T] → [T, d]',
    lessonId: 'embeddings',
  },
  {
    term: 'Similaridade de Cosseno',
    summary: 'Mede o alinhamento angular entre dois vetores (−1 a +1), ignorando o comprimento bruto.',
    lessonId: 'cosine-word2vec',
  },
  {
    term: 'Positional Encoding',
    summary: 'Sinal somado ao embedding para indicar a ordem das palavras na sequência.',
    shape: '[T, d] + [T, d]',
    lessonId: 'positional-encoding',
  },
  {
    term: 'RNN',
    summary: 'Rede recorrente que mantém um estado oculto hₜ passo a passo, sujeita ao esquecimento.',
    lessonId: 'rnn',
  },
  {
    term: 'LSTM',
    summary: 'Célula recorrente com esteira de memória Cₜ e portões forget, input e output.',
    lessonId: 'lstm',
  },
  {
    term: 'Self-Attention',
    summary: 'Permite que cada token pondere e combine informações de todos os outros tokens da frase.',
    shape: '[T, d] → [T, d]',
    lessonId: 'self-attention',
  },
  {
    term: 'Queries, Keys e Values (Q, K, V)',
    summary: 'Projeções aprendidas: Query busca, Key anuncia, Value entrega o conteúdo ponderado pelo Softmax.',
    shape: '[T, T] · [T, d_v]',
    lessonId: 'qkv',
  },
  {
    term: 'Multi-Head Attention',
    summary: 'Múltiplas cabeças em paralelo capturam relações distintas (sintaxe, contexto local, referência).',
    lessonId: 'multi-head',
  },
  {
    term: 'Máscara Causal',
    summary: 'Zera pesos de atenção para posições futuras (j > i), essencial em modelos autoregressivos.',
    lessonId: 'multi-head',
  },
  {
    term: 'Pre-Norm, RMSNorm e SwiGLU',
    summary: 'Blocos modernos de LLMs (como Llama) que estabilizam o treino profundo e refinam o feed-forward.',
    lessonId: 'transformer-block',
  },
  {
    term: 'Temperatura, Top-k e Top-p',
    summary: 'Controles de amostragem autoregressiva que equilibram previsibilidade e criatividade ao escolher o próximo token.',
    lessonId: 'llm-sampling',
  },
  {
    term: 'KV Cache',
    summary: 'Armazena Keys e Values passados na VRAM para não recomputar toda a sequência a cada token gerado.',
    shape: '2 · L · n_kv · d · T',
    lessonId: 'kv-cache',
  },
  {
    term: 'Fine-Tuning / SFT',
    summary: 'Treina o modelo base em pares [Instrução → Resposta] (loss só na resposta) para virar assistente.',
    shape: '~16 bytes/param (AdamW)',
    lessonId: 'fine-tuning-sft',
  },
  {
    term: 'LoRA (Low-Rank Adaptation)',
    summary: 'Congela W e treina apenas duas matrizes finas B e A (posto r), cortando >99% dos parâmetros treináveis.',
    shape: 'W + (α/r) · B · A',
    lessonId: 'lora',
  },
  {
    term: 'Quantização (FP16 / INT8 / INT4)',
    summary: 'Reduz bits por peso usando fator de escala s para diminuir memória de 2× até 8×.',
    lessonId: 'quantization',
  },
  {
    term: 'Context Window (Janela de Contexto)',
    summary: 'Limite total de tokens (system + histórico + docs + resposta) que o LLM enxerga simultaneamente.',
    shape: '≤ T_max tokens',
    lessonId: 'context-window',
  },
  {
    term: 'RAG (Retrieval-Augmented Generation)',
    summary: 'Indexa chunks offline em um banco vetorial e recupera os Top-k trechos por cosseno para o prompt.',
    lessonId: 'rag-context',
  },
];
