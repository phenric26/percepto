import { describe, expect, it } from 'vitest';
import { applyReLU2d, conv2d, convOutputSize, maxPool2d, softmax } from './conv';

describe('convOutputSize', () => {
  it('computes standard, padded, strided, and dilated output sizes', () => {
    expect(convOutputSize(5, 3, 0, 1, 1)).toBe(3); // valid conv
    expect(convOutputSize(5, 3, 1, 1, 1)).toBe(5); // same padding
    expect(convOutputSize(7, 3, 0, 2, 1)).toBe(3); // stride 2
    expect(convOutputSize(7, 3, 0, 1, 2)).toBe(3); // dilation 2 -> effective k=5
  });
});

describe('conv2d', () => {
  it('matches manual vertical-edge convolution on a 5x5 matrix', () => {
    const img = [
      [0, 0, 1, 1, 1],
      [0, 0, 1, 1, 1],
      [0, 0, 1, 1, 1],
      [0, 0, 1, 1, 1],
      [0, 0, 1, 1, 1],
    ];
    const verticalEdge = [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ];
    const out = conv2d(img, verticalEdge, { padding: 0, stride: 1 });
    expect(out).toEqual([
      [-3, -3, 0],
      [-3, -3, 0],
      [-3, -3, 0],
    ]);
  });

  it('preserves size when padding = 1 and stride = 1', () => {
    const img = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];
    const identity = [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ];
    expect(conv2d(img, identity, { padding: 1, stride: 1 })).toEqual(img);
  });
});

describe('applyReLU2d & maxPool2d', () => {
  it('zeros negatives and pools 2x2 windows', () => {
    const raw = [
      [-2, 1, 3, 0],
      [0, 4, -5, 2],
      [1, -1, 0, 6],
      [-3, 2, 1, 1],
    ];
    const relu = applyReLU2d(raw);
    expect(relu[0][0]).toBe(0);
    expect(relu[1][2]).toBe(0);
    expect(maxPool2d(relu, 2, 2)).toEqual([
      [4, 3],
      [2, 6],
    ]);
  });
});

describe('softmax', () => {
  it('sums to 1 and is shift-invariant', () => {
    const p1 = softmax([2, 1, 0]);
    const p2 = softmax([1002, 1001, 1000]);
    const sum = p1.reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 6);
    expect(p1[0]).toBeGreaterThan(p1[1]);
    expect(p1[1]).toBeGreaterThan(p1[2]);
    expect(p1[0]).toBeCloseTo(p2[0], 6);
    expect(p1[2]).toBeCloseTo(p2[2], 6);
  });
});
