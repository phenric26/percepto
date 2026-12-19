import type { ModuleStepsOverrideMap } from './module5En';

export const MODULE_3_EN: ModuleStepsOverrideMap = {
  'bpe-tokenization': {
    'bpe-1': {
      title: 'Why LLMs read neither single letters nor whole words',
      blocks: {
        context: [
          'In Module 1 we worked with numeric vectors and in Module 2 with RGB pixel grids. In natural language, however, input is raw text — and neural networks cannot ingest strings like "hello world". We must split text into pieces called tokens and assign each token an integer ID.',
          'Both naive choices break quickly: splitting by whole words explodes the vocabulary (separate IDs for "run", "running", typos, and emojis) and creates unknown tokens (<unk>); splitting by individual characters makes sequences far too long. Byte Pair Encoding (BPE), popularized in minbpe and GPT-2/GPT-4, solves this balance by learning frequent subwords directly from UTF-8 bytes.',
        ],
        anatomyCaption:
          'Raw text first becomes UTF-8 bytes (base 0–255). Iterative merges then replace the most frequent adjacent pairs with new IDs (256, 257, 258…), compressing the sequence without ever losing a character.',
        equation: 'Vocabulary = 256 UTF-8 bytes  +  M BPE merges   |   Text → [id₁, id₂, …, id_T]',
        theory: [
          'In Byte-Level BPE (as in Andrej Karpathy’s minbpe), the base vocabulary never fails because any character — accents, Japanese, Python code, or emoji — can be encoded with the 256 possible UTF-8 bytes (0 to 255).',
          'Training a tokenizer repeats 3 simple steps until reaching the target vocabulary size (e.g., 50,257 in GPT-2 or ~100k in GPT-4):',
          'Step 1 — Count adjacent pairs: scan all neighboring token pairs in the sequence and count frequencies.',
          'Step 2 — Merge the top pair: pick the most frequent pair and replace every occurrence with one new ID (256 on merge 1, 257 on merge 2, and so on).',
          'Step 3 — Repeat: common chunks (like "ing", "tion", "def ") become single tokens, shortening sequences while still spelling rare words.\nClassic minbpe example on "aaabdaaabac" (11 bytes):\nMATH: Start (bytes)     →  [a, a, a, b, d, a, a, a, b, a, c]  (11 tokens)\nMATH: Merge 1: a+a→256  →  [256, a, b, d, 256, a, b, a, c]    (9 tokens)\nMATH: Merge 2: 256+a→257 → [257, b, d, 257, b, a, c]          (7 tokens)\nMATH: Merge 3: 257+b→258 → [258, d, 258, a, c]                (5 tokens)',
          'Limit and next step: we can now turn any text into clean integer IDs [id₁, id₂, …, id_T]. But raw IDs carry no meaning (ID 257 is not "bigger" or "closer" to 256) — in Lesson 3.2 we turn each ID into a dense vector with Embeddings.',
        ],
        guidedExample: {
          title: 'Live BPE: test with any text (3 merges)',
          intro:
            'The example starts with "aaabdaaabac" (from minbpe), and you can type any sentence, code, or emoji below to watch UTF-8 bytes and each merge update live:',
          dictionary: [
            'UTF-8 Byte = Number from 0 to 255 representing any text or emoji',
            'Merge = Replacing a frequent pair with a new ID ≥ 256',
            'T = Final sequence length in tokens',
          ],
        },
      },
    },
  },
  embeddings: {
    'emb-1': {
      title: 'From a lookup table to continuous semantic space',
      blocks: {
        context: [
          'Lesson 3.1 turned any sentence into integer IDs like [12, 48, 7, 99] — think of them strictly as catalog labels (like jersey numbers). Passing an ID directly as numeric input x into a neuron (z = w · x + b) breaks immediately: the neuron treats "2" as twice "1".',
          'If "cat = 1", "car = 2", and "dog = 3", the neuron computes w·1 + b for "cat", double for "car", and triple for "dog" — treating "car" mathematically as the exact average of "cat" and "dog", which makes no sense.',
          'One-hot encoding removes that fake ordering, but creates huge sparse vectors (50,256 zeros per word in GPT-2) with zero shared structure. Dense Embeddings (nn.Embedding) solve both problems by mapping each token to a compact continuous vector learned during training.',
        ],
        anatomyCaption:
          'Click the words above to watch the one-hot vector (red) multiply the 3D matrix E [6 × 4] and extract the exact matching dense row — without wasting compute on zeros.',
        equation: 'Shape: [B, T] → [B, T, C]   |   x = one-hot(id) × E  ≡  E[id]',
        theory: [
          'Recalling trainable parameters (Module 1): the numbers inside table E are not hand-written. They start random (Lesson 1.10) and are updated by Backpropagation (Lesson 1.5) alongside the rest of the network.',
          'In UDL Book (Ch. 12) and LLMs-from-scratch (Ch. 2.7) notation, V is vocabulary size, C (or d_model) is embedding dimension, B is batch size, and T is sequence length.',
          'Why one-hot × E equals a direct table lookup E[id]:\nMultiplying a vector of zeros (with a single 1 at index k) by E zeroes out every other row and leaves only row k:\nMATH: one-hot("rainha") = [0, 1, 0, 0, 0, 0]\nMATH: [0, 1, 0, 0, 0, 0] × E  =  row 1 of E  =  [0.95, −0.90, 0.00, 0.00]',
          'Memory trade-off: in GPT-2 (V = 50,257, C = 768), table E holds 38.6M weights — in return, every word lives in a continuous space where related concepts cluster together.',
          'Limit and next step: we now have dense vectors per word; next in Lesson 3.3 we measure how close two words are using Cosine Similarity and Word2Vec.',
        ],
        guidedExample: {
          title: 'Comparing integer ID vs. one-hot vs. dense Embedding',
          intro:
            'Switch between the 3 representations below and step through all 4 stages to see why every modern LLM starts with nn.Embedding:',
          dictionary: [
            'V = Vocabulary size (e.g., 50,257 tokens in GPT-2)',
            'C (d_model) = Number of coordinates in each token’s dense vector',
            'E[id] = Row fetched directly from the embedding matrix',
          ],
        },
      },
    },
  },
  'cosine-word2vec': {
    'cos-1': {
      title: 'Meaning as geometry: angle between vectors',
      blocks: {
        context: [
          'Once each word is a dense vector (Lesson 3.2), we need to measure semantic similarity. Straight-line (Euclidean) distance can be fooled by vector length — frequent words (like "dog") often have larger norms than rare words (like "feline"). Imagine "dog" = [4, 0], "feline" = [1, 0] (exact same direction!) and "table" = [0, 1]: Euclidean distance puts "feline" closer to "table" (1.41) than to "dog" (3.00).',
          'Cosine Similarity fixes this by measuring only the angle θ between two arrows: same direction gives +1, perpendicular (unrelated) gives 0, opposite gives −1. When embeddings are trained on neighboring words (Word2Vec), relationships like gender and royalty emerge as additive geometric directions.',
        ],
        anatomyCaption:
          'On the left, "gato" and "cão" point in nearly the same direction (high cosine) while "geladeira" sits near 90° (cosine ~0). On the right, shifting "homem → mulher" from "rei" lands on "rainha".',
        equation: 'cos(θ) = (A · B) / (‖A‖ · ‖B‖)   |   king − man + woman ≈ queen',
        theory: [
          'In the formula above, A · B is the dot product and ‖A‖, ‖B‖ are vector lengths (norms). Dividing by the product of norms cancels magnitude and leaves only the angle θ (between −1 and +1).',
          'Numerical example: why Euclidean distance misleads and cosine succeeds\nWith 2D vectors [animal, object], compare rare "feline" = [1, 0] against frequent "dog" = [4, 0] (same direction) and "table" = [0, 1] (unrelated, 90°):\nMATH: Euclidean (feline → table) = √((1−0)² + (0−1)²) = √2 ≈ 1.41  (falsely closer!)\nMATH: Euclidean (feline → dog)   = √((1−4)² + (0−0)²) = √9 = 3.00  (fooled by norm 4)\nMATH: cos(feline, dog)           = (1×4 + 0×0) / (1 × 4) = 1.00  (same direction · 0°!)\nMATH: cos(feline, table)         = (1×0 + 0×1) / (1 × 1) = 0.00  (unrelated · 90°)\nVISUAL3D:cosine-vs-euclidean',
          'Step 1 — How Word2Vec learns these vectors (Jay Alammar): sliding a window over millions of sentences:\n• CBOW (Continuous Bag of Words): uses surrounding words to predict the center word. Faster to train.\n• Skip-gram: uses the center word to predict neighbors. Better on smaller datasets and rare words.',
          'Step 2 — Cosine worked by hand (axes [royalty, gender, animal, object]):\nMATH: cat = [0.00, 0.00, 0.95, 0.05]   |   dog = [0.00, 0.05, 0.92, 0.05]\nMATH: cat · dog = 0.8765   →   cos(cat, dog) ≈ 0.998  (almost identical direction!)',
          'Step 3 — Vector arithmetic (king − man + woman):\nMATH: king − man + woman = [0.95, 0.90] − [0.05, 0.90] + [0.05, −0.90] = [0.95, −0.90] ≡ "queen"!',
          'Limit and next step: Word2Vec outputs the exact same vector for a word regardless of context or position. In Lesson 3.4 we inject sequence order with Positional Encoding.',
        ],
        guidedExample: {
          title: 'Angle between words and the king − man + woman analogy',
          intro:
            'Explore all 4 stages below toggling "gato vs. cão" and "gato vs. geladeira" to feel angle θ, then inspect the royalty analogy parallelogram:',
          dictionary: [
            'cos(θ) = +1 (same direction), 0 (unrelated / 90°), −1 (opposite)',
            'CBOW / Skip-gram = Recipes for learning embeddings from local context',
            'Dimensions [royalty, gender, animal, object] = 4D didactic view of a real embedding',
          ],
        },
      },
      prediction: {
        question:
          'If two vectors point in the exact same direction, but one is twice as long as the other, what is their cosine similarity?',
        options: ['0.50 (halved)', '1.00 (identical, because only the angle matters)', '2.00 (doubled)'],
        correctIndex: 1,
        explanation:
          'Cosine similarity divides by vector norms (‖a‖·‖b‖), ignoring magnitude and measuring purely angular alignment.',
      },
    },
  },
  'positional-encoding': {
    'pe-1': {
      title: 'Identity + Position: distinguishing who acted on whom',
      blocks: {
        context: [
          'Pure embeddings (Lesson 3.2) are order-blind: "cat" returns the exact same vector whether it sits first or last. In "The cat chased the mouse" and "The mouse chased the cat", the tokens are identical — only order flips who is the predator.',
          'For parallel architectures that view all tokens at once (Transformers in Module 4), this permutation invariance would be fatal. Positional Encoding solves it cleanly: we create a unique vector for each position (0, 1, 2, …) and add it directly to the token embedding without changing tensor shape.',
        ],
        anatomyCaption:
          'Token meaning E_tok("gato") is added element-wise to position signature PE(pos), producing a unique [B, T, d_model] vector for every (word, position) pair.',
        equation: 'x_final[t] = E_tok(id[t]) + PE(t)   |   PE(pos, 2k) = sin(pos / 10000^{2k/d})',
        theory: [
          'Here t (or pos) is the word index (0, 1, 2, …), d (or d_model) is embedding width, and k indexes dimension pairs oscillating at different frequencies — like hour, minute, and second hands on a clock.',
          'Step 1 — Why add instead of concatenate: adding E_tok + PE preserves shape [B, T, d_model] and saves parameters in downstream layers.',
          'Step 2 — Two classic ways to build PE(t):\n• Learned (GPT-2 / LLMs-from-scratch Ch. 2.8): a second nn.Embedding(max_len, d_model) table trained end-to-end.\n• Sinusoidal (Attention Is All You Need): fixed sine/cosine waves across frequencies (modern LLMs evolved to RoPE, encoding relative distance).',
          'Quick calculation for "cat" (4D didactic vector):\nMATH: E_tok("cat")   = [0.20, 0.80, 0.40, −0.30]\nMATH: PE(pos = 1)    = [0.84, 0.54, 0.01,  1.00]\nMATH: x_final (pos 1) = [1.04, 1.34, 0.41,  0.70]',
          'Limit and next step: Positional Encoding marks *where* each word sits, but we still need a way to combine words across time. Before Transformers, Recurrent Neural Networks (RNNs) were the classic approach — Lesson 3.5.',
        ],
        guidedExample: {
          title: 'Injecting order: Token Embedding + Positional Encoding',
          intro:
            'Toggle between "Gato caçou rato" and "Rato caçou gato" to watch the sin/cos wave signature shift with the new position of "gato":',
          dictionary: [
            'pos = Token index in the sentence (0-based)',
            'E_tok = Pure meaning vector (fixed per word)',
            'PE(pos) = Spatial signature vector (fixed per position)',
          ],
        },
      },
    },
  },
  rnn: {
    'rnn-1': {
      title: 'Carrying a running summary across time',
      blocks: {
        context: [
          'A standard MLP (Lesson 1.3) requires fixed-size input and forgets everything between calls. Yet in real sentences — like "I grew up in France and today I speak fluent ___" — the network must carry earlier context forward.',
          'RNNs (Recurrent Neural Networks) solve this with a memory loop called the hidden state (hₜ). On each new word, the same cell (shared weights across time) combines current word xₜ with previous memory hₜ₋₁. The severe trade-off (motivating LSTMs and Transformers): memory fades rapidly over long sentences (vanishing gradient through time) and prevents parallel GPU training.',
        ],
        anatomyCaption:
          'Unrolling the loop through time: the same cell (weights W_h and W_x) processes one word at a time, passing summary hₜ forward until early clues dilute.',
        equation: 'hₜ = tanh(W_h · hₜ₋₁ + W_x · xₜ + b)   |   Shape: [B, T, d_in] → [B, T, d_h]',
        theory: [
          'Recalling Tanh (Lesson 1.2) and Backpropagation (Lesson 1.5): because the RNN applies tanh and multiplies by W_h at every time step, training must backpropagate step by step (Backpropagation Through Time — BPTT).',
          'Step 1 — When short memory suffices (Christopher Olah): in "The clouds are in the ___" (sky), the clue is 2–3 steps back, so hₜ keeps it strong.',
          'Step 2 — Why memory fades on long sentences:\nIf each step preserves ~52% of the old signal, after just 4 steps:\nMATH: Step 1: 1.00 × 0.52 = 0.52 (52%)\nMATH: Step 2: 0.52 × 0.52 = 0.27 (27%)\nMATH: Step 3: 0.27 × 0.52 = 0.14 (14%)\nMATH: Step 4: 0.14 × 0.52 = 0.07 (only 7%!)',
          'Step 3 — GPU speed bottleneck: h₄ depends on h₃, which depends on h₂ — forcing strictly sequential 1-word-at-a-time processing.',
          'Limit and next step: vanilla RNNs forget distant clues. In Lesson 3.6 we examine LSTMs and their long-term memory conveyor belt.',
        ],
        guidedExample: {
          title: 'RNN temporal chain: watching "França" fade away',
          intro:
            'Click "Animar sequência" (or click any bar) to watch the first word’s signal shrink step by step inside hidden state hₜ:',
          dictionary: [
            'xₜ = Current token embedding at time t',
            'hₜ = Hidden state (compressed memory up to step t)',
            'W_h, W_x = Shared weights reused at every position',
          ],
        },
      },
      prediction: {
        question: 'Why does a simple RNN lose the clue "France" when a sentence grows long?',
        options: [
          'Because it clears input after every comma',
          'Because the same weight is multiplied repeatedly, diluting signal and gradients at every step',
          'Because BPE only allows 8 words',
        ],
        correctIndex: 1,
        explanation:
          'Without a separate long-term memory highway (as in LSTM), hidden state hₜ is overwritten and compressed at every word, erasing distant references.',
      },
    },
  },
  lstm: {
    'lstm-1': {
      title: 'Controlling what to remember, forget, and expose',
      blocks: {
        context: [
          'In Lesson 3.5 a vanilla RNN lost the start of long sentences because hₜ was squashed and overwritten on every step. LSTM (Long Short-Term Memory) solves this by adding a dedicated long-term memory highway: the Cell State (Cₜ).',
          'Think of Cₜ as a factory conveyor belt (Christopher Olah’s famous analogy): it runs straight across the entire sentence with minimal distortion, while three learned Sigmoid gates (0 to 1) decide what to erase, what to write, and what to expose. The trade-off: 4× more parameters than a vanilla RNN — and it is still strictly sequential word by word.',
        ],
        anatomyCaption:
          'The green line on top is conveyor Cₜ. Below it, three Sigmoid gates (0 = closed, 1 = open) operate on it: Forget (×), Input (+), and Output (× tanh).',
        equation: 'Cₜ = fₜ·Cₜ₋₁ + iₜ·C̃ₜ   |   hₜ = oₜ·tanh(Cₜ)',
        theory: [
          'Just as ResNet’s residual addition (+ x) saved deep vision networks, addition along Cₜ creates an almost straight gradient highway through time.',
          'Step 1 — Forget Gate (fₜ): decides what to discard from old memory (drops near 0 when the subject changes, stays near 1 otherwise).',
          'Step 2 — Input Gate (iₜ) & candidate (C̃ₜ): decides what new information to add onto the conveyor.',
          'Step 3 — Output Gate (oₜ): decides which part of Cₜ to expose right now in hₜ.',
          'Checking both extremes by hand (Cₜ₋₁ = +0.90, C̃ₜ = −0.80, oₜ = 0.90):\nMATH: Keep (f=1.0, i=0.0)   → Cₜ = (1.0×0.90) + (0.0×−0.80) = +0.90\nMATH: Switch (f=0.05, i=0.95) → Cₜ = (0.05×0.90) + (0.95×−0.80) = −0.715\nMATH: Exposed output (switch) → hₜ = 0.90 × tanh(−0.715) = −0.55',
          'Limit and next step (unlocking Transformers!): even LSTMs still read one token at a time and squeeze the whole history into one fixed vector Cₜ. In Module 4 (Attention & Transformers) we remove that bottleneck completely!',
        ],
        guidedExample: {
          title: 'The long-term memory conveyor Cₜ and its 3 gates',
          intro:
            'Toggle between "Manter memória (f = 1)" and "Trocar sujeito (f = 0)" and step through all 4 stages to watch each gate light up:',
          dictionary: [
            'Cₜ = Long-term memory conveyor (Cell State)',
            'fₜ = Forget Gate (0 erases all, 1 keeps all)',
            'iₜ · C̃ₜ = New information written onto the conveyor',
            'oₜ = Output Gate (filters what exits into hₜ)',
          ],
        },
      },
    },
  },
  'seq-lab': {
    'slab-1': {
      title: 'Module 3 synthesis: from raw text to Attention-ready vectors',
      blocks: {
        context: [
          'You have completed the core of language representation! Every piece from Lessons 3.1–3.6 is live in the lab below: turn any text into colored UTF-8/BPE tokens (Tiktokenizer + minbpe style) and explore 4D semantic vector analogies with cosine similarity.',
          'Remember the bottleneck from 3.5 & 3.6: RNNs and LSTMs process 1 token at a time. Everything built here (tokens → embeddings → position) is the exact input that Module 4 (Attention & Transformers) uses to connect all words in parallel.',
        ],
        anatomyCaption:
          'Use both tabs below: Tab 1 tests real BPE merges on any text; Tab 2 explores A − B + C analogies via cosine similarity.',
        equation: 'x_input = E_tok(BPE(text)) + PE(position)   |   Shape: [B, T, d_model]',
        theory: [
          'How to explore both tools below:',
          '• Tab 1 — Mini-Tiktokenizer (live BPE): type your own sentence (or pick a preset) and drag the merges slider from 0 to 12 to watch token count drop.',
          '• Tab 2 — Semantic Explorer (Cosine & Analogies): combine any A − B + C triple and inspect the cosine ranking.',
        ],
        guidedExample: {
          title: 'Three quick experiments in the lab',
          intro: 'Try these three scenarios below to consolidate Module 3:',
          dictionary: [
            'UTF-8 Bytes = Raw count before any BPE merges',
            'chars/tok = Average characters per token (higher = better compression)',
            'cos = Cosine similarity (−1 to +1)',
          ],
        },
        simulatorBridge:
          'Use both tabs below:\n• Tab 1 (Mini-Tiktokenizer): edit the text and drag "Fusões BPE" to ≥ 3 on any phrase with repeated pairs to complete the mission.\n• Tab 2 (Semantic Explorer): test A − B + C analogies and compare cosine scores.',
      },
      mission: {
        objective: 'Run at least 3 BPE merges compressing token count below raw UTF-8 bytes.',
      },
    },
  },
};
