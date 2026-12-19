import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

// Deterministic smooth-curve points with mild noise representing hours studied vs pass/fail trend
const TRAIN_PTS = [
  { x: 0.12, y: 0.22 },
  { x: 0.22, y: 0.42 },
  { x: 0.34, y: 0.36 },
  { x: 0.46, y: 0.62 },
  { x: 0.58, y: 0.48 },
  { x: 0.72, y: 0.74 },
  { x: 0.86, y: 0.78 },
];

const TEST_PTS = [
  { x: 0.18, y: 0.30 },
  { x: 0.40, y: 0.52 },
  { x: 0.66, y: 0.68 },
  { x: 0.80, y: 0.74 },
];

type Mode = 'underfit' | 'good' | 'overfit';

export function OverfittingStepWalkthrough() {
  const [stage, setStage] = useState(0); // 0..3
  const [mode, setMode] = useState<Mode>('overfit');

  const w = 520;
  const h = 190;
  const padX = 40;
  const padY = 24;
  const toX = (x: number) => padX + x * (w - padX * 2);
  const toY = (y: number) => h - padY - y * (h - padY * 2);

  // Curves representing the 3 capacities
  const flatPath = `M ${toX(0.06)} ${toY(0.51)} L ${toX(0.94)} ${toY(0.51)}`;
  const goodPath = `M ${toX(0.06)} ${toY(0.18)} Q ${toX(0.45)} ${toY(0.48)} ${toX(0.94)} ${toY(0.84)}`;
  const overfitPath = [
    `M ${toX(0.08)} ${toY(0.10)}`,
    `L ${toX(0.12)} ${toY(0.22)}`,
    `L ${toX(0.22)} ${toY(0.42)}`,
    `L ${toX(0.34)} ${toY(0.36)}`,
    `L ${toX(0.46)} ${toY(0.62)}`,
    `L ${toX(0.58)} ${toY(0.48)}`,
    `L ${toX(0.72)} ${toY(0.74)}`,
    `L ${toX(0.86)} ${toY(0.78)}`,
    `L ${toX(0.92)} ${toY(0.90)}`,
  ].join(' ');

  const effectiveMode: Mode =
    stage === 1 ? 'underfit' : stage === 2 ? 'overfit' : stage === 3 ? 'good' : mode;

  const stats: Record<Mode, { trainLoss: string; testLoss: string; verdict: string }> = {
    underfit: {
      trainLoss: '0.42',
      testLoss: '0.45',
      verdict: 'Alto erro em ambos (Underfitting): o modelo ignorou a tendência real.',
    },
    overfit: {
      trainLoss: '0.01',
      testLoss: '0.38',
      verdict: 'Erro zero no treino, mas alto no teste (Overfitting): o modelo decorou o ruído.',
    },
    good: {
      trainLoss: '0.09',
      testLoss: '0.11',
      verdict: 'Erro baixo e próximo no treino e no teste: o modelo aprendeu o padrão geral!',
    },
  };

  const stages = [
    {
      title: 'Etapa 1: Separando dados de Treino e Teste',
      explanation:
        'Antes de treinar, escondemos parte dos dados como uma "prova final" que a rede nunca vê durante o ajuste de pesos. No gráfico, os pontos azuis são o Treino (estudo) e os pontos pretos vazados são o Teste (prova inédita).',
      math: 'Treino: 7 pontos conhecidos   |   Teste: 4 pontos inéditos',
    },
    {
      title: 'Etapa 2: Modelo simples demais (Underfitting)',
      explanation:
        'Uma linha horizontal quase reta não tem flexibilidade para acompanhar a subida real dos dados. Por isso o erro fica alto tanto no treino quanto no teste.',
      math: `Loss treino = ${stats.underfit.trainLoss}   |   Loss teste = ${stats.underfit.testLoss}`,
    },
    {
      title: 'Etapa 3: Modelo complexo demais (Overfitting)',
      explanation:
        'Sem regularização, o modelo cria uma linha em zigue-zague que acerta 100% dos pontos de treino passando por cima de cada desvio aleatório. Na prova inédita (pontos pretos), o erro dispara!',
      math: `Loss treino = ${stats.overfit.trainLoss}   |   Loss teste = ${stats.overfit.testLoss} (alerta!)`,
    },
    {
      title: 'Etapa 4: Regularização L2 suaviza a curva',
      explanation:
        'A regularização penaliza pesos exageradamente grandes (os responsáveis pelas curvas bruscas). O resultado é uma curva suave que erra um pouquinho no ruído do treino, mas acerta muito melhor nos dados inéditos de teste.',
      math: `Loss treino = ${stats.good.trainLoss}   |   Loss teste = ${stats.good.testLoss} (generalizou!)`,
    },
  ];

  const current = stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Estudar para aprender vs. decorar o gabarito
          </h4>
        </div>

        <div className="flex flex-wrap gap-1">
          {(
            [
              ['underfit', 'Simples demais'],
              ['good', 'Equilibrado (L2)'],
              ['overfit', 'Decorou (Overfit)'],
            ] as [Mode, string][]
          ).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => {
                setMode(k);
                setStage(k === 'underfit' ? 1 : k === 'overfit' ? 2 : 3);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                effectiveMode === k && stage > 0
                  ? k === 'good'
                    ? 'bg-[#2F6F4E] text-[#FBF9F5]'
                    : k === 'overfit'
                      ? 'bg-[#B84A27] text-[#FBF9F5]'
                      : 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Stage tabs */}
      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Divisão', '2. Underfit', '3. Overfit', '4. Regularizado'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => setStage(idx)}
            className={`rounded py-1.5 font-mono text-[11px] font-medium transition-colors ${
              stage === idx
                ? 'bg-[#1A1918] text-[#FBF9F5]'
                : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Explanation */}
      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* Focused SVG chart */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto w-full max-w-[520px]">
          {/* Axes */}
          <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="#C9C3B8" strokeWidth="1.2" />
          <line x1={padX} y1={padY} x2={padX} y2={h - padY} stroke="#C9C3B8" strokeWidth="1.2" />
          <text x={w - padX} y={h - 6} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">
            Horas de estudo →
          </text>
          <text x={padX + 6} y={padY + 6} textAnchor="start" className="fill-[#625E57] font-mono text-[9px]">
            Nota na prova ↑
          </text>

          {/* Fitted model curve */}
          {stage >= 1 && (
            <path
              d={
                effectiveMode === 'underfit'
                  ? flatPath
                  : effectiveMode === 'overfit'
                    ? overfitPath
                    : goodPath
              }
              fill="none"
              stroke={
                effectiveMode === 'good'
                  ? '#2F6F4E'
                  : effectiveMode === 'overfit'
                    ? '#B84A27'
                    : '#1A1918'
              }
              strokeWidth="2.4"
            />
          )}

          {/* Train points (filled cobalt) */}
          {TRAIN_PTS.map((pt, i) => (
            <circle
              key={`tr-${i}`}
              cx={toX(pt.x)}
              cy={toY(pt.y)}
              r="5.5"
              fill="#1D4ED8"
              stroke="#FBF9F5"
              strokeWidth="1.5"
            />
          ))}

          {/* Test points (crisp hollow black ring) */}
          {TEST_PTS.map((pt, i) => (
            <circle
              key={`te-${i}`}
              cx={toX(pt.x)}
              cy={toY(pt.y)}
              r="5.8"
              fill="#FBF9F5"
              stroke="#1A1918"
              strokeWidth="2"
            />
          ))}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E2DA] pt-2 text-[11px] text-[#625E57]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" /> Treino (visto)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#1A1918] bg-[#FBF9F5]" /> Teste (inédito)
            </span>
          </div>
          {stage >= 1 && (
            <span className="font-medium text-[#1A1918]">{stats[effectiveMode].verdict}</span>
          )}
        </div>
      </div>

      {/* Stepper buttons */}
      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setStage((s) => Math.max(0, s - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">
          Etapa {stage + 1} de {stages.length}
        </span>
        <button
          onClick={() => setStage((s) => Math.min(stages.length - 1, s + 1))}
          disabled={stage === stages.length - 1}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] hover:opacity-85 disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
