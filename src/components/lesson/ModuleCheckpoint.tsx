import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { MODULE_CHECKPOINTS } from '../../data/moduleCheckpoints';
import { useLanguage } from '../../i18n/LanguageContext';

interface ModuleCheckpointProps {
  moduleId: string;
  moduleNumber: number;
}

export function ModuleCheckpoint({ moduleId, moduleNumber }: ModuleCheckpointProps) {
  const { locale } = useLanguage();
  const questions = MODULE_CHECKPOINTS[moduleId];
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (!questions || questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const allAnswered = answeredCount === questions.length;

  const handleSelect = (qId: string, optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleReset = () => setAnswers({});

  const modNum = String(moduleNumber).padStart(2, '0');

  return (
    <section
      aria-label={locale === 'pt' ? 'Checkpoint do módulo' : 'Module checkpoint'}
      className="mb-12 border-y border-[#E6E2DA] py-8"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] text-[#625E57]">
            {locale === 'pt'
              ? `Checkpoint rápido · Módulo ${modNum}`
              : `Quick checkpoint · Module ${modNum}`}
          </p>
          <h3 className="font-display mt-1 text-2xl font-medium tracking-tight text-[#1A1918]">
            {locale === 'pt'
              ? 'Fixe os conceitos-chave antes de avançar'
              : 'Lock in the core concepts before moving on'}
          </h3>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs text-[#625E57] tabular-nums">
          <span>
            {correctCount}/{questions.length}{' '}
            {locale === 'pt' ? 'acertos' : 'correct'}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 border-b border-transparent pb-0.5 text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              <RotateCcw className="h-3 w-3" />
              {locale === 'pt' ? 'Refazer' : 'Retry'}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-8">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const hasPicked = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.id} className="max-w-[65ch] space-y-3">
              <p className="text-[15px] font-medium leading-snug text-[#1A1918]">
                <span className="mr-2 font-mono text-xs text-[#625E57] tabular-nums">
                  {String(qIdx + 1).padStart(2, '0')}
                </span>
                {q.prompt[locale]}
              </p>

              <div className="space-y-1.5 pl-6">
                {q.options[locale].map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const showRight = hasPicked && optIdx === q.correctIndex;
                  const showWrong = hasPicked && selected && !isCorrect;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`flex w-full items-start gap-2.5 border-l-2 py-2 pl-3 pr-2 text-left text-sm leading-relaxed transition-colors ${
                        showRight
                          ? 'border-[#1A1918] bg-[#F3EFE8] font-medium text-[#1A1918]'
                          : showWrong
                            ? 'border-[#B84A27] bg-[#F3EFE8]/60 text-[#B84A27]'
                            : 'border-[#E6E2DA] text-[#625E57] hover:border-[#1A1918]/50 hover:text-[#1A1918]'
                      }`}
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center font-mono text-[11px]">
                        {showRight ? (
                          <Check className="h-3.5 w-3.5 text-[#1A1918]" />
                        ) : showWrong ? (
                          <X className="h-3.5 w-3.5 text-[#B84A27]" />
                        ) : (
                          String.fromCharCode(65 + optIdx)
                        )}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {hasPicked && (
                <p
                  className={`ml-6 border-l-2 pl-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-[#1A1918]/40 text-[#625E57]'
                      : 'border-[#B84A27] text-[#625E57]'
                  }`}
                >
                  <strong className={isCorrect ? 'text-[#1A1918]' : 'text-[#B84A27]'}>
                    {isCorrect
                      ? locale === 'pt'
                        ? 'Correto. '
                        : 'Correct. '
                      : locale === 'pt'
                        ? 'Quase lá. '
                        : 'Not quite. '}
                  </strong>
                  {q.explanation[locale]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {allAnswered && (
        <p className="mt-7 font-mono text-xs text-[#1A1918] tabular-nums">
          {correctCount === questions.length
            ? locale === 'pt'
              ? `Módulo ${modNum} consolidado (${correctCount}/${questions.length}). Pronto para o próximo passo.`
              : `Module ${modNum} locked in (${correctCount}/${questions.length}). Ready for the next step.`
            : locale === 'pt'
              ? `Você acertou ${correctCount} de ${questions.length}. Revise as explicações acima ou clique em Refazer.`
              : `You got ${correctCount} of ${questions.length}. Review the explanations above or click Retry.`}
        </p>
      )}
    </section>
  );
}
