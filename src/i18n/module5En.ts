import type { FiveBlockContent, LessonMission, LessonPrediction } from '../types/curriculum';

export interface LocalizedStepOverride {
  title?: string;
  blocks?: Partial<
    Pick<
      FiveBlockContent,
      'context' | 'anatomyCaption' | 'equation' | 'theory' | 'simulatorBridge'
    >
  > & {
    guidedExample?: Partial<Pick<FiveBlockContent['guidedExample'], 'title' | 'intro' | 'dictionary'>>;
  };
  mission?: Pick<LessonMission, 'objective'>;
  prediction?: LessonPrediction;
}

export type ModuleStepsOverrideMap = Record<string, Record<string, LocalizedStepOverride>>;

export const MODULE_5_EN: ModuleStepsOverrideMap = {
  'llm-sampling': {
    'samp-1': {
      title: 'Choosing the next word from raw logits',
      blocks: {
        context: [
          'In Module 4 we saw the Transformer Block produce a final vector for the last position in the sentence. Multiplying that vector by the output projection (LM Head) gives a raw score (logit) for every word in the vocabulary. The challenge now is decision-making: always picking the top-scoring word (greedy) yields repetitive text, while sampling purely at random yields nonsense.',
          'Temperature, Top-k, and Top-p solve this dilemma by balancing coherence and diversity on every generated token. The trade-off is direct: strict filters make answers predictable and safe (great for code and data extraction), while open filters increase creativity along with the risk of hallucination.',
        ],
        anatomyCaption:
          'Raw logits are scaled by Temperature (T), filtered by Top-k and Top-p (nucleus), and normalized via Softmax before sampling the next token.',
        equation: 'Shape: [V] → [k] → 1 token   |   pᵢ = exp(zᵢ / T) / ∑ exp(zⱼ / T)',
        theory: [
          'Each control acts at a distinct stage of the sampling pipeline:',
          '• Temperature (T): divides logits before Softmax. Values below 1 sharpen the gap between the top token and the rest; values above 1 flatten the bars.',
          '• Top-k: truncates the tail by keeping only the k highest-scoring candidates.',
          '• Top-p (nucleus): instead of a fixed k, sums probabilities from top to bottom and stops once cumulative mass reaches p (e.g., 90%). In obvious contexts it keeps 1–2 words; in open-ended contexts it keeps many.',
        ],
        guidedExample: {
          title: 'Tuning Temperature, Top-k, and Top-p live',
          intro:
            'Try the Greedy, Balanced, and Creative presets below or drag the sliders to see which words survive the cutoff and how probabilities renormalize to 100%:',
          dictionary: [
            'Logit (zᵢ) = raw score assigned by the model before Softmax',
            'T = Temperature (> 0); lower values concentrate probability on the top token',
            'Top-k / Top-p = filters that remove unlikely tail tokens before sampling',
          ],
        },
      },
      prediction: {
        question: 'When generating strict JSON code, which setting tends to fail the least?',
        options: [
          'Low temperature (e.g., 0.1–0.3) or Greedy (Top-k = 1)',
          'High temperature (e.g., 2.0) with no Top-k filter',
          'Top-p = 0.99 with Temperature 1.8',
        ],
        correctIndex: 0,
        explanation:
          'Strict syntax requires high probability on the valid token. Low temperature prevents sampling rare symbols that break JSON.',
      },
    },
  },
  'kv-cache': {
    'kv-1': {
      title: 'Reusing past Keys and Values',
      blocks: {
        context: [
          'In an autoregressive model with a Causal Mask (Lesson 4.3), past tokens never attend to future tokens. Without optimization, however, every time the model generates a new word it recomputes Q, K, and V for the entire sequence from scratch — wasting massive GPU compute.',
          'KV Cache fixes this by storing previously computed K and V matrices in VRAM at every layer. On each new token, the model projects only the newly generated token and appends it to the cache. The engineering trade-off is classic: huge generation speedups in exchange for growing VRAM usage as the conversation lengthens.',
        ],
        anatomyCaption:
          'Instead of recomputing K and V for the entire sequence [1..t], the model projects only x_t and concatenates k_t and v_t onto the GPU cache.',
        equation: 'Memory = 2 · L · n_kv · d_head · T · bytes   |   K/V Compute: O(T²) → O(T)',
        theory: [
          'This formula explains why modern LLMs use Grouped-Query Attention (fewer KV heads than Q heads) and KV-cache quantization:',
          '• The factor of 2 accounts for storing both K and V for every token.',
          '• L is the number of stacked Transformer layers.',
          '• n_kv · d_head sets the vector size cached per layer per token.',
          '• T is total sequence length; doubling the context window doubles KV Cache memory per user.',
        ],
        guidedExample: {
          title: 'Compute savings vs. VRAM cost simulator',
          intro:
            'Drag sequence length (T) and layer count (L) below to compare how many K/V projections are saved and how much VRAM the cache requires:',
          dictionary: [
            'Without cache: T·(T+1)/2 cumulative K/V projections',
            'With cache: exactly T K/V projections (1 per generated token)',
            'bytes = 2 in FP16/BF16, 1 in FP8/INT8',
          ],
        },
      },
      prediction: {
        question:
          'If a user doubles their conversation from 2,048 to 4,096 tokens, what happens to their KV Cache?',
        options: [
          'It doubles exactly (linear growth in T)',
          'It stays the same because model weights do not change',
          'It halves thanks to the Causal Mask',
        ],
        correctIndex: 0,
        explanation:
          'Each additional token appends one new (k_t, v_t) pair across all L layers, so cache memory grows linearly with T.',
      },
    },
  },
  'fine-tuning-sft': {
    'sft-1': {
      title: 'Why a pre-trained LLM cannot chat yet',
      blocks: {
        context: [
          'After pre-training on trillions of web tokens, an LLM is simply an extraordinary text completer: send it a question and it may just continue writing similar questions instead of answering. Supervised Fine-Tuning (SFT) solves this by teaching helpful assistant behavior without repeating billion-dollar pre-training.',
          'In SFT, we apply Transfer Learning (Lesson 2.8) to the base model using thousands of [Instruction → Response] pairs, computing Cross-Entropy Loss only over response tokens (masking the prompt with ignore_index = -100). Full Fine-Tuning carries two heavy costs: risk of catastrophic forgetting if the learning rate is too high, and massive VRAM demand — roughly 16 bytes per parameter under mixed-precision AdamW.',
        ],
        anatomyCaption:
          'The base model receives [Instruction → Response] pairs; the Loss acts only on response tokens, updating weights to follow instructions.',
        equation: 'VRAM (Full SFT) ≈ 16 bytes/param   |   Weights (2B) + Grads (2B) + AdamW FP32 (12B)',
        theory: [
          'Seeing where memory goes in Full Fine-Tuning explains modern LLM engineering:',
          '• Weights in FP16/BF16: 2 bytes per parameter (e.g., 16 GB for 8B).',
          '• Gradients in FP16/BF16: another 2 bytes per parameter (+16 GB).',
          '• AdamW states (FP32 master weights + moments m and v in FP32): 12 bytes per parameter (+96 GB!).',
          '• Result: an 8B model that runs inference in 16 GB requires ~128 GB just for training states — directly motivating LoRA in Lesson 5.4.',
        ],
        guidedExample: {
          title: 'Base Model vs. SFT and Full Fine-Tuning VRAM calculator',
          intro:
            'Compare how a base model and an SFT model answer the same prompt, and test how much VRAM Full Fine-Tuning needs at 3B, 8B, and 70B:',
          dictionary: [
            'SFT = Supervised Fine-Tuning on curated Instruction → Response pairs',
            'ignore_index = -100 makes the Loss ignore prompt tokens and penalize only response errors',
            'Catastrophic forgetting = losing general skills when updating weights too aggressively',
          ],
        },
      },
      prediction: {
        question:
          'Why does Full Fine-Tuning with mixed-precision AdamW require ~8× more VRAM than running FP16 inference?',
        options: [
          'Because it doubles the BPE vocabulary size',
          'Because beyond weights (2B), it must store gradients (2B) and FP32 AdamW states (12B)',
          'Because the Causal Mask disables KV Cache',
        ],
        correctIndex: 1,
        explanation:
          'FP16 inference uses ~2 bytes/param; full AdamW training needs ~16 bytes/param (weights + gradients + FP32 master copy + moments m and v).',
      },
    },
  },
  lora: {
    'lora-1': {
      title: 'Why not re-tune all billions of weights?',
      blocks: {
        context: [
          'Full Fine-Tuning an 8B LLM requires storing gradients and AdamW states for every weight — tens of gigabytes of VRAM just to adapt the model to one task. Worse, every customer would need their own 16 GB copy of the full model.',
          'LoRA (Low-Rank Adaptation) builds on a key insight: the needed update ΔW lives in a much lower-dimensional subspace (low rank r). It freezes the original matrix W and learns only two thin matrices B and A whose product B·A approximates ΔW. Memory and cost drop dramatically; the trade-off is that a very small rank r can limit adaptations far from pre-training.',
        ],
        anatomyCaption:
          'The original matrix W stays frozen (no gradients). The learned update is factored into B [d×r] and A [r×d], added to the output scaled by α/r.',
        equation: 'Shape: [d, d] ≈ [d, r] · [r, d]   |   h = W·x + (α / r) · B·A·x',
        theory: [
          'Notice why B starts at zero and A starts with small Gaussian noise: at step zero, B·A = 0, so the adapted model behaves identically to the pre-trained base model instead of scrambling knowledge on step 1.',
          '• Total params in W: d × d (e.g., 4096 × 4096 = 16.78M).',
          '• LoRA params: r × (d + d). At r = 8, that is just 65,536 parameters — under 0.4%!',
          '• At inference, W_final = W + (α/r)·B·A can be merged back into W with zero extra latency.',
        ],
        guidedExample: {
          title: 'Visual rank r & parameter reduction calculator',
          intro:
            'Change dimension d and drag rank r to see how thin B and A are compared to W and inspect the exact fraction of trainable parameters:',
          dictionary: [
            'W = frozen original weight matrix [d × d]',
            'r = rank (low rank, typically 4, 8, 16, or 32)',
            'α/r = scaling factor controlling adapter strength',
          ],
        },
      },
    },
  },
  quantization: {
    'quant-1': {
      title: 'Fewer bits per weight, far less memory',
      blocks: {
        context: [
          'In full precision (FP32 = 4 bytes per number), the weights alone of an 8B model take 32 GB of memory — out of reach for most laptops and consumer GPUs.',
          'Quantization lowers the bit width stored per weight (FP16 = 2 bytes, INT8 = 1 byte, INT4 = 0.5 byte), using a scale factor s to map continuous numbers onto compact integers. Memory and bandwidth savings reach 2× to 8×; the trade-off is a small rounding error (Δ) that can hurt subtle reasoning if applied carelessly.',
        ],
        anatomyCaption:
          'Each continuous weight w is divided by scale s and rounded to a discrete integer grid (127 positive levels in INT8, 7 in INT4).',
        equation: 's = max(|w|) / q_max   |   q = round(w / s)   |   ŵ = q · s',
        theory: [
          'Symmetric quantization stores just 1 floating-point number (scale s) per block or tensor of weights:',
          '• FP32 (4 bytes): full baseline (~32 GB for 8B params).',
          '• FP16 / BF16 (2 bytes): modern training & inference default (~16 GB for 8B).',
          '• INT8 (1 byte): 255 integer levels, nearly lossless (~8 GB for 8B).',
          '• INT4 (0.5 byte): 15 integer levels (−7..+7); fits easily on laptops (~4 GB for 8B) with higher mean absolute error (MAE).',
        ],
        guidedExample: {
          title: 'Quantizing real weights across FP32, FP16, INT8, and INT4',
          intro:
            'Switch formats and model sizes (8B, 14B, 70B) below to compare real memory savings and per-weight error |Δ|:',
          dictionary: [
            's = scale factor mapping max(|w|) to the maximum integer q_max',
            'MAE = mean of |w − ŵ| (reconstruction error after dequantizing back to float)',
          ],
        },
      },
      prediction: {
        question:
          'Moving from FP16 (2 bytes) to INT4 (0.5 byte), roughly how much does weight memory shrink?',
        options: [
          '4× smaller (from ~16 GB to ~4 GB for an 8B model)',
          '2× smaller (from ~16 GB to ~8 GB)',
          'Almost unchanged because of the scale factor s',
        ],
        correctIndex: 0,
        explanation:
          'Each weight uses 4× fewer bits (16 → 4). Because the scale s is shared across whole blocks of weights, its overhead is tiny.',
      },
    },
  },
  'context-window': {
    'cw-1': {
      title: 'Why an LLM cannot read all your documents at once',
      blocks: {
        context: [
          'Before connecting an LLM to company documents, we need to understand the physical constraint governing every conversation: the Context Window. Think of it as the model’s finite desk — everything the LLM can see to predict the next token must fit on that desk at the same time.',
          'That desk has a fixed token limit (such as 4k, 8k, 32k, or 128k) for two reasons you already know: Self-Attention grows as T × T (Lesson 4.2) and KV Cache grows linearly in VRAM with every extra token (Lesson 5.2). Stuffing the window also carries a real quality trade-off: beyond higher cost and latency, facts buried in the middle of huge prompts suffer recall drops (Lost in the Middle).',
        ],
        anatomyCaption:
          'The Context Window is the total token budget shared by System Prompt, Chat History, Pasted Documents, and the generated Reply itself.',
        equation: 'tokens(System) + tokens(History) + tokens(Docs) + tokens(Reply) ≤ T_max',
        theory: [
          'A common mistake is thinking the Context Window measures only your latest question. In reality, four blocks compete for the exact same space:',
          '• System Prompt: fixed behavioral instructions and rules.',
          '• Chat History: every previous turn re-sent on each request.',
          '• Pasted Documents: any extra text you inject for the model to read.',
          '• Reply Budget: every token the model generates also sits on the desk — if input fills 100%, there is no room left to answer.',
          'When the sum exceeds T_max, the system must truncate old messages or document slices — and the model simply stops knowing they existed.',
        ],
        guidedExample: {
          title: 'Context Window simulator: budgeting tokens',
          intro:
            'Drag the History, Pasted Docs, and Reply Budget sliders below and try overflowing a 4k window to see truncation happen:',
          dictionary: [
            'T_max = maximum total tokens that fit inside the model’s context window',
            'Truncation = automatic dropping of content exceeding T_max',
            'Lost in the Middle = degraded attention to facts buried in the middle of very long prompts',
          ],
        },
      },
      prediction: {
        question: 'What counts toward an LLM’s total Context Window token limit?',
        options: [
          'Only the user’s latest message',
          'System prompt + re-sent history + pasted docs + the generated reply itself',
          'Only attached PDF documents',
        ],
        correctIndex: 1,
        explanation:
          'An LLM has no hidden memory outside the prompt: on every turn it reprocesses all visible text on the desk, and every generated token also consumes that budget.',
      },
    },
  },
  'rag-context': {
    'rag-1': {
      title: 'How RAG retrieves only what matters before the LLM answers',
      blocks: {
        context: [
          'In Lesson 5.6 we saw you cannot paste an entire PDF library into the Context Window. Meanwhile, an LLM’s weights are frozen at its training cutoff — it does not know private manuals, contracts, or today’s updates, and tends to hallucinate when asked about unseen facts.',
          'RAG (Retrieval-Augmented Generation) solves this by separating where knowledge lives (outside the model, in a searchable index) from who writes the answer (the LLM). Instead of sending 500 pages, a semantic retriever picks only the 2–3 relevant paragraphs and places them in the Context Window. The trade-off is clear: final quality now depends on retrieval — if the right chunk is missed, the LLM cannot answer accurately.',
        ],
        anatomyCaption:
          'RAG runs in two phases: offline (top) documents become chunks and embeddings in a vector DB; online (bottom) the question retrieves Top-k chunks to build the augmented prompt.',
        equation: 'Phase 1 (Offline): Docs → Chunks → Embeddings   |   Phase 2 (Online): cos(q, d) → Top-k → Prompt → LLM',
        theory: [
          'To understand RAG with zero mystery, follow its two completely separate phases:',
          'Step 1 — Offline · Chunking: before any user asks a question, long documents are split into smaller chunks (e.g., 200–400 token paragraphs) so retrieval pulls 1 precise paragraph instead of 40 pages.',
          'Step 2 — Offline · Vector Indexing: each chunk passes through an Embedding model (Lesson 3.2) and becomes a vector stored alongside its text in a Vector Database.',
          'Step 3 — Online · Semantic Retrieval: when a user asks a question, the same Embedding model turns it into vector q. We compute Cosine Similarity (Lesson 3.3) against stored chunks and keep the Top-k that fit the Context Window budget.',
          'Step 4 — Online · Augmented Generation: we paste those Top-k chunks plus the question into the prompt ("Answer using only the excerpts below and cite the source...") and send it to the LLM.',
          'When to choose Prompting vs. RAG vs. Fine-Tuning / LoRA in practice?\n• Direct Prompting: when the info is small and fits cleanly in the Context Window.\n• RAG (this lesson): when you need private facts, large document sets, or live changing data with citations.\n• Fine-Tuning / LoRA (Lessons 5.3 & 5.4): when you want to change style, format, or behavior — not to memorize a live database.',
        ],
        guidedExample: {
          title: 'Walk through RAG live (Indexing → Retrieval → Prompt → Broken Chunking)',
          intro:
            'Explore the steps below — including the Cosine Similarity negation trap and the broken chunking diagnostic:',
          dictionary: [
            'Chunk = short excerpt sliced from a larger document',
            'Vector DB = index storing each chunk alongside its embedding vector',
            'cos(q, d) = cosine similarity between query q and chunk d',
            'Augmented prompt = final prompt combining [retrieved chunks + question]',
          ],
        },
      },
      prediction: {
        question: 'In RAG, when are company documents chunked and converted into embeddings?',
        options: [
          'Before user questions, during the Offline indexing phase in the vector DB',
          'Only after the LLM finishes generating an answer',
          'During LLM pre-training on GPUs',
        ],
        correctIndex: 0,
        explanation:
          'Indexing documents offline means that at query time (online), the system only embeds the question into q and runs a fast cosine search.',
      },
    },
  },
  'mini-gpt': {
    'mini-gpt-1': {
      title: 'From random noise to generated text',
      blocks: {
        context: [
          'Across this track we studied every piece separately: Embeddings (3.2), Context Window (5.6), Causal Masking (4.3), Cross-Entropy Loss (1.4), Backpropagation (1.5), and Temperature + Top-p Sampling (5.1).',
          'In this capstone project — inspired by Andrej Karpathy’s "Let’s build GPT: from scratch" and Sebastian Raschka’s "Build a Large Language Model (From Scratch)" — all of those pieces run together in a real autoregressive model trainable live in your browser, with zero GPU and zero setup.',
        ],
        anatomyCaption:
          'Full Mini-GPT flow: context window [T] → embedding table [T, d] → linear projection to logits [V] → Softmax + Cross-Entropy Loss during training and (T, Top-p) sampling during generation.',
        equation: 'x[1..T] → E[T, d] → Logits[V] → Softmax → L = -log P(target)',
        theory: [
          'Before the first training step, weights are random: for a vocabulary of V characters, the model guesses nearly uniformly (1/V), yielding an initial Cross-Entropy Loss close to ln(V) ≈ 3.0.',
          'On every SGD step, the model reads windows of T = 4 characters, predicts the 5th character, computes the error (probs − one_hot(target)), and updates both output matrix W and embedding table E via Backpropagation.',
          'During generation, it runs autoregressively: samples 1 character with Temperature and Top-p, shifts the window 1 position to the right, and repeats.',
        ],
        guidedExample: {
          title: 'What to watch during live training below',
          intro:
            'Pick one of the 3 mini-corpora (Short poems, Brazilian names, or Mini Python code) and watch the model transition through three stages:',
          dictionary: [
            'Step 0 (Loss ≈ 3.0) = purely random output, no syllables or spacing',
            'Steps 25–80 (Loss ≈ 1.2) = learns vowels, consonants, line breaks, and common prefixes',
            'Steps 100+ (Loss < 0.8) = generates whole words and coherent corpus syntax',
          ],
        },
        simulatorBridge:
          'In the lab below, click "Treinar Mini-GPT" and watch the Loss curve drop in real time:\n• Try changing Temperature (0.2 vs 1.8) and Top-p after training to compare faithful memorization vs. chaotic creativity.\n• Switch to "Mini-código Python" and watch the model learn "def", parentheses, and "return" from scratch.\n• Click "Baixar .ipynb (PyTorch Colab)" to run the full Multi-Head Self-Attention version on Google Colab.',
      },
      mission: {
        objective:
          'Train the Mini-GPT for at least 80 steps until Cross-Entropy Loss drops below 50% of its initial value.',
      },
      prediction: {
        question:
          'If the vocabulary has V = 25 characters and weights start random (uniform 1/25 guess), what is the approximate initial Cross-Entropy Loss?',
        options: [
          'ln(25) ≈ 3.22',
          '0.00 (no error before training)',
          '25.0 (equal to vocabulary size)',
        ],
        correctIndex: 0,
        explanation:
          'Under uniform guessing P(target) = 1/V, Cross-Entropy is -log(1/V) = ln(V) — Karpathy’s classic sanity check before starting any LLM training run.',
      },
    },
  },
};
