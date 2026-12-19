import { describe, expect, it } from 'vitest';
import { DIAGNOSTIC_CASES, computeConfusionMatrix } from './metrics';

describe('computeConfusionMatrix', () => {
  it('computes exact TP, FP, TN, FN, precision, recall and f1 at threshold 0.5', () => {
    const probs = DIAGNOSTIC_CASES.map((c) => c.prob);
    const labels = DIAGNOSTIC_CASES.map((c) => c.actual);

    const m = computeConfusionMatrix(probs, labels, 0.5);
    // >= 0.5: A(1), B(1), C(1), D(0), E(1), F(0) => TP=4, FP=2
    // <  0.5: G(1), H(0), I(1), J(0), K(0), L(0) => FN=2, TN=4
    expect(m.tp).toBe(4);
    expect(m.fp).toBe(2);
    expect(m.fn).toBe(2);
    expect(m.tn).toBe(4);
    expect(m.accuracy).toBeCloseTo(8 / 12, 5);
    expect(m.precision).toBeCloseTo(4 / 6, 5);
    expect(m.recall).toBeCloseTo(4 / 6, 5);
    expect(m.f1).toBeCloseTo(4 / 6, 5);
  });

  it('trades precision for recall when moving threshold down and up', () => {
    const probs = DIAGNOSTIC_CASES.map((c) => c.prob);
    const labels = DIAGNOSTIC_CASES.map((c) => c.actual);

    const lowT = computeConfusionMatrix(probs, labels, 0.25);
    const highT = computeConfusionMatrix(probs, labels, 0.8);

    expect(lowT.recall).toBe(1);
    expect(lowT.precision).toBeLessThan(highT.precision);
    expect(highT.precision).toBe(1);
    expect(highT.recall).toBeLessThan(lowT.recall);
  });
});
