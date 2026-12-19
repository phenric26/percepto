export type ReviewRating = 'again' | 'hard' | 'good';

export interface ReviewCardState {
  /** 0..4 index into EBBINGHAUS_INTERVALS_DAYS */
  stage: number;
  /** Next review timestamp in milliseconds */
  dueAt: number;
  /** Total reviews completed */
  reps: number;
  /** Last review timestamp in milliseconds */
  lastReviewedAt: number;
}

export type ReviewProgressMap = Record<string, ReviewCardState>;

export const EBBINGHAUS_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export function getNextIntervalDays(
  current: ReviewCardState | undefined,
  rating: ReviewRating,
): number {
  const stage = current?.stage ?? 0;
  if (rating === 'again') return EBBINGHAUS_INTERVALS_DAYS[0];
  if (rating === 'hard') return Math.max(2, EBBINGHAUS_INTERVALS_DAYS[stage]);
  const nextStage = Math.min(EBBINGHAUS_INTERVALS_DAYS.length - 1, current ? stage + 1 : 1);
  return EBBINGHAUS_INTERVALS_DAYS[nextStage];
}

export function reviewCard(
  current: ReviewCardState | undefined,
  rating: ReviewRating,
  nowMs: number = Date.now(),
): ReviewCardState {
  const prevStage = current?.stage ?? 0;
  const prevReps = current?.reps ?? 0;

  let nextStage: number;
  if (rating === 'again') {
    nextStage = 0;
  } else if (rating === 'hard') {
    nextStage = prevStage;
  } else {
    nextStage = Math.min(EBBINGHAUS_INTERVALS_DAYS.length - 1, current ? prevStage + 1 : 1);
  }

  const days = getNextIntervalDays(current, rating);
  return {
    stage: nextStage,
    dueAt: nowMs + days * DAY_MS,
    reps: prevReps + 1,
    lastReviewedAt: nowMs,
  };
}

export function isCardDue(
  state: ReviewCardState | undefined,
  nowMs: number = Date.now(),
): boolean {
  if (!state) return true;
  return state.dueAt <= nowMs;
}

export function getDueCardIds(
  cardIds: string[],
  progressMap: ReviewProgressMap,
  nowMs: number = Date.now(),
): string[] {
  return cardIds.filter((id) => isCardDue(progressMap[id], nowMs));
}
