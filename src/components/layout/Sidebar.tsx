import { BookOpen, Briefcase, Check, Layers, Lock, RotateCcw, Search } from 'lucide-react';
import { CURRICULUM, getAllLessons } from '../../data/curriculum';
import { AppView } from '../../utils/urlState';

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
  const totalLessons = getAllLessons().length;
  const pct = totalLessons > 0 ? Math.round((completedIds.length / totalLessons) * 100) : 0;

  return (
    <aside className="flex h-full w-68 shrink-0 flex-col border-r border-[#E6E2DA] bg-[#F3EFE8]">
      {/* Brand */}
      <button
        onClick={onSelectHome}
        className="border-b border-[#E6E2DA] px-5 py-5 text-left transition-colors hover:bg-[#EBE5DB]"
      >
        <div className="font-display text-xl font-medium tracking-tight text-[#1A1918]">
          Percepto
        </div>
        <div className="mt-0.5 text-xs text-[#625E57]">Caderno interativo de Deep Learning</div>
      </button>

      {/* Progress */}
      <div className="border-b border-[#E6E2DA] px-5 py-3.5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-[#625E57]">Progresso</span>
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
            <span>Missões verificadas</span>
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
            Buscar lição ou termo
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
          Índice da trilha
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
            Revisão espaçada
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
          Entrevistas técnicas
        </button>

        <div className="space-y-6">
          {CURRICULUM.map((mod) => (
            <div key={mod.id}>
              <div className="mb-1 flex items-center justify-between px-3">
                <span className="font-mono text-[11px] font-medium text-[#1A1918]">
                  Módulo {mod.number}
                </span>
                {mod.status === 'coming-soon' && (
                  <span className="text-[11px] text-[#625E57]">Em breve</span>
                )}
              </div>
              <div className="mb-2 px-3 text-xs text-[#625E57]">{mod.title}</div>

              {mod.status === 'available' ? (
                <ul className="space-y-0.5">
                  {mod.lessons.map((lesson) => {
                    const isActive = activeLessonId === lesson.id;
                    const done = completedIds.includes(lesson.id);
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
                            {lesson.title}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mx-3 flex items-center gap-2 border-l border-[#E6E2DA] py-1 pl-3 text-[11px] text-[#625E57]">
                  <Lock className="h-3 w-3 shrink-0 opacity-60" />
                  <span>{mod.topics.slice(0, 2).join(', ')}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Footer */}
      {(completedIds.length > 0 || completedMissionCount > 0) && (
        <div className="border-t border-[#E6E2DA] p-3">
          <button
            onClick={onResetProgress}
            className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs text-[#625E57] transition-colors hover:text-[#1A1918]"
          >
            <RotateCcw className="h-3 w-3" />
            Resetar progresso
          </button>
        </div>
      )}
    </aside>
  );
}
