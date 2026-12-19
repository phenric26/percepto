import { describe, expect, it } from 'vitest';
import { MINI_GPT_DATASETS, MiniGPTModel } from './miniGpt';

describe('MiniGPTModel engine', () => {
  it('decreases cross-entropy loss significantly during training', () => {
    const model = new MiniGPTModel(MINI_GPT_DATASETS[0].text, { seed: 42 });
    const initialLoss = model.evaluateLoss();
    expect(initialLoss).toBeGreaterThan(2.0);

    for (let i = 0; i < 160; i++) {
      model.trainStep(0.8, 32);
    }
    const trainedLoss = model.evaluateLoss();
    expect(trainedLoss).toBeLessThan(initialLoss * 0.5);
    expect(model.stepCount).toBe(160);
  });

  it('generates requested number of characters with valid probability steps', () => {
    const model = new MiniGPTModel(MINI_GPT_DATASETS[1].text, { seed: 7 });
    for (let i = 0; i < 40; i++) {
      model.trainStep(0.35, 24);
    }
    const prompt = 'mar';
    const result = model.generate(prompt, 24, { temperature: 0.7, topP: 0.9, seed: 99 });
    expect(result.text.startsWith(prompt)).toBe(true);
    expect(result.text.length).toBe(prompt.length + 24);
    expect(result.steps).toHaveLength(24);
    expect(result.steps[0].prob).toBeGreaterThan(0);
    expect(result.steps[0].prob).toBeLessThanOrEqual(1);
  });
});
