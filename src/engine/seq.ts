export interface BPEMergeStep {
  step: number;
  pair: [number, number];
  pairLabel: string;
  count: number;
  newTokenId: number;
  newTokenText: string;
  tokensAfter: number[];
}

export interface BPEResult {
  initialBytes: number[];
  finalTokens: number[];
  vocab: Record<number, string>;
  steps: BPEMergeStep[];
}

function getTextEncoder(): TextEncoder {
  return new TextEncoder();
}

function getTextDecoder(): TextDecoder {
  return new TextDecoder('utf-8', { fatal: false });
}

function tokenBytesToReadable(bytes: number[]): string {
  try {
    const str = getTextDecoder().decode(new Uint8Array(bytes));
    return str.replace(/ /g, '▁').replace(/\n/g, '↵');
  } catch {
    return `[${bytes.join(',')}]`;
  }
}

function getPairCounts(ids: number[]): Map<string, { pair: [number, number]; count: number }> {
  const counts = new Map<string, { pair: [number, number]; count: number }>();
  for (let i = 0; i < ids.length - 1; i++) {
    const key = `${ids[i]},${ids[i + 1]}`;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { pair: [ids[i], ids[i + 1]], count: 1 });
    }
  }
  return counts;
}

function mergeIds(ids: number[], pair: [number, number], newId: number): number[] {
  const out: number[] = [];
  let i = 0;
  while (i < ids.length) {
    if (i < ids.length - 1 && ids[i] === pair[0] && ids[i + 1] === pair[1]) {
      out.push(newId);
      i += 2;
    } else {
      out.push(ids[i]);
      i += 1;
    }
  }
  return out;
}

/**
 * Byte-level BPE (inspired by karpathy/minbpe BasicTokenizer).
 * Base vocabulary is UTF-8 bytes 0..255; each merge adds token 256, 257, ...
 */
export function trainBPE(text: string, numMerges: number): BPEResult {
  const rawBytes = Array.from(getTextEncoder().encode(text));
  const rawMap: Record<number, number[]> = {};
  const vocab: Record<number, string> = {};

  for (let b = 0; b < 256; b++) {
    rawMap[b] = [b];
    if (b >= 32 && b < 127) {
      vocab[b] = b === 32 ? '▁' : String.fromCharCode(b);
    } else if (b === 10) {
      vocab[b] = '↵';
    } else {
      vocab[b] = `<0x${b.toString(16).padStart(2, '0')}>`;
    }
  }

  let ids = [...rawBytes];
  const steps: BPEMergeStep[] = [];

  for (let m = 0; m < numMerges; m++) {
    const counts = getPairCounts(ids);
    let best: { pair: [number, number]; count: number } | null = null;
    for (const entry of counts.values()) {
      if (!best || entry.count > best.count) {
        best = entry;
      }
    }
    if (!best || best.count < 2) break;

    const newId = 256 + m;
    const mergedBytes = [...(rawMap[best.pair[0]] ?? []), ...(rawMap[best.pair[1]] ?? [])];
    rawMap[newId] = mergedBytes;
    const newText = tokenBytesToReadable(mergedBytes);
    vocab[newId] = newText;

    const pairLabel = `${vocab[best.pair[0]] ?? best.pair[0]} + ${vocab[best.pair[1]] ?? best.pair[1]}`;
    ids = mergeIds(ids, best.pair, newId);

    steps.push({
      step: m + 1,
      pair: best.pair,
      pairLabel,
      count: best.count,
      newTokenId: newId,
      newTokenText: newText,
      tokensAfter: [...ids],
    });
  }

  return {
    initialBytes: rawBytes,
    finalTokens: ids,
    vocab,
    steps,
  };
}

export function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) sum += a[i] * b[i];
  return sum;
}

export function vectorNorm(a: number[]): number {
  return Math.sqrt(dotProduct(a, a));
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const denom = vectorNorm(a) * vectorNorm(b);
  if (denom === 0) return 0;
  return dotProduct(a, b) / denom;
}

export function vectorAdd(a: number[], b: number[]): number[] {
  return a.map((v, i) => Number((v + (b[i] ?? 0)).toFixed(4)));
}

export function vectorSub(a: number[], b: number[]): number[] {
  return a.map((v, i) => Number((v - (b[i] ?? 0)).toFixed(4)));
}

export interface WordEntry {
  word: string;
  vec: [number, number, number, number]; // [realeza, gênero (masc−fem), animal, objeto]
}

export const WORD_EMBEDDINGS_4D: WordEntry[] = [
  { word: 'rei', vec: [0.95, 0.9, 0.0, 0.0] },
  { word: 'rainha', vec: [0.95, -0.9, 0.0, 0.0] },
  { word: 'príncipe', vec: [0.75, 0.85, 0.0, 0.0] },
  { word: 'princesa', vec: [0.75, -0.85, 0.0, 0.0] },
  { word: 'homem', vec: [0.05, 0.9, 0.0, 0.0] },
  { word: 'mulher', vec: [0.05, -0.9, 0.0, 0.0] },
  { word: 'gato', vec: [0.0, 0.0, 0.95, 0.05] },
  { word: 'cão', vec: [0.0, 0.05, 0.92, 0.05] },
  { word: 'carro', vec: [0.0, 0.0, 0.02, 0.94] },
  { word: 'geladeira', vec: [0.0, 0.0, 0.0, 0.96] },
];

export function findNearestWords(
  target: number[],
  exclude: string[] = [],
  limit = 4,
): { word: string; similarity: number }[] {
  const excl = new Set(exclude.map((w) => w.toLowerCase()));
  return WORD_EMBEDDINGS_4D.filter((e) => !excl.has(e.word.toLowerCase()))
    .map((e) => ({ word: e.word, similarity: cosineSimilarity(target, e.vec) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

/**
 * Sinusoidal Positional Encoding (Attention Is All You Need / UDL Book Ch. 12).
 */
export function sinusoidalPE(pos: number, dim: number): number[] {
  const vec: number[] = [];
  for (let i = 0; i < dim; i++) {
    const k = Math.floor(i / 2);
    const angle = pos / Math.pow(10000, (2 * k) / dim);
    vec.push(Number((i % 2 === 0 ? Math.sin(angle) : Math.cos(angle)).toFixed(4)));
  }
  return vec;
}

export function rnnStep(hPrev: number, x: number, wH: number, wX: number, b = 0): number {
  return Math.tanh(wH * hPrev + wX * x + b);
}

/**
 * Scalar didactic LSTM step matching Christopher Olah's equations:
 *   C_t = f_t * C_{t-1} + i_t * C_tilde
 *   h_t = o_t * tanh(C_t)
 */
export function lstmStep(
  cPrev: number,
  forgetGate: number,
  inputGate: number,
  candidate: number,
  outputGate: number,
): { cNext: number; hNext: number } {
  const cNext = Number((forgetGate * cPrev + inputGate * candidate).toFixed(4));
  const hNext = Number((outputGate * Math.tanh(cNext)).toFixed(4));
  return { cNext, hNext };
}
