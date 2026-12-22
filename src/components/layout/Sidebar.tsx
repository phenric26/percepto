import { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Layers,
  Lock,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CURRICULUM, CURRICULUM_VOLUMES, getAllLessons } from '../../data/curriculum';
import { AppView } from '../../utils/urlState';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLessonText, getModuleText } from '../../i18n/curriculumMetaEn';

interface SidebarProps {
  activeLessonId: string | null;
  activeView: AppView;
  dueReviewCount: number;
  completedIds: string[];
  completedMissionCount: number;
  totalMissions: number;
  onSelectHome: () => void;
  onSelectView: (view: AppView) => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenSearch: () => void;
  onResetProgress: () => void;
}

export function Sidebar({
  activeLessonId,
  activeView,
  dueReviewCount,
  completedIds,
  completedMissionCount,
  totalMissions,
  onSelectHome,
  onSelectView,
  onSelectLesson,
  onOpenSearch,
  onResetProgress,
}: SidebarProps) {
  const { locale, setLocale, t } = useLanguage();
  const totalLessons = getAllLessons().length;
  const pct = totalLessons > 0 ? Math.round((completedIds.length / totalLessons) * 100) : 0;

  const activeModuleId =
    CURRICULUM.find((m) => m.lessons.some((l) => l.id === activeLessonId))?.id ?? 'module-1';
  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => ({
    [activeModuleId]: true,
  }));

  useEffect(() => {
    if (activeLessonId) {
      const modId = CURRICULUM.find((m) => m.lessons.some((l) => l.id === activeLessonId))?.id;
      if (modId) {
        setOpenModules((prev) => (prev[modId] ? prev : { ...prev, [modId]: true }));
      }
    }
  }, [activeLessonId]);

  const toggleModule = (modId: string) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  return (
    <aside className="flex h-full w-68 shrink-0 flex-col border-r border-[#E6E2DA] bg-[#F3EFE8]">
      {/* Brand + PT/EN Toggle */}
      <div className="flex items-start justify-between gap-2 border-b border-[#E6E2DA] px-5 py-5">
        <button
          onClick={onSelectHome}
          className="text-left transition-opacity hover:opacity-75"
        >
          <div className="font-display text-xl font-medium tracking-tight text-[#1A1918]">
            Percepto
          </div>
          <div className="mt-0.5 text-xs text-[#625E57]">{t.brandSubtitle}</div>
        </button>
        <div
          className="mt-0.5 inline-flex shrink-0 border border-[#E6E2DA] bg-[#FBF9F5] font-mono text-[10.5px]"
          role="group"
          aria-label="Language toggle"
        >
          <button
            onClick={() => setLocale('pt')}
            className={`px-1.5 py-0.5 transition-colors ${
              locale === 'pt'
                ? 'bg-[#1A1918] font-medium text-[#FBF9F5]'
                : 'text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            PT
          </button>
          <button
            onClick={() => setLocale('en')}
            className={`px-1.5 py-0.5 transition-colors ${
              locale === 'en'
                ? 'bg-[#1A1918] font-medium text-[#FBF9F5]'
                : 'text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="border-b border-[#E6E2DA] px-5 py-3.5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-[#625E57]">{t.progress}</span>
          <span className="font-mono text-[11px] text-[#1A1918] tabular-nums">
            {completedIds.length}/{totalLessons} ({pct}%)
          </span>
        </div>
        <div className="h-[2px] w-full overflow-hidden bg-[#E6E2DA]">
          <div
            className="h-full bg-[#1A1918] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        {totalMissions > 0 && (
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#625E57]">
            <span>{t.verifiedMissions}</span>
            <span className="font-mono text-[#1A1918] tabular-nums">
              {completedMissionCount}/{totalMissions}
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <button
          onClick={onOpenSearch}
          className="mb-2 flex w-full items-center justify-between border-b border-[#E6E2DA] px-3 py-2 text-xs text-[#625E57] transition-colors hover:text-[#1A1918]"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            {t.searchPlaceholder}
          </span>
          <kbd className="font-mono text-[10px] text-[#625E57]">Ctrl K</kbd>
        </button>

        <button
          onClick={onSelectHome}
          className={`mb-1 flex w-full items-center gap-2 px-3 py-2 text-xs font-medium transition-colors ${
            activeLessonId === null && activeView === 'home'
              ? 'border-l-2 border-[#1A1918] text-[#1A1918]'
              : 'border-l-2 border-transparent text-[#625E57] hover:text-[#1A1918]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          {t.curriculumIndex}
        </button>

        <button
          onClick={() => onSelectView('review')}
          className={`mb-1 flex w-full items-center justify-between px-3 py-1.5 text-xs transition-colors ${
            activeLessonId === null && activeView === 'review'
              ? 'border-l-2 border-[#1A1918] font-medium text-[#1A1918]'
              : 'border-l-2 border-transparent text-[#625E57] hover:text-[#1A1918]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Layers className="h-3.5 w-3.5" />
            {t.spacedReview}
          </span>
          {dueReviewCount > 0 && (
            <span className="font-mono text-[10px] text-[#B84A27] tabular-nums">
              {dueReviewCount}
            </span>
          )}
        </button>

        <button
          onClick={() => onSelectView('interviews')}
          className={`mb-5 flex w-full items-center gap-2 px-3 py-1.5 text-xs transition-colors ${
            activeLessonId === null && activeView === 'interviews'
              ? 'border-l-2 border-[#1A1918] font-medium text-[#1A1918]'
              : 'border-l-2 border-transparent text-[#625E57] hover:text-[#1A1918]'
          }`}
        >
          <Briefcase className="h-3.5 w-3.5" />
          {t.technicalInterviews}
        </button>

        <div className="space-y-4">
          {CURRICULUM_VOLUMES.map((vol) => {
            const volModules = CURRICULUM.filter((m) => (m.volume ?? 1) === vol.id);
            if (volModules.length === 0) return null;
            return (
              <div key={vol.id} className="space-y-1.5">
                <div className="px-3 font-mono text-[10px] text-[#625E57]">
                  Vol. {vol.roman}
                </div>
                {volModules.map((mod) => {
                  const modText = getModuleText(mod, locale);
                  const isAvailable = mod.status === 'available';
                  const isOpen = Boolean(openModules[mod.id]);
                  const doneCount = mod.lessons.filter((l) => completedIds.includes(l.id)).length;
                  const modNum = String(mod.number).padStart(2, '0');

                  return (
                    <div key={mod.id} className="border-b border-[#E6E2DA]/70 pb-1.5 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => isAvailable && toggleModule(mod.id)}
                        aria-expanded={isAvailable ? isOpen : undefined}
                        className={`flex w-full items-start justify-between gap-2 px-3 py-1.5 text-left transition-colors ${
                          isAvailable ? 'hover:text-[#1A1918]' : 'cursor-default opacity-60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-medium text-[#1A1918] tabular-nums">
                            <span>{modNum}</span>
                            {isAvailable ? (
                              <span className="font-normal text-[#625E57]">
                                · {doneCount}/{mod.lessons.length}
                              </span>
                            ) : (
                              <span className="font-normal text-[#625E57]">· {t.comingSoon}</span>
                            )}
                          </div>
                          <div className="truncate text-xs text-[#625E57]">{modText.title}</div>
                        </div>
                        <span className="mt-0.5 shrink-0 text-[#625E57]">
                          {!isAvailable ? (
                            <Lock className="h-3 w-3 opacity-60" />
                          ) : isOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>

                      {isAvailable && isOpen && (
                        <ul className="mt-1 space-y-0.5">
                          {mod.lessons.map((lesson) => {
                            const isActive = activeLessonId === lesson.id;
                            const done = completedIds.includes(lesson.id);
                            const lessonText = getLessonText(lesson, locale);
                            return (
                              <li key={lesson.id}>
                                <button
                                  onClick={() => onSelectLesson(lesson.id)}
                                  className={`group flex w-full items-start gap-2.5 border-l-2 px-3 py-1.5 text-left text-xs transition-colors ${
                                    isActive
                                      ? 'border-[#1A1918] bg-[#FBF9F5]/80 font-medium text-[#1A1918]'
                                      : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
                                  }`}
                                >
                                  <span className="mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                                    {done ? (
                                      <Check className="h-3 w-3 stroke-[2.5] text-[#1A1918]" />
                                    ) : (
                                      <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                          isActive ? 'bg-[#1A1918]' : 'bg-[#C9C3B8]'
                                        }`}
                                      />
                                    )}
                                  </span>
                                  <span className="leading-snug">
                                    <span className="mr-1.5 font-mono text-[11px] tabular-nums opacity-70">
                                      {lesson.number}
                                    </span>
                                    {lessonText.title}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-[#E6E2DA] px-4 py-3 space-y-1.5">
        <a
          href="https://github.com/phenric26/percepto"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 py-1.5 font-mono text-[11px] text-[#625E57] transition-colors hover:text-[#1A1918]"
          aria-label="GitHub repository"
        >
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 fill-current"
            aria-hidden="true"
          >
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
          github.com/phenric26/percepto
        </a>

        {(completedIds.length > 0 || completedMissionCount > 0) && (
          <button
            onClick={onResetProgress}
            className="flex w-full items-center justify-center gap-1.5 border-t border-[#E6E2DA] pt-2 pb-0.5 text-xs text-[#625E57] transition-colors hover:text-[#1A1918]"
          >
            <RotateCcw className="h-3 w-3" />
            {t.resetProgress}
          </button>
        )}
      </div>
    </aside>
  );
}
