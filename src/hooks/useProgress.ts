import { useCallback, useEffect, useState } from 'react';
import {
  ReviewProgressMap,
  ReviewRating,
  reviewCard,
} from '../utils/spacedRepetition';

export const LESSONS_STORAGE_KEY = 'dl-visual-completed-lessons-v1';
export const MISSIONS_STORAGE_KEY = 'dl-visual-completed-missions-v1';
export const REVIEW_STORAGE_KEY = 'dl-visual-review-v1';

export interface ProgressSnapshot {
  version: 1;
  exportedAt: string;
  completedLessons: string[];
  completedMissions: string[];
  reviewMap?: ReviewProgressMap;
}

function dedupeStrings(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (typeof item === 'string' && item.trim().length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function readStoredList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? dedupeStrings(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function readStoredReviewMap(): ReviewProgressMap {
  try {
    const raw = localStorage.getItem(REVIEW_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as ReviewProgressMap)
      : {};
  } catch {
    return {};
  }
}

export function serializeProgress(
  completedLessons: string[],
  completedMissions: string[],
  reviewMap?: ReviewProgressMap,
): string {
  const snapshot: ProgressSnapshot = {
    version: 1,
    exportedAt: new Date().toISOString(),
    completedLessons: dedupeStrings(completedLessons),
    completedMissions: dedupeStrings(completedMissions),
    ...(reviewMap && Object.keys(reviewMap).length > 0 ? { reviewMap } : {}),
  };
  return JSON.stringify(snapshot, null, 2);
}

export function parseProgressImport(
  rawJson: string,
): {
  completedLessons: string[];
  completedMissions: string[];
  reviewMap?: ReviewProgressMap;
} | null {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (!Array.isArray(parsed.completedLessons) && !Array.isArray(parsed.completedMissions)) {
      return null;
    }
    const reviewMap =
      parsed.reviewMap && typeof parsed.reviewMap === 'object' && !Array.isArray(parsed.reviewMap)
        ? (parsed.reviewMap as ReviewProgressMap)
        : undefined;
    return {
      completedLessons: dedupeStrings(parsed.completedLessons),
      completedMissions: dedupeStrings(parsed.completedMissions),
      ...(reviewMap ? { reviewMap } : {}),
    };
  } catch {
    return null;
  }
}

export function useProgress() {
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    readStoredList(LESSONS_STORAGE_KEY),
  );
  const [completedMissionIds, setCompletedMissionIds] = useState<string[]>(() =>
    readStoredList(MISSIONS_STORAGE_KEY),
  );
  const [reviewMap, setReviewMap] = useState<ReviewProgressMap>(() => readStoredReviewMap());

  useEffect(() => {
    try {
      localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(completedMissionIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedMissionIds]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviewMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviewMap]);

  const rateReviewCard = useCallback((cardId: string, rating: ReviewRating) => {
    setReviewMap((prev) => ({
      ...prev,
      [cardId]: reviewCard(prev[cardId], rating),
    }));
  }, []);

  const markCompleted = useCallback((lessonId: string) => {
    setCompletedIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  }, []);

  const markMissionCompleted = useCallback((missionId: string) => {
    setCompletedMissionIds((prev) => (prev.includes(missionId) ? prev : [...prev, missionId]));
  }, []);

  const isCompleted = useCallback(
    (lessonId: string) => completedIds.includes(lessonId),
    [completedIds],
  );

  const isMissionCompleted = useCallback(
    (missionId: string) => completedMissionIds.includes(missionId),
    [completedMissionIds],
  );

  const exportProgress = useCallback(
    () => serializeProgress(completedIds, completedMissionIds, reviewMap),
    [completedIds, completedMissionIds, reviewMap],
  );

  const importProgress = useCallback((rawJson: string): boolean => {
    const parsed = parseProgressImport(rawJson);
    if (!parsed) return false;
    setCompletedIds((prev) => dedupeStrings([...prev, ...parsed.completedLessons]));
    setCompletedMissionIds((prev) => dedupeStrings([...prev, ...parsed.completedMissions]));
    if (parsed.reviewMap) {
      setReviewMap((prev) => ({ ...prev, ...parsed.reviewMap }));
    }
    return true;
  }, []);

  const resetProgress = useCallback(() => {
    setCompletedIds([]);
    setCompletedMissionIds([]);
    setReviewMap({});
  }, []);

  return {
    completedIds,
    completedMissionIds,
    reviewMap,
    markCompleted,
    markMissionCompleted,
    rateReviewCard,
    isCompleted,
    isMissionCompleted,
    exportProgress,
    importProgress,
    resetProgress,
  };
}
