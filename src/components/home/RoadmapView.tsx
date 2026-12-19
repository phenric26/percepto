import { useRef, useState } from 'react';
import { ArrowRight, Check, ChevronRight, Download, Lock, Upload } from 'lucide-react';
import { CURRICULUM, getAllLessons } from '../../data/curriculum';
import { AppView } from '../../utils/urlState';

interface RoadmapViewProps {
  completedIds: string[];
  completedMissionCount: number;
  totalMissions: number;
  dueReviewCount: number;
  onSelectLesson: (lessonId: string) => void;
  onSelectView: (view: AppView) => void;
  onExportProgress: () => string;
  onImportProgress: (rawJson: string) => boolean;
}

export function RoadmapView({
  completedIds,
  completedMissionCount,
  totalMissions,
  dueReviewCount,
  onSelectLesson,
  onSelectView,
  onExportProgress,
  onImportProgress,
}: RoadmapViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const totalLessons = getAllLessons().length;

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
    setStatusMsg({ tone: 'ok', text: 'Progresso exportado em JSON.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = onImportProgress(text);
      setStatusMsg(
        ok
          ? { tone: 'ok', text: 'Progresso importado e mesclado.' }
          : { tone: 'error', text: 'Arquivo inválido. Selecione um JSON exportado por esta plataforma.' },
      );
    } catch {
      setStatusMsg({ tone: 'error', text: 'Não foi possível ler o arquivo selecionado.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 lg:px-14 lg:py-20">
      {/* Header */}
      <header className="mb-16 border-b border-[#E6E2DA] pb-10">
        <p className="mb-3 font-mono text-xs text-[#625E57]">
          Publicação científica interativa
        </p>
        <h1 className="font-display mb-5 max-w-[24ch] text-4xl font-medium leading-[1.08] tracking-tight text-[#1A1918] sm:text-5xl">
          Entenda Deep Learning vendo a matemática acontecer.
        </h1>
        <p className="max-w-[65ch] text-base leading-[1.72] text-[#625E57]">
          Uma trilha progressiva sem fórmulas estáticas. Cada lição parte de um limite real, mostra
          a anatomia visual do conceito direto no papel e permite manipular pesos, ativações e
          gradientes no navegador.
        </p>

        {/* Progress summary & backup controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E2DA] pt-5">
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#625E57]">
            <span>
              <strong className="font-mono font-medium text-[#1A1918] tabular-nums">
                {completedIds.length}/{totalLessons}
              </strong>{' '}
              lições concluídas
            </span>
            <span>
              <strong className="font-mono font-medium text-[#1A1918] tabular-nums">
                {completedMissionCount}/{totalMissions}
              </strong>{' '}
              missões verificadas
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {statusMsg && (
          <p
            className={`mt-2.5 text-xs ${
              statusMsg.tone === 'ok' ? 'text-[#1A1918]' : 'text-[#B84A27]'
            }`}
          >
            {statusMsg.text}
          </p>
        )}
      </header>

      {/* Discreet Practice & Retention Strip */}
      <section className="mb-16 grid gap-8 border-b border-[#E6E2DA] pb-12 sm:grid-cols-3">
        <div className="space-y-2">
          <div className="font-mono text-[11px] text-[#625E57]">Prática ao vivo</div>
          <h2 className="font-display text-xl font-medium tracking-tight text-[#1A1918]">
            4 Desafios de Diagnóstico
          </h2>
          <p className="text-xs leading-[1.65] text-[#625E57]">
            Cenários já quebrados para estabilizar nos controles: LR divergindo, overfitting,
            geração caótica (T + Top-p) e chunking/cosseno no RAG.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 font-mono text-[11px]">
            <button
              onClick={() => onSelectLesson('sandbox')}
              className="border-b border-[#E6E2DA] pb-0.5 text-[#1A1918] hover:border-[#1A1918]"
            >
              LR & Overfit
            </button>
            <button
              onClick={() => onSelectLesson('transformer-lab')}
              className="border-b border-[#E6E2DA] pb-0.5 text-[#1A1918] hover:border-[#1A1918]"
            >
              T + Top-p
            </button>
            <button
              onClick={() => onSelectLesson('rag-context')}
              className="border-b border-[#E6E2DA] pb-0.5 text-[#1A1918] hover:border-[#1A1918]"
            >
              RAG
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-[11px] text-[#625E57]">
            Curva de Ebbinghaus{' '}
            {dueReviewCount > 0 && (
              <span className="text-[#B84A27] tabular-nums">· {dueReviewCount} vencidos</span>
            )}
          </div>
          <h2 className="font-display text-xl font-medium tracking-tight text-[#1A1918]">
            Revisão Espaçada
          </h2>
          <p className="text-xs leading-[1.65] text-[#625E57]">
            43 flashcards conceituais com intervalos de 1 a 30 dias salvos localmente no navegador.
          </p>
          <button
            onClick={() => onSelectView('review')}
            className="inline-flex items-center gap-1.5 pt-1 font-mono text-[11px] text-[#1A1918] border-b border-[#E6E2DA] pb-0.5 hover:border-[#1A1918]"
          >
            Abrir revisão
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-[11px] text-[#625E57]">Júnior · Pleno · Sênior</div>
          <h2 className="font-display text-xl font-medium tracking-tight text-[#1A1918]">
            15 Entrevistas Técnicas
          </h2>
          <p className="text-xs leading-[1.65] text-[#625E57]">
            Perguntas reais de ML e Deep Learning com roteiro de resposta, armadilhas comuns e link
            direto para a lição.
          </p>
          <button
            onClick={() => onSelectView('interviews')}
            className="inline-flex items-center gap-1.5 pt-1 font-mono text-[11px] text-[#1A1918] border-b border-[#E6E2DA] pb-0.5 hover:border-[#1A1918]"
          >
            Praticar entrevistas
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </section>

      {/* Modules */}
      <div className="space-y-16">
        {CURRICULUM.map((mod) => {
          const isAvailable = mod.status === 'available';
          return (
            <section key={mod.id} className={isAvailable ? '' : 'opacity-60'}>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-medium tracking-tight text-[#1A1918] sm:text-[28px]">
                  Módulo {mod.number}: {mod.title}
                </h2>

                {isAvailable ? (
                  <span className="font-mono text-xs text-[#625E57] tabular-nums">
                    {mod.lessons.length} lições
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-[#625E57]">
                    <Lock className="h-3 w-3" />
                    Em desenvolvimento
                  </span>
                )}
              </div>

              <p className="mb-6 max-w-[65ch] text-sm leading-[1.68] text-[#625E57]">
                {mod.description}
              </p>

              {isAvailable ? (
                <div className="divide-y divide-[#E6E2DA] border-y border-[#E6E2DA]">
                  {mod.lessons.map((lesson) => {
                    const done = completedIds.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => onSelectLesson(lesson.id)}
                        className="group flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#F3EFE8]/70 sm:px-2"
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="w-8 shrink-0 font-mono text-xs text-[#625E57] tabular-nums">
                            {lesson.number}
                          </span>
                          <div>
                            <h3 className="text-[15px] font-medium text-[#1A1918] group-hover:underline group-hover:decoration-[#1A1918]/30 group-hover:underline-offset-4">
                              {lesson.title}
                            </h3>
                            <p className="mt-0.5 text-sm text-[#625E57]">{lesson.subtitle}</p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          {done ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1A1918]">
                              <Check className="h-3 w-3" />
                              Concluída
                            </span>
                          ) : (
                            <span className="hidden font-mono text-[11px] text-[#625E57] tabular-nums sm:inline">
                              {lesson.duration}
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 text-[#625E57] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1A1918]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#E6E2DA] pt-4 text-xs text-[#625E57]">
                  {mod.topics.map((topic) => (
                    <span key={topic}>{topic}</span>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
