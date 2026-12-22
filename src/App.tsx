import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { CURRICULUM, getAllLessons, getLessonById } from './data/curriculum';
import { GLOSSARY } from './data/glossary';
import { useProgress } from './hooks/useProgress';
import { Sidebar } from './components/layout/Sidebar';
import { CommandPalette } from './components/layout/CommandPalette';
import { RoadmapView } from './components/home/RoadmapView';
import { LessonPlayer } from './components/lesson/LessonPlayer';
import { AppView, readWindowUrlState, writeWindowUrlState } from './utils/urlState';
import { getDueCardIds } from './utils/spacedRepetition';
import { useLanguage } from './i18n/LanguageContext';

const SpacedReviewView = lazy(() =>
  import('./components/study/SpacedReviewView').then((m) => ({ default: m.SpacedReviewView })),
);
const InterviewPrepView = lazy(() =>
  import('./components/study/InterviewPrepView').then((m) => ({ default: m.InterviewPrepView })),
);

export function App() {
  const { locale, toggleLocale } = useLanguage();
  const initialUrl = useMemo(() => {
    const parsed = readWindowUrlState();
    const exists = parsed.lessonId ? Boolean(getLessonById(parsed.lessonId)) : false;
    return {
      lessonId: exists ? parsed.lessonId : null,
      stepIndex: exists ? parsed.stepIndex : 0,
      present: parsed.present,
      view: (!exists && parsed.view) ? parsed.view : ('home' as AppView),
    };
  }, []);

  const [activeLessonId, setActiveLessonId] = useState<string | null>(initialUrl.lessonId);
  const [activeView, setActiveView] = useState<AppView>(initialUrl.view);
  const [stepIndex, setStepIndex] = useState<number>(initialUrl.stepIndex);
  const [presentationMode, setPresentationMode] = useState<boolean>(initialUrl.present);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeLessonId, activeView, stepIndex]);

  const {
    completedIds,
    completedMissionIds,
    reviewMap,
    lastVisitedLessonId,
    markCompleted,
    markMissionCompleted,
    rateReviewCard,
    recordLessonVisit,
    isCompleted,
    exportProgress,
    importProgress,
    resetProgress,
  } = useProgress();

  useEffect(() => {
    if (activeLessonId) {
      recordLessonVisit(activeLessonId);
    }
  }, [activeLessonId, recordLessonVisit]);

  const dueReviewCount = useMemo(
    () =>
      getDueCardIds(
        GLOSSARY.map((g) => g.term),
        reviewMap,
      ).length,
    [reviewMap],
  );

  const allLessons = useMemo(() => getAllLessons(), []);
  const totalMissions = useMemo(
    () =>
      allLessons.reduce(
        (sum, lesson) => sum + lesson.steps.filter((s) => Boolean(s.mission)).length,
        0,
      ),
    [allLessons],
  );
  const activeLesson = activeLessonId ? getLessonById(activeLessonId) ?? null : null;
  const activeModule = activeLesson
    ? CURRICULUM.find((m) => m.id === activeLesson.moduleId) ?? null
    : null;
  const currentIdx = activeLesson ? allLessons.findIndex((l) => l.id === activeLesson.id) : -1;
  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;

  useEffect(() => {
    const handlePopState = () => {
      const parsed = readWindowUrlState();
      const exists = parsed.lessonId ? Boolean(getLessonById(parsed.lessonId)) : false;
      setActiveLessonId(exists ? parsed.lessonId : null);
      setActiveView(!exists && parsed.view ? parsed.view : 'home');
      setStepIndex(exists ? parsed.stepIndex : 0);
      setPresentationMode(parsed.present);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleSelectLesson = (id: string) => {
    setActiveLessonId(id);
    setActiveView('home');
    setStepIndex(0);
    setMobileMenuOpen(false);
    writeWindowUrlState({ lessonId: id, stepIndex: 0, present: presentationMode }, 'push');
  };

  const handleSelectHome = () => {
    setActiveLessonId(null);
    setActiveView('home');
    setStepIndex(0);
    setPresentationMode(false);
    setMobileMenuOpen(false);
    writeWindowUrlState({ lessonId: null, stepIndex: 0, present: false, view: 'home' }, 'push');
  };

  const handleSelectView = (view: AppView) => {
    setActiveLessonId(null);
    setActiveView(view);
    setStepIndex(0);
    setPresentationMode(false);
    setMobileMenuOpen(false);
    writeWindowUrlState({ lessonId: null, stepIndex: 0, present: false, view }, 'push');
  };

  const handleStepChange = (nextStep: number) => {
    setStepIndex(nextStep);
    writeWindowUrlState(
      { lessonId: activeLessonId, stepIndex: nextStep, present: presentationMode },
      'replace',
    );
  };

  const handleTogglePresentation = () => {
    setPresentationMode((prev) => {
      const next = !prev;
      writeWindowUrlState(
        { lessonId: activeLessonId, stepIndex, present: next },
        'replace',
      );
      return next;
    });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FBF9F5] text-[#1A1918]">
      {!presentationMode && (
        <div className="hidden md:flex">
          <Sidebar
            activeLessonId={activeLessonId}
            activeView={activeView}
            dueReviewCount={dueReviewCount}
            completedIds={completedIds}
            completedMissionCount={completedMissionIds.length}
            totalMissions={totalMissions}
            onSelectHome={handleSelectHome}
            onSelectView={handleSelectView}
            onSelectLesson={handleSelectLesson}
            onOpenSearch={() => setSearchOpen(true)}
            onResetProgress={resetProgress}
          />
        </div>
      )}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#1A1918]/25 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full">
            <Sidebar
              activeLessonId={activeLessonId}
              activeView={activeView}
              dueReviewCount={dueReviewCount}
              completedIds={completedIds}
              completedMissionCount={completedMissionIds.length}
              totalMissions={totalMissions}
              onSelectHome={handleSelectHome}
              onSelectView={handleSelectView}
              onSelectLesson={handleSelectLesson}
              onOpenSearch={() => {
                setMobileMenuOpen(false);
                setSearchOpen(true);
              }}
              onResetProgress={resetProgress}
            />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        {!presentationMode && (
          <header className="flex items-center justify-between border-b border-[#E6E2DA] bg-[#FBF9F5] px-4 py-3 md:hidden">
            <button
              onClick={handleSelectHome}
              className="font-display text-lg font-medium tracking-tight text-[#1A1918]"
            >
              Percepto
            </button>
            <div className="flex items-center gap-2">
              <a
                href="https://github.com/phenric26/percepto"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 text-[#625E57] hover:text-[#1A1918]"
                aria-label="GitHub repository"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </svg>
              </a>
              <button
                onClick={toggleLocale}
                className="border border-[#E6E2DA] px-2 py-0.5 font-mono text-[11px] text-[#1A1918] hover:border-[#1A1918]"
                aria-label="Alternar idioma PT/EN"
              >
                {locale === 'pt' ? 'PT' : 'EN'}
              </button>
              <button
                onClick={() => setSearchOpen(true)}
                className="p-1.5 text-[#625E57] hover:text-[#1A1918]"
                aria-label="Buscar lição ou termo"
              >
                <Search className="h-5 w-5" />
              </button>
              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="p-1.5 text-[#625E57] hover:text-[#1A1918]"
                aria-label="Abrir menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </header>
        )}

        <main ref={mainRef} className="flex-1 overflow-y-auto bg-[#FBF9F5]">
          {activeLesson ? (
            <LessonPlayer
              lesson={activeLesson}
              module={activeModule}
              prevLesson={prevLesson}
              nextLesson={nextLesson}
              initialStepIndex={stepIndex}
              isCompleted={isCompleted(activeLesson.id)}
              completedMissionIds={completedMissionIds}
              presentationMode={presentationMode}
              onTogglePresentation={handleTogglePresentation}
              onStepChange={handleStepChange}
              onComplete={markCompleted}
              onMissionComplete={markMissionCompleted}
              onSelectLesson={handleSelectLesson}
              onBackToRoadmap={handleSelectHome}
            />
          ) : activeView === 'review' ? (
            <Suspense
              fallback={
                <div className="mx-auto max-w-4xl px-6 py-12 font-mono text-xs text-[#625E57]">
                  Carregando revisão espaçada...
                </div>
              }
            >
              <SpacedReviewView
                reviewMap={reviewMap}
                onRateCard={rateReviewCard}
                onSelectLesson={handleSelectLesson}
              />
            </Suspense>
          ) : activeView === 'interviews' ? (
            <Suspense
              fallback={
                <div className="mx-auto max-w-4xl px-6 py-12 font-mono text-xs text-[#625E57]">
                  Carregando entrevistas técnicas...
                </div>
              }
            >
              <InterviewPrepView onSelectLesson={handleSelectLesson} />
            </Suspense>
          ) : (
            <RoadmapView
              completedIds={completedIds}
              completedMissionCount={completedMissionIds.length}
              totalMissions={totalMissions}
              dueReviewCount={dueReviewCount}
              lastVisitedLessonId={lastVisitedLessonId}
              onSelectLesson={handleSelectLesson}
              onSelectView={handleSelectView}
              onOpenSearch={() => setSearchOpen(true)}
              onExportProgress={exportProgress}
              onImportProgress={importProgress}
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLesson={handleSelectLesson}
        onSelectView={handleSelectView}
      />
    </div>
  );
}

export default App;
