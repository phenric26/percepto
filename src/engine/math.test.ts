import { describe, expect, it } from 'vitest';
import {
  ACTIVATIONS,
  INITIAL_BACKPROP_STATE,
  applyBackpropStep,
  computeBackprop,
  evaluateMLPXOR,
  evaluatePerceptron,
  gradientDescentStep,
  lossFn,
} from './math';

describe('math engine', () => {
  it('computes activation functions and derivatives accurately', () => {
    expect(ACTIVATIONS.relu.fn(-3)).toBe(0);
    expect(ACTIVATIONS.relu.fn(2.5)).toBe(2.5);
    expect(ACTIVATIONS.relu.derivative(2.5)).toBe(1);
    expect(ACTIVATIONS.relu.derivative(-1)).toBe(0);

    expect(ACTIVATIONS.sigmoid.fn(0)).toBeCloseTo(0.5, 5);
    expect(ACTIVATIONS.sigmoid.derivative(0)).toBeCloseTo(0.25, 5);
    expect(ACTIVATIONS.tanh.fn(0)).toBeCloseTo(0, 5);
    expect(ACTIVATIONS.tanh.derivative(0)).toBeCloseTo(1, 5);
  });

  it('solves AND and OR with a single perceptron', () => {
    const andEval = evaluatePerceptron('AND', 1, 1, -1.5);
    expect(andEval.accuracy).toBe(1);

    const orEval = evaluatePerceptron('OR', 1, 1, -0.5);
    expect(orEval.accuracy).toBe(1);
  });

  it('solves XOR with non-linear MLP and fails without non-linearity', () => {
    const nonLinear = evaluateMLPXOR(true);
    expect(nonLinear.accuracy).toBe(1);

    const linear = evaluateMLPXOR(false);
    expect(linear.accuracy).toBeLessThan(1);
  });

  it('converges with gradient descent on convex landscape', () => {
    let w = -2.0;
    const initialLoss = lossFn(w, 'convex');
    for (let i = 0; i < 30; i++) {
      w = gradientDescentStep(w, 0.3, 'convex').nextW;
    }
    expect(w).toBeCloseTo(1.4, 2);
    expect(lossFn(w, 'convex')).toBeLessThan(initialLoss);
  });

  it('computes exact backpropagation gradients matching finite differences', () => {
    const eps = 1e-5;
    const trace = computeBackprop(INITIAL_BACKPROP_STATE);

    const numDw2 =
      (computeBackprop({ ...INITIAL_BACKPROP_STATE, w2: INITIAL_BACKPROP_STATE.w2 + eps }).loss -
        computeBackprop({ ...INITIAL_BACKPROP_STATE, w2: INITIAL_BACKPROP_STATE.w2 - eps }).loss) /
      (2 * eps);

    const numDw1 =
      (computeBackprop({ ...INITIAL_BACKPROP_STATE, w1: INITIAL_BACKPROP_STATE.w1 + eps }).loss -
        computeBackprop({ ...INITIAL_BACKPROP_STATE, w1: INITIAL_BACKPROP_STATE.w1 - eps }).loss) /
      (2 * eps);

    expect(trace.dL_dw2).toBeCloseTo(numDw2, 5);
    expect(trace.dL_dw1).toBeCloseTo(numDw1, 5);

    const nextState = applyBackpropStep(INITIAL_BACKPROP_STATE, 0.8);
    expect(computeBackprop(nextState).loss).toBeLessThan(trace.loss);
  });
});
