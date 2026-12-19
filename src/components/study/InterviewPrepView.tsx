import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { INTERVIEW_QUESTIONS, InterviewLevel } from '../../data/interviewQuestions';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLocalizedInterviewQuestion } from '../../i18n/interviewQuestionsEn';

interface InterviewPrepViewProps {
  onSelectLesson: (lessonId: string) => void;
}

export function InterviewPrepView({ onSelectLesson }: InterviewPrepViewProps) {
  const { locale, t } = useLanguage();
  const [levelFilter, setLevelFilter] = useState<'all' | InterviewLevel>('all');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const levelLabels: Record<InterviewLevel, string> = {
    junior: t.interviewJunior,
    pleno: t.interviewMid,
    senior: t.interviewSenior,
  };

  const filtered = useMemo(() => {
    const base =
      levelFilter === 'all'
        ? INTERVIEW_QUESTIONS
        : INTERVIEW_QUESTIONS.filter((q) => q.level === levelFilter);
    return base.map((q) => getLocalizedInterviewQuestion(q, locale));
  }, [levelFilter, locale]);

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 sm:px-10">
      <header className="max-w-[65ch] space-y-3 border-b border-[#E6E2DA] pb-8">
        <div className="font-mono text-xs text-[#625E57]">
          {t.interviewHeaderEyebrow(INTERVIEW_QUESTIONS.length)}
        </div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-[#1A1918] sm:text-4xl">
          {t.interviewHeaderTitle}
        </h1>
        <p className="text-sm leading-[1.75] text-[#625E57]">{t.interviewHeaderDesc}</p>
      </header>

      <div className="my-6 flex flex-wrap items-center gap-5 border-b border-[#E6E2DA] pb-3 font-mono text-xs">
        <span className="text-[#625E57]">{t.interviewLevelLabel}</span>
        {(['all', 'junior', 'pleno', 'senior'] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setLevelFilter(lvl)}
            className={`border-b-2 pb-1 transition-colors ${
              levelFilter === lvl
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {lvl === 'all' ? t.interviewAll : levelLabels[lvl]}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-[#625E57] tabular-nums">
          {t.interviewCount(filtered.length)}
        </span>
      </div>

      <div className="divide-y divide-[#E6E2DA]">
        {filtered.map((item) => {
          const isOpen = Boolean(openIds[item.id]);
          return (
            <article key={item.id} className="py-5">
              <button
                onClick={() => toggle(item.id)}
                className="flex w-full items-start justify-between gap-4 text-left"
              >
                <div className="max-w-[65ch] space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#625E57]">
                    <span className="font-medium text-[#1A1918]">{levelLabels[item.level]}</span>
                    <span>·</span>
                    <span>
                      {t.moduleWord} {item.moduleNumber}
                    </span>
                    <span>·</span>
                    <span>{item.lessonLabel}</span>
                  </div>
                  <h2 className="font-display text-lg font-medium leading-snug text-[#1A1918]">
                    {item.question}
                  </h2>
                </div>
                <span className="mt-1 shrink-0 text-[#625E57]">
                  {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </span>
              </button>

              {isOpen && (
                <div className="mt-4 max-w-[65ch] space-y-4">
                  <div className="border-l-2 border-[#1D4ED8] py-1 pl-4">
                    <div className="mb-1.5 font-mono text-[11px] font-medium text-[#1D4ED8]">
                      {t.interviewExpected}
                    </div>
                    <ul className="list-disc space-y-1.5 pl-4 text-sm leading-[1.7] text-[#1A1918]">
                      {item.keyPoints.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-l-2 border-[#B84A27] bg-[#F3EFE8]/55 py-2 pl-4 text-xs leading-[1.7] text-[#1A1918]">
                    <span className="font-mono font-medium text-[#B84A27]">
                      {t.interviewPitfall}
                    </span>
                    {item.pitfall}
                  </div>

                  <button
                    onClick={() => onSelectLesson(item.lessonId)}
                    className="inline-flex items-center gap-1.5 border-b border-[#E6E2DA] pb-0.5 font-mono text-[11px] text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
                  >
                    {t.interviewReviewIn} {item.lessonLabel}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
