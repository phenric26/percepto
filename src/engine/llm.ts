import { softmaxRow } from './transformer';

// =====================================================================
// 5.1 — Amostragem: Temperatura, Top-k e Top-p (Nucleus)
// =====================================================================
export interface TokenCandidate {
  token: string;
  logit: number;
}

export interface SampledCandidate extends TokenCandidate {
  rawProb: number;
  keptByTopK: boolean;
  keptByTopP: boolean;
  finalProb: number;
}

export const SAMPLING_PROMPT = 'No inverno, o café quente combina com ___';

export const SAMPLING_CANDIDATES: TokenCandidate[] = [
  { token: 'pão', logit: 3.4 },
  { token: 'bolo', logit: 2.9 },
  { token: 'chuva', logit: 2.3 },
  { token: 'livro', logit: 1.8 },
  { token: 'sofá', logit: 1.1 },
  { token: 'vento', logit: 0.4 },
  { token: 'tênis', logit: -0.9 },
];

export function computeSamplingDistribution(
  candidates: TokenCandidate[],
  options: { temperature?: number; topK?: number; topP?: number } = {},
): SampledCandidate[] {
  const temperature = Math.max(0.05, options.temperature ?? 1.0);
  const topK = Math.max(1, Math.min(candidates.length, options.topK ?? candidates.length));
  const topP = Math.max(0.05, Math.min(1.0, options.topP ?? 1.0));

  const sorted = [...candidates].sort((a, b) => b.logit - a.logit);
  const baseProbs = softmaxRow(
    sorted.map((c) => c.logit),
    temperature,
  );

  // Top-k filter
  const kMaskedLogits = sorted.map((c, idx) => (idx < topK ? c.logit : -Infinity));
  const kProbs = softmaxRow(kMaskedLogits, temperature);

  // Top-p (nucleus) filter over Top-k survivors (always keep at least rank 0)
  let cum = 0;
  const keptByTopP = sorted.map((_, idx) => {
    if (idx >= topK) return false;
    if (idx === 0) {
      cum += kProbs[idx];
      return true;
    }
    const keep = cum < topP;
    cum += kProbs[idx];
    return keep;
  });

  const finalLogits = sorted.map((c, idx) => (keptByTopP[idx] ? c.logit : -Infinity));
  const finalProbs = softmaxRow(finalLogits, temperature);

  return sorted.map((c, idx) => ({
    ...c,
    rawProb: baseProbs[idx],
    keptByTopK: idx < topK,
    keptByTopP: keptByTopP[idx],
    finalProb: finalProbs[idx],
  }));
}

// =====================================================================
// 5.2 — KV Cache: Economia de Cômputo vs. Memória VRAM
// =====================================================================
export interface KVCacheStats {
  /** Total K/V token projections computed across generating seqLen tokens WITHOUT cache: T(T+1)/2 */
  projectionsNoCache: number;
  /** Total K/V token projections computed across generating seqLen tokens WITH cache: T */
  projectionsWithCache: number;
  /** Speedup ratio in redundant K/V projections */
  computeSavingsRatio: number;
  /** KV Cache memory in bytes (2 tensors K+V * layers * nKvHeads * headDim * seqLen * bytesPerElem) */
  cacheBytes: number;
  cacheMB: number;
}

export function estimateKVCache(params: {
  layers: number;
  nKvHeads: number;
  headDim: number;
  seqLen: number;
  bytesPerElem?: number;
}): KVCacheStats {
  const { layers, nKvHeads, headDim, seqLen, bytesPerElem = 2 } = params;
  const T = Math.max(1, Math.floor(seqLen));
  const projectionsNoCache = (T * (T + 1)) / 2;
  const projectionsWithCache = T;
  const computeSavingsRatio = projectionsNoCache / projectionsWithCache;
  const cacheBytes = 2 * layers * nKvHeads * headDim * T * bytesPerElem;
  return {
    projectionsNoCache,
    projectionsWithCache,
    computeSavingsRatio,
    cacheBytes,
    cacheMB: cacheBytes / (1024 * 1024),
  };
}

// =====================================================================
// 5.3 — LoRA (Low-Rank Adaptation): W + (α/r) · B · A
// =====================================================================
export interface LoRAStats {
  fullParams: number;
  loraParams: number;
  ratioPct: number;
  reductionFactor: number;
  alphaScale: number;
}

export function estimateLoRAParams(dIn: number, dOut: number, rank: number, alpha = rank * 2): LoRAStats {
  const r = Math.max(1, Math.min(rank, Math.min(dIn, dOut)));
  const fullParams = dIn * dOut;
  const loraParams = r * (dIn + dOut);
  const ratioPct = (loraParams / fullParams) * 100;
  return {
    fullParams,
    loraParams,
    ratioPct,
    reductionFactor: fullParams / loraParams,
    alphaScale: alpha / r,
  };
}

// =====================================================================
// 5.3 — Full Fine-Tuning (SFT) VRAM Breakdown (Mixed Precision + AdamW)
// =====================================================================
export interface FullFineTuneVRAM {
  weightsGB: number;
  gradientsGB: number;
  optimizerStatesGB: number;
  totalGB: number;
  inferenceFP16GB: number;
}

/**
 * Standard mixed-precision AdamW memory footprint (without activations):
 * - Weights (FP16): 2 bytes/param
 * - Gradients (FP16): 2 bytes/param
 * - AdamW states (FP32 master weights + m + v): 4 + 4 + 4 = 12 bytes/param
 * Total = 16 bytes/param (8x inference FP16).
 */
export function estimateFullFineTuneVRAM(modelBillions: number): FullFineTuneVRAM {
  const weightsGB = modelBillions * 2;
  const gradientsGB = modelBillions * 2;
  const optimizerStatesGB = modelBillions * 12;
  return {
    weightsGB,
    gradientsGB,
    optimizerStatesGB,
    totalGB: weightsGB + gradientsGB + optimizerStatesGB,
    inferenceFP16GB: weightsGB,
  };
}

// =====================================================================
// 5.4 — Quantização Simétrica (FP32 → FP16 → INT8 → INT4)
// =====================================================================
export type QuantFormat = 'fp32' | 'fp16' | 'int8' | 'int4';

export interface QuantSpec {
  id: QuantFormat;
  label: string;
  bits: number;
  bytesPerParam: number;
  levels: number | null; // null = floating point baseline
}

export const QUANT_SPECS: QuantSpec[] = [
  { id: 'fp32', label: 'FP32', bits: 32, bytesPerParam: 4, levels: null },
  { id: 'fp16', label: 'FP16 / BF16', bits: 16, bytesPerParam: 2, levels: null },
  { id: 'int8', label: 'INT8', bits: 8, bytesPerParam: 1, levels: 127 },
  { id: 'int4', label: 'INT4', bits: 4, bytesPerParam: 0.5, levels: 7 },
];

export interface QuantizationResult {
  format: QuantFormat;
  bits: number;
  scale: number;
  quantizedInts: number[];
  reconstructed: number[];
  mae: number;
  modelMemoryGB: number;
}

export function quantizeWeights(
  weights: number[],
  format: QuantFormat,
  modelBillions = 8,
): QuantizationResult {
  const spec = QUANT_SPECS.find((s) => s.id === format) ?? QUANT_SPECS[0];
  const modelMemoryGB = modelBillions * spec.bytesPerParam;

  if (spec.levels === null) {
    const reconstructed = weights.map((w) =>
      format === 'fp16' ? Number(w.toFixed(3)) : w,
    );
    const mae =
      weights.reduce((acc, w, i) => acc + Math.abs(w - reconstructed[i]), 0) /
      Math.max(1, weights.length);
    return {
      format,
      bits: spec.bits,
      scale: 1,
      quantizedInts: [],
      reconstructed,
      mae,
      modelMemoryGB,
    };
  }

  const maxAbs = Math.max(1e-8, ...weights.map((w) => Math.abs(w)));
  const scale = maxAbs / spec.levels;
  const quantizedInts = weights.map((w) =>
    Math.max(-spec.levels!, Math.min(spec.levels!, Math.round(w / scale))),
  );
  const reconstructed = quantizedInts.map((q) => q * scale);
  const mae =
    weights.reduce((acc, w, i) => acc + Math.abs(w - reconstructed[i]), 0) /
    Math.max(1, weights.length);

  return {
    format,
    bits: spec.bits,
    scale,
    quantizedInts,
    reconstructed,
    mae,
    modelMemoryGB,
  };
}

// =====================================================================
// 5.5 — Context Window & RAG (busca por cosseno em mini-base PT-BR)
// =====================================================================
export interface RAGChunk {
  id: string;
  source: string;
  text: string;
  tokens: number;
  /** 3D topic vector: [reembolso/financeiro, técnico/API, férias/RH] */
  vec: [number, number, number];
}

export interface RAGQuery {
  id: string;
  label: string;
  question: string;
  vec: [number, number, number];
  /** Optional diagnostic note when pure cosine similarity retrieves a misleading top-1 chunk */
  trapNote?: string;
  /** ID of the misleading chunk ranked #1 by pure cosine */
  trapChunkId?: string;
}

export const RAG_CORPUS: RAGChunk[] = [
  {
    id: 'c1',
    source: 'Manual de RH · p. 12',
    text: 'Pedidos de reembolso de viagem devem incluir nota fiscal em até 10 dias úteis.',
    tokens: 48,
    vec: [0.95, 0.06, 0.13],
  },
  {
    id: 'c2',
    source: 'Política Financeira · p. 4',
    text: 'O limite diário de alimentação em viagens nacionais é de R$ 120 por colaborador.',
    tokens: 44,
    vec: [0.91, 0.04, 0.05],
  },
  {
    id: 'c3',
    source: 'Docs da API · v2',
    text: 'O endpoint POST /v1/embeddings aceita lotes de até 64 textos por requisição.',
    tokens: 52,
    vec: [0.06, 0.98, 0.04],
  },
  {
    id: 'c4',
    source: 'Manual de RH · p. 28',
    text: 'Férias podem ser divididas em até 3 períodos, sendo um deles com pelo menos 14 dias.',
    tokens: 46,
    vec: [0.12, 0.04, 0.97],
  },
  {
    id: 'c5',
    source: 'Guia de Deploy · p. 7',
    text: 'Chaves de API devem ficar em variáveis de ambiente e nunca no código-fonte.',
    tokens: 40,
    vec: [0.14, 0.92, 0.08],
  },
  {
    id: 'c6',
    source: 'Política de Exceções · p. 19',
    text: 'NÃO há reembolso de hospedagem para viagens de treinamento interno sem aprovação prévia.',
    tokens: 45,
    vec: [0.94, 0.18, 0.04],
  },
];

export const RAG_QUERIES: RAGQuery[] = [
  {
    id: 'q-reembolso',
    label: 'Reembolso de viagem',
    question: 'Qual é o prazo e limite para pedir reembolso de viagem?',
    vec: [0.95, 0.06, 0.12],
  },
  {
    id: 'q-api',
    label: 'Limite da API',
    question: 'Quantos textos posso enviar em uma chamada de embeddings?',
    vec: [0.05, 0.97, 0.04],
  },
  {
    id: 'q-ferias',
    label: 'Divisão de férias',
    question: 'Posso dividir minhas férias em três partes?',
    vec: [0.10, 0.05, 0.96],
  },
  {
    id: 'q-armadilha',
    label: 'Armadilha: cosseno errado',
    question: 'Como funciona o reembolso de hospedagem em viagens de treinamento externo?',
    vec: [0.94, 0.19, 0.04],
    trapChunkId: 'c6',
    trapNote:
      'A similaridade de cosseno ranqueou em #1 o trecho sobre treinamento INTERNO com negação ("NÃO há reembolso") porque quase todos os termos coincidem ("reembolso", "hospedagem", "viagens", "treinamento"). Embeddings densos capturam tópico geral, mas falham fácil em negações e termos técnicos parecidos (interno vs. externo). Na prática, mitiga-se isso com busca híbrida (BM25 + vetores), filtros de metadados e um Reranker (cross-encoder).',
  },
];

function cosine3(a: [number, number, number], b: [number, number, number]): number {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const na = Math.hypot(a[0], a[1], a[2]);
  const nb = Math.hypot(b[0], b[1], b[2]);
  return na === 0 || nb === 0 ? 0 : dot / (na * nb);
}

export interface RankedRAGChunk extends RAGChunk {
  score: number;
  selected: boolean;
  fitsBudget: boolean;
}

export function retrieveRAGChunks(
  queryVec: [number, number, number],
  topK: number,
  contextBudgetTokens: number,
): { ranked: RankedRAGChunk[]; usedTokens: number } {
  const scored = RAG_CORPUS.map((c) => ({ ...c, score: cosine3(queryVec, c.vec) })).sort(
    (a, b) => b.score - a.score,
  );
  let usedTokens = 0;
  const ranked: RankedRAGChunk[] = scored.map((c, idx) => {
    const selected = idx < topK;
    const fitsBudget = selected && usedTokens + c.tokens <= contextBudgetTokens;
    if (fitsBudget) usedTokens += c.tokens;
    return { ...c, selected, fitsBudget };
  });
  return { ranked, usedTokens };
}

// =====================================================================
// 5.7 — Diagnóstico de Chunking (cortando contexto no meio)
// =====================================================================
export const RAG_CHUNKING_DOC =
  'Pedidos de reembolso de viagem devem ser enviados em até 10 dias úteis com nota fiscal. Exceto para compras corporativas acima de R$ 2.000, que exigem aprovação prévia da diretoria antes do embarque.';

export interface TextChunk {
  index: number;
  text: string;
  wordCount: number;
  hasMainRule: boolean;
  hasException: boolean;
}

export function chunkDocument(
  text: string,
  chunkSize: number,
  overlap: number,
): TextChunk[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const safeSize = Math.max(4, Math.floor(chunkSize));
  const safeOverlap = Math.max(0, Math.min(safeSize - 1, Math.floor(overlap)));
  const step = Math.max(1, safeSize - safeOverlap);

  const chunks: TextChunk[] = [];
  for (let start = 0; start < words.length; start += step) {
    const slice = words.slice(start, start + safeSize);
    const joined = slice.join(' ');
    chunks.push({
      index: chunks.length,
      text: joined,
      wordCount: slice.length,
      hasMainRule: joined.includes('10 dias úteis'),
      hasException: joined.includes('aprovação prévia'),
    });
    if (start + safeSize >= words.length) break;
  }
  return chunks;
}

export function isChunkingContextIntact(chunks: TextChunk[]): boolean {
  return chunks.some((c) => c.hasMainRule && c.hasException);
}
