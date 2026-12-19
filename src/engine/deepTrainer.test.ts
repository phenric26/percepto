import { describe, expect, it } from 'vitest';
import { DeepMLPTrainer, generateDatasetSplit } from './deepTrainer';

describe('DeepMLPTrainer', () => {
  it('generates deterministic train/test splits including spiral dataset', () => {
    const splitA = generateDatasetSplit('spiral', 0.1, 0.7, 42);
    const splitB = generateDatasetSplit('spiral', 0.1, 0.7, 42);
    expect(splitA.train.length).toBeGreaterThan(0);
    expect(splitA.test.length).toBeGreaterThan(0);
    expect(splitA.train.length + splitA.test.length).toBe(120);
    expect(splitA.train[0]).toEqual(splitB.train[0]);
  });

  it('converges on circles instantly with engineered squared features and zero hidden layers', () => {
    const split = generateDatasetSplit('circles', 0, 0.7, 42);
    const trainer = new DeepMLPTrainer({
      features: ['x1sq', 'x2sq'],
      hiddenLayers: [],
      activation: 'tanh',
      regularization: 'none',
      regRate: 0,
      seed: 10,
    });

    let metrics = trainer.evaluateBoth(split.train, split.test);
    for (let i = 0; i < 60; i++) {
      metrics = trainer.trainEpoch(split.train, split.test, 0.2, 10);
    }

    expect(metrics.trainAcc).toBeGreaterThanOrEqual(0.95);
    expect(metrics.testAcc).toBeGreaterThanOrEqual(0.95);
  });

  it('converges on XOR with a multi-layer network and returns valid node activations', () => {
    const split = generateDatasetSplit('xor', 0, 0.75, 11);
    const trainer = new DeepMLPTrainer({
      features: ['x1', 'x2'],
      hiddenLayers: [4, 3],
      activation: 'tanh',
      regularization: 'none',
      regRate: 0,
      seed: 7,
    });

    let metrics = trainer.evaluateBoth(split.train, split.test);
    for (let i = 0; i < 80; i++) {
      metrics = trainer.trainEpoch(split.train, split.test, 0.08, 10);
    }

    expect(metrics.trainAcc).toBeGreaterThanOrEqual(0.9);
    const nodeAct = trainer.predictNode(1, 0, 0.5, -0.5);
    expect(nodeAct).toBeGreaterThanOrEqual(-1);
    expect(nodeAct).toBeLessThanOrEqual(1);
  });

  it('shrinks weight norm under L2 regularization compared to unregularized training', () => {
    const split = generateDatasetSplit('xor', 0.2, 0.7, 5);
    const noReg = new DeepMLPTrainer({
      features: ['x1', 'x2'],
      hiddenLayers: [4],
      activation: 'tanh',
      regularization: 'none',
      regRate: 0,
      seed: 99,
    });
    const withL2 = new DeepMLPTrainer({
      features: ['x1', 'x2'],
      hiddenLayers: [4],
      activation: 'tanh',
      regularization: 'L2',
      regRate: 0.08,
      seed: 99,
    });

    for (let i = 0; i < 50; i++) {
      noReg.trainEpoch(split.train, split.test, 0.06, 10);
      withL2.trainEpoch(split.train, split.test, 0.06, 10);
    }

    expect(withL2.weightNormL2()).toBeLessThan(noReg.weightNormL2());
  });
});
