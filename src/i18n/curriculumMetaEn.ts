import type { Locale } from './ui';
import type { Lesson, Module } from '../types/curriculum';

export const MODULE_META_EN: Record<string, { title: string; description: string }> = {
  'module-1': {
    title: 'Foundations of Deep Learning',
    description:
      'From a single linear Perceptron to deep MLPs, Backpropagation, regularization, optimizers, and live training diagnostics.',
  },
  'module-2': {
    title: 'Computer Vision & CNNs',
    description:
      'Images as 3D tensors, 2D convolutions, padding/stride/dilation arithmetic, receptive fields, ResNet skip connections, and Transfer Learning.',
  },
  'module-3': {
    title: 'Sequences, Tokenization & Embeddings',
    description:
      'How text becomes numbers: BPE tokenization, dense embeddings, cosine similarity, positional encoding, RNNs, and LSTMs.',
  },
  'module-4': {
    title: 'Attention & Transformers',
    description:
      'Self-Attention, Queries/Keys/Values, Multi-Head Attention, Causal Masking, full Pre-Norm Transformer blocks, and Encoder vs. Decoder architectures.',
  },
  'module-5': {
    title: 'Large Language Models (LLMs) & RAG',
    description:
      'Autoregressive sampling (T, Top-k, Top-p), KV Cache, Supervised Fine-Tuning, LoRA, INT4/INT8 quantization, Context Window, RAG, and a browser-trainable Mini-GPT.',
  },
  'module-6': {
    title: 'Advanced RAG & Hybrid Search',
    description:
      'Closes the gaps of naive RAG: BM25 lexical search, hybrid Reciprocal Rank Fusion (RRF), advanced chunking, Cross-Encoder reranking, and RAG evaluation.',
  },
  'module-7': {
    title: 'Agents & Multi-Agent Systems',
    description:
      'Demystifies agents via deterministic model loops: Tool Calling & MCP, ReAct, short/long-term memory, multi-agent orchestration graphs, and sandboxing/HITL.',
  },
  'module-8': {
    title: 'Evals, Observability & Reliability',
    description:
      'Know whether a change helped or broke production: deterministic assertions vs. LLM-as-a-Judge, golden datasets & regression, and p50/p95/p99 latency/cost tracing.',
  },
  'module-9': {
    title: 'Inference, Efficiency & AI Systems',
    description:
      'Translates Transformer math into real GPU and latency constraints: Prefill vs. Decode, GQA/FlashAttention/MoE, Speculative Decoding, Continuous Batching, and budgets.',
  },
  'module-10': {
    title: 'Multimodal & Non-Autoregressive Generative Models',
    description:
      'Beyond autoregressive text: Vision Transformers (ViT) & CLIP, VAEs & latent space, Diffusion & Flow Matching (DiT), and numerical solvers (Euler vs. Runge-Kutta).',
  },
  'module-11': {
    title: 'Reinforcement Learning (Classic RL)',
    description:
      'Sequential decision-making foundations behind modern alignment: MDPs, Bellman equations, ε-greedy exploration in Gridworld, and DQN vs. PPO.',
  },
  'module-12': {
    title: 'Post-Training, Alignment & Reasoning',
    description:
      'How a base text-completer becomes a reliable reasoning assistant: RLHF vs. DPO, GRPO & Test-Time Compute, and Reward Hacking / Sycophancy.',
  },
};

export const LESSON_META_EN: Record<string, { title: string; subtitle?: string }> = {
  // Module 1
  perceptron: {
    title: 'From Data to Decision: The Perceptron',
    subtitle: 'Weighted sums, bias, decision boundaries, and why XOR breaks a single line.',
  },
  activation: {
    title: 'Breaking Linearity: Activation Functions',
    subtitle: 'Why stacking linear layers collapses — and how ReLU, Sigmoid, and Tanh bend space.',
  },
  mlp: {
    title: 'Stacking Layers: MLP & Forward Pass',
    subtitle: 'Solving XOR by combining hidden neurons with explicit tensor shapes.',
  },
  'gradient-descent': {
    title: 'Learning from Error: Loss & Gradient Descent',
    subtitle: 'Measuring mistakes and taking downhill steps guided by the derivative.',
  },
  backprop: {
    title: 'The Chain Rule: Backpropagation',
    subtitle: 'Assigning credit for the final error to every weight across layers.',
  },
  bce: {
    title: 'Measuring Probabilities: Binary Cross-Entropy',
    subtitle: 'Why MSE flattens out on Sigmoid and how log-loss penalizes confident mistakes.',
  },
  'feature-engineering': {
    title: 'Feature Engineering: Transforming Inputs',
    subtitle: 'Making non-linear problems separable by crafting polynomial and polar features.',
  },
  regularization: {
    title: 'Generalization, Train/Test Split & Regularization',
    subtitle: 'Detecting overfitting and taming large weights with L1 and L2 penalties.',
  },
  optimizers: {
    title: 'Optimizers: SGD, Momentum, Adam & AdamW',
    subtitle: 'Why vanilla SGD oscillates in narrow valleys and how adaptive moments stabilize training.',
  },
  'weight-init': {
    title: 'Weight Initialization: Symmetry, Xavier & He',
    subtitle: 'Avoiding dead symmetry and keeping activation variance stable across deep networks.',
  },
  'lr-schedules': {
    title: 'Learning Rate Schedules & Warmup',
    subtitle: 'Big steps early to explore, small steps late to settle cleanly into the minimum.',
  },
  debugging: {
    title: 'Debugging Neural Networks',
    subtitle: 'Reading loss curves like a clinician: exploding gradients, dead ReLUs, and data leaks.',
  },
  threshold: {
    title: 'Decision Threshold & Confusion Matrix',
    subtitle: 'Trading off Precision, Recall, and F1 by sliding the Sigmoid cutoff.',
  },
  sandbox: {
    title: 'Full Playground: Train Your Own Network',
    subtitle: 'Build layers, pick datasets, and solve live LR divergence and overfitting diagnostics.',
  },
  // Module 2
  'image-tensors': {
    title: 'Images as Tensors: Pixels, RGB & Normalization',
    subtitle: 'Reading 3D tensors [C, H, W] and why normalizing pixels stabilizes training.',
  },
  conv2d: {
    title: '2D Convolution: Locality & Shared Weights',
    subtitle: 'Sliding a small kernel across an image instead of connecting every pixel to every neuron.',
  },
  'conv-arithmetic': {
    title: 'Convolution Arithmetic: Padding, Stride & Dilation',
    subtitle: 'Computing exact output dimensions and controlling spatial resolution.',
  },
  'receptive-field': {
    title: 'Multiple Channels & Receptive Field',
    subtitle: 'How stacking 3×3 convolutions expands what each neuron sees.',
  },
  'pooling-softmax': {
    title: 'Pooling, Flatten & Softmax: From 2D Map to Decision',
    subtitle: 'Downsampling feature maps and turning logits into class probabilities.',
  },
  'cnn-arch': {
    title: 'Classic Architectures: LeNet-5 to VGG & Degradation',
    subtitle: 'Why simply stacking more layers eventually hurts training accuracy.',
  },
  resnet: {
    title: 'ResNet & Residual Connections (y = F(x) + x)',
    subtitle: 'Creating a gradient highway that unlocks 100+ layer networks.',
  },
  'transfer-learning': {
    title: 'Transfer Learning: Reusing Pre-Trained Networks',
    subtitle: 'Freezing early visual filters and adapting the classification head to new tasks.',
  },
  'cnn-lab': {
    title: 'Visual CNN Lab: Draw & Filter Live',
    subtitle: 'Draw digits or inspect MNIST samples through live 2D convolution and pooling.',
  },
  // Module 3
  'bpe-tokenization': {
    title: 'Tokenization & BPE (Byte Pair Encoding)',
    subtitle: 'Splitting raw text into subword tokens by iteratively merging frequent pairs.',
  },
  embeddings: {
    title: 'One-Hot Encoding vs. Dense Embeddings',
    subtitle: 'Compressing sparse vocabularies into learned geometric vectors.',
  },
  'cosine-word2vec': {
    title: 'Cosine Similarity & Word2Vec',
    subtitle: 'Why angle beats Euclidean distance when comparing semantic vectors.',
  },
  'positional-encoding': {
    title: 'Positional Encoding: Teaching Word Order',
    subtitle: 'Injecting sequence position with sine and cosine waves.',
  },
  rnn: {
    title: 'RNNs & Short-Term Memory',
    subtitle: 'Passing a hidden state step by step — and why long sequences vanish.',
  },
  lstm: {
    title: 'LSTMs: The Long-Term Conveyor Belt & 3 Gates',
    subtitle: 'Forget, Input, and Output gates preserving context across dozens of tokens.',
  },
  'seq-lab': {
    title: 'Sequence Lab: BPE & Semantic Space',
    subtitle: 'Experiment live with subword merges and cosine similarity.',
  },
  // Module 4
  'self-attention': {
    title: 'Self-Attention: How Words Look at Each Other',
    subtitle: 'Moving from isolated vectors to context-aware representations.',
  },
  qkv: {
    title: 'Queries, Keys & Values (Q, K, V)',
    subtitle: 'The exact math of scaled dot-product attention worked out by hand.',
  },
  'multi-head': {
    title: 'Multi-Head Attention & Causal Masking',
    subtitle: 'Multiple viewpoints in parallel and the -∞ mask that blocks future tokens.',
  },
  'transformer-block': {
    title: 'The Complete Transformer Block',
    subtitle: 'Combining Attention, LayerNorm, Residual Connections, and FFN up to 8B parameters.',
  },
  'encoder-decoder': {
    title: 'Encoder, Decoder & Encoder-Decoder',
    subtitle: 'The real difference between BERT (understand), GPT/Llama (generate), and T5/Whisper (translate).',
  },
  'transformer-lab': {
    title: 'Transformer Lab: Self-Attention & Causal Mask',
    subtitle: 'Inspect attention arcs, side-by-side heads, temperature, and Top-p live.',
  },
  // Module 5
  'llm-sampling': {
    title: 'Autoregressive Sampling: Temperature, Top-k & Top-p',
    subtitle: 'Controlling creativity vs. coherence when picking the next token.',
  },
  'kv-cache': {
    title: 'KV Cache: Why LLMs Do Not Recompute Everything',
    subtitle: 'Trading VRAM for O(T) speedups during autoregressive decoding.',
  },
  'fine-tuning-sft': {
    title: 'Fine-Tuning (SFT): From Base Model to Assistant',
    subtitle: 'Teaching instruction-following with masked Cross-Entropy Loss and AdamW VRAM costs.',
  },
  lora: {
    title: 'Parameter-Efficient Fine-Tuning with LoRA',
    subtitle: 'Freezing W and training low-rank adapters A·B with <1% of the parameters.',
  },
  quantization: {
    title: 'Quantization: Fitting an LLM on a Laptop',
    subtitle: 'Compressing FP16 weights to INT8 and INT4 and measuring reconstruction error.',
  },
  'context-window': {
    title: 'Context Window: The LLM Short-Term Memory',
    subtitle: 'Token budgets, quadratic attention cost, and why long prompts lose details in the middle.',
  },
  'rag-context': {
    title: 'RAG (Retrieval-Augmented Generation): Step by Step',
    subtitle: 'Offline indexing, cosine retrieval, negation traps, and broken chunking diagnostics.',
  },
  'mini-gpt': {
    title: 'Capstone: Train Your Own Mini-GPT',
    subtitle: 'Train a character-level autoregressive model live in the browser and export PyTorch Colab.',
  },
};

export function getModuleText(mod: Module, locale: Locale): { title: string; description: string } {
  if (locale === 'en' && MODULE_META_EN[mod.id]) {
    return MODULE_META_EN[mod.id];
  }
  return { title: mod.title, description: mod.description };
}

export function getLessonText(lesson: Lesson, locale: Locale): { title: string; subtitle: string } {
  if (locale === 'en' && LESSON_META_EN[lesson.id]) {
    return {
      title: LESSON_META_EN[lesson.id].title,
      subtitle: LESSON_META_EN[lesson.id].subtitle ?? lesson.subtitle,
    };
  }
  return { title: lesson.title, subtitle: lesson.subtitle };
}
