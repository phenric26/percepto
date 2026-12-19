import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { lossFn, lossGrad } from '../../engine/math';

const CASES = [
  { label: 'Passo Ideal (η = 0.35)', w0: -2.0, lr: 0.35 },
  { label: 'Passo Alto Demais (η = 2.35)', w0: -1.5, lr: 2.35 },
] as const;

export function GradientStepWalkthrough() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [stage, setStage] = useState(0); // 0..3

  const c = CASES[caseIdx];
  const l0 = lossFn(c.w0, 'convex');
  const grad = lossGrad(c.w0, 'convex');
  const delta = -c.lr * grad;
  const w1 = c.w0 + delta;
  const w1Clamped = Math.max(-3.3, Math.min(3.3, w1));
  const l1 = lossFn(w1, 'convex');
  const improved = l1 < l0;

  const stages = [
    {
      title: 'Etapa 1: Onde estamos na curva do erro?',
      explanation: `Começamos com o peso em w = ${c.w0.toFixed(1)}. A altura da curva preta nesse ponto mostra o erro atual: Loss = ${l0.toFixed(2)}. Nosso objetivo é levar essa esfera até o fundo do vale em w = 1.4.`,
      math: `w_atual = ${c.w0.toFixed(2)}   |   Loss atual = ${l0.toFixed(2)}`,
    },
    {
      title: 'Etapa 2: Sentindo a inclinação (Gradiente ∂L/∂w)',
      explanation: `Calculamos a derivada no ponto atual: ∂L/∂w = 0.9 × (${c.w0.toFixed(1)} − 1.4) = ${grad.toFixed(2)}. Como a inclinação é negativa, sabemos que o chão está descendo para a direita — é para lá que precisamos caminhar.`,
      math: `grad = ∂L/∂w = ${grad.toFixed(2)} (inclinação negativa → descer para a direita)`,
    },
    {
      title: 'Etapa 3: Aplicando o tamanho do passo (Learning Rate η)',
      explanation: `Multiplicamos o gradiente pela taxa de aprendizado η = ${c.lr.toFixed(2)} e invertemos o sinal (−η · grad). Isso gera um deslocamento de ${delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)}, levando o peso de ${c.w0.toFixed(2)} para ${w1.toFixed(2)}.`,
      math: `w_novo = ${c.w0.toFixed(2)} − (${c.lr.toFixed(2)} × ${grad.toFixed(2)}) = ${w1.toFixed(2)}`,
    },
    {
      title: 'Etapa 4: Conferindo o novo erro (Loss)',
      explanation: improved
        ? `Em w_novo = ${w1.toFixed(2)}, a Loss caiu de ${l0.toFixed(2)} para ${l1.toFixed(2)}! O passo foi na medida certa: estamos bem mais perto do fundo do vale (1.4).`
        : `Alerta! Com η = ${c.lr.toFixed(2)}, o passo foi grande demais: o peso pulou por cima do fundo (1.4) e foi parar em ${w1.toFixed(2)}, fazendo a Loss explodir de ${l0.toFixed(2)} para ${l1.toFixed(2)} (divergência)!`,
      math: `Loss: ${l0.toFixed(2)} → ${l1.toFixed(2)} (${improved ? 'Convergindo!' : 'Divergiu!'})`,
    },
  ];

  const current = stages[stage];

  const width = 520;
  const height = 165;
  const xMin = -3.5;
  const xMax = 3.5;
  const yMin = 0;
  const yMax = 6.2;
  const toX = (v: number) => ((v - xMin) / (xMax - xMin)) * width;
  const toY = (v: number) => height - ((Math.min(yMax, Math.max(yMin, v)) - yMin) / (yMax - yMin)) * height;

  const curvePath = Array.from({ length: 101 }, (_, i) => {
    const xv = xMin + (i / 100) * (xMax - xMin);
    return `${i === 0 ? 'M' : 'L'} ${toX(xv).toFixed(1)} ${toY(lossFn(xv, 'convex')).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Descendo a Montanha na Neblina
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CASES.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setCaseIdx(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                caseIdx === idx
                  ? 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage Tabs */}
      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Posição', '2. Inclinação', '3. Passo', '4. Resultado'].map((lbl, idx) => (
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

      {/* Focused Curve SVG */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto w-full max-w-[520px]">
          <defs>
            <marker id="gd-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
            </marker>
            <marker id="gd-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
            </marker>
          </defs>

          <path d={curvePath} fill="none" stroke="#1A1918" strokeWidth="2" />

          {/* Minimum marker */}
          <circle cx={toX(1.4)} cy={toY(0.35)} r="4" fill="#2F6F4E" />
          <text x={toX(1.4)} y={toY(0.35) + 14} textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">
            mínimo (w=1.4)
          </text>

          {/* Starting point */}
          <circle
            cx={toX(c.w0)}
            cy={toY(l0)}
            r="7"
            fill={stage === 3 ? '#625E57' : '#B84A27'}
            stroke="#FBF9F5"
            strokeWidth="2"
          />

          {/* Stage 1: Tangent slope */}
          {stage === 1 && (
            <line
              x1={toX(c.w0)}
              y1={toY(l0)}
              x2={toX(c.w0 + 0.7)}
              y2={toY(l0 + grad * 0.7)}
              stroke="#B84A27"
              strokeWidth="2.4"
              markerEnd="url(#gd-err)"
            />
          )}

          {/* Stage 2 & 3: Jump arrow + landing point */}
          {stage >= 2 && (
            <>
              <line
                x1={toX(c.w0)}
                y1={toY(l0)}
                x2={toX(w1Clamped)}
                y2={toY(lossFn(w1Clamped, 'convex'))}
                stroke={improved ? '#1D4ED8' : '#B84A27'}
                strokeWidth="2"
                strokeDasharray="4 3"
                markerEnd={improved ? 'url(#gd-arr)' : 'url(#gd-err)'}
              />
              {stage === 3 && (
                <circle
                  cx={toX(w1Clamped)}
                  cy={toY(lossFn(w1Clamped, 'convex'))}
                  r="7.5"
                  fill={improved ? '#2F6F4E' : '#B84A27'}
                  stroke="#FBF9F5"
                  strokeWidth="2"
                />
              )}
            </>
          )}
        </svg>
      </div>

      {/* Stepper */}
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
