import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2, Maximize2, Minimize2 } from 'lucide-react';
import { Lesson, Module } from '../../types/curriculum';
import { buildShareableUrl } from '../../utils/urlState';
import { CodeBridge } from './CodeBridge';
import { MissionBanner } from './MissionBanner';
import { AnatomyDiagram } from './AnatomyDiagram';
import { LessonBlockNav } from './LessonBlockNav';
import { MathEquation, MathInline, MathLine } from './MathEquation';
import { PredictionPrompt } from './PredictionPrompt';
import { ReferencesFooter } from './ReferencesFooter';
import { ModuleCheckpoint } from './ModuleCheckpoint';
import { ProductionNotesStrip } from './ProductionNotesStrip';
import { CostVramCalculator } from './CostVramCalculator';
import {
  renderLazy3DAnatomy,
  renderLazyDemo,
  renderLazyVisual3D,
  renderLazyVisualizer,
} from './demoRegistry';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLessonText, getModuleText } from '../../i18n/curriculumMetaEn';
import { useLocalizedLessonSteps } from '../../i18n/useLocalizedLesson';

interface LessonPlayerProps {
  lesson: Lesson;
  module?: Module | null;
  prevLesson?: Lesson | null;
  nextLesson: Lesson | null;
  initialStepIndex?: number;
  isCompleted: boolean;
  completedMissionIds: string[];
  presentationMode: boolean;
  onTogglePresentation: () => void;
  onStepChange: (stepIndex: number) => void;
  onComplete: (lessonId: string) => void;
  onMissionComplete: (missionId: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onBackToRoadmap: () => void;
}

export function LessonPlayer({
  lesson,
  module,
  prevLesson,
  nextLesson,
  initialStepIndex = 0,
  isCompleted,
  completedMissionIds,
  presentationMode,
  onTogglePresentation,
  onStepChange,
  onComplete,
  onMissionComplete,
  onSelectLesson,
  onBackToRoadmap,
}: LessonPlayerProps) {
  const { locale, t } = useLanguage();
  const lessonText = getLessonText(lesson, locale);
  const { steps: localizedSteps, hasFullEnglish } = useLocalizedLessonSteps(lesson, locale);
  const clampStep = (idx: number) => Math.max(0, Math.min(lesson.steps.length - 1, idx));
  const [stepIndex, setStepIndex] = useState(() => clampStep(initialStepIndex));
  const [linkCopied, setLinkCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setStepIndex(clampStep(initialStepIndex));
  }, [lesson.id, initialStepIndex]);

  useEffect(() => {
    const scrollEl = articleRef.current?.closest('main');
    if (!scrollEl) return;
    const update = () => {
      const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
      setReadProgress(maxScroll > 0 ? Math.min(100, Math.max(0, (scrollEl.scrollTop / maxScroll) * 100)) : 0);
    };
    update();
    scrollEl.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scrollEl.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [lesson.id, stepIndex]);

  const goToStep = (next: number) => {
    const clamped = clampStep(next);
    setStepIndex(clamped);
    onStepChange(clamped);
  };

  const step = localizedSteps[stepIndex] ?? localizedSteps[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === lesson.steps.length - 1;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' && !isLast) goToStep(stepIndex + 1);
      if (e.key === 'ArrowLeft' && !isFirst) goToStep(stepIndex - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFirst, isLast, stepIndex]);

  const handleFinish = () => {
    onComplete(lesson.id);
    if (nextLesson) {
      onSelectLesson(nextLesson.id);
    } else {
      onBackToRoadmap();
    }
  };

  const shareUrl = buildShareableUrl({
    lessonId: lesson.id,
    stepIndex,
    present: false,
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const proseSize = presentationMode ? 'text-[18px]' : 'text-[16.5px]';
  const moduleText = module ? getModuleText(module, locale) : null;

  return (
    <>
      {/* Fine 2px reading progress bar */}
      <div className="sticky top-0 z-30 h-[2px] w-full bg-transparent" aria-hidden="true">
        <div
          className="h-full bg-[#1A1918] transition-[width] duration-75"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <article
        ref={articleRef}
        className={`mx-auto px-6 py-10 lg:px-14 lg:py-16 ${
          presentationMode ? 'max-w-5xl' : 'max-w-4xl xl:max-w-[1060px]'
        }`}
      >
        {/* Editorial Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#625E57]"
        >
          <button
            onClick={onBackToRoadmap}
            className="transition-colors hover:text-[#1A1918] hover:underline hover:underline-offset-4"
          >
            {t.backToRoadmap}
          </button>
          {module && moduleText && (
            <>
              <span aria-hidden="true">/</span>
              <span className="tabular-nums">
                {t.moduleWord} {String(module.number).padStart(2, '0')} · {moduleText.title}
              </span>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#1A1918] tabular-nums">{lesson.number}</span>
        </nav>

        {/* Lesson Header */}
        <header className="mb-10 border-b border-[#E6E2DA] pb-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-[#625E57] tabular-nums">
              Lição {lesson.number}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1A1918]">
                <Check className="h-3.5 w-3.5" />
                Concluída
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1A1918]" />
                  Link copiado
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  {t.copyLink}
                </>
              )}
            </button>

            <button
              onClick={onTogglePresentation}
              className={`inline-flex items-center gap-1.5 border-b pb-0.5 transition-colors ${
                presentationMode
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]'
              }`}
            >
              {presentationMode ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  {t.exitPresentMode}
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  {t.presentMode}
                </>
              )}
            </button>
          </div>
        </div>

        <h1
          className={`font-display mb-3 max-w-[28ch] font-medium leading-[1.1] tracking-tight text-[#1A1918] ${
            presentationMode ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-[42px]'
          }`}
        >
          {lessonText.title}
        </h1>
        <p
          className={`max-w-[65ch] text-[#625E57] ${
            presentationMode ? 'text-lg leading-relaxed' : 'text-[17px] leading-[1.6]'
          }`}
        >
          {lessonText.subtitle}
        </p>

        {locale === 'en' && !hasFullEnglish && t.lessonEnNotice && (
          <p className="mt-4 max-w-[65ch] border-l-2 border-[#E6E2DA] py-0.5 pl-3 font-mono text-[11px] leading-relaxed text-[#625E57]">
            {t.lessonEnNotice}
          </p>
        )}

        {/* Stepper progress */}
        {lesson.steps.length > 1 && (
          <div className="mt-7 flex max-w-[65ch] items-center gap-4">
            <div className="flex flex-1 items-center gap-1.5">
              {lesson.steps.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => goToStep(idx)}
                  aria-label={`Ir para passo ${idx + 1}`}
                  className={`h-[2px] flex-1 transition-colors ${
                    idx === stepIndex
                      ? 'bg-[#1A1918]'
                      : idx < stepIndex
                        ? 'bg-[#625E57]/60'
                        : 'bg-[#E6E2DA] hover:bg-[#C9C3B8]'
                  }`}
                />
              ))}
            </div>
            <span className="shrink-0 font-mono text-[11px] text-[#625E57] tabular-nums">
              Passo {stepIndex + 1} de {lesson.steps.length}
            </span>
          </div>
        )}
      </header>

      {/* Sticky in-page block navigation */}
      {step.blocks && (
        <LessonBlockNav
          items={[
            { id: 'block-context', label: 'Contexto' },
            { id: 'block-anatomy', label: 'Anatomia' },
            { id: 'block-theory', label: 'Teoria' },
            { id: 'block-example', label: 'Exemplo guiado' },
            ...(!step.hideVisualizer ? [{ id: 'block-simulator', label: 'Simulador' }] : []),
            ...(lesson.pytorchCode ? [{ id: 'block-code', label: 'PyTorch' }] : []),
          ]}
        />
      )}

      {/* Editorial Narrative Flow: prose capped at 65ch, figures & walkthroughs breathe to max-w-4xl */}
      <section key={step.id} className="mb-14 space-y-12">
        <h2 className="font-display max-w-[32ch] text-2xl font-medium leading-snug tracking-tight text-[#1A1918] sm:text-[30px]">
          {step.title}
        </h2>

        {step.blocks ? (
          <div className="space-y-14">
            {/* Bloco 1 — Contexto (65ch prose straight on paper) */}
            <div
              id="block-context"
              className={`max-w-[65ch] scroll-mt-14 space-y-4 leading-[1.75] text-[#1A1918] ${proseSize}`}
            >
              <h3 className="font-mono text-xs text-[#625E57]">Contexto e problema</h3>
              {step.blocks.context.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {/* Bloco 2 — Anatomia Visual (expands to full max-w-4xl!) */}
            <div id="block-anatomy" className="w-full scroll-mt-14">
              <h3 className="mb-3 font-mono text-xs text-[#625E57]">Anatomia visual</h3>
              {renderLazy3DAnatomy(step.blocks.anatomyType, step.blocks.anatomyCaption) ?? (
                <AnatomyDiagram
                  type={step.blocks.anatomyType}
                  caption={step.blocks.anatomyCaption}
                />
              )}
            </div>

            {/* Bloco 3 — Ponte Teórica (65ch prose straight on paper) */}
            <div
              id="block-theory"
              className={`max-w-[65ch] scroll-mt-14 space-y-4 leading-[1.75] text-[#1A1918] ${proseSize}`}
            >
              <h3 className="font-mono text-xs text-[#625E57]">Ponte teórica</h3>
              {step.blocks.equation && <MathEquation equation={step.blocks.equation} />}
              {step.blocks.theory.map((p, i) => {
                if (!p.includes('\n')) {
                  return <p key={i}>{p}</p>;
                }

                const lines = p.split('\n').filter((line) => line.trim().length > 0);
                const segments: Array<
                  | { kind: 'text'; value: string }
                  | { kind: 'bullets'; items: string[] }
                  | { kind: 'math'; items: string[] }
                  | { kind: 'visual3d'; value: string }
                > = [];

                for (const raw of lines) {
                  const line = raw.trim();
                  if (line.startsWith('MATH:')) {
                    const expr = line.slice(5).trim();
                    const prev = segments[segments.length - 1];
                    if (prev && prev.kind === 'math') prev.items.push(expr);
                    else segments.push({ kind: 'math', items: [expr] });
                  } else if (line.startsWith('VISUAL3D:')) {
                    segments.push({ kind: 'visual3d', value: line.slice(9).trim() });
                  } else if (line.startsWith('• ')) {
                    const item = line.slice(2).trim();
                    const prev = segments[segments.length - 1];
                    if (prev && prev.kind === 'bullets') prev.items.push(item);
                    else segments.push({ kind: 'bullets', items: [item] });
                  } else {
                    segments.push({ kind: 'text', value: line });
                  }
                }

                return (
                  <div key={i} className="space-y-4">
                    {segments.map((seg, sIdx) => {
                      if (seg.kind === 'text') {
                        return (
                          <p key={sIdx}>
                            <MathInline text={seg.value} />
                          </p>
                        );
                      }
                      if (seg.kind === 'bullets') {
                        return (
                          <ul key={sIdx} className="space-y-2.5 pl-1">
                            {seg.items.map((item, bIdx) => (
                              <li
                                key={bIdx}
                                className="flex items-start gap-3 text-[15.5px] leading-[1.7] text-[#1A1918]"
                              >
                                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#625E57]" />
                                <span>
                                  <MathInline text={item} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      if (seg.kind === 'visual3d') {
                        return (
                          <div key={sIdx} className="my-6">
                            {renderLazyVisual3D(seg.value)}
                          </div>
                        );
                      }
                      return (
                        <div
                          key={sIdx}
                          className="my-4 space-y-2 overflow-x-auto border-l-2 border-[#E6E2DA] py-1 pl-4"
                        >
                          {seg.items.map((ml, mIdx) => (
                            <MathLine key={mIdx} text={ml} compact />
                          ))}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Bloco 4 — Exemplo Guiado (Tufte/Distill: dicionário vira sidenote em xl!) */}
            <div
              id="block-example"
              className="scroll-mt-14 space-y-6 border-t border-[#E6E2DA] pt-10"
            >
              <div
                className={
                  step.blocks.guidedExample.dictionary?.length
                    ? 'xl:grid xl:grid-cols-[minmax(0,65ch)_260px] xl:items-start xl:gap-10'
                    : 'max-w-[65ch]'
                }
              >
                <div className="space-y-3">
                  <div className="font-mono text-xs text-[#625E57]">Exemplo guiado</div>
                  <h3 className="font-display text-2xl font-medium tracking-tight text-[#1A1918]">
                    {step.blocks.guidedExample.title}
                  </h3>

                  {step.blocks.guidedExample.intro && (
                    <p className="text-[16px] leading-[1.72] text-[#1A1918]">
                      {step.blocks.guidedExample.intro}
                    </p>
                  )}

                  {step.blocks.guidedExample.calculations.length > 0 && (
                    <div className="space-y-2.5 text-[15.5px] leading-relaxed text-[#1A1918]">
                      {step.blocks.guidedExample.calculations.map((calc, i) => (
                        <p key={i}>{calc}</p>
                      ))}
                    </div>
                  )}
                </div>

                {step.blocks.guidedExample.dictionary && (
                  <aside
                    aria-label="Legenda de variáveis"
                    className="mt-4 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-[11.5px] leading-relaxed text-[#625E57] xl:sticky xl:top-16 xl:mt-7"
                  >
                    <div className="mb-1.5 text-[10.5px] font-medium text-[#1A1918]">
                      Nota de margem · variáveis
                    </div>
                    <ul className="space-y-1.5">
                      {step.blocks.guidedExample.dictionary.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </aside>
                )}
              </div>

              {step.blocks.guidedExample.groups && (
                <div className="max-w-[65ch] space-y-10 pt-2">
                  {step.blocks.guidedExample.groups.map((grp, gIdx) => (
                    <div key={gIdx} className="space-y-5">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1A1918]">{grp.heading}</h4>
                        <p className="mt-1 text-sm leading-relaxed text-[#625E57]">
                          {grp.description}
                        </p>
                      </div>
                      <div className="space-y-8">
                        {grp.cases.map((c, i) => (
                          <div key={i} className="border-t border-[#E6E2DA] pt-5">
                            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-sm font-medium text-[#1A1918]">{c.label}</span>
                              <span
                                className={`font-mono text-xs font-medium ${
                                  c.outcomeTone === 'positive'
                                    ? 'text-[#1D4ED8]'
                                    : c.outcomeTone === 'negative'
                                      ? 'text-[#B84A27]'
                                      : 'text-[#1A1918]'
                                }`}
                              >
                                {c.outcome}
                              </span>
                            </div>

                            <div className="my-3 space-y-1.5 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-[12.5px] leading-relaxed text-[#1A1918] tabular-nums">
                              {c.formula
                                .split(/\s+(?:\||→)\s+/)
                                .filter(Boolean)
                                .map((part, pIdx, arr) => {
                                  const isLast = pIdx === arr.length - 1 && arr.length > 1;
                                  return (
                                    <div
                                      key={pIdx}
                                      className={`flex items-baseline gap-2.5 ${
                                        isLast ? 'font-semibold text-[#1A1918]' : 'text-[#625E57]'
                                      }`}
                                    >
                                      {arr.length > 1 && (
                                        <span className="select-none text-[10.5px] text-[#625E57]">
                                          {isLast ? '⇒' : `${pIdx + 1}.`}
                                        </span>
                                      )}
                                      <span className="break-words">
                                        <MathInline text={part} />
                                      </span>
                                    </div>
                                  );
                                })}
                            </div>

                            {c.visualBar && (
                              <div className="my-3">
                                <div className="mb-1 flex items-center justify-between font-mono text-[11px] text-[#625E57] tabular-nums">
                                  <span>{c.visualBar.label}</span>
                                  <span>{c.visualBar.pct}%</span>
                                </div>
                                <div className="h-[3px] w-full overflow-hidden bg-[#E6E2DA]">
                                  <div
                                    className={`h-full ${
                                      c.visualBar.tone === 'positive'
                                        ? 'bg-[#1D4ED8]'
                                        : c.visualBar.tone === 'negative'
                                          ? 'bg-[#B84A27]'
                                          : 'bg-[#1A1918]'
                                    }`}
                                    style={{ width: `${Math.max(2, c.visualBar.pct)}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            <p className="text-sm leading-[1.68] text-[#625E57]">{c.note}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {step.blocks.guidedExample.interactiveDemo && (
                <div className="w-full pt-2">
                  {renderLazyDemo(step.blocks.guidedExample.interactiveDemo)}
                </div>
              )}
            </div>

            {/* Bloco 5 — Guia do Simulador */}
            {step.blocks.simulatorBridge && (
              <div className="max-w-[65ch] space-y-3 border-l-2 border-[#1A1918]/30 py-1 pl-5 text-[15.5px] leading-[1.72] text-[#1A1918]">
                <h3 className="font-mono text-xs text-[#625E57]">Guia do simulador abaixo</h3>
                {step.blocks.simulatorBridge.split('\n\n').map((block, idx) => {
                  const lines = block.split('\n');
                  if (lines.every((l) => l.trim().startsWith('• '))) {
                    return (
                      <ul key={idx} className="space-y-2 pl-1">
                        {lines.map((line, lIdx) => (
                          <li key={lIdx} className="flex items-start gap-2.5">
                            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#625E57]" />
                            <span>{line.replace(/^•\s*/, '')}</span>
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={idx}>{block}</p>;
                })}
              </div>
            )}
          </div>
        ) : (
          <div
            className={`max-w-[65ch] space-y-4 leading-[1.75] text-[#1A1918] ${proseSize}`}
          >
            {step.body.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        )}

        <div className="max-w-[65ch] space-y-6">
          {step.callout && (
            <div
              className={`border-l-2 py-1 pl-4 text-sm leading-[1.7] ${
                step.callout.type === 'warning' ? 'border-[#B84A27]' : 'border-[#1A1918]/40'
              }`}
            >
              <div className="mb-1 text-xs font-semibold text-[#1A1918]">{step.callout.title}</div>
              <p className="text-[#625E57]">{step.callout.text}</p>
            </div>
          )}

          {step.prediction && (
            <PredictionPrompt prediction={step.prediction} resetKey={`${lesson.id}:${step.id}`} />
          )}

          {step.mission && (
            <MissionBanner
              mission={step.mission}
              achieved={completedMissionIds.includes(step.mission.id)}
            />
          )}
        </div>
      </section>

      {/* Open Interactive Stage (no gray dotted box wrapper!) */}
      {!step.hideVisualizer && (
        <section
          id="block-simulator"
          className="mb-14 scroll-mt-14 border-t border-[#E6E2DA] pt-10"
        >
          {renderLazyVisualizer(lesson.visualizer, {
            preset: step.preset,
            onMissionComplete,
          })}
        </section>
      )}

      {/* Real Hardware / Monthly Cost Trade-off Calculator (KV Cache, Quantization, RAG) */}
      <CostVramCalculator lessonId={lesson.id} />

      {/* Production Engineering Strip ("Onde isso aparece na prática") */}
      <ProductionNotesStrip lessonId={lesson.id} />

      {/* Optional PyTorch Code Bridge */}
      {lesson.pytorchCode && (
        <div id="block-code" className="mb-12 scroll-mt-14">
          <CodeBridge
            lines={lesson.pytorchCode}
            highlightLines={step.codeHighlight}
            lessonNumber={lesson.number}
            lessonTitle={lesson.title}
            lessonSubtitle={lesson.subtitle}
            lessonUrl={shareUrl}
          />
        </div>
      )}

      {/* Module Quick Review Checkpoint (shown on the last lesson of each module) */}
      {module && module.lessons[module.lessons.length - 1]?.id === lesson.id && (
        <ModuleCheckpoint moduleId={module.id} moduleNumber={module.number} />
      )}

      {/* Curated References Footer */}
      <ReferencesFooter lessonId={lesson.id} moduleId={lesson.moduleId} />

      {/* Bottom Navigation */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E2DA] pt-7">
        {!isFirst ? (
          <button
            onClick={() => goToStep(stepIndex - 1)}
            className="inline-flex items-center gap-2 border-b border-transparent pb-0.5 text-sm text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.prevStep}
          </button>
        ) : prevLesson ? (
          <button
            onClick={() => onSelectLesson(prevLesson.id)}
            className="inline-flex items-center gap-2 border-b border-transparent pb-0.5 text-sm text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.prevLesson} ({prevLesson.number})
          </button>
        ) : (
          <span />
        )}

        {!isLast ? (
          <button
            onClick={() => goToStep(stepIndex + 1)}
            className="inline-flex items-center gap-2 bg-[#1A1918] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-opacity hover:opacity-85"
          >
            {t.nextStep}
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="inline-flex items-center gap-2 bg-[#1A1918] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-opacity hover:opacity-85"
          >
            {nextLesson ? `${t.nextLesson} (${nextLesson.number})` : t.finishTrack}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </footer>
    </article>
    </>
  );
}
