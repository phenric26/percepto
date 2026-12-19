import { describe, expect, it } from 'vitest';
import {
  cosineSimilarity,
  findNearestWords,
  lstmStep,
  sinusoidalPE,
  trainBPE,
  vectorAdd,
  vectorSub,
  WORD_EMBEDDINGS_4D,
} from './seq';

describe('trainBPE (minbpe example)', () => {
  it('merges most frequent adjacent pairs on aaabdaaabac', () => {
    const res = trainBPE('aaabdaaabac', 3);
    expect(res.initialBytes.length).toBe(11);
    expect(res.steps.length).toBe(3);
    expect(res.finalTokens.length).toBeLessThan(res.initialBytes.length);
    expect(res.steps[0].newTokenId).toBe(256);
    expect(res.finalTokens.length).toBe(5);
  });
});

describe('cosineSimilarity & vector analogy', () => {
  it('returns 1, 0, -1 for identical, orthogonal, and opposite vectors', () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1, 6);
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 6);
    expect(cosineSimilarity([1, 0], [-1, 0])).toBeCloseTo(-1, 6);
  });

  it('solves rei - homem + mulher ≈ rainha', () => {
    const get = (w: string) => WORD_EMBEDDINGS_4D.find((e) => e.word === w)!.vec;
    const query = vectorAdd(vectorSub(get('rei'), get('homem')), get('mulher'));
    const top = findNearestWords(query, ['rei', 'homem', 'mulher'], 2);
    expect(top[0].word).toBe('rainha');
    expect(top[0].similarity).toBeGreaterThan(0.95);
  });
});

describe('sinusoidalPE', () => {
  it('generates distinct position vectors of requested dimension', () => {
    const p0 = sinusoidalPE(0, 4);
    const p1 = sinusoidalPE(1, 4);
    expect(p0.length).toBe(4);
    expect(p0).not.toEqual(p1);
  });
});

describe('lstmStep', () => {
  it('keeps cell state unchanged when forget=1 and input=0', () => {
    const keep = lstmStep(0.8, 1, 0, 0.5, 1);
    expect(keep.cNext).toBeCloseTo(0.8, 4);

    const forget = lstmStep(0.8, 0, 1, -0.6, 1);
    expect(forget.cNext).toBeCloseTo(-0.6, 4);
  });
});
