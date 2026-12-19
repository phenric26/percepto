import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface RawPoint {
  x1: number;
  x2: number;
  label: 0 | 1;
}

const CIRCLE_POINTS: RawPoint[] = [
  // Inner safe zone (class 1)
  { x1: 0.2, x2: 0.1, label: 1 },
  { x1: -0.2, x2: 0.15, label: 1 },
  { x1: 0.0, x2: -0.22, label: 1 },
  { x1: -0.15, x2: -0.15, label: 1 },
  // Outer ring (class 0)
  { x1: 0.8, x2: 0.2, label: 0 },
  { x1: -0.75, x2: 0.35, label: 0 },
  { x1: 0.3, x2: -0.8, label: 0 },
  { x1: -0.6, x2: -0.6, label: 0 },
];

const XOR_POINTS: RawPoint[] = [
  { x1: -0.7, x2: -0.7, label: 0 },
  { x1: 0.7, x2: 0.7, label: 0 },
  { x1: -0.7, x2: 0.7, label: 1 },
  { x1: 0.7, x2: -0.7, label: 1 },
];

export function FeatureEngStepWalkthrough() {
  const [scenario, setScenario] = useState<'circles' | 'xor'>('circles');
  const [stage, setStage] = useState(0); // 0..3

  const isCircles = scenario === 'circles';
  const pts = isCircles ? CIRCLE_POINTS : XOR_POINTS;

  const stages = isCircles
    ? [
        {
          title: 'Etapa 1: Dados crus (x₁, x₂) de um radar de segurança',
          explanation:
            'Imagine um drone no centro (0, 0). Pontos azuis (Classe 1) estão perto do drone (zona segura) e pontos vermelhos (Classe 0) estão longe (fora do raio). Olhando apenas (x₁, x₂) crus, uma linha reta falha completamente.',
          math: 'Entradas atuais: [x₁, x₂]   →   círculo cercado por anel (não-linear)',
        },
        {
          title: 'Etapa 2: Aplicando a transformação x₁² e x₂²',
          explanation:
            'Elevamos cada coordenada ao quadrado: o sinal negativo some! Quem está perto do centro (ex.: x₁ = −0.2, x₂ = 0.15) vira valores pequenos (0.04, 0.02); quem está longe (ex.: x₁ = 0.8, x₂ = 0.2) vira valores grandes (0.64, 0.04).',
          math: 'Exemplo perto: (−0.2)² = 0.04, (0.15)² = 0.02   |   Longe: (0.8)² = 0.64, (0.2)² = 0.04',
        },
        {
          title: 'Etapa 3: Os pontos mudam de lugar no novo gráfico',
          explanation:
            'Plotando os mesmos pontos usando as novas features (x₁², x₂²), todos os pontos azuis se agrupam perto da origem (0, 0), enquanto os vermelhos são empurrados para longe!',
          math: 'Novas entradas: [x₁², x₂²]   →   todos os azuis juntos perto de (0, 0)',
        },
        {
          title: 'Etapa 4: Agora 1 única reta resolve 100%!',
          explanation:
            'Com x₁² e x₂², o neurônio não precisa mais de camada oculta: basta a reta x₁² + x₂² = 0.30 para separar com 100% de precisão quem está dentro do raio de quem está fora.',
          math: 'Shape: [2] → [1]   |   Se x₁² + x₂² ≤ 0.30 → Seguro (Classe 1)',
        },
      ]
    : [
        {
          title: 'Etapa 1: Dados crus (x₁, x₂) no padrão XOR',
          explanation:
            'No XOR, os pontos azuis (1) estão em diagonais opostas (−0.7, +0.7) e (+0.7, −0.7), enquanto os vermelhos (0) estão em (−0.7, −0.7) e (+0.7, +0.7). Nenhuma linha reta separa esses 4 pontos.',
          math: 'Entradas atuais: [x₁, x₂]   →   diagonais opostas (1 reta falha)',
        },
        {
          title: 'Etapa 2: Criando a feature de interação x₁ · x₂',
          explanation:
            'Multiplicamos os dois números: quando têm o mesmo sinal (ambos positivos ou ambos negativos), x₁·x₂ dá positivo (+0.49). Quando têm sinais opostos, x₁·x₂ dá negativo (−0.49)!',
          math: '(−0.7)×(−0.7) = +0.49 (Classe 0)   |   (−0.7)×(+0.7) = −0.49 (Classe 1)',
        },
        {
          title: 'Etapa 3: Os 4 pontos se separam sozinhos na reta',
          explanation:
            'Apenas olhando o sinal de x₁·x₂, todos os casos azuis foram para o lado esquerdo (negativo) e todos os casos vermelhos foram para o lado direito (positivo).',
          math: 'Novas entradas: [x₁·x₂]   →   negativo = 1  |  positivo = 0',
        },
        {
          title: 'Etapa 4: 1 único neurônio resolve o XOR!',
          explanation:
            'Usando a feature certa, até um Perceptron simples de 1 camada resolve o XOR com 100% de precisão (peso negativo sobre x₁·x₂ e bias = 0).',
          math: 'Shape: [1] → [1]   |   z = −1 · (x₁·x₂) ≥ 0 → Classe 1',
        },
      ];

  const current = stages[stage];

  const size = 240;
  const pad = 28;
  const toRawX = (v: number) => pad + ((v + 1) / 2) * (size - pad * 2);
  const toRawY = (v: number) => size - pad - ((v + 1) / 2) * (size - pad * 2);
  const toSq = (v: number) => pad + v * (size - pad * 2);

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            {isCircles ? 'Radar do Drone (x₁², x₂²)' : 'XOR com 1 neurônio (x₁ · x₂)'}
          </h4>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => {
              setScenario('circles');
              setStage(0);
            }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              isCircles ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            Círculos (x₁², x₂²)
          </button>
          <button
            onClick={() => {
              setScenario('xor');
              setStage(0);
            }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              !isCircles ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            XOR (x₁·x₂)
          </button>
        </div>
      </div>

      {/* Stage tabs */}
      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Crus', '2. Fórmula', '3. Novo mapa', '4. Corte reto'].map((lbl, idx) => (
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

      {/* Before / After visual comparison */}
      <div className="flex flex-col items-center gap-4 space-y-3 py-1 sm:flex-row sm:justify-around">
        {/* Raw plot */}
        <div className="text-center">
          <div className="mb-1 font-mono text-[10px] font-semibold text-[#625E57]">
            Original (x₁, x₂)
          </div>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-[#F3EFE8]/70">
            <line x1={pad} y1={size / 2} x2={size - pad} y2={size / 2} stroke="#C9C3B8" strokeDasharray="3 3" />
            <line x1={size / 2} y1={pad} x2={size / 2} y2={size - pad} stroke="#C9C3B8" strokeDasharray="3 3" />
            {pts.map((pt, i) => (
              <circle
                key={i}
                cx={toRawX(pt.x1)}
                cy={toRawY(pt.x2)}
                r="6.5"
                fill={pt.label === 1 ? '#1D4ED8' : '#B84A27'}
                stroke="#FBF9F5"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        {/* Transformed plot */}
        <div className={`text-center transition-opacity ${stage >= 2 ? 'opacity-100' : 'opacity-35'}`}>
          <div className="mb-1 font-mono text-[10px] font-semibold text-[#2F6F4E]">
            {isCircles ? 'Transformado (x₁², x₂²)' : 'Transformado (x₁ · x₂)'}
          </div>
          {isCircles ? (
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-[#F3EFE8]/70">
              <line x1={pad} y1={size - pad} x2={size - pad} y2={size - pad} stroke="#C9C3B8" />
              <line x1={pad} y1={pad} x2={pad} y2={size - pad} stroke="#C9C3B8" />
              {stage === 3 && (
                <line
                  x1={toSq(0)}
                  y1={size - toSq(0.32)}
                  x2={toSq(0.32)}
                  y2={size - toSq(0)}
                  stroke="#1A1918"
                  strokeWidth="2.2"
                />
              )}
              {pts.map((pt, i) => (
                <circle
                  key={i}
                  cx={toSq(pt.x1 * pt.x1)}
                  cy={size - toSq(pt.x2 * pt.x2)}
                  r="6.5"
                  fill={pt.label === 1 ? '#1D4ED8' : '#B84A27'}
                  stroke="#FBF9F5"
                  strokeWidth="1.5"
                />
              ))}
            </svg>
          ) : (
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-[#F3EFE8]/70">
              <line x1={pad} y1={size / 2} x2={size - pad} y2={size / 2} stroke="#625E57" strokeWidth="1.6" />
              {stage === 3 && (
                <line x1={size / 2} y1={pad + 18} x2={size / 2} y2={size - pad - 18} stroke="#1A1918" strokeWidth="2.2" />
              )}
              {pts.map((pt, i) => {
                const prod = pt.x1 * pt.x2;
                return (
                  <circle
                    key={i}
                    cx={toRawX(prod)}
                    cy={size / 2 + (i % 2 === 0 ? -12 : 12)}
                    r="7"
                    fill={pt.label === 1 ? '#1D4ED8' : '#B84A27'}
                    stroke="#FBF9F5"
                    strokeWidth="1.5"
                  />
                );
              })}
              <text x={pad + 8} y={size / 2 + 40} className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">
                −0.49 (Classe 1)
              </text>
              <text x={size - pad - 8} y={size / 2 + 40} textAnchor="end" className="fill-[#B84A27] font-mono text-[9px] font-semibold">
                +0.49 (Classe 0)
              </text>
            </svg>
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
