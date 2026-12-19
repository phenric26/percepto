import { describe, expect, it } from 'vitest';
import {
  estimateTransformerBlockParams,
  getWorkedQKV,
  layerNorm,
  MULTIHEAD_SENTENCE_PRESET,
  rmsNorm,
  scaledDotProductAttention,
} from './transformer';

describe('scaledDotProductAttention', () => {
  it('produces rows summing to 1.0 for every token', () => {
    const { Q, K, V } = getWorkedQKV();
    const res = scaledDotProductAttention(Q, K, V, { scale: true, causal: false });
    expect(res.weights.length).toBe(3);
    for (const row of res.weights) {
      const sum = row.reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 6);
    }
  });

  it('zeros all future positions (j > i) when causal mask is enabled', () => {
    const head = MULTIHEAD_SENTENCE_PRESET.heads[0];
    const res = scaledDotProductAttention(head.Q, head.K, head.V, {
      scale: true,
      causal: true,
    });
    for (let i = 0; i < res.weights.length; i++) {
      for (let j = 0; j < res.weights[i].length; j++) {
        if (j > i) {
          expect(res.weights[i][j]).toBe(0);
        }
      }
      const sum = res.weights[i].reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 6);
    }
  });

  it('prevents softmax saturation when scaling by sqrt(d_k) on large d_k', () => {
    const Q = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]];
    const K = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    ];
    const V = [
      [1, 0],
      [0, 1],
    ];
    const unscaled = scaledDotProductAttention(Q, K, V, { scale: false });
    const scaled = scaledDotProductAttention(Q, K, V, { scale: true });
    // Unscaled raw scores are [16, 8] -> max weight ~0.9997 (saturated!)
    // Scaled by sqrt(16)=4 gives [4, 2] -> max weight ~0.8808 (healthy gradient)
    expect(unscaled.weights[0][0]).toBeGreaterThan(0.999);
    expect(scaled.weights[0][0]).toBeLessThan(0.9);
    expect(scaled.weights[0][0]).toBeGreaterThan(0.85);
  });

  it('computes exact worked integer dot products for "O gato dorme"', () => {
    const { Q, K, V } = getWorkedQKV();
    const res = scaledDotProductAttention(Q, K, V, { scale: true });
    expect(res.rawScores).toEqual([
      [1, 0, 1],
      [4, 4, 6],
      [3, 2, 4],
    ]);
  });
});

describe('layerNorm and rmsNorm', () => {
  it('centers layerNorm to mean 0 and variance 1', () => {
    const out = layerNorm([2, 4, 6, 8]);
    const mean = out.reduce((a, b) => a + b, 0) / out.length;
    const variance = out.reduce((a, b) => a + (b - mean) ** 2, 0) / out.length;
    expect(mean).toBeCloseTo(0, 5);
    expect(variance).toBeCloseTo(1, 4);
  });

  it('normalizes rmsNorm so mean square equals 1', () => {
    const out = rmsNorm([3, 4]);
    const meanSq = out.reduce((a, b) => a + b * b, 0) / out.length;
    expect(meanSq).toBeCloseTo(1, 5);
  });
});

describe('estimateTransformerBlockParams', () => {
  it('matches Llama 3 8B (~198M params per block at d=4096, r=2.6)', () => {
    const params = estimateTransformerBlockParams(4096, 2.6);
    expect(params.mhaParams).toBe(67_108_864);
    expect(params.totalPerBlock / 1e6).toBeCloseTo(198, 0);
  });
});
