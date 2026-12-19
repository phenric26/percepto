import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { GLOSSARY } from '../../data/glossary';
import {
  getDueCardIds,
  getNextIntervalDays,
  ReviewProgressMap,
  ReviewRating,
} from '../../utils/spacedRepetition';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLocalizedGlossaryEntry } from '../../i18n/glossaryEn';

interface SpacedReviewViewProps {
  reviewMap: ReviewProgressMap;
  onRateCard: (cardId: string, rating: ReviewRating) => void;
  onSelectLesson: (lessonId: string) => void;
}

export function SpacedReviewView({
  reviewMap,
  onRateCard,
  onSelectLesson,
}: SpacedReviewViewProps) {
  const { locale, t } = useLanguage();
  const [revealed, setRevealed] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  const allIds = useMemo(() => GLOSSARY.map((g) => g.term), []);
  const dueIds = useMemo(() => getDueCardIds(allIds, reviewMap), [allIds, reviewMap]);

  const rawEntry = useMemo(() => {
    if (dueIds.length === 0) return null;
    return GLOSSARY.find((g) => g.term === dueIds[0]) ?? null;
  }, [dueIds]);

  const currentEntry = useMemo(
    () => (rawEntry ? getLocalizedGlossaryEntry(rawEntry, locale) : null),
    [rawEntry, locale],
  );

  const currentState = rawEntry ? reviewMap[rawEntry.term] : undefined;
  const masteredCount = useMemo(
    () => Object.values(reviewMap).filter((s) => s.stage >= 2).length,
    [reviewMap],
  );

  useEffect(() => {
    setRevealed(false);
  }, [currentEntry?.term]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' && currentEntry && !revealed) {
        e.preventDefault();
        setRevealed(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentEntry, revealed]);

  const handleRate = (rating: ReviewRating) => {
    if (!rawEntry) return;
    onRateCard(rawEntry.term, rating);
    setReviewedInSession((n) => n + 1);
    setRevealed(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 sm:px-10">
      <header className="max-w-[65ch] space-y-3 border-b border-[#E6E2DA] pb-8">
        <div className="font-mono text-xs text-[#625E57]">{t.reviewHeaderEyebrow}</div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-[#1A1918] sm:text-4xl">
          {t.reviewHeaderTitle}
        </h1>
        <p className="text-sm leading-[1.75] text-[#625E57]">
          {t.reviewHeaderDesc(GLOSSARY.length)}
        </p>
      </header>

      <div className="my-6 flex flex-wrap gap-8 border-b border-[#E6E2DA] pb-5 font-mono text-xs tabular-nums">
        <div>
          <span className="text-[#625E57]">{t.reviewDueToday}</span>
          <strong className={dueIds.length > 0 ? 'text-[#B84A27]' : 'text-[#1D4ED8]'}>
            {dueIds.length}
          </strong>
        </div>
        <div>
          <span className="text-[#625E57]">{t.reviewSessionCount}</span>
          <strong className="text-[#1A1918]">{reviewedInSession}</strong>
        </div>
        <div>
          <span className="text-[#625E57]">{t.reviewMastered}</span>
          <strong className="text-[#1D4ED8]">
            {masteredCount}/{GLOSSARY.length}
          </strong>
        </div>
      </div>

      {currentEntry ? (
        <section className="max-w-[65ch] space-y-6 py-4">
          <div className="space-y-2 border-l-2 border-[#1A1918] py-2 pl-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-medium tracking-tight text-[#1A1918]">
                {currentEntry.term}
              </h2>
              {currentEntry.shape && (
                <span className="font-mono text-xs text-[#1D4ED8] tabular-nums">
                  {currentEntry.shape}
                </span>
              )}
            </div>
            <p className="font-mono text-[11px] text-[#625E57]">{t.reviewPromptHint}</p>
          </div>

          {!revealed ? (
            <div className="pt-2">
              <button
                onClick={() => setRevealed(true)}
                className="bg-[#1A1918] px-4 py-2 text-xs font-medium text-[#FBF9F5] transition-opacity hover:opacity-85"
              >
                {t.reviewRevealBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-l-2 border-[#1D4ED8] bg-[#F3EFE8]/60 py-3 pl-5">
                <p className="text-sm leading-[1.75] text-[#1A1918]">{currentEntry.summary}</p>
                <button
                  onClick={() => onSelectLesson(currentEntry.lessonId)}
                  className="mt-3 inline-flex items-center gap-1.5 border-b border-[#E6E2DA] pb-0.5 font-mono text-[11px] text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
                >
                  {t.reviewOpenLesson}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[11px] text-[#625E57]">{t.reviewHowWell}</div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleRate('again')}
                    className="border border-[#B84A27] px-3.5 py-2 font-mono text-xs font-medium text-[#B84A27] transition-colors hover:bg-[#B84A27] hover:text-[#FBF9F5]"
                  >
                    {t.reviewAgain} · {getNextIntervalDays(currentState, 'again')}d
                  </button>
                  <button
                    onClick={() => handleRate('hard')}
                    className="border border-[#E6E2DA] px-3.5 py-2 font-mono text-xs font-medium text-[#1A1918] transition-colors hover:border-[#1A1918]"
                  >
                    {t.reviewHard} · {getNextIntervalDays(currentState, 'hard')}d
                  </button>
                  <button
                    onClick={() => handleRate('good')}
                    className="bg-[#1D4ED8] px-3.5 py-2 font-mono text-xs font-medium text-[#FBF9F5] transition-opacity hover:opacity-85"
                  >
                    {t.reviewGood} · {getNextIntervalDays(currentState, 'good')}d
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="max-w-[65ch] space-y-3 border-l-2 border-[#1D4ED8] py-3 pl-5">
          <h2 className="font-display text-xl font-medium text-[#1A1918]">
            {t.reviewAllDoneTitle}
          </h2>
          <p className="text-sm leading-[1.7] text-[#625E57]">{t.reviewAllDoneDesc}</p>
          <div className="inline-flex items-center gap-1.5 pt-1 font-mono text-[11px] text-[#625E57]">
            <RotateCcw className="h-3 w-3" />
            {t.reviewAllDoneNote}
          </div>
        </section>
      )}
    </div>
  );
}
