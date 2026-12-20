import { useEffect, useMemo, useState } from 'react';
import type { Lesson, LessonStep } from '../types/curriculum';
import type { Locale } from './ui';
import type { ModuleStepsOverrideMap } from './module5En';

const moduleCache: Partial<Record<string, ModuleStepsOverrideMap>> = {};

async function loadModuleEn(moduleId: string): Promise<ModuleStepsOverrideMap | null> {
  if (moduleCache[moduleId]) return moduleCache[moduleId]!;
  if (moduleId === 'module-5') {
    const mod = await import('./module5En');
    moduleCache[moduleId] = mod.MODULE_5_EN;
    return mod.MODULE_5_EN;
  }
  if (moduleId === 'module-4') {
    const mod = await import('./module4En');
    moduleCache[moduleId] = mod.MODULE_4_EN;
    return mod.MODULE_4_EN;
  }
  if (moduleId === 'module-3') {
    const mod = await import('./module3En');
    moduleCache[moduleId] = mod.MODULE_3_EN;
    return mod.MODULE_3_EN;
  }
  if (moduleId === 'module-2') {
    const mod = await import('./module2En');
    moduleCache[moduleId] = mod.MODULE_2_EN;
    return mod.MODULE_2_EN;
  }
  if (moduleId === 'module-1') {
    const mod = await import('./module1En');
    moduleCache[moduleId] = mod.MODULE_1_EN;
    return mod.MODULE_1_EN;
  }
  return null;
}

export function useLocalizedLessonSteps(
  lesson: Lesson,
  locale: Locale,
): { steps: LessonStep[]; hasFullEnglish: boolean } {
  const [enMap, setEnMap] = useState<ModuleStepsOverrideMap | null>(
    () => (locale === 'en' ? moduleCache[lesson.moduleId] ?? null : null),
  );

  useEffect(() => {
    let active = true;
    if (locale !== 'en') {
      setEnMap(null);
      return;
    }
    loadModuleEn(lesson.moduleId).then((loaded) => {
      if (active) setEnMap(loaded);
    });
    return () => {
      active = false;
    };
  }, [lesson.moduleId, locale]);

  return useMemo(() => {
    if (locale !== 'en' || !enMap || !enMap[lesson.id]) {
      return { steps: lesson.steps, hasFullEnglish: false };
    }
    const lessonOverrides = enMap[lesson.id];
    const steps = lesson.steps.map((s) => {
      const ov = lessonOverrides[s.id];
      if (!ov) return s;
      return {
        ...s,
        title: ov.title ?? s.title,
        blocks: s.blocks && ov.blocks
          ? {
              ...s.blocks,
              ...ov.blocks,
              guidedExample: ov.blocks.guidedExample
                ? { ...s.blocks.guidedExample, ...ov.blocks.guidedExample }
                : s.blocks.guidedExample,
            }
          : s.blocks,
        mission: s.mission && ov.mission ? { ...s.mission, ...ov.mission } : s.mission,
        prediction: ov.prediction ?? s.prediction,
      };
    });
    return { steps, hasFullEnglish: true };
  }, [lesson, locale, enMap]);
}
