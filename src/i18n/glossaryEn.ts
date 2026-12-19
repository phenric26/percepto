import type { GlossaryEntry } from '../data/glossary';
import type { Locale } from './ui';

const GLOSSARY_EN_MAP: Record<string, { term: string; summary: string }> = {
  Perceptron: {
    term: 'Perceptron',
    summary: 'Linear neuron that sums weighted inputs plus a bias and outputs 0 or 1.',
  },
  'Bias (b)': {
    term: 'Bias (b)',
    summary: 'Learned offset that shifts how strict the threshold is for a neuron to fire.',
  },
  XOR: {
    term: 'XOR',
    summary: 'Non-linearly separable logic gate; a single Perceptron gets stuck at 75% accuracy.',
  },
  ReLU: {
    term: 'ReLU',
    summary: 'Activation function max(0, z): zeroes negative values and keeps positives without saturating.',
  },
  'Sigmoid (σ)': {
    term: 'Sigmoid (σ)',
    summary: 'Squashes any real number into (0, 1), ideal for reading the output as a probability.',
  },
  Tanh: {
    term: 'Tanh',
    summary: 'Smooth zero-centered activation ranging between −1 and +1.',
  },
  MLP: {
    term: 'MLP',
    summary: 'Multi-Layer Perceptron: stacked layers with non-linearity capable of bending space.',
  },
  'Forward Pass': {
    term: 'Forward Pass',
    summary: 'Data flow from inputs to prediction ŷ, caching intermediate activations for backprop.',
  },
  'Gradiente Descendente': {
    term: 'Gradient Descent',
    summary: 'Updates each weight in the opposite direction of the Loss slope: w ← w − η · ∂L/∂w.',
  },
  'Learning Rate (η)': {
    term: 'Learning Rate (η)',
    summary: 'Step size for weight updates; too small is slow, too large oscillates or diverges.',
  },
  Backpropagation: {
    term: 'Backpropagation',
    summary: 'Applies the chain rule backward to compute each weight’s responsibility (∂L/∂w) for the error.',
  },
  'BCE (Binary Cross-Entropy)': {
    term: 'BCE (Binary Cross-Entropy)',
    summary: 'Binary classification loss that heavily penalizes confident wrong predictions.',
  },
  'Feature Engineering': {
    term: 'Feature Engineering',
    summary: 'Transforming inputs (e.g., x₁², x₂², x₁·x₂) to make non-linear patterns easier to separate.',
  },
  'Overfitting / Regularização (L1, L2)': {
    term: 'Overfitting / Regularization (L1, L2)',
    summary: 'When a model memorizes training data and degrades on test data; L1/L2 penalize large weights.',
  },
  'SGD / Momentum / Adam / AdamW': {
    term: 'SGD / Momentum / Adam / AdamW',
    summary: 'Optimizers using momentum and adaptive scaling; AdamW decouples weight decay.',
  },
  'Inicialização Xavier e He': {
    term: 'Xavier & He Initialization',
    summary: 'Scale initial weights by fan_in to keep signals from exploding or vanishing in deep nets.',
  },
  'Warmup & Cosine Decay': {
    term: 'Warmup & Cosine Decay',
    summary: 'LR schedule that ramps up early and decays smoothly to settle cleanly near a minimum.',
  },
  'Matriz de Confusão / Recall / Precision': {
    term: 'Confusion Matrix / Recall / Precision',
    summary: 'Measure error types (FP vs. FN) as you slide the probability decision threshold.',
  },
  'HWC vs. CHW': {
    term: 'HWC vs. CHW',
    summary: 'Image axis ordering: visual libraries use [H, W, C]; PyTorch uses [C, H, W].',
  },
  'Convolução 2D (Conv2D)': {
    term: '2D Convolution (Conv2D)',
    summary: 'Small kernel sliding across an image with shared weights to detect local patterns.',
  },
  'Padding, Stride e Dilation': {
    term: 'Padding, Stride & Dilation',
    summary: 'Control borders, sliding step size, and spacing between kernel weights.',
  },
  'Campo Receptivo': {
    term: 'Receptive Field',
    summary: 'Total region of the original image that influences a single activation in a deep layer.',
  },
  'MaxPool, Flatten e Softmax': {
    term: 'MaxPool, Flatten & Softmax',
    summary: 'Downsample spatial maps, flatten 2D grids into vectors, and convert logits to probabilities.',
  },
  'ResNet (y = F(x) + x)': {
    term: 'ResNet (y = F(x) + x)',
    summary: 'Residual skip connection creating a gradient highway across dozens or hundreds of layers.',
  },
  'Transfer Learning': {
    term: 'Transfer Learning',
    summary: 'Reuses a frozen pre-trained backbone and trains only a new classification head for your task.',
  },
  'BPE (Byte Pair Encoding)': {
    term: 'BPE (Byte Pair Encoding)',
    summary: 'Subword tokenization that iteratively merges the most frequent adjacent byte pairs.',
  },
  'Embedding denso': {
    term: 'Dense Embedding',
    summary: 'Learned continuous vector representing a token’s meaning in geometric space.',
  },
  'Similaridade de Cosseno': {
    term: 'Cosine Similarity',
    summary: 'Measures angular alignment between two vectors (−1 to +1), ignoring raw magnitude.',
  },
  'Positional Encoding': {
    term: 'Positional Encoding',
    summary: 'Signal added to embeddings to inject word order into sequence representations.',
  },
  RNN: {
    term: 'RNN',
    summary: 'Recurrent network carrying a hidden state hₜ step by step, prone to forgetting long context.',
  },
  LSTM: {
    term: 'LSTM',
    summary: 'Recurrent cell with a long-term memory conveyor Cₜ and forget, input, and output gates.',
  },
  'Self-Attention': {
    term: 'Self-Attention',
    summary: 'Lets every token weight and blend information from all other tokens in the sequence.',
  },
  'Queries, Keys e Values (Q, K, V)': {
    term: 'Queries, Keys & Values (Q, K, V)',
    summary: 'Learned projections: Query searches, Key advertises, Value delivers Softmax-weighted content.',
  },
  'Multi-Head Attention': {
    term: 'Multi-Head Attention',
    summary: 'Parallel attention heads capturing distinct relationships (syntax, local context, coreference).',
  },
  'Máscara Causal': {
    term: 'Causal Mask',
    summary: 'Zeroes attention weights for future positions (j > i), essential for autoregressive models.',
  },
  'Pre-Norm, RMSNorm e SwiGLU': {
    term: 'Pre-Norm, RMSNorm & SwiGLU',
    summary: 'Modern LLM block refinements (as in Llama) that stabilize deep training and feed-forward layers.',
  },
  'Temperatura, Top-k e Top-p': {
    term: 'Temperature, Top-k & Top-p',
    summary: 'Autoregressive sampling controls balancing coherence and creativity when picking the next token.',
  },
  'KV Cache': {
    term: 'KV Cache',
    summary: 'Caches past Keys and Values in VRAM to avoid recomputing the full sequence on every generated token.',
  },
  'Fine-Tuning / SFT': {
    term: 'Fine-Tuning / SFT',
    summary: 'Trains a base model on [Instruction → Response] pairs (loss only on response) to follow instructions.',
  },
  'LoRA (Low-Rank Adaptation)': {
    term: 'LoRA (Low-Rank Adaptation)',
    summary: 'Freezes W and trains two low-rank matrices B and A (rank r), cutting >99% of trainable parameters.',
  },
  'Quantização (FP16 / INT8 / INT4)': {
    term: 'Quantization (FP16 / INT8 / INT4)',
    summary: 'Reduces bits per weight using a scale factor s to shrink memory by 2× to 8×.',
  },
  'Context Window (Janela de Contexto)': {
    term: 'Context Window',
    summary: 'Total token budget (system + history + docs + reply) an LLM can attend to simultaneously.',
  },
  'RAG (Retrieval-Augmented Generation)': {
    term: 'RAG (Retrieval-Augmented Generation)',
    summary: 'Indexes document chunks offline in a vector DB and retrieves Top-k matches by cosine for the prompt.',
  },
};

export function getLocalizedGlossaryEntry(entry: GlossaryEntry, locale: Locale): GlossaryEntry {
  if (locale === 'en' && GLOSSARY_EN_MAP[entry.term]) {
    return {
      ...entry,
      term: GLOSSARY_EN_MAP[entry.term].term,
      summary: GLOSSARY_EN_MAP[entry.term].summary,
    };
  }
  return entry;
}
