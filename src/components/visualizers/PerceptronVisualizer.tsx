import { useEffect, useMemo, useState } from 'react';
import { DatasetName, evaluatePerceptron, perceptronForward } from '../../engine/math';

interface PerceptronVisualizerProps {
  preset?: Record<string, unknown>;
  onMissionComplete?: (missionId: string) => void;
}

interface ScenarioMeta {
  title: string;
  ruleExplanation: string;
  x1Label: string;
  x1Short: string;
  x2Label: string;
  x2Short: string;
  class1Label: string;
  class0Label: string;
  describeCase: (x1: 0 | 1, x2: 0 | 1) => string;
}

const SCENARIOS: Record<DatasetName, ScenarioMeta> = {
  OR: {
    title: 'Alarme Residencial',
    ruleExplanation: 'Regra OR (OU): basta 1 sensor ativar para disparar.',
    x1Label: 'Porta aberta? (x₁)',
    x1Short: 'Porta (x₁) →',
    x2Label: 'Janela aberta? (x₂)',
    x2Short: 'Janela (x₂) ↑',
    class1Label: 'Disparar Alarme',
    class0Label: 'Silêncio',
    describeCase: (x1, x2) =>
      `A porta está ${x1 === 1 ? 'aberta (1)' : 'fechada (0)'} e a janela está ${
        x2 === 1 ? 'aberta (1)' : 'fechada (0)'
      }.`,
  },
  AND: {
    title: 'Autenticação 2FA',
    ruleExplanation: 'Regra AND (E): exige os 2 fatores corretos juntos.',
    x1Label: 'Senha correta? (x₁)',
    x1Short: 'Senha (x₁) →',
    x2Label: 'Código SMS ok? (x₂)',
    x2Short: 'Código SMS (x₂) ↑',
    class1Label: 'Acesso Liberado',
    class0Label: 'Bloqueado',
    describeCase: (x1, x2) =>
      `A senha está ${x1 === 1 ? 'correta (1)' : 'errada (0)'} e o código SMS está ${
        x2 === 1 ? 'confirmado (1)' : 'ausente (0)'
      }.`,
  },
  XOR: {
    title: 'Luz com 2 Interruptores',
    ruleExplanation: 'Regra XOR (OU exclusivo): só acende se estiverem em posições diferentes.',
    x1Label: 'Interruptor A (x₁)',
    x1Short: 'Interruptor A (x₁) →',
    x2Label: 'Interruptor B (x₂)',
    x2Short: 'Interruptor B (x₂) ↑',
    class1Label: 'Luz Acesa',
    class0Label: 'Luz Apagada',
    describeCase: (x1, x2) =>
      `O interruptor A está ${x1 === 1 ? 'ligado (1)' : 'desligado (0)'} e o interruptor B está ${
        x2 === 1 ? 'ligado (1)' : 'desligado (0)'
      }.`,
  },
};

const GRID_RES = 24;

export function PerceptronVisualizer({ preset, onMissionComplete }: PerceptronVisualizerProps) {
  const [dataset, setDataset] = useState<DatasetName>('OR');
  const [w1, setW1] = useState(1.0);
  const [w2, setW2] = useState(1.0);
  const [bias, setBias] = useState(-0.5);
  const [testX1, setTestX1] = useState<0 | 1>(1);
  const [testX2, setTestX2] = useState<0 | 1>(0);

  useEffect(() => {
    if (!preset) return;
    if (preset.dataset) setDataset(preset.dataset as DatasetName);
    if (typeof preset.w1 === 'number') setW1(preset.w1);
    if (typeof preset.w2 === 'number') setW2(preset.w2);
    if (typeof preset.bias === 'number') setBias(preset.bias);
  }, [preset]);

  const scenario = SCENARIOS[dataset];

  const evaluation = useMemo(
    () => evaluatePerceptron(dataset, w1, w2, bias),
    [dataset, w1, w2, bias],
  );

  useEffect(() => {
    if (dataset === 'AND' && evaluation.accuracy === 1) {
      onMissionComplete?.('mission-and-100');
    }
  }, [dataset, evaluation.accuracy, onMissionComplete]);

  const activeCase = perceptronForward(testX1, testX2, w1, w2, bias);

  const size = 340;
  const minVal = -0.4;
  const maxVal = 1.4;
  const toSvgX = (x: number) => ((x - minVal) / (maxVal - minVal)) * size;
  const toSvgY = (y: number) => size - ((y - minVal) / (maxVal - minVal)) * size;

  const boundaryLine = useMemo(() => {
    if (Math.abs(w2) > 0.05) {
      const yAtMin = (-w1 * minVal - bias) / w2;
      const yAtMax = (-w1 * maxVal - bias) / w2;
      return { x1: toSvgX(minVal), y1: toSvgY(yAtMin), x2: toSvgX(maxVal), y2: toSvgY(yAtMax) };
    }
    if (Math.abs(w1) > 0.05) {
      const xConst = -bias / w1;
      return { x1: toSvgX(xConst), y1: 0, x2: toSvgX(xConst), y2: size };
    }
    return null;
  }, [w1, w2, bias]);

  const cells = useMemo(() => {
    const out: { x: number; y: number; active: boolean }[] = [];
    const step = (maxVal - minVal) / GRID_RES;
    for (let i = 0; i < GRID_RES; i++) {
      for (let j = 0; j < GRID_RES; j++) {
        const x1 = minVal + (i + 0.5) * step;
        const x2 = minVal + (j + 0.5) * step;
        const { output } = perceptronForward(x1, x2, w1, w2, bias);
        out.push({ x: i, y: GRID_RES - 1 - j, active: output === 1 });
      }
    }
    return out;
  }, [w1, w2, bias]);

  const cellSize = size / GRID_RES;
  const accPct = Math.round(evaluation.accuracy * 100);

  return (
    <div className="space-y-8">
      {/* Open editorial controls strip */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6E2DA] pb-4">
        <div className="flex flex-wrap items-baseline gap-5">
          <span className="font-mono text-xs text-[#625E57]">Cenário</span>
          <div className="flex items-center gap-4">
            {(['OR', 'AND', 'XOR'] as DatasetName[]).map((ds) => (
              <button
                key={ds}
                onClick={() => setDataset(ds)}
                className={`-mb-[17px] border-b-2 pb-4 font-mono text-xs transition-colors ${
                  dataset === ds
                    ? 'border-[#1A1918] font-semibold text-[#1A1918]'
                    : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
                }`}
              >
                {ds}
              </button>
            ))}
          </div>
          <span className="hidden text-xs text-[#625E57] sm:inline">{scenario.title}</span>
        </div>

        <div className="flex items-baseline gap-2.5 text-xs">
          <span className="text-[#625E57]">Acurácia</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              accPct === 100 ? 'text-[#1D4ED8]' : 'text-[#B84A27]'
            }`}
          >
            {evaluation.correct}/{evaluation.total} ({accPct}%)
          </span>
        </div>
      </div>

      {/* Natural-language story & toggles directly on paper */}
      <div className="max-w-[65ch] space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-medium text-[#1A1918]">
            Caso ativo: {scenario.title}
          </h3>
          <span className="text-xs text-[#625E57]">{scenario.ruleExplanation}</span>
        </div>

        <div className="space-y-2 border-l-2 border-[#E6E2DA] py-1 pl-4 text-sm leading-[1.7] text-[#1A1918]">
          <p>
            <strong>{scenario.describeCase(testX1, testX2)}</strong> Coordenada no plano:{' '}
            <span className="font-mono font-semibold tabular-nums">
              ({testX1}, {testX2})
            </span>
            .
          </p>
          <p className="text-[#625E57]">
            <span className="font-mono text-[#1D4ED8] tabular-nums">
              ({w1.toFixed(1)}×{testX1} = {(w1 * testX1).toFixed(1)})
            </span>{' '}
            +{' '}
            <span className="font-mono text-[#1D4ED8] tabular-nums">
              ({w2.toFixed(1)}×{testX2} = {(w2 * testX2).toFixed(1)})
            </span>{' '}
            +{' '}
            <span className="font-mono text-[#B84A27] tabular-nums">({bias.toFixed(1)})</span> ={' '}
            <span className="font-mono font-semibold text-[#1A1918] tabular-nums">
              z = {activeCase.z.toFixed(2)}
            </span>{' '}
            →{' '}
            <strong className={activeCase.output === 1 ? 'text-[#1D4ED8]' : 'text-[#B84A27]'}>
              {activeCase.output === 1 ? scenario.class1Label : scenario.class0Label}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-8 pt-1 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-[#625E57]">{scenario.x1Label}</span>
            <button
              onClick={() => setTestX1((v) => (v === 1 ? 0 : 1))}
              className={`border-b-2 pb-0.5 font-mono font-medium transition-colors ${
                testX1 === 1
                  ? 'border-[#1D4ED8] text-[#1D4ED8]'
                  : 'border-[#E6E2DA] text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {testX1 === 1 ? 'Sim (1)' : 'Não (0)'}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#625E57]">{scenario.x2Label}</span>
            <button
              onClick={() => setTestX2((v) => (v === 1 ? 0 : 1))}
              className={`border-b-2 pb-0.5 font-mono font-medium transition-colors ${
                testX2 === 1
                  ? 'border-[#1D4ED8] text-[#1D4ED8]'
                  : 'border-[#E6E2DA] text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {testX2 === 1 ? 'Sim (1)' : 'Não (0)'}
            </button>
          </div>
        </div>
      </div>

      {/* Asymmetric Open Visual Grid (Ciechanowski style: SVG directly on paper) */}
      <div className="grid gap-10 md:grid-cols-[auto_1fr] md:items-start">
        <figure className="flex flex-col items-start">
          <div className="mb-2.5 flex w-full items-baseline justify-between gap-4">
            <span className="text-xs font-medium text-[#1A1918]">Mapa de decisão 2D</span>
            <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
              {w1.toFixed(1)}x₁ + {w2.toFixed(1)}x₂ + ({bias.toFixed(1)}) = 0
            </span>
          </div>

          {/* Single allowed visual boundary: the interactive SVG plot itself */}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[340px] border border-[#E6E2DA] bg-[#FBF9F5]"
          >
            {cells.map((c, idx) => (
              <rect
                key={idx}
                x={c.x * cellSize}
                y={c.y * cellSize}
                width={cellSize + 0.5}
                height={cellSize + 0.5}
                fill={c.active ? 'rgba(29, 78, 216, 0.10)' : 'rgba(184, 74, 39, 0.08)'}
              />
            ))}

            <line
              x1={0}
              y1={toSvgY(0)}
              x2={size}
              y2={toSvgY(0)}
              stroke="#C9C3B8"
              strokeDasharray="3 3"
            />
            <line
              x1={toSvgX(0)}
              y1={0}
              x2={toSvgX(0)}
              y2={size}
              stroke="#C9C3B8"
              strokeDasharray="3 3"
            />

            <text
              x={size - 8}
              y={size - 8}
              textAnchor="end"
              className="fill-[#625E57] font-mono text-[10px]"
            >
              {scenario.x1Short}
            </text>
            <text
              x={8}
              y={16}
              textAnchor="start"
              className="fill-[#625E57] font-mono text-[10px]"
            >
              {scenario.x2Short}
            </text>

            {boundaryLine && (
              <line
                x1={boundaryLine.x1}
                y1={boundaryLine.y1}
                x2={boundaryLine.x2}
                y2={boundaryLine.y2}
                stroke="#1A1918"
                strokeWidth={2}
              />
            )}

            {evaluation.predictions.map(({ point, isCorrect }, idx) => {
              const isSelected = point.x1 === testX1 && point.x2 === testX2;
              return (
                <g
                  key={idx}
                  onClick={() => {
                    setTestX1(point.x1 as 0 | 1);
                    setTestX2(point.x2 as 0 | 1);
                  }}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      cx={toSvgX(point.x1)}
                      cy={toSvgY(point.x2)}
                      r={17}
                      fill="none"
                      stroke="#1A1918"
                      strokeWidth={1.4}
                      strokeDasharray="3 2"
                    />
                  )}
                  <circle
                    cx={toSvgX(point.x1)}
                    cy={toSvgY(point.x2)}
                    r={11}
                    fill={point.label === 1 ? '#1D4ED8' : '#B84A27'}
                    stroke={isCorrect ? '#FBF9F5' : '#1A1918'}
                    strokeWidth={isCorrect ? 1.8 : 2.6}
                  />
                  <text
                    x={toSvgX(point.x1)}
                    y={toSvgY(point.x2) + 4}
                    textAnchor="middle"
                    className="fill-[#FBF9F5] font-mono text-[11px] font-semibold"
                  >
                    {point.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <figcaption className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#625E57]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" /> {scenario.class1Label} (1)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#B84A27]" /> {scenario.class0Label} (0)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#1A1918]" /> Erro atual
            </span>
          </figcaption>
        </figure>

        {/* Open sliders & Tufte-style tabular readout */}
        <div className="space-y-8">
          <div className="space-y-5">
            <h3 className="font-mono text-xs text-[#625E57]">Parâmetros do neurônio</h3>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-[#1A1918]">
                  Peso w₁ ({scenario.x1Label.split(' (')[0]})
                </span>
                <span className="font-mono font-medium text-[#1D4ED8] tabular-nums">
                  {w1.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.1}
                value={w1}
                onChange={(e) => setW1(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-[#1A1918]">
                  Peso w₂ ({scenario.x2Label.split(' (')[0]})
                </span>
                <span className="font-mono font-medium text-[#1D4ED8] tabular-nums">
                  {w2.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.1}
                value={w2}
                onChange={(e) => setW2(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-[#1A1918]">Bias b (rigor / nota de corte)</span>
                <span className="font-mono font-medium text-[#B84A27] tabular-nums">
                  {bias.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.1}
                value={bias}
                onChange={(e) => setBias(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div className="border-t border-[#E6E2DA] pt-5">
            <div className="mb-3 font-mono text-xs text-[#625E57]">
              Todos os 4 casos ({scenario.title})
            </div>
            <div className="grid grid-cols-4 border-b border-[#E6E2DA] pb-1.5 text-left font-mono text-[11px] text-[#625E57]">
              <span>Caso</span>
              <span>z</span>
              <span>Prev</span>
              <span className="text-right">Alvo</span>
            </div>
            <div className="divide-y divide-[#E6E2DA] font-mono text-xs tabular-nums">
              {evaluation.predictions.map(({ point, z, pred, isCorrect }, i) => {
                const isSelected = point.x1 === testX1 && point.x2 === testX2;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setTestX1(point.x1 as 0 | 1);
                      setTestX2(point.x2 as 0 | 1);
                    }}
                    className={`grid w-full grid-cols-4 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#F3EFE8] font-medium text-[#1A1918]'
                        : 'hover:bg-[#F3EFE8]/60'
                    }`}
                  >
                    <span className="text-[#1A1918]">
                      ({point.x1}, {point.x2})
                    </span>
                    <span className="text-[#625E57]">{z.toFixed(1)}</span>
                    <span className={isCorrect ? 'text-[#1D4ED8]' : 'text-[#B84A27]'}>
                      {pred}
                    </span>
                    <span className="text-right text-[#1A1918]">{point.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
