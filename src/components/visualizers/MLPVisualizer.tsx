import { useEffect, useMemo, useState } from 'react';
import { DATASETS, XOR_MLP_WEIGHTS, evaluateMLPXOR, mlpForward } from '../../engine/math';

interface MLPVisualizerProps {
  preset?: Record<string, unknown>;
}

const HEATMAP_RES = 22;

export function MLPVisualizer({ preset }: MLPVisualizerProps) {
  const [useNonLinearity, setUseNonLinearity] = useState(true);
  const [sampleIndex, setSampleIndex] = useState(1);

  useEffect(() => {
    if (!preset) return;
    if (typeof preset.useNonLinearity === 'boolean') setUseNonLinearity(preset.useNonLinearity);
    if (typeof preset.sampleIndex === 'number') setSampleIndex(preset.sampleIndex);
  }, [preset]);

  const xorPoints = DATASETS.XOR;
  const activePoint = xorPoints[sampleIndex] ?? xorPoints[0];
  const forward = mlpForward(activePoint.x1, activePoint.x2, XOR_MLP_WEIGHTS, useNonLinearity);
  const evaluation = useMemo(() => evaluateMLPXOR(useNonLinearity), [useNonLinearity]);

  const mapSize = 240;
  const minVal = -0.3;
  const maxVal = 1.3;
  const toMapX = (v: number) => ((v - minVal) / (maxVal - minVal)) * mapSize;
  const toMapY = (v: number) => mapSize - ((v - minVal) / (maxVal - minVal)) * mapSize;

  const heatmapCells = useMemo(() => {
    const cells: { x: number; y: number; prob: number }[] = [];
    const step = (maxVal - minVal) / HEATMAP_RES;
    for (let i = 0; i < HEATMAP_RES; i++) {
      for (let j = 0; j < HEATMAP_RES; j++) {
        const x1 = minVal + (i + 0.5) * step;
        const x2 = minVal + (j + 0.5) * step;
        const { prob } = mlpForward(x1, x2, XOR_MLP_WEIGHTS, useNonLinearity);
        cells.push({ x: i, y: HEATMAP_RES - 1 - j, prob });
      }
    }
    return cells;
  }, [useNonLinearity]);

  const cellSize = mapSize / HEATMAP_RES;
  const accPct = Math.round(evaluation.accuracy * 100);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <button
          onClick={() => setUseNonLinearity((v) => !v)}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
            useNonLinearity
              ? 'bg-[#1A1918] text-[#F3EFE8]'
              : 'border border-[#B84A27]/40 bg-[#B84A27]/10 text-[#B84A27]'
          }`}
        >
          Ativação ReLU: {useNonLinearity ? 'LIGADA' : 'DESLIGADA (Linear)'}
        </button>

        <div className="flex items-center gap-2.5">
          <span className="text-xs text-[#625E57]">Acurácia XOR</span>
          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${
              accPct === 100
                ? 'bg-[#2F6F4E]/10 text-[#2F6F4E]'
                : 'bg-[#B84A27]/10 text-[#B84A27]'
            }`}
          >
            {evaluation.correct}/4 ({accPct}%)
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* SVG Network */}
        <figure className="space-y-4 border-t border-[#E6E2DA] pt-5">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-xs font-semibold text-[#1A1918]">Forward Pass (2 → 2 → 1)</span>
            <span className="font-mono text-[11px] text-[#1D4ED8] tabular-nums">
              Entrada ({activePoint.x1}, {activePoint.x2})
            </span>
          </div>

          <svg viewBox="0 0 300 220" className="w-full bg-[#F3EFE8]/70">
            <line x1={55} y1={65} x2={150} y2={65} stroke="#1D4ED8" strokeWidth={1.6} opacity={0.45} />
            <line x1={55} y1={65} x2={150} y2={155} stroke="#1D4ED8" strokeWidth={1.6} opacity={0.45} />
            <line x1={55} y1={155} x2={150} y2={65} stroke="#1D4ED8" strokeWidth={1.6} opacity={0.45} />
            <line x1={55} y1={155} x2={150} y2={155} stroke="#1D4ED8" strokeWidth={1.6} opacity={0.45} />

            <line x1={150} y1={65} x2={245} y2={110} stroke="#2F6F4E" strokeWidth={2} opacity={0.75} />
            <line x1={150} y1={155} x2={245} y2={110} stroke="#B84A27" strokeWidth={2} opacity={0.75} />

            {/* Input Nodes */}
            <g>
              <circle cx={55} cy={65} r={22} fill="#FBF9F5" stroke="#1D4ED8" strokeWidth={1.8} />
              <text x={55} y={61} textAnchor="middle" className="fill-[#625E57] text-[10px]">
                x₁
              </text>
              <text x={55} y={76} textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">
                {activePoint.x1}
              </text>
            </g>
            <g>
              <circle cx={55} cy={155} r={22} fill="#FBF9F5" stroke="#1D4ED8" strokeWidth={1.8} />
              <text x={55} y={151} textAnchor="middle" className="fill-[#625E57] text-[10px]">
                x₂
              </text>
              <text x={55} y={166} textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">
                {activePoint.x2}
              </text>
            </g>

            {/* Hidden Nodes */}
            <g>
              <circle cx={150} cy={65} r={24} fill="#FBF9F5" stroke="#4338CA" strokeWidth={2} />
              <text x={150} y={61} textAnchor="middle" className="fill-[#625E57] text-[9px]">
                h₁ (OR)
              </text>
              <text x={150} y={76} textAnchor="middle" className="fill-[#4338CA] font-mono text-xs font-semibold">
                {forward.h1.toFixed(1)}
              </text>
            </g>
            <g>
              <circle cx={150} cy={155} r={24} fill="#FBF9F5" stroke="#4338CA" strokeWidth={2} />
              <text x={150} y={151} textAnchor="middle" className="fill-[#625E57] text-[9px]">
                h₂ (AND)
              </text>
              <text x={150} y={166} textAnchor="middle" className="fill-[#4338CA] font-mono text-xs font-semibold">
                {forward.h2.toFixed(1)}
              </text>
            </g>

            {/* Output Node */}
            <g>
              <circle
                cx={245}
                cy={110}
                r={26}
                fill="#FBF9F5"
                stroke={forward.pred === activePoint.label ? '#2F6F4E' : '#B84A27'}
                strokeWidth={2.5}
              />
              <text x={245} y={105} textAnchor="middle" className="fill-[#625E57] text-[10px]">
                ŷ (prob)
              </text>
              <text x={245} y={120} textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">
                {forward.prob.toFixed(2)}
              </text>
            </g>
          </svg>

          <div className="mt-4">
            <div className="mb-2 font-mono text-[10px] text-[#625E57]">
              Testar entrada do XOR
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {xorPoints.map((pt, idx) => (
                <button
                  key={idx}
                  onClick={() => setSampleIndex(idx)}
                  className={`rounded-md py-1.5 font-mono text-xs transition-colors ${
                    sampleIndex === idx
                      ? 'bg-[#1A1918] font-semibold text-[#F3EFE8]'
                      : 'border border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
                  }`}
                >
                  ({pt.x1},{pt.x2})→{pt.label}
                </button>
              ))}
            </div>
          </div>
        </figure>

        {/* 2D Non-Linear Decision Boundary */}
        <figure className="flex flex-col items-center space-y-4 border-t border-[#E6E2DA] pt-5">
          <div className="mb-3 flex w-full items-baseline justify-between text-xs">
            <span className="font-semibold text-[#1A1918]">Mapa de Decisão 2D</span>
            <span className="font-mono text-[11px] text-[#625E57]">
              {useNonLinearity ? 'Não-linear' : 'Linear'}
            </span>
          </div>

          <svg
            width={mapSize}
            height={mapSize}
            viewBox={`0 0 ${mapSize} ${mapSize}`}
            className="overflow-hidden bg-[#F3EFE8]/70"
          >
            {heatmapCells.map((c, idx) => {
              const alpha = Math.abs(c.prob - 0.5) * 0.55;
              const fill =
                c.prob >= 0.5
                  ? `rgba(29, 78, 216, ${alpha.toFixed(2)})`
                  : `rgba(184, 74, 39, ${alpha.toFixed(2)})`;
              return (
                <rect
                  key={idx}
                  x={c.x * cellSize}
                  y={c.y * cellSize}
                  width={cellSize + 0.5}
                  height={cellSize + 0.5}
                  fill={fill}
                />
              );
            })}

            {evaluation.results.map(({ point, isCorrect }, idx) => (
              <g key={idx}>
                <circle
                  cx={toMapX(point.x1)}
                  cy={toMapY(point.x2)}
                  r={idx === sampleIndex ? 12 : 9}
                  fill={point.label === 1 ? '#1D4ED8' : '#B84A27'}
                  stroke={isCorrect ? '#2F6F4E' : '#1A1918'}
                  strokeWidth={idx === sampleIndex ? 3 : 2}
                />
                <text
                  x={toMapX(point.x1)}
                  y={toMapY(point.x2) + 3.5}
                  textAnchor="middle"
                  className="fill-[#FBF9F5] font-mono text-[10px] font-semibold"
                >
                  {point.label}
                </text>
              </g>
            ))}
          </svg>
        </figure>
      </div>
    </div>
  );
}
