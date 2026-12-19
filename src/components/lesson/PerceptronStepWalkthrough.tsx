import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MathLine } from './MathEquation';

const SCENARIOS = [
  { label: 'Pesos iguais (1.0, 1.0)', w1: 1.0, w2: 1.0, b: -0.5, x1: 1, x2: 0 },
  { label: 'Porta crítica (1.5, 0.2)', w1: 1.5, w2: 0.2, b: -0.5, x1: 0, x2: 1 },
  { label: 'Bias exigente (b = −2.0)', w1: 1.5, w2: 1.0, b: -2.0, x1: 1, x2: 0 },
] as const;

export function PerceptronStepWalkthrough() {
  const [scenIdx, setScenIdx] = useState(0);
  const [stage, setStage] = useState(0);

  const s = SCENARIOS[scenIdx];
  const p1 = s.w1 * s.x1;
  const p2 = s.w2 * s.x2;
  const sumW = p1 + p2;
  const z = sumW + s.b;
  const yHat = z >= 0 ? 1 : 0;

  const stages = [
    {
      title: 'Etapa 1: Os sensores enviam 0 ou 1',
      explanation: `Na casa, a porta está ${s.x1 === 1 ? 'aberta (x₁ = 1)' : 'fechada (x₁ = 0)'} e a janela está ${s.x2 === 1 ? 'aberta (x₂ = 1)' : 'fechada (x₂ = 0)'}. Esses dois números entram no neurônio.`,
      math: `x₁ = ${s.x1} (${s.x1 === 1 ? 'Porta aberta' : 'Porta fechada'})   |   x₂ = ${s.x2} (${s.x2 === 1 ? 'Janela aberta' : 'Janela fechada'})`,
    },
    {
      title: 'Etapa 2: Cada sensor é multiplicado pelo seu peso',
      explanation: `A porta tem peso w₁ = ${s.w1.toFixed(1)} e a janela tem peso w₂ = ${s.w2.toFixed(1)}. Multiplicamos cada entrada pelo seu peso e somamos a força total dos sensores: ${p1.toFixed(1)} + ${p2.toFixed(1)} = ${sumW.toFixed(1)}.`,
      math: `(${s.w1.toFixed(1)} × ${s.x1}) + (${s.w2.toFixed(1)} × ${s.x2}) = ${sumW.toFixed(1)}`,
    },
    {
      title: 'Etapa 3: O bias (mola do botão) entra na conta',
      explanation: `Somamos o bias b = ${s.b.toFixed(1)} (a força da mola empurrando o botão da sirene para fora). A pontuação final fica z = ${sumW.toFixed(1)} + (${s.b.toFixed(1)}) = ${z > 0 ? `+${z.toFixed(1)}` : z.toFixed(1)}.`,
      math: `z = ${sumW.toFixed(1)} + (${s.b.toFixed(1)}) = ${z > 0 ? `+${z.toFixed(1)}` : z.toFixed(1)}`,
    },
    {
      title: 'Etapa 4: Função degrau traduz z para 1 ou 0',
      explanation:
        yHat === 1
          ? `Como z = +${z.toFixed(1)} é maior ou igual a 0, os sensores venceram a mola do bias! A função degrau traduz isso para ŷ = 1 (Disparar Alarme).`
          : `Como z = ${z.toFixed(1)} ficou abaixo de 0, os sensores não tiveram força suficiente para vencer a mola do bias (${s.b.toFixed(1)}). A função degrau traduz isso para ŷ = 0 (Silêncio).`,
      math: `z = ${z > 0 ? `+${z.toFixed(1)}` : z.toFixed(1)} ${yHat === 1 ? '≥ 0 → ŷ = 1 (Disparar Alarme)' : '< 0 → ŷ = 0 (Silêncio)'}`,
    },
  ];

  const current = stages[stage];

  return (
    <div className="my-6 space-y-6">
      {/* Header & scenario underline tabs (zero closed cards) */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6E2DA] pb-3">
        <h4 className="font-display text-lg font-medium text-[#1A1918]">
          Alarme Residencial: pesos e bias em ação
        </h4>
        <div className="flex flex-wrap gap-4 text-xs">
          {SCENARIOS.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setScenIdx(idx)}
              className={`border-b-2 pb-1 transition-colors ${
                scenIdx === idx
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage tabs */}
      <div className="flex flex-wrap gap-6 border-b border-[#E6E2DA]">
        {['1. Sensores', '2. Pesos', '3. Bias', '4. Decisão'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => setStage(idx)}
            className={`-mb-px border-b-2 pb-2.5 font-mono text-xs transition-colors ${
              stage === idx
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Narrative directly on paper */}
      <div className="max-w-[65ch] space-y-3">
        <div className="text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-[15.5px] leading-[1.72] text-[#1A1918]">{current.explanation}</p>
        <div className="border-l-2 border-[#E6E2DA] py-1 pl-4">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* Focused SVG directly on the paper background */}
      <div className="overflow-x-auto py-4">
        <svg viewBox="0 0 640 165" className="mx-auto w-full max-w-[740px]">
          {/* Weight lines */}
          <line
            x1="76"
            y1="48"
            x2="188"
            y2="80"
            stroke="#1D4ED8"
            strokeWidth={stage === 1 ? 2.4 : 1.3}
            opacity={stage >= 1 ? 1 : 0.28}
          />
          <line
            x1="76"
            y1="122"
            x2="188"
            y2="92"
            stroke="#1D4ED8"
            strokeWidth={stage === 1 ? 2.4 : 1.3}
            opacity={stage >= 1 ? 1 : 0.28}
          />
          <text
            x="130"
            y="54"
            textAnchor="middle"
            className="fill-[#1D4ED8] font-mono text-[10px] font-medium tabular-nums"
          >
            w₁={s.w1.toFixed(1)}
          </text>
          <text
            x="130"
            y="122"
            textAnchor="middle"
            className="fill-[#1D4ED8] font-mono text-[10px] font-medium tabular-nums"
          >
            w₂={s.w2.toFixed(1)}
          </text>

          {/* Bias */}
          <line
            x1="252"
            y1="36"
            x2="252"
            y2="60"
            stroke="#B84A27"
            strokeWidth={stage === 2 ? 2.2 : 1.3}
            opacity={stage >= 2 ? 1 : 0.28}
          />
          <rect
            x="210"
            y="10"
            width="84"
            height="26"
            rx="4"
            fill="#F3EFE8"
            stroke={stage === 2 ? '#B84A27' : '#C9C3B8'}
            strokeWidth={stage === 2 ? 1.8 : 1.2}
          />
          <text
            x="252"
            y="27"
            textAnchor="middle"
            className="fill-[#B84A27] font-mono text-[10px] font-medium tabular-nums"
          >
            b = {s.b.toFixed(1)}
          </text>

          {/* Inputs */}
          <g opacity={stage === 0 ? 1 : 0.72}>
            <circle
              cx="52"
              cy="48"
              r="24"
              fill="#F3EFE8"
              stroke={stage === 0 ? '#1D4ED8' : '#C9C3B8'}
              strokeWidth={stage === 0 ? 2 : 1.2}
            />
            <text x="52" y="44" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
              Porta
            </text>
            <text
              x="52"
              y="58"
              textAnchor="middle"
              className="fill-[#1A1918] font-mono text-xs font-semibold tabular-nums"
            >
              {s.x1}
            </text>

            <circle
              cx="52"
              cy="122"
              r="24"
              fill="#F3EFE8"
              stroke={stage === 0 ? '#1D4ED8' : '#C9C3B8'}
              strokeWidth={stage === 0 ? 2 : 1.2}
            />
            <text x="52" y="118" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
              Janela
            </text>
            <text
              x="52"
              y="132"
              textAnchor="middle"
              className="fill-[#1A1918] font-mono text-xs font-semibold tabular-nums"
            >
              {s.x2}
            </text>
          </g>

          {/* Weighted sum + bias */}
          <rect
            x="190"
            y="60"
            width="124"
            height="54"
            rx="4"
            fill="#F3EFE8"
            stroke={stage === 1 || stage === 2 ? '#1A1918' : '#C9C3B8'}
            strokeWidth={stage === 1 || stage === 2 ? 1.8 : 1.2}
          />
          <text x="252" y="80" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
            {stage < 2 ? 'Soma pesos' : 'Pontuação z'}
          </text>
          <text
            x="252"
            y="100"
            textAnchor="middle"
            className="fill-[#1A1918] font-mono text-xs font-semibold tabular-nums"
          >
            {stage < 2 ? sumW.toFixed(1) : z > 0 ? `+${z.toFixed(1)}` : z.toFixed(1)}
          </text>

          {/* Arrow to Step */}
          <line
            x1="314"
            y1="87"
            x2="366"
            y2="87"
            stroke="#1A1918"
            strokeWidth={stage === 3 ? 2 : 1.2}
            opacity={stage >= 3 ? 1 : 0.28}
          />

          {/* Step decision */}
          <rect
            x="368"
            y="60"
            width="110"
            height="54"
            rx="4"
            fill="#F3EFE8"
            stroke={stage === 3 ? '#1A1918' : '#C9C3B8'}
            strokeWidth={stage === 3 ? 1.8 : 1.2}
            opacity={stage >= 3 ? 1 : 0.35}
          />
          <text x="423" y="80" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
            Degrau
          </text>
          <text x="423" y="99" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-medium">
            z ≥ 0 → 1
          </text>

          {/* Output */}
          <line
            x1="478"
            y1="87"
            x2="520"
            y2="87"
            stroke="#1A1918"
            strokeWidth={stage === 3 ? 2 : 1.2}
            opacity={stage >= 3 ? 1 : 0.28}
          />
          <rect
            x="522"
            y="60"
            width="102"
            height="54"
            rx="4"
            fill={
              stage === 3
                ? yHat === 1
                  ? 'rgba(29, 78, 216, 0.08)'
                  : 'rgba(184, 74, 39, 0.09)'
                : '#F3EFE8'
            }
            stroke={stage === 3 ? (yHat === 1 ? '#1D4ED8' : '#B84A27') : '#C9C3B8'}
            strokeWidth={stage === 3 ? 1.8 : 1.2}
            opacity={stage >= 3 ? 1 : 0.35}
          />
          <text x="573" y="81" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
            Decisão ŷ
          </text>
          <text
            x="573"
            y="100"
            textAnchor="middle"
            className={`font-mono text-xs font-semibold ${
              yHat === 1 ? 'fill-[#1D4ED8]' : 'fill-[#B84A27]'
            }`}
          >
            {yHat === 1 ? '1 · Dispara' : '0 · Silêncio'}
          </text>
        </svg>
      </div>

      {/* Stepper controls */}
      <div className="flex items-center justify-between border-t border-[#E6E2DA] pt-4">
        <button
          onClick={() => setStage((s) => Math.max(0, s - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
          Etapa {stage + 1} de {stages.length}
        </span>
        <button
          onClick={() => setStage((s) => Math.min(stages.length - 1, s + 1))}
          disabled={stage === stages.length - 1}
          className="inline-flex items-center gap-1.5 bg-[#1A1918] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] transition-opacity hover:opacity-85 disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
