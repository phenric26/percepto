import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Lock,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  CURRICULUM,
  CURRICULUM_VOLUMES,
  getAllLessons,
  getLessonById,
} from '../../data/curriculum';
import { GLOSSARY } from '../../data/glossary';
import { DIRECT_LABS, getLessonInteractionKind } from '../../data/labsCatalog';
import { AppView } from '../../utils/urlState';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLessonText, getModuleText } from '../../i18n/curriculumMetaEn';
import { HeroAttentionSketch, ModuleGlyph } from './HomeEditorialArt';

interface RoadmapViewProps {
  completedIds: string[];
  completedMissionCount: number;
  totalMissions: number;
  dueReviewCount: number;
  lastVisitedLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
  onSelectView: (view: AppView) => void;
  onOpenSearch: () => void;
  onExportProgress: () => string;
  onImportProgress: (rawJson: string) => boolean;
}

type HomeTab = 'modules' | 'labs';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function formatModuleDuration(durations: string[]): string {
  const totalMin = durations.reduce((sum, raw) => {
    const match = raw.match(/(\d+)/);
    return sum + (match ? parseInt(match[1], 10) : 0);
  }, 0);
  if (totalMin <= 0) return '';
  if (totalMin < 60) return `~${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `~${h}h ${m} min` : `~${h}h`;
}

export function RoadmapView({
  completedIds,
  completedMissionCount,
  totalMissions,
  dueReviewCount,
  lastVisitedLessonId,
  onSelectLesson,
  onSelectView,
  onOpenSearch,
  onExportProgress,
  onImportProgress,
}: RoadmapViewProps) {
  const { locale, t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<HomeTab>('modules');
  const [filterQuery, setFilterQuery] = useState('');

  const allLessons = useMemo(() => getAllLessons(), []);
  const availableModules = useMemo(
    () => CURRICULUM.filter((m) => m.status === 'available'),
    [],
  );

  // Determine which lesson to highlight in the "Continue studying" band
  const continueTarget = useMemo(() => {
    if (!lastVisitedLessonId) return null;
    const visited = getLessonById(lastVisitedLessonId);
    if (!visited) return null;
    const visitedDone = completedIds.includes(visited.id);
    if (visitedDone) {
      const idx = allLessons.findIndex((l) => l.id === visited.id);
      if (idx >= 0 && idx < allLessons.length - 1) {
        return { lesson: allLessons[idx + 1], isNext: true };
      }
    }
    return { lesson: visited, isNext: false };
  }, [lastVisitedLessonId, completedIds, allLessons]);

  // Default expanded module: the module of the continue target, or module-1
  const defaultOpenModuleId = continueTarget?.lesson.moduleId ?? CURRICULUM[0]?.id ?? 'module-1';
  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>(() => ({
    [defaultOpenModuleId]: true,
  }));

  const normalizedQuery = filterQuery.trim().toLowerCase();
  const isFiltering = normalizedQuery.length > 0;

  const toggleModule = (moduleId: string) => {
    setOpenModuleIds((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const filteredModules = useMemo(() => {
    if (!isFiltering) return CURRICULUM;
    return CURRICULUM.map((mod) => {
      const modText = getModuleText(mod, locale);
      const modMatches =
        modText.title.toLowerCase().includes(normalizedQuery) ||
        modText.description.toLowerCase().includes(normalizedQuery) ||
        mod.topics.some((topic) => topic.toLowerCase().includes(normalizedQuery));

      if (modMatches) return mod;

      const matchingLessons = mod.lessons.filter((lesson) => {
        const lt = getLessonText(lesson, locale);
        return (
          lt.title.toLowerCase().includes(normalizedQuery) ||
          lt.subtitle.toLowerCase().includes(normalizedQuery) ||
          lesson.number.toLowerCase().includes(normalizedQuery) ||
          lesson.id.toLowerCase().includes(normalizedQuery)
        );
      });

      return { ...mod, lessons: matchingLessons };
    }).filter((mod) => {
      if (mod.status === 'coming-soon') {
        const modText = getModuleText(mod, locale);
        return (
          modText.title.toLowerCase().includes(normalizedQuery) ||
          modText.description.toLowerCase().includes(normalizedQuery) ||
          mod.topics.some((topic) => topic.toLowerCase().includes(normalizedQuery))
        );
      }
      return mod.lessons.length > 0;
    });
  }, [isFiltering, normalizedQuery, locale]);

  const filteredLabs = useMemo(() => {
    if (!isFiltering) return DIRECT_LABS;
    return DIRECT_LABS.filter((lab) => {
      const title = lab.title[locale].toLowerCase();
      const summary = lab.summary[locale].toLowerCase();
      const tag = lab.tag[locale].toLowerCase();
      return (
        title.includes(normalizedQuery) ||
        summary.includes(normalizedQuery) ||
        tag.includes(normalizedQuery) ||
        lab.lessonId.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [isFiltering, normalizedQuery, locale]);

  const handleExport = () => {
    const json = onExportProgress();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'percepto-progresso.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMsg({ tone: 'ok', text: t.exportedOk });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = onImportProgress(text);
      setStatusMsg(
        ok ? { tone: 'ok', text: t.importedOk } : { tone: 'error', text: t.importInvalid },
      );
    } catch {
      setStatusMsg({ tone: 'error', text: t.importReadError });
    } finally {
      e.target.value = '';
    }
  };

  const continueLessonText = continueTarget
    ? getLessonText(continueTarget.lesson, locale)
    : null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 lg:px-14 lg:py-16">
      {/* 1. Editorial Header + Scope Metadata + Quick Search */}
      <header className="mb-10">
        <p className="mb-3 font-mono text-xs text-[#625E57]">{t.homeEyebrow}</p>
        <h1 className="font-display mb-4 max-w-[24ch] text-4xl font-medium leading-[1.08] tracking-tight text-[#1A1918] sm:text-5xl">
          {t.homeHeadline}
        </h1>
        <p className="max-w-[65ch] text-base leading-[1.72] text-[#625E57]">{t.homeLead}</p>

        {/* Scope metadata line */}
        <p className="mt-5 font-mono text-xs text-[#625E57] tabular-nums">
          {t.homeScopeMeta(availableModules.length, allLessons.length, GLOSSARY.length)}
        </p>

        {/* Inline quick filter + ⌘K trigger */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-[#E6E2DA] pb-2.5 focus-within:border-[#1A1918]">
          <Search className="h-4 w-4 shrink-0 text-[#625E57]" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder={t.homeFilterPlaceholder}
            aria-label={t.homeFilterPlaceholder}
            className="min-w-[200px] flex-1 bg-transparent text-sm text-[#1A1918] placeholder-[#625E57]/75 focus:outline-none"
          />
          {isFiltering && (
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#625E57] hover:text-[#1A1918]"
            >
              <X className="h-3.5 w-3.5" />
              {t.homeFilterClear}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSearch}
            className="shrink-0 border border-[#E6E2DA] px-2 py-0.5 font-mono text-[11px] text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
            title={t.searchPlaceholder}
          >
            ⌘K
          </button>
        </div>

        {/* Goal-based quick paths */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] text-[#625E57]">
          <span>{t.quickPathsLabel}</span>
          <button
            type="button"
            onClick={() => onSelectLesson('perceptron')}
            className="border-b border-[#E6E2DA] pb-0.5 text-[#1A1918] hover:border-[#1A1918]"
          >
            {t.quickPathZero}
          </button>
          <button
            type="button"
            onClick={() => onSelectLesson('self-attention')}
            className="border-b border-[#E6E2DA] pb-0.5 text-[#1A1918] hover:border-[#1A1918]"
          >
            {t.quickPathLLMs}
          </button>
          <button
            type="button"
            onClick={() => onSelectView('interviews')}
            className="border-b border-[#E6E2DA] pb-0.5 text-[#1A1918] hover:border-[#1A1918]"
          >
            {t.quickPathInterview}
          </button>
        </div>
      </header>

      {/* 2. Open Editorial Band: Continue Studying + Minimalist SVG */}
      <section className="mb-12 flex flex-col items-start justify-between gap-8 border-y border-[#E6E2DA] py-8 sm:flex-row sm:items-center">
        <div className="max-w-[52ch] space-y-2.5">
          {continueTarget && continueLessonText ? (
            <>
              <div className="font-mono text-[11px] text-[#625E57]">
                {t.continueEyebrow} ·{' '}
                <span className="text-[#1A1918] tabular-nums">
                  {continueTarget.lesson.number}
                </span>
              </div>
              <h2 className="font-display text-2xl font-medium leading-snug tracking-tight text-[#1A1918]">
                {continueLessonText.title}
              </h2>
              <p className="text-sm leading-[1.68] text-[#625E57]">
                {continueLessonText.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1.5">
                <button
                  onClick={() => onSelectLesson(continueTarget.lesson.id)}
                  className="inline-flex items-center gap-1.5 border-b border-[#1A1918] pb-0.5 text-sm font-medium text-[#1A1918] transition-opacity hover:opacity-75"
                >
                  {continueTarget.isNext ? t.continueNextCta : t.continueResumeCta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
                  {completedIds.length}/{allLessons.length} {t.lessonsCompleted}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="font-mono text-[11px] text-[#625E57]">{t.startEyebrow}</div>
              <h2 className="font-display text-2xl font-medium leading-snug tracking-tight text-[#1A1918]">
                {t.startTitle}
              </h2>
              <p className="text-sm leading-[1.68] text-[#625E57]">{t.startDesc}</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1.5">
                <button
                  onClick={() => onSelectLesson('perceptron')}
                  className="inline-flex items-center gap-1.5 border-b border-[#1A1918] pb-0.5 text-sm font-medium text-[#1A1918] transition-opacity hover:opacity-75"
                >
                  {t.startBeginnerCta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs text-[#625E57]">{t.startSkipLabel}</span>
                <button
                  onClick={() => onSelectLesson('self-attention')}
                  className="border-b border-[#E6E2DA] pb-0.5 font-mono text-xs text-[#1A1918] hover:border-[#1A1918]"
                >
                  Self-Attention (4.1)
                </button>
                <button
                  onClick={() => onSelectLesson('mini-gpt')}
                  className="border-b border-[#E6E2DA] pb-0.5 font-mono text-xs text-[#1A1918] hover:border-[#1A1918]"
                >
                  Mini-GPT (5.8)
                </button>
              </div>
            </>
          )}
        </div>

        <div className="hidden shrink-0 sm:block">
          <HeroAttentionSketch />
        </div>
      </section>

      {/* 3. Tabs: [ Trilha por Módulos ] vs. [ Laboratórios Diretos ] + Secondary Study Links */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E2DA]">
        <div className="flex items-center gap-6" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'modules'}
            onClick={() => setActiveTab('modules')}
            className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${
              activeTab === 'modules'
                ? 'border-[#1A1918] text-[#1A1918]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {t.tabModules}
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'labs'}
            onClick={() => setActiveTab('labs')}
            className={`-mb-px inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-medium transition-colors ${
              activeTab === 'labs'
                ? 'border-[#1A1918] text-[#1A1918]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {t.tabLabs}
            <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
              {DIRECT_LABS.length}
            </span>
          </button>
        </div>

        {/* Discreet links to Spaced Review & Technical Interviews */}
        <div className="flex flex-wrap items-center gap-5 pb-3 font-mono text-[11px] text-[#625E57]">
          <button
            onClick={() => onSelectView('review')}
            className="hover:text-[#1A1918]"
          >
            {t.spacedReview}
            {dueReviewCount > 0 && (
              <span className="ml-1 text-[#B84A27] tabular-nums">
                ({dueReviewCount})
              </span>
            )}
          </button>
          <button
            onClick={() => onSelectView('interviews')}
            className="hover:text-[#1A1918]"
          >
            {t.technicalInterviews}
          </button>
        </div>
      </div>

      {/* 4A. Modules Tab (Grouped by Volumes I, II, III + Collapsible Accordions) */}
      {activeTab === 'modules' ? (
        <div className="space-y-12">
          {filteredModules.length === 0 ? (
            <p className="py-10 text-sm text-[#625E57]">{t.homeNoMatches}</p>
          ) : (
            CURRICULUM_VOLUMES.map((vol) => {
              const volModules = filteredModules.filter((m) => (m.volume ?? 1) === vol.id);
              if (volModules.length === 0) return null;

              return (
                <div key={vol.id}>
                  <div className="mb-2 border-b border-[#1A1918]/20 pb-3">
                    <h2 className="font-display text-lg font-medium tracking-tight text-[#1A1918]">
                      {vol.title[locale]}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#625E57]">{vol.subtitle[locale]}</p>
                  </div>

                  <div className="divide-y divide-[#E6E2DA] border-b border-[#E6E2DA]">
                    {volModules.map((mod) => {
                      const isAvailable = mod.status === 'available';
                      const modText = getModuleText(mod, locale);
                      const totalInMod = mod.lessons.length;
                      const doneInMod = mod.lessons.filter((l) => completedIds.includes(l.id)).length;
                      const pct = totalInMod > 0 ? Math.round((doneInMod / totalInMod) * 100) : 0;
                      const modDuration = formatModuleDuration(mod.lessons.map((l) => l.duration));
                      const isExpanded = isFiltering || Boolean(openModuleIds[mod.id]);

                      return (
                        <section key={mod.id} className={`py-7 ${isAvailable ? '' : 'opacity-75'}`}>
                          <button
                            type="button"
                            onClick={() => isAvailable && toggleModule(mod.id)}
                            aria-expanded={isAvailable ? isExpanded : undefined}
                            className={`group flex w-full items-start gap-4 text-left ${
                              isAvailable ? 'cursor-pointer' : 'cursor-default'
                            }`}
                          >
                            <ModuleGlyph moduleNumber={mod.number} />

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div className="flex items-baseline gap-3">
                                  <span className="font-mono text-xs text-[#625E57] tabular-nums">
                                    {pad2(mod.number)}
                                  </span>
                                  <h3 className="font-display text-2xl font-medium tracking-tight text-[#1A1918] group-hover:underline group-hover:decoration-[#1A1918]/30 group-hover:underline-offset-4 sm:text-[26px]">
                                    {modText.title}
                                  </h3>
                                </div>

                                <div className="flex shrink-0 items-center gap-3">
                                  {isAvailable ? (
                                    <>
                                      <span className="font-mono text-xs text-[#625E57] tabular-nums">
                                        {doneInMod}/{totalInMod} · {t.lessonsCount(totalInMod)}
                                        {modDuration ? ` · ${modDuration}` : ''}
                                      </span>
                                      {isExpanded ? (
                                        <ChevronDown className="h-4 w-4 text-[#625E57]" />
                                      ) : (
                                        <ChevronRight className="h-4 w-4 text-[#625E57]" />
                                      )}
                                    </>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#625E57]">
                                      <Lock className="h-3 w-3" />
                                      {t.inDevelopment}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <p className="mt-1.5 max-w-[65ch] text-sm leading-[1.68] text-[#625E57]">
                                {modText.description}
                              </p>

                              {/* Fine module progress bar OR upcoming topics preview */}
                              {isAvailable ? (
                                <div className="mt-3.5 h-[2px] w-full max-w-xs bg-[#E6E2DA]">
                                  <div
                                    className="h-full bg-[#1A1918] transition-[width] duration-300"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              ) : (
                                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[#625E57]">
                                  {mod.topics.map((topic) => (
                                    <span key={topic}>· {topic}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </button>

                          {/* Collapsible Numbered Sub-list (01, 02, 03...) */}
                          {isAvailable && isExpanded && (
                            <div className="mt-6 divide-y divide-[#E6E2DA] border-t border-[#E6E2DA] sm:pl-15">
                              {mod.lessons.map((lesson, idx) => {
                                const done = completedIds.includes(lesson.id);
                                const isLastVisited = lastVisitedLessonId === lesson.id;
                                const lessonText = getLessonText(lesson, locale);
                                const interactionKind = getLessonInteractionKind(lesson, locale);

                                return (
                                  <button
                                    key={lesson.id}
                                    onClick={() => onSelectLesson(lesson.id)}
                                    className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[#F3EFE8]/70 sm:px-2"
                                  >
                                    <div className="flex items-baseline gap-4">
                                      <span className="w-7 shrink-0 font-mono text-xs text-[#625E57] tabular-nums">
                                        {pad2(idx + 1)}
                                      </span>
                                      <div>
                                        <h4 className="text-[15px] font-medium text-[#1A1918] group-hover:underline group-hover:decoration-[#1A1918]/30 group-hover:underline-offset-4">
                                          {lessonText.title}
                                          {isLastVisited && !done && (
                                            <span className="ml-2 font-mono text-[11px] font-normal text-[#B84A27]">
                                              · {t.continueEyebrow.toLowerCase()}
                                            </span>
                                          )}
                                        </h4>
                                        <p className="mt-0.5 text-sm text-[#625E57]">
                                          {lessonText.subtitle}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-3">
                                      <span className="hidden font-mono text-[11px] text-[#625E57] tabular-nums sm:inline">
                                        {interactionKind} · {lesson.duration}
                                      </span>
                                      {done ? (
                                        <span
                                          className="inline-flex h-5 w-5 items-center justify-center text-[#1A1918]"
                                          aria-label={t.completedBadge}
                                          title={t.completedBadge}
                                        >
                                          <Check className="h-3.5 w-3.5" />
                                        </span>
                                      ) : (
                                        <ChevronRight className="h-4 w-4 text-[#625E57] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1A1918]" />
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </section>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* 4B. Direct Labs Tab */
        <div>
          <p className="mb-6 max-w-[65ch] text-sm leading-[1.68] text-[#625E57]">
            {t.labsIntro}
          </p>

          {filteredLabs.length === 0 ? (
            <p className="py-10 text-sm text-[#625E57]">{t.homeNoMatches}</p>
          ) : (
            <div className="divide-y divide-[#E6E2DA] border-y border-[#E6E2DA]">
              {filteredLabs.map((lab, idx) => {
                const done = completedIds.includes(lab.lessonId);
                return (
                  <button
                    key={lab.lessonId}
                    onClick={() => onSelectLesson(lab.lessonId)}
                    className="group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#F3EFE8]/70 sm:px-2"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="w-7 shrink-0 font-mono text-xs text-[#625E57] tabular-nums">
                        {pad2(idx + 1)}
                      </span>
                      <div>
                        <div className="mb-0.5 font-mono text-[11px] text-[#625E57]">
                          {t.moduleWord} {pad2(lab.moduleNumber)} · {lab.tag[locale]} ·{' '}
                          {lab.duration}
                        </div>
                        <h3 className="text-[15px] font-medium text-[#1A1918] group-hover:underline group-hover:decoration-[#1A1918]/30 group-hover:underline-offset-4">
                          {lab.title[locale]}
                        </h3>
                        <p className="mt-0.5 max-w-[60ch] text-sm text-[#625E57]">
                          {lab.summary[locale]}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {done && <Check className="h-3.5 w-3.5 text-[#1A1918]" />}
                      <span className="hidden font-mono text-[11px] text-[#1A1918] sm:inline">
                        {t.openLabCta}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#625E57] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1A1918]" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Footer progress & backup controls */}
      <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#625E57]">
        <div className="flex flex-wrap items-center gap-6">
          <span>
            <strong className="font-mono font-medium text-[#1A1918] tabular-nums">
              {completedIds.length}/{allLessons.length}
            </strong>{' '}
            {t.lessonsCompleted}
          </span>
          <span>
            <strong className="font-mono font-medium text-[#1A1918] tabular-nums">
              {completedMissionCount}/{totalMissions}
            </strong>{' '}
            {t.verifiedMissions.toLowerCase()}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            <Download className="h-3.5 w-3.5" />
            {t.exportJson}
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            <Upload className="h-3.5 w-3.5" />
            {t.importJson}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </footer>

      {statusMsg && (
        <p
          className={`mt-2.5 text-xs ${
            statusMsg.tone === 'ok' ? 'text-[#1A1918]' : 'text-[#B84A27]'
          }`}
        >
          {statusMsg.text}
        </p>
      )}
    </div>
  );
}
