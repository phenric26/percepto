// =====================================================================
// 5.8 — Capstone: Mini-GPT Character-Level Autoregressivo (Browser Engine)
// Inspirado em karpathy/nn-zero-to-hero ("Let's build GPT") e rasbt/LLMs-from-scratch
// =====================================================================

export interface MiniGPTDataset {
  id: 'poemas' | 'nomes' | 'codigo';
  label: string;
  seedPrompt: string;
  text: string;
}

export const MINI_GPT_DATASETS: MiniGPTDataset[] = [
  {
    id: 'poemas',
    label: 'Versos curtos (PT-BR)',
    seedPrompt: 'o vento ',
    text: [
      'o vento passa na serra fria\n',
      'a lua brilha na noite clara\n',
      'o rio corre para o mar azul\n',
      'o sol acorda a terra calma\n',
      'a chuva cai na folha verde\n',
      'o tempo gira sem fazer som\n',
      'o vento leva a nuvem branca\n',
      'a luz desenha o campo aberto\n',
    ].join(''),
  },
  {
    id: 'nomes',
    label: 'Nomes brasileiros',
    seedPrompt: 'mar',
    text: [
      'maria\nmarina\nmarcos\nmarcelo\nmariana\n',
      'lucas\nluiza\nluciana\nleonardo\nlarissa\n',
      'gabriel\ngabriela\ngustavo\nrafael\nrafaela\n',
      'pedro\npaula\npaulo\ncamila\ncarlos\n',
    ].join(''),
  },
  {
    id: 'codigo',
    label: 'Mini-código Python',
    seedPrompt: 'def ',
    text: [
      'def soma(a, b):\n    return a + b\n',
      'def media(x, y):\n    return (x + y) / 2\n',
      'def dobro(n):\n    return n * 2\n',
      'def perda(y, p):\n    return (y - p) ** 2\n',
    ].join(''),
  },
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface GeneratedCharStep {
  char: string;
  prob: number;
  topCandidates: { char: string; prob: number }[];
}

/**
 * Character-level autoregressive neural language model:
 * Input context: `blockSize` token IDs -> Embedding lookup [T, d] -> flatten [T*d]
 * -> Linear projection W [T*d, V] + b [V] -> Softmax -> Cross-Entropy Loss.
 * Trained via analytical backpropagation (SGD) on W, b, and E.
 */
export class MiniGPTModel {
  readonly vocab: string[];
  readonly charToId: Map<string, number>;
  readonly vocabSize: number;
  readonly blockSize: number;
  readonly embedDim: number;

  /** Token embeddings: [vocabSize][embedDim] */
  E: number[][];
  /** Context-to-vocab projection: [blockSize * embedDim][vocabSize] */
  W: number[][];
  /** Output bias: [vocabSize] */
  b: number[];

  private dataIds: number[];
  private cursor = 0;
  private rng: () => number;
  stepCount = 0;

  constructor(text: string, options: { blockSize?: number; embedDim?: number; seed?: number } = {}) {
    this.blockSize = options.blockSize ?? 4;
    this.embedDim = options.embedDim ?? 8;
    this.rng = mulberry32(options.seed ?? 42);

    const uniqueChars = Array.from(new Set(text.split(''))).sort();
    this.vocab = uniqueChars;
    this.vocabSize = uniqueChars.length;
    this.charToId = new Map(uniqueChars.map((ch, idx) => [ch, idx]));
    this.dataIds = text.split('').map((ch) => this.charToId.get(ch) ?? 0);

    const scaleE = 0.25;
    this.E = Array.from({ length: this.vocabSize }, () =>
      Array.from({ length: this.embedDim }, () => (this.rng() * 2 - 1) * scaleE),
    );

    const ctxDim = this.blockSize * this.embedDim;
    const scaleW = 1 / Math.sqrt(ctxDim);
    this.W = Array.from({ length: ctxDim }, () =>
      Array.from({ length: this.vocabSize }, () => (this.rng() * 2 - 1) * scaleW),
    );
    this.b = new Array(this.vocabSize).fill(0);
  }

  get paramCount(): number {
    return (
      this.vocabSize * this.embedDim +
      this.blockSize * this.embedDim * this.vocabSize +
      this.vocabSize
    );
  }

  private forwardContext(ctxIds: number[]): { h: number[]; logits: number[]; probs: number[] } {
    const ctxDim = this.blockSize * this.embedDim;
    const h = new Array<number>(ctxDim);
    for (let t = 0; t < this.blockSize; t++) {
      const emb = this.E[ctxIds[t]];
      const offset = t * this.embedDim;
      for (let d = 0; d < this.embedDim; d++) {
        h[offset + d] = emb[d];
      }
    }

    const logits = this.b.slice();
    for (let i = 0; i < ctxDim; i++) {
      const hi = h[i];
      const Wi = this.W[i];
      for (let v = 0; v < this.vocabSize; v++) {
        logits[v] += hi * Wi[v];
      }
    }

    let maxL = -Infinity;
    for (let v = 0; v < this.vocabSize; v++) {
      if (logits[v] > maxL) maxL = logits[v];
    }
    const exps = new Array<number>(this.vocabSize);
    let sum = 0;
    for (let v = 0; v < this.vocabSize; v++) {
      const e = Math.exp(logits[v] - maxL);
      exps[v] = e;
      sum += e;
    }
    const probs = exps.map((e) => e / sum);
    return { h, logits, probs };
  }

  /** Performs one mini-batch SGD step over `batchSize` windows and returns average Cross-Entropy Loss */
  trainStep(lr: number, batchSize = 24): number {
    const n = this.dataIds.length;
    if (n <= this.blockSize) return 0;

    const ctxDim = this.blockSize * this.embedDim;
    const dW = Array.from({ length: ctxDim }, () => new Array<number>(this.vocabSize).fill(0));
    const db = new Array<number>(this.vocabSize).fill(0);
    const dE = Array.from({ length: this.vocabSize }, () => new Array<number>(this.embedDim).fill(0));

    let totalLoss = 0;
    const maxStart = n - this.blockSize;

    for (let bIdx = 0; bIdx < batchSize; bIdx++) {
      const start = this.cursor % maxStart;
      this.cursor = (this.cursor + 1) % maxStart;

      const ctxIds = this.dataIds.slice(start, start + this.blockSize);
      const targetId = this.dataIds[start + this.blockSize];

      const { h, probs } = this.forwardContext(ctxIds);
      totalLoss += -Math.log(Math.max(1e-9, probs[targetId]));

      // dL/dLogits = probs - one_hot(target)
      const dLogits = probs.slice();
      dLogits[targetId] -= 1;

      for (let v = 0; v < this.vocabSize; v++) {
        db[v] += dLogits[v];
      }

      for (let i = 0; i < ctxDim; i++) {
        const hi = h[i];
        const dWi = dW[i];
        const Wi = this.W[i];
        let dHi = 0;
        for (let v = 0; v < this.vocabSize; v++) {
          const dl = dLogits[v];
          dWi[v] += hi * dl;
          dHi += Wi[v] * dl;
        }
        const t = Math.floor(i / this.embedDim);
        const d = i % this.embedDim;
        dE[ctxIds[t]][d] += dHi;
      }
    }

    const invB = lr / batchSize;
    for (let v = 0; v < this.vocabSize; v++) {
      this.b[v] -= invB * db[v];
    }
    for (let i = 0; i < ctxDim; i++) {
      const Wi = this.W[i];
      const dWi = dW[i];
      for (let v = 0; v < this.vocabSize; v++) {
        Wi[v] -= invB * dWi[v];
      }
    }
    for (let v = 0; v < this.vocabSize; v++) {
      const Ev = this.E[v];
      const dEv = dE[v];
      for (let d = 0; d < this.embedDim; d++) {
        Ev[d] -= invB * dEv[d];
      }
    }

    this.stepCount += 1;
    return totalLoss / batchSize;
  }

  evaluateLoss(): number {
    const n = this.dataIds.length;
    if (n <= this.blockSize) return 0;
    const maxStart = n - this.blockSize;
    let total = 0;
    for (let start = 0; start < maxStart; start++) {
      const ctxIds = this.dataIds.slice(start, start + this.blockSize);
      const targetId = this.dataIds[start + this.blockSize];
      const { probs } = this.forwardContext(ctxIds);
      total += -Math.log(Math.max(1e-9, probs[targetId]));
    }
    return total / maxStart;
  }

  generate(
    prompt: string,
    maxNewChars: number,
    options: { temperature?: number; topP?: number; seed?: number } = {},
  ): { text: string; steps: GeneratedCharStep[] } {
    const temperature = Math.max(0.1, options.temperature ?? 0.8);
    const topP = Math.max(0.1, Math.min(1.0, options.topP ?? 0.9));
    const genRng = mulberry32(options.seed ?? Date.now());

    const fallbackId = this.charToId.get(' ') ?? 0;
    const promptIds = prompt.split('').map((ch) => this.charToId.get(ch) ?? fallbackId);
    const ctx = new Array<number>(this.blockSize).fill(fallbackId);
    for (let i = 0; i < Math.min(this.blockSize, promptIds.length); i++) {
      ctx[this.blockSize - Math.min(this.blockSize, promptIds.length) + i] =
        promptIds[promptIds.length - Math.min(this.blockSize, promptIds.length) + i];
    }

    let out = prompt;
    const steps: GeneratedCharStep[] = [];

    for (let s = 0; s < maxNewChars; s++) {
      const { logits } = this.forwardContext(ctx);
      const scaled = logits.map((l) => l / temperature);
      const maxS = Math.max(...scaled);
      const exps = scaled.map((v) => Math.exp(v - maxS));
      const sum = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / sum);

      const ranked = probs
        .map((p, id) => ({ id, prob: p }))
        .sort((a, b) => b.prob - a.prob);

      // Nucleus (Top-p) filter
      let cum = 0;
      const pool: { id: number; prob: number }[] = [];
      for (const item of ranked) {
        pool.push(item);
        cum += item.prob;
        if (cum >= topP) break;
      }

      const poolSum = pool.reduce((a, b) => a + b.prob, 0);
      let r = genRng() * poolSum;
      let chosen = pool[0];
      for (const item of pool) {
        r -= item.prob;
        if (r <= 0) {
          chosen = item;
          break;
        }
      }

      const ch = this.vocab[chosen.id];
      out += ch;
      steps.push({
        char: ch,
        prob: chosen.prob / poolSum,
        topCandidates: ranked.slice(0, 4).map((x) => ({
          char: this.vocab[x.id],
          prob: x.prob,
        })),
      });

      ctx.shift();
      ctx.push(chosen.id);
    }

    return { text: out, steps };
  }
}

export const MINI_GPT_PYTORCH_CODE = `# Mini-GPT em PyTorch (~75 linhas)
# Baseado em karpathy/nn-zero-to-hero e rasbt/LLMs-from-scratch
import torch
import torch.nn as nn
import torch.nn.functional as F

text = """o vento passa na serra fria
a lua brilha na noite clara
o rio corre para o mar azul
o sol acorda a terra calma
"""

chars = sorted(list(set(text)))
vocab_size = len(chars)
stoi = {ch: i for i, ch in enumerate(chars)}
itos = {i: ch for i, ch in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text], dtype=torch.long)

block_size, d_model, n_heads = 16, 32, 4

class MiniGPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok_emb = nn.Embedding(vocab_size, d_model)   # [V, C]
        self.pos_emb = nn.Embedding(block_size, d_model)   # [T, C]
        layer = nn.TransformerEncoderLayer(
            d_model=d_model, nhead=n_heads, dim_feedforward=4*d_model,
            batch_first=True, norm_first=True
        )
        self.blocks = nn.TransformerEncoder(layer, num_layers=2)
        self.ln_f = nn.LayerNorm(d_model)
        self.head = nn.Linear(d_model, vocab_size)         # [C, V]

    def forward(self, idx, targets=None):
        B, T = idx.shape                                   # [B, T]
        pos = torch.arange(T, device=idx.device)           # [T]
        x = self.tok_emb(idx) + self.pos_emb(pos)          # [B, T, C]
        mask = torch.triu(torch.ones(T, T, device=idx.device) * float('-inf'), diagonal=1)
        x = self.ln_f(self.blocks(x, mask=mask))           # [B, T, C]
        logits = self.head(x)                              # [B, T, V]
        loss = None
        if targets is not None:
            loss = F.cross_entropy(logits.view(B*T, vocab_size), targets.view(B*T))
        return logits, loss

model = MiniGPT()
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)

for step in range(300):
    ix = torch.randint(len(data) - block_size, (16,))
    xb = torch.stack([data[i:i+block_size] for i in ix])
    yb = torch.stack([data[i+1:i+block_size+1] for i in ix])
    _, loss = model(xb, yb)
    opt.zero_grad()
    loss.backward()
    opt.step()
    if step % 100 == 0:
        print(f"step {step}: loss={loss.item():.3f}")
`;
