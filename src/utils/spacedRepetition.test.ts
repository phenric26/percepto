import { describe, expect, it } from 'vitest';
import {
  EBBINGHAUS_INTERVALS_DAYS,
  getDueCardIds,
  isCardDue,
  reviewCard,
} from './spacedRepetition';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('spacedRepetition (Ebbinghaus)', () => {
  it('progresses through 3d -> 7d -> 14d -> 30d on consecutive good ratings', () => {
    const t0 = 1_700_000_000_000;
    const s1 = reviewCard(undefined, 'good', t0);
    expect(s1.stage).toBe(1);
    expect(s1.dueAt - t0).toBe(EBBINGHAUS_INTERVALS_DAYS[1] * DAY_MS);

    const s2 = reviewCard(s1, 'good', t0);
    expect(s2.stage).toBe(2);
    expect(s2.dueAt - t0).toBe(7 * DAY_MS);

    const s3 = reviewCard(s2, 'good', t0);
    expect(s3.stage).toBe(3);
    expect(s3.dueAt - t0).toBe(14 * DAY_MS);

    const s4 = reviewCard(s3, 'good', t0);
    expect(s4.stage).toBe(4);
    expect(s4.dueAt - t0).toBe(30 * DAY_MS);

    const s5 = reviewCard(s4, 'good', t0);
    expect(s5.stage).toBe(4);
    expect(s5.reps).toBe(5);
  });

  it('resets stage to 0 (+1 day) on again and keeps stage on hard', () => {
    const t0 = 1_700_000_000_000;
    const s1 = reviewCard(undefined, 'good', t0);
    const s2 = reviewCard(s1, 'good', t0);
    expect(s2.stage).toBe(2);

    const hard = reviewCard(s2, 'hard', t0);
    expect(hard.stage).toBe(2);
    expect(hard.dueAt - t0).toBe(7 * DAY_MS);

    const again = reviewCard(hard, 'again', t0);
    expect(again.stage).toBe(0);
    expect(again.dueAt - t0).toBe(1 * DAY_MS);
  });

  it('computes due cards correctly for unseen, future, and expired states', () => {
    const t0 = 1_700_000_000_000;
    const progress = {
      a: reviewCard(undefined, 'good', t0), // due at t0 + 3d
      b: reviewCard(undefined, 'again', t0), // due at t0 + 1d
    };
    expect(isCardDue(undefined, t0)).toBe(true);
    expect(getDueCardIds(['a', 'b', 'c'], progress, t0)).toEqual(['c']);
    expect(getDueCardIds(['a', 'b', 'c'], progress, t0 + 2 * DAY_MS)).toEqual(['b', 'c']);
    expect(getDueCardIds(['a', 'b', 'c'], progress, t0 + 4 * DAY_MS)).toEqual(['a', 'b', 'c']);
  });
});
