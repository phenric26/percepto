import { describe, expect, it } from 'vitest';
import { parseProgressImport, serializeProgress } from './useProgress';

describe('progress serialization', () => {
  it('serializes and deduplicates lessons and missions', () => {
    const raw = serializeProgress(
      ['perceptron', 'perceptron', 'mlp'],
      ['mission-and-100', 'mission-and-100'],
    );
    const parsed = parseProgressImport(raw);
    expect(parsed).toEqual({
      completedLessons: ['perceptron', 'mlp'],
      completedMissions: ['mission-and-100'],
    });
  });

  it('rejects malformed or invalid payloads', () => {
    expect(parseProgressImport('not-json')).toBeNull();
    expect(parseProgressImport('[]')).toBeNull();
    expect(parseProgressImport('{"foo": "bar"}')).toBeNull();
  });

  it('accepts partial valid imports and filters invalid entries', () => {
    const parsed = parseProgressImport(
      JSON.stringify({ completedLessons: ['resnet', 123, '', 'resnet'] }),
    );
    expect(parsed).toEqual({
      completedLessons: ['resnet'],
      completedMissions: [],
    });
  });
});
