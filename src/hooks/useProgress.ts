import { useCallback, useEffect, useState } from 'react';

export const LESSONS_STORAGE_KEY = 'dl-visual-completed-lessons-v1';
export const MISSIONS_STORAGE_KEY = 'dl-visual-completed-missions-v1';

export interface ProgressSnapshot {
  version: 1;
  exportedAt: string;
  completedLessons: string[];
  completedMissions: string[];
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

export function serializeProgress(
  completedLessons: string[],
  completedMissions: string[],
): string {
  const snapshot: ProgressSnapshot = {
    version: 1,
    exportedAt: new Date().toISOString(),
    completedLessons: dedupeStrings(completedLessons),
    completedMissions: dedupeStrings(completedMissions),
  };
  return JSON.stringify(snapshot, null, 2);
}

export function parseProgressImport(
  rawJson: string,
): { completedLessons: string[]; completedMissions: string[] } | null {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (!Array.isArray(parsed.completedLessons) && !Array.isArray(parsed.completedMissions)) {
      return null;
    }
    return {
      completedLessons: dedupeStrings(parsed.completedLessons),
      completedMissions: dedupeStrings(parsed.completedMissions),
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
    () => serializeProgress(completedIds, completedMissionIds),
    [completedIds, completedMissionIds],
  );

  const importProgress = useCallback((rawJson: string): boolean => {
    const parsed = parseProgressImport(rawJson);
    if (!parsed) return false;
    setCompletedIds((prev) => dedupeStrings([...prev, ...parsed.completedLessons]));
    setCompletedMissionIds((prev) => dedupeStrings([...prev, ...parsed.completedMissions]));
    return true;
  }, []);

  const resetProgress = useCallback(() => {
    setCompletedIds([]);
    setCompletedMissionIds([]);
  }, []);

  return {
    completedIds,
    completedMissionIds,
    markCompleted,
    markMissionCompleted,
    isCompleted,
    isMissionCompleted,
    exportProgress,
    importProgress,
    resetProgress,
  };
}
