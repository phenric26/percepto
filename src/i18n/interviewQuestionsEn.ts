import type { InterviewQuestion } from '../data/interviewQuestions';
import type { Locale } from './ui';

const INTERVIEW_EN_MAP: Record<
  string,
  Pick<InterviewQuestion, 'lessonLabel' | 'question' | 'keyPoints' | 'pitfall'>
> = {
  'int-1': {
    lessonLabel: 'Lesson 1.2 · Activation Functions',
    question: 'Why do deep neural networks require non-linear activation functions?',
    keyPoints: [
      'A composition of linear transformations W2(W1·x + b1) + b2 always collapses into a single equivalent linear layer.',
      'Without non-linearity (like ReLU or GELU), stacking 100 layers has no more expressive power than 1 linear layer.',
      'Non-linearity lets the network bend the input space and separate non-linear patterns (XOR, images, language).',
    ],
    pitfall: 'Answering only "to squash values between 0 and 1" — ReLU does not bound outputs at 1.',
  },
  'int-2': {
    lessonLabel: 'Lesson 1.4 · Loss & Gradient Descent',
    question: 'What is the difference between Loss and Accuracy? Why do we not optimize Accuracy directly?',
    keyPoints: [
      'Accuracy is a step function (right or wrong) with zero derivative almost everywhere — Gradient Descent cannot optimize it.',
      'Loss (such as Cross-Entropy) is smooth and differentiable, and penalizes confident wrong predictions much harder.',
      'Loss guides training; Accuracy (or F1/Recall) measures business performance at evaluation time.',
    ],
    pitfall: 'Assuming "Loss = 0" is always the goal — on noisy data, near-zero training loss usually signals overfitting.',
  },
  'int-3': {
    lessonLabel: 'Lesson 1.8 · Overfitting & Regularization',
    question: 'How do you spot overfitting during training and what practical steps do you take?',
    keyPoints: [
      'Training loss keeps dropping while validation loss plateaus and starts climbing (growing train/val gap).',
      'Practical fixes: more data or data augmentation, smaller capacity, regularization (L2 / Weight Decay, Dropout), and Early Stopping.',
    ],
    pitfall: 'Suggesting more epochs or a bigger model when the issue is high variance.',
  },
  'int-4': {
    lessonLabel: 'Lesson 2.2 · 2D Convolution',
    question: 'Why are CNNs far more efficient than standard MLPs for processing images?',
    keyPoints: [
      'An MLP flattens the entire image and connects every pixel to every neuron, exploding parameter count and destroying spatial locality.',
      'CNNs use local connectivity (small kernels like 3×3) and shared weights across the entire image.',
      'This gives translation equivariance: an edge detector works anywhere in the frame.',
    ],
    pitfall: 'Saying CNNs "have no weights" or forgetting to mention kernel weight sharing.',
  },
  'int-5': {
    lessonLabel: 'Lesson 3.2 · Embeddings',
    question: 'Why do we use dense Embeddings instead of One-Hot Encoding to represent tokens?',
    keyPoints: [
      'One-Hot creates huge sparse vectors (vocabulary size, e.g., 50,000) where every pair of words is orthogonal (zero similarity).',
      'Embeddings are low-dimensional dense vectors (e.g., 768 or 4096) learned during training.',
      'Words appearing in similar contexts end up geometrically close in vector space.',
    ],
    pitfall: 'Thinking embeddings are hand-crafted or fixed — they are a trainable weight table (`nn.Embedding`).',
  },
  'int-6': {
    lessonLabel: 'Lesson 1.5 · Backpropagation',
    question: 'What causes Vanishing Gradients in deep networks and how do modern architectures solve it?',
    keyPoints: [
      'Via the chain rule, multiplying many local gradients < 1 (such as Sigmoid derivatives, max 0.25) shrinks the signal exponentially toward zero in early layers.',
      'Modern fixes: ReLU/GELU activations, proper initialization (He/Xavier), normalization (BatchNorm/LayerNorm), and residual skip connections.',
    ],
    pitfall: 'Confusing vanishing gradients with a learning rate that is simply too low.',
  },
  'int-7': {
    lessonLabel: 'Lesson 1.9 · Optimizers',
    question: 'What is the practical difference between SGD with Momentum and Adam / AdamW?',
    keyPoints: [
      'SGD + Momentum accumulates an exponential moving average of past gradients to damp oscillations in narrow valleys.',
      'Adam adds per-parameter adaptive learning rates using the second moment (squared gradients).',
      'AdamW decouples Weight Decay (L2) from the adaptive update, avoiding distorted regularization — standard for Transformers and LLMs.',
    ],
    pitfall: 'Claiming Adam always generalizes better than SGD — in computer vision (CNNs), well-tuned SGD + Momentum often matches or beats Adam.',
  },
  'int-8': {
    lessonLabel: 'Lesson 2.7 · ResNet & Skip Connections',
    question: 'Why does adding a residual connection (y = F(x) + x) enable training networks with 100+ layers?',
    keyPoints: [
      'In the forward pass, the layer only learns the residual F(x) = H(x) - x; if identity is optimal, pushing F(x) → 0 is trivial.',
      'In the backward pass, the derivative of (F(x) + x) w.r.t. x contains a "+ 1" term, creating an unimpeded gradient highway.',
    ],
    pitfall: 'Thinking skip connections only "reduce overfitting" — their primary role is solving deep optimization degradation.',
  },
  'int-9': {
    lessonLabel: 'Lesson 4.2 · Q, K, V & Scaling',
    question: 'Why do we divide the dot product Q·Kᵀ by √d_k before Softmax in Scaled Dot-Product Attention?',
    keyPoints: [
      'As d_k grows, the variance of Q·Kᵀ grows proportionally to d_k.',
      'Large-magnitude logits push Softmax into saturation regions (near 0 or 1) where gradients vanish.',
      'Dividing by √d_k keeps variance around ~1, preserving healthy gradients during training.',
    ],
    pitfall: 'Answering only "to normalize between 0 and 1" — Softmax normalizes the sum to 1, not the 1/√d_k scaling.',
  },
  'int-10': {
    lessonLabel: 'Lesson 4.3 · Multi-Head & Causal Mask',
    question: 'What is the Causal Mask for in decoder-only models (GPT/Llama) and how is it applied?',
    keyPoints: [
      'Prevents position t from attending to future tokens (t+1, t+2...) during parallel training.',
      'Applied by adding -∞ above the main diagonal of the score matrix BEFORE Softmax.',
      'Because exp(-∞) = 0, future positions receive strictly zero attention weight.',
    ],
    pitfall: 'Masking by multiplying by zero AFTER Softmax — that breaks probability normalization (rows no longer sum to 1).',
  },
  'int-11': {
    lessonLabel: 'Lesson 5.2 · KV Cache',
    question: 'How does KV Cache speed up autoregressive LLM generation and what memory bottleneck does it create?',
    keyPoints: [
      'During token-by-token decoding, past K and V vectors never change; caching them in VRAM avoids O(T²) redundant projections.',
      'The bottleneck shifts to VRAM capacity and memory bandwidth, growing linearly with batch_size × layers × n_kv_heads × head_dim × seq_len.',
      'Modern LLMs use GQA (Grouped-Query Attention) and PagedAttention to shrink and manage KV Cache memory.',
    ],
    pitfall: 'Forgetting that KV Cache only accelerates decode — prompt prefill still processes all input tokens.',
  },
  'int-12': {
    lessonLabel: 'Lesson 5.4 · LoRA',
    question: 'How does LoRA dramatically cut fine-tuning VRAM without hurting quality on most tasks?',
    keyPoints: [
      'Freezes base weights W (d×d) and trains only two low-rank matrices A (r×d) and B (d×r), adding (α/r)·B·A.',
      'Trainable parameters drop from d² to 2·r·d (often <1%), shrinking gradients and AdamW optimizer states (~12 bytes/param) dramatically.',
      'At inference, B·A merges back into W (W_final = W + (α/r)·B·A) with zero extra latency.',
    ],
    pitfall: 'Thinking LoRA shrinks the base model itself in VRAM — the base weights still must be loaded (which is why QLoRA combines 4-bit quantization + LoRA).',
  },
  'int-13': {
    lessonLabel: 'Lesson 5.5 · Quantization',
    question: 'What is the real trade-off between FP16, INT8, and INT4 for production LLM inference?',
    keyPoints: [
      'Dropping from FP16 (2 bytes/param) to INT4 (0.5 bytes/param) cuts VRAM ~4× and speeds up memory-bandwidth-bound decoding.',
      'The cost is rounding error, especially on outlier weights — mitigated by group/block quantization (AWQ, GPTQ, NF4).',
      'INT8 typically has negligible degradation; INT4 requires task-specific evals.',
    ],
    pitfall: 'Assuming INT4 always speeds up prefill by 4× — the biggest speed gain is during memory-bound decode.',
  },
  'int-14': {
    lessonLabel: 'Lesson 5.7 · RAG Step by Step',
    question: 'When does pure vector search (cosine similarity) fail in production RAG, and how do you fix it?',
    keyPoints: [
      'Dense embeddings struggle with exact strings (error codes, SKUs, proper nouns), negations ("does NOT cover refund"), and lookalike technical terms.',
      'Poor chunking (too short or zero overlap) splits rules from their exceptions.',
      'Real mitigations: hybrid search (BM25 + dense vectors), metadata filters, overlap/semantic chunking, and a cross-encoder Reranker over Top-k candidates.',
    ],
    pitfall: 'Trying to fix retrieval failures by "upgrading to a bigger LLM" — if the right chunk never enters the prompt, a bigger model still hallucinates.',
  },
  'int-15': {
    lessonLabel: 'Lesson 5.1 · Sampling (T, Top-k, Top-p)',
    question: 'Why is Top-p (Nucleus Sampling) usually preferred over a fixed Top-k in text generation?',
    keyPoints: [
      'Top-k always keeps exactly k candidates, even when the model is 99% certain (letting k-1 bad tokens in) or when 20 continuations are equally valid (cutting good options).',
      'Top-p picks the smallest set of tokens whose cumulative probability reaches p (e.g., 0.9), dynamically adapting pool size to uncertainty.',
    ],
    pitfall: 'Assuming Temperature = 0 guarantees bit-for-bit determinism on GPUs — floating-point batching variations can still occur.',
  },
};

export function getLocalizedInterviewQuestion(
  item: InterviewQuestion,
  locale: Locale,
): InterviewQuestion {
  if (locale === 'en' && INTERVIEW_EN_MAP[item.id]) {
    return { ...item, ...INTERVIEW_EN_MAP[item.id] };
  }
  return item;
}
