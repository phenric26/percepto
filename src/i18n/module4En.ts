import type { ModuleStepsOverrideMap } from './module5En';

export const MODULE_4_EN: ModuleStepsOverrideMap = {
  'self-attention': {
    'sa-1': {
      title: 'Why every word needs to consult the rest of the sentence',
      blocks: {
        context: [
          'In Module 3 we built a solid foundation: raw text became BPE tokens (Lesson 3.1), each token got a dense vector (Lesson 3.2), and received position information (Lesson 3.4). Yet two major problems remained open. First, an embedding table stores one fixed vector per word: "bank" enters with the exact same numbers in "Sat on the park bank/bench" and "Went to the bank to withdraw money". Second, RNNs and LSTMs (Lessons 3.5 & 3.6) read one word at a time left-to-right, preventing parallel GPU training and fading older memories.',
          'Self-Attention solves both problems at once: in a single parallel matrix operation, every token compares its vector against all other tokens in the sentence, decides who deserves attention (weights summing to 100%), and rewrites its vector as a weighted blend of context. The real trade-off is memory: comparing every token to every other token creates an N × N grid that grows quadratically with sequence length (O(n²)).',
        ],
        anatomyCaption:
          'The word "banco" queries the remaining tokens in the sentence. Thicker arcs ("praça" 58% and "Sentei" 24%) send most of the signal to build the new contextualized vector.',
        equation: 'Shape: [n, d] → affinity [n, n] → output [n, d]   |   context_i = Σⱼ αᵢⱼ · vⱼ',
        theory: [
          'Recalling the role of an embedding vector (Lesson 3.2): each coordinate encodes a semantic trait (nature, finance, action, object). Instead of replacing that vector with a fixed lookup, Self-Attention builds a smart weighted average across all words present in the sentence.',
          'Step 1 — Measure affinity: compare the focus token (index i) against every other token (index j) via dot product — the more aligned their directions (as in Cosine Similarity, Lesson 3.3), the higher the raw score.',
          'Step 2 — Turn scores into percentages (Softmax): recalling Lesson 2.5, Softmax turns any list of raw scores into positive weights αᵢⱼ that sum to exactly 1.00 (100%). Unrelated words get near-0% slices; decisive words get large slices.',
          'Step 3 — Blend content vectors:\nMATH: context_i = Σⱼ αᵢⱼ · vⱼ\nEach token lends a slice of its meaning proportional to weight αᵢⱼ. Output keeps shape [n, d], but now the word explicitly carries its surrounding context.',
          'The speedup is equally decisive: unlike an RNN (which must finish t = 1 before computing t = 2), all tokens compare simultaneously in a single GPU matrix multiplication.',
          'Limit and next step: in this simplified version, we used the same vector x to ask, answer, and deliver content. In Lesson 4.2 we split x into three specialized roles: Queries (Q), Keys (K), and Values (V).',
        ],
        guidedExample: {
          title: 'Disambiguating "banco": park bench vs. financial bank',
          intro:
            'Follow the same word "banco" (starting from a neutral 50% nature / 50% finance embedding) across two opposite sentences. Step through all 4 stages below and switch between both contexts:',
          dictionary: [
            'Initial embedding of "banco" = [0.50 nature, 0.50 finance] (identical in both sentences)',
            'αᵢⱼ = attention weight given by token "banco" to token j (sums to 100%)',
            'Vⱼ = content vector each token contributes to the final weighted sum',
          ],
        },
      },
    },
  },
  qkv: {
    'qkv-1': {
      title: 'Why we split every word into Query, Key, and Value',
      blocks: {
        context: [
          'In Lesson 4.1 we saw the core idea of Self-Attention: every word looks at all others and blends their meanings. However, using the exact same vector x for every role is too rigid. In "The black cat sleeps", the word "sleeps" wants to search for who performs the action (a subject), while advertising itself as a verb and carrying the content of resting. Those three functions need separate representations.',
          'That is why the original Transformer (Attention Is All You Need, 2017) introduced three trainable weight matrices — W_q, W_k, and W_v — projecting each token into three specialized vectors: Query (Q), Key (K), and Value (V). Think of a database or library search: you type a query (Q), match it against index keys (K), and retrieve the content values (V) of the best matches.',
        ],
        anatomyCaption:
          'Each embedding x passes through 3 independent linear projections (W_q, W_k, W_v), creating Query (blue), Key (red), and Value (green). Click each role above to inspect the real numbers.',
        equation: 'Shape: Q,K,V [n, d_k]   |   Attention(Q, K, V) = Softmax( (Q · Kᵀ) / √d_k ) · V',
        theory: [
          'Where W_q, W_k, and W_v come from: just like Perceptron weights (Lesson 1.1) and CNN kernels (Lesson 2.2), these three matrices start random and are learned automatically via Backpropagation (Lesson 1.5). Training teaches a verb’s Query to align with a noun’s Key.',
          'Step 1 — Project input into Q, K, and V:\nMATH: Q = X · W_q | K = X · W_k | V = X · W_v\nIf X has shape [n, d_model] (e.g., 3 tokens of dimension 2), multiplying by [d_model, d_k] returns three [n, d_k] matrices — one Query, one Key, and one Value per token.',
          'Step 2 — Compute compatibility scores:\nMATH: Scores = Q · Kᵀ   →   shape [n, n]\nEach row i represents a token "asking" and each column j represents a token "answering". Higher dot product between qᵢ and kⱼ means stronger alignment.',
          'Step 3 — Scale by dividing by √d_k:\nWhen d_k is large (64 or 128 in real models), summing 64 products makes scores huge (e.g., 25 or 40). In Softmax, huge logits push one word to 99.9% and all others to 0.0% — the curve flattens (like Sigmoid in Lesson 1.2) and gradients vanish. Dividing by √d_k restores variance to ~1, keeping gradients healthy.',
          'Step 4 — Softmax and Value blend:\nMATH: weights = Softmax(Scores / √d_k) | output = weights · V   →   shape [n, d_k]\nEach row sums to 100%, and multiplying by V delivers the final contextualized blend.',
          'Limit and next step: a single (W_q, W_k, W_v) triple only learns one relationship at a time — and still leaks future tokens during text generation. In Lesson 4.3 we add Multi-Head Attention and the Causal Mask.',
        ],
        guidedExample: {
          title: 'Worked example by hand: "O gato dorme" (d_k = 2)',
          intro:
            'Follow a 3-word sentence with small integers you can verify mentally. Switch the focus token ("O", "gato", "dorme") and toggle ÷√2 scaling on Step 3 to see its direct impact on Softmax:',
          dictionary: [
            'X = ["O": [1,0], "gato": [0,2], "dorme": [1,1]] (shape [3, 2])',
            'W_q = [[1,0],[1,1]]  ·  W_k = [[1,1],[0,1]]  ·  W_v = [[2,0],[0,1]]',
            'd_k = 2  →  scale factor √d_k = √2 ≈ 1.414',
          ],
        },
      },
      prediction: {
        question: 'Why do we divide the dot product Q·Kᵀ by √d_k before applying Softmax?',
        options: [
          'To make all values negative',
          'To prevent large magnitudes from pushing Softmax into flat saturated extremes (vanishing gradients)',
          'To turn the matrix into a diagonal matrix',
        ],
        correctIndex: 1,
        explanation:
          'As d_k grows, the variance of Q·Kᵀ grows with it. Dividing by √d_k keeps logits well-scaled so Softmax and gradients flow smoothly.',
      },
    },
  },
  'multi-head': {
    'mh-1': {
      title: 'Why one head is not enough (and why we block the future)',
      blocks: {
        context: [
          'In a real sentence multiple relationships happen at once: in "The black cat sleeps well", "sleeps" looks at "cat" (subject agreement), "black" modifies "cat" (adjective), and "well" modifies "sleeps" (adverb). A single attention head is forced to cram all of those cues into one N × N weight matrix — diluting important connections.',
          'Multi-Head Attention solves this by splitting d_model into h smaller slices ("heads") running attention in parallel: one head specializes in grammar, another in local neighbors, another in long-range references. In addition, generative models (GPT, Llama) must prevent any word from peeking at future words during training — handled by the Causal Mask.',
        ],
        anatomyCaption:
          'Input X is split into multiple independent heads (each [n, d_head] with its own causal mask). Concat rejoins them side by side and W_o blends the findings back into [n, d_model].',
        equation: 'Shape: [n, d] → h heads [n, d/h]   |   MultiHead = Concat(head₁,…,headₕ) · W_o',
        theory: [
          'Step 1 — split_heads (parallel views at the same cost): instead of multiplying network width by h, we split d_model into h equal slices (e.g., d_model = 512 with h = 8 gives 8 heads of d_head = 64). Total compute stays roughly equal to one large head, with 8 independent viewpoints.',
          'Step 2 — Concat + W_o projection: after each head computes its [n, d_head] context, we concatenate all h outputs back to [n, d_model] and multiply by learned matrix W_o so heads can mix their discoveries.',
          'Step 3 — The Causal Mask (j > i receives −∞):\nMATH: score[i, j] = −∞  if j > i | Softmax(−∞) = e^{−∞} / Σ = 0.00\nBecause training processes the entire sentence in parallel, without this triangular barrier "cat" would peek at "sleeps" before trying to predict it. Adding −∞ before Softmax guarantees strictly zero weight for future positions.',
          'Modern evolution (saving VRAM in large LLMs):\nMATH: MHA (GPT-2 / BERT) → MQA (PaLM) → GQA (Llama 3 / Qwen 2) → MLA (DeepSeek-V2/V3)\nClassic MHA gives every head its own K and V. In 128K-context models, GQA (Grouped-Query Attention) shares fewer K/V pairs across Query groups, slashing KV Cache memory with almost no quality loss.',
          'Limit and next step: attention alone is still a weighted linear blend of V vectors — we still need stable normalization, residual highways, and a non-linear per-token MLP. In Lesson 4.4 we assemble the full Transformer Block.',
        ],
        guidedExample: {
          title: 'Inspecting 2 heads and the Causal Mask live',
          intro:
            'Explore "O gato preto dorme bem". Toggle Head 1 (Grammar) vs. Head 2 (Local Context) to see each head focus on different structure, and toggle "Máscara Causal" to watch the upper-right triangle turn into −∞ → 0%:',
          dictionary: [
            'Row i (Q) = word making the query',
            'Column j (K) = word being queried',
            'j > i (upper triangle) = future words (blocked when Causal Mask = ON)',
          ],
        },
      },
      prediction: {
        question:
          'To block position i from attending to future positions (j > i), what value is added before Softmax?',
        options: ['0', '−∞ (negative infinity), which becomes 0% after Softmax', '+1'],
        correctIndex: 1,
        explanation:
          'Placing 0 before Softmax still yields positive weight (e⁰ = 1). Only −∞ zeroes the probability completely (e⁻∞ = 0) and renormalizes past positions to 100%.',
      },
    },
  },
  'transformer-block': {
    'tb-1': {
      title: 'Bringing together every piece from Modules 1, 2, and 3',
      blocks: {
        context: [
          'A Multi-Head Attention layer mixes information across tokens, but stacking dozens of raw attention layers fails: values can explode or vanish, gradients struggle across deep stacks (just like VGG-32 in Lesson 2.6), and there is no dedicated non-linear step to process each token individually.',
          'The Transformer Block solves all of this by combining four pieces you already master: Normalization (Pre-LN), Multi-Head Attention (Lesson 4.3), ResNet Residual Connections (Lesson 2.7), and a Feed-Forward Network — a classic MLP (Lesson 1.3) applied independently to each token. Because output shape [B, T, d_model] matches input shape, you can stack 32, 80, or 96 blocks to build a frontier LLM.',
        ],
        anatomyCaption:
          'Modern Pre-Norm Transformer block flow: normalize + Attention (token communication) with residual (+ x); then normalize + FFN (per-token computation) with residual (+ h).',
        equation: 'Shape: [B, T, d_model] → [B, T, d_model]   |   h = x + MHA(LN(x))   |   out = h + FFN(LN(h))',
        theory: [
          'The division of labor inside each block is crystal clear:\n• Sub-layer 1 (MHA): lets tokens communicate with each other.\n• Sub-layer 2 (FFN): applies a d → 4d → d MLP to each token independently (computation and factual memory).',
          'Pre-Norm vs. Post-Norm: the 2017 paper normalized after addition: LN(x + sublayer(x)). Modern models use Pre-Norm: x + sublayer(LN(x)), keeping the residual highway completely unobstructed from input to output.',
          'What changed from 2017 (original Transformer) to 2026 (Llama 3 / Qwen / DeepSeek):\nMATH: LayerNorm → RMSNorm | ReLU → SwiGLU | Sinusoidal PE → RoPE | MHA → GQA | bias=True → bias=False\nThe macro skeleton is unchanged; each swap improved stability, memory, or GPU speed.',
          'Encoder (BERT) vs. Decoder (GPT / Llama): Encoders turn off the causal mask to read full sentences bidirectionally; Decoders turn on the causal mask to predict one token at a time left-to-right (covered in depth in Lesson 4.5).',
          'Where Llama 3 8B’s ~8 billion parameters come from (d = 4096, r = 2.6, 32 layers):\nMATH: MHA = 4·d² ≈ 67.1M | SwiGLU FFN = 3·r·d² ≈ 130.9M | Per block ≈ 198M | 32 blocks ≈ 6.3B (+ embeddings/head ≈ 8B)\nRoughly two-thirds of parameters live inside the FFN — where much of factual knowledge is stored.',
        ],
        guidedExample: {
          title: 'Interactive anatomy of a Pre-Norm block (Encoder vs. Decoder)',
          intro:
            'Step through all 5 stages highlighting each sub-block — from Embeddings + Positional Encoding to Llama 3 8B’s parameter count. Toggle Decoder vs. Encoder at the top:',
          dictionary: [
            'B = batch size (sentences processed together on GPU)',
            'T = sequence length (tokens per sentence)',
            'd_model = width of each token vector (e.g., 4096 in Llama 3 8B)',
          ],
        },
      },
    },
  },
  'encoder-decoder': {
    'enc-dec-1': {
      title: 'Three ways to stack the exact same Transformer Block',
      blocks: {
        context: [
          'In Lesson 4.4 we saw the anatomy of a full Transformer Block (Attention + Residual + LayerNorm + FFN). An immediate question arises: if BERT, GPT, Llama, and T5 all use the same block, why is one used for RAG search, another for chat, and another for translation?',
          'The answer lies in how attention connects tokens. Changing a single rule — whether tokens can see the future, and whether a second Cross-Attention layer is added — produces the three great Transformer families: Encoder-only, Decoder-only, and Encoder-Decoder.',
        ],
        anatomyCaption:
          'The same attention block plays three distinct roles depending on visibility: bidirectional (Encoder), triangular causal (Decoder), or cross-sequence lookup (Cross-Attention).',
        equation: 'Encoder: Self-Attn (open)  |  Decoder: Self-Attn (causal -∞)  |  Cross-Attn: Q_dec · K_encᵀ',
        theory: [
          'Step 1 — Encoder-only (e.g., BERT, RAG Embedding models): stacks Transformer blocks WITHOUT a causal mask. Every word sees both past and future simultaneously, producing rich semantic vectors (great for classification and search), though not suited for free-form text generation.\nVISUAL3D:encoder-only',
          'Step 2 — Decoder-only (e.g., GPT-4, Llama, Claude, Gemini): stacks Transformer blocks WITH a triangular causal mask (-∞ above the diagonal). Each token sees only past and self, enabling autoregressive next-token generation. Today this is the dominant LLM architecture.\nVISUAL3D:decoder-only',
          'Step 3 — Encoder-Decoder (e.g., 2017 Transformer, T5, Whisper): combines both worlds. The Encoder reads the full input (e.g., Portuguese sentence or audio) bidirectionally into memory [B, T_src, d]. The Decoder then generates the output causally, adding a Cross-Attention layer where Q comes from the Decoder and K, V come from the Encoder.\nVISUAL3D:encoder-decoder',
          'Step 4 — How Cross-Attention works inside (Self-Attention vs. Cross-Attention): in Self-Attention (Lesson 4.2), one sentence produces Q, K, and V — so the weight matrix is always square [T × T]. In Cross-Attention, we use the exact same formula Softmax(Q·Kᵀ / √d_k)·V across two different sequences:\n• Where Q (Query) comes from: the Decoder (the token being generated right now, e.g., "cat" in English), shape [B, T_tgt, d_k].\n• Where K and V (Keys & Values) come from: the Encoder’s finished memory (the full original sentence "O gato dorme"), shape [B, T_src, d_k].\n• Concrete calculation: translating "O gato dorme" → "The cat ...", the Query for "cat" dots against the 3 Encoder Keys (e.g., score with "O" = 0.2, "gato" = 4.1, "dorme" = 0.5). After Softmax, "gato" gets ~95% weight, pulling 95% of "gato"’s Value into "cat".\n• Why the matrix is non-square: with T_src = 3 input words and T_tgt = 2 output words, Q·Kᵀ has shape [2 × 3] (and no causal mask is needed because the full source sentence is already ready in the Encoder).',
          'Practical rule of thumb:\n• Need text-to-vector search/RAG or classification? Use Encoder-only (Embeddings).\n• Need text, code, or chat generation? Use Decoder-only (modern LLMs).\n• Need to map a closed input into another language/modality (audio → text in Whisper)? Encoder-Decoder shines.',
        ],
        guidedExample: {
          title: 'Compare all 3 architectures and their attention matrices live',
          intro:
            'Step through the 3 tabs below to inspect who can attend to whom in the attention matrix, the exact shape flow, and a concrete example of each family:',
          dictionary: [
            'Encoder = reads the entire input bidirectionally (no causal mask)',
            'Decoder = generates output token by token with a causal mask (-∞ on future)',
            'Cross-Attention = bridge where the Decoder asks (Q) over the Encoder’s memory (K, V)',
          ],
        },
      },
      prediction: {
        question:
          'In Cross-Attention inside an Encoder-Decoder architecture (e.g., PT → EN translation), where do Q, K, and V come from?',
        options: [
          'Q comes from the Decoder (word being generated) and K, V come from the Encoder output (source sentence)',
          'Q, K, and V all come only from the Encoder',
          'Q comes from the Encoder and K, V come from the Decoder',
        ],
        correctIndex: 0,
        explanation:
          'The Decoder issues the "question" (Query) about what to translate next and retrieves matching "keys and values" (Keys & Values) from the Encoder’s memory.',
      },
    },
  },
  'transformer-lab': {
    'tlab-1': {
      title: 'Explore how every control reshapes attention in real time',
      blocks: {
        context: [
          'Across Lessons 4.1 to 4.5 we studied each piece of the Transformer in isolation: contextual Self-Attention, scaled Q·K·V, Multi-Head Attention with causal masking, the Pre-Norm block, and Encoder vs. Decoder.',
          'In this interactive lab (inspired by Transformer Explainer), all of those pieces run together on a real matrix engine in your browser. Test ambiguous sentences, compare heads side by side, and tune Temperature, 1/√d_k scaling, Causal Mask, and Top-p live.',
        ],
        anatomyCaption:
          'Live panel: hover any token to light up its weighted arcs and N × N row, and tune the critical Softmax and sampling controls.',
        equation: 'weights = Softmax( (Q · Kᵀ) / (√d_k · T) + causal_mask )',
        theory: [
          'The controls governing attention and next-token generation in the lab:\n• 1/√d_k Scaling: toggles dividing scores by √d_k. Turning it off sharpens scores and concentrates attention onto one token.\n• Causal Mask: applies −∞ above the diagonal (j > i), blocking future tokens.\n• Temperature (T) & Top-p: control how peaked or spread-out the next-token probability distribution is.',
        ],
        guidedExample: {
          title: 'Quick experiments to run in the lab below',
          intro: 'Before completing the mission, try these three quick tests:',
          dictionary: [
            '1. On "O gato preto dorme bem", compare Head 1 vs. Head 2 side by side.',
            '2. Slide Temperature from 0.30 (sharp focus) to 2.50 (near-uniform) and watch the weights.',
            '3. Try the broken "geração caótica" preset and calibrate Temperature + Top-p.',
          ],
        },
        simulatorBridge:
          'Use the lab below to explore the presets and diagnostic challenge:\n• Hover or click any word to highlight its attention arcs and N × N row.\n• Mission: on "O gato preto dorme bem", enable the Causal Mask and inspect "gato" to verify future tokens drop to 0.00.',
      },
      mission: {
        objective:
          'On "O gato preto dorme bem", enable the Causal Mask and hover "gato" to confirm future tokens are masked to 0.00.',
      },
    },
  },
};
