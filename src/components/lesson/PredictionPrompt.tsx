import { useEffect, useState } from 'react';
import { Check, HelpCircle, RotateCcw, X } from 'lucide-react';
import { LessonPrediction } from '../../types/curriculum';

interface PredictionPromptProps {
  prediction: LessonPrediction;
  resetKey: string;
}

export function PredictionPrompt({ prediction, resetKey }: PredictionPromptProps) {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [resetKey]);

  const answered = selected !== null;
  const isCorrect = selected === prediction.correctIndex;

  return (
    <div className="my-8 border-y border-[#E6E2DA] py-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#625E57]">
          <HelpCircle className="h-3.5 w-3.5" />
          Preveja antes de testar
        </div>
        {answered && (
          <button
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-1 text-[11px] text-[#625E57] hover:text-[#1A1918]"
          >
            <RotateCcw className="h-3 w-3" />
            Refazer
          </button>
        )}
      </div>

      <p className="mb-3 text-[15px] font-medium leading-[1.6] text-[#1A1918]">
        {prediction.question}
      </p>

      <div className="divide-y divide-[#E6E2DA]">
        {prediction.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isRightOption = idx === prediction.correctIndex;
          let classes = 'text-[#1A1918] hover:bg-[#F3EFE8]/70';

          if (answered) {
            if (isRightOption) {
              classes = 'bg-[#1D4ED8]/8 font-medium text-[#1A1918]';
            } else if (isPicked) {
              classes = 'bg-[#B84A27]/8 text-[#1A1918]';
            } else {
              classes = 'text-[#625E57]/80';
            }
          }

          return (
            <button
              key={idx}
              onClick={() => setSelected(idx)}
              disabled={answered}
              aria-pressed={isPicked}
              className={`flex w-full items-center justify-between gap-3 px-2 py-2.5 text-left text-sm transition-colors disabled:cursor-default ${classes}`}
            >
              <span>{opt}</span>
              {answered && isRightOption && (
                <Check className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
              )}
              {answered && isPicked && !isRightOption && (
                <X className="h-4 w-4 shrink-0 text-[#B84A27]" />
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`mt-4 border-l-2 py-0.5 pl-4 text-xs leading-[1.68] text-[#1A1918] ${
            isCorrect ? 'border-[#1D4ED8]' : 'border-[#B84A27]'
          }`}
        >
          <span className="font-semibold">
            {isCorrect ? 'Acertou: ' : 'Não exatamente: '}
          </span>
          {prediction.explanation}
        </div>
      )}
    </div>
  );
}
