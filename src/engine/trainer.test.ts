import { describe, expect, it } from 'vitest';
import { MiniMLPTrainer, generatePresetPoints } from './trainer';

describe('MiniMLPTrainer', () => {
  it('converges on XOR preset with high accuracy', () => {
    const points = generatePresetPoints('xor');
    const trainer = new MiniMLPTrainer(6, 42);
    const initial = trainer.evaluate(points);

    let last = initial;
    for (let i = 0; i < 120; i++) {
      last = trainer.trainEpoch(points, 0.3);
    }

    expect(last.loss).toBeLessThan(initial.loss);
    expect(last.accuracy).toBeGreaterThanOrEqual(0.92);
  });

  it('converges on concentric circles preset', () => {
    const points = generatePresetPoints('circles');
    const trainer = new MiniMLPTrainer(6, 99);

    let last = trainer.evaluate(points);
    for (let i = 0; i < 180; i++) {
      last = trainer.trainEpoch(points, 0.35);
    }

    expect(last.accuracy).toBeGreaterThanOrEqual(0.95);
    expect(last.loss).toBeLessThan(0.25);
  });
});
