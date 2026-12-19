import { describe, expect, it } from 'vitest';
import {
  chunkDocument,
  computeSamplingDistribution,
  estimateFullFineTuneVRAM,
  estimateKVCache,
  estimateLoRAParams,
  isChunkingContextIntact,
  quantizeWeights,
  RAG_CHUNKING_DOC,
  RAG_QUERIES,
  retrieveRAGChunks,
  SAMPLING_CANDIDATES,
} from './llm';

describe('llm engine', () => {
  it('computes normalized sampling probabilities respecting top-k and top-p', () => {
    const dist = computeSamplingDistribution(SAMPLING_CANDIDATES, {
      temperature: 1.0,
      topK: 3,
      topP: 1.0,
    });
    const sum = dist.reduce((acc, d) => acc + d.finalProb, 0);
    expect(sum).toBeCloseTo(1, 5);
    expect(dist.filter((d) => d.keptByTopK)).toHaveLength(3);
    expect(dist[3].finalProb).toBe(0);

    const greedy = computeSamplingDistribution(SAMPLING_CANDIDATES, {
      temperature: 0.5,
      topK: 1,
    });
    expect(greedy[0].finalProb).toBeCloseTo(1, 5);
  });

  it('estimates KV cache compute savings and VRAM accurately', () => {
    const stats = estimateKVCache({
      layers: 32,
      nKvHeads: 8,
      headDim: 128,
      seqLen: 1024,
      bytesPerElem: 2,
    });
    expect(stats.projectionsWithCache).toBe(1024);
    expect(stats.projectionsNoCache).toBe((1024 * 1025) / 2);
    expect(stats.computeSavingsRatio).toBeGreaterThan(500);
    // 2 * 32 * 8 * 128 * 1024 * 2 bytes = 128 MB
    expect(stats.cacheMB).toBeCloseTo(128, 3);
  });

  it('computes LoRA parameter savings on a 4096x4096 projection', () => {
    const lora = estimateLoRAParams(4096, 4096, 8, 16);
    expect(lora.fullParams).toBe(16_777_216);
    expect(lora.loraParams).toBe(8 * (4096 + 4096));
    expect(lora.ratioPct).toBeCloseTo(0.390625, 4);
    expect(lora.alphaScale).toBe(2);
  });

  it('quantizes weights with increasing reconstruction error from INT8 to INT4', () => {
    const w = [-0.82, -0.35, -0.04, 0.19, 0.51, 0.94];
    const q8 = quantizeWeights(w, 'int8', 8);
    const q4 = quantizeWeights(w, 'int4', 8);
    expect(q8.modelMemoryGB).toBe(8);
    expect(q4.modelMemoryGB).toBe(4);
    expect(q4.mae).toBeGreaterThanOrEqual(q8.mae);
  });

  it('retrieves relevant RAG chunks within token budget', () => {
    const { ranked, usedTokens } = retrieveRAGChunks(RAG_QUERIES[0].vec, 2, 100);
    expect(ranked[0].id).toBe('c1');
    expect(ranked.filter((r) => r.fitsBudget)).toHaveLength(2);
    expect(usedTokens).toBeLessThanOrEqual(100);
  });

  it('estimates full fine-tuning VRAM at 16 bytes/param (8x FP16 inference)', () => {
    const vram = estimateFullFineTuneVRAM(8);
    expect(vram.inferenceFP16GB).toBe(16);
    expect(vram.totalGB).toBe(128);
    expect(vram.optimizerStatesGB).toBe(96);
  });

  it('demonstrates cosine similarity trap ranking negation/lookalike chunk #1', () => {
    const trapQuery = RAG_QUERIES.find((q) => q.id === 'q-armadilha');
    expect(trapQuery).toBeDefined();
    const { ranked } = retrieveRAGChunks(trapQuery!.vec, 2, 120);
    expect(ranked[0].id).toBe('c6');
    expect(trapQuery!.trapChunkId).toBe('c6');
  });

  it('detects broken chunking splitting main rule from exception and fixes with larger chunk/overlap', () => {
    const broken = chunkDocument(RAG_CHUNKING_DOC, 12, 0);
    expect(broken.length).toBeGreaterThan(1);
    expect(isChunkingContextIntact(broken)).toBe(false);

    const fixedByOverlap = chunkDocument(RAG_CHUNKING_DOC, 20, 10);
    expect(isChunkingContextIntact(fixedByOverlap)).toBe(true);

    const fixedBySize = chunkDocument(RAG_CHUNKING_DOC, 28, 0);
    expect(isChunkingContextIntact(fixedBySize)).toBe(true);
  });
});
