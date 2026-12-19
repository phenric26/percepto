import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type OptId = 'sgd' | 'momentum' | 'adam';

const SCENARIOS: Record<
  OptId,
  {
    label: string;
    tone: string;
    color: string;
    stepsLabel: string;
    path: string;
    stageCopy: { title: string; explanation: string; math: string }[];
  }
> = {
  sgd: {
    label: 'SGD puro',
    tone: 'bg-[#B84A27] text-[#FBF9F5]',
    color: '#B84A27',
    stepsLabel: '~10.000 passos',
    path: 'M 68 128 L 96 48 L 132 128 L 172 54 L 214 122 L 258 62 L 302 114 L 348 70 L 392 106 L 434 86',
    stageCopy: [
      {
        title: 'Etapa 1: O cânion estreito engana o SGD',
        explanation:
          'Neste vale estreito, a parede vertical (w₁) é 10× mais íngreme do que a pista horizontal (w₂). O SGD puro olha só para a inclinação deste instante: ele dá um passo gigante para cima/baixo atravessando a parede e quase não avança rumo ao mínimo.',
        math: 'w₁ grad = +10.0 (parede íngreme)   |   w₂ grad = −1.0 (piso suave)',
      },
      {
        title: 'Etapa 2: Mesmo passo para todos os pesos',
        explanation:
          'Como o SGD usa uma única taxa de aprendizado (lr = 0.15) para todos os parâmetros, reduzir o lr para parar de quicar na parede vertical também congela o avanço horizontal em w₂.',
        math: 'Δw₁ = −0.15 × (+10.0) = −1.50   |   Δw₂ = −0.15 × (−1.0) = +0.15',
      },
      {
        title: 'Etapa 3: Conta de 2 passos seguidos',
        explanation:
          'No passo 1 ele cruza o vale e cai na parede oposta; agora o gradiente vertical inverte para −10.0. No passo 2 ele volta quase para o mesmo ponto em w₁, desperdiçando energia em zigue-zague.',
        math: 'Passo 1: w₁ = +1.0 → −0.5 (cruzou!)   |   Passo 2: w₁ = −0.5 → +1.0 (voltou!)',
      },
      {
        title: 'Etapa 4: Trajetória final no mapa de contorno',
        explanation:
          'A linha tracejada vermelha abaixo mostra o preço do zigue-zague: em vales mal-condicionados, o SGD puro pode exigir cerca de 10.000 passos para chegar ao fundo.',
        math: 'Resultado: alta oscilação · convergência lenta (~10.000 passos)',
      },
    ],
  },
  momentum: {
    label: 'SGD + Momentum',
    tone: 'bg-[#1A1918] text-[#FBF9F5]',
    color: '#1D4ED8',
    stepsLabel: '~3.000 passos',
    path: 'M 68 128 Q 130 56 206 104 Q 286 116 362 90 Q 402 84 434 86',
    stageCopy: [
      {
        title: 'Etapa 1: Uma bola pesada descendo o cânion',
        explanation:
          'O Momentum guarda uma memória da velocidade anterior (mₜ), como uma bola pesada rolando. Normalmente usamos β = 0.9, o que equivale aproximadamente à média dos últimos 10 gradientes.',
        math: 'mₜ = β · mₜ₋₁ + grad   |   com β = 0.9 → janela ≈ 1 / (1 − 0.9) = 10 passos',
      },
      {
        title: 'Etapa 2: Cancelamento automático do zigue-zague',
        explanation:
          'Na direção vertical (w₁), os gradientes trocam de sinal (+10 e −10) e se anulam na soma da velocidade. Já na direção horizontal (w₂), os gradientes sempre apontam para a direita (−1 e −1) e se somam, acelerando o progresso.',
        math: 'm₁: (+10) e (−10) se cancelam   |   m₂: (−1) + (−1) acelera rumo ao vale',
      },
      {
        title: 'Etapa 3: Conta de 2 passos com β = 0.9',
        explanation:
          'Começando do repouso (m₀ = 0), no passo 1 a velocidade é apenas o gradiente. No passo 2, os opostos em w₁ já começam a amortecer (0.9 × 10 − 10 = −1.0), enquanto w₂ ganha embalo (0.9 × (−1) − 1 = −1.9).',
        math: 'Passo 1: m₁ = +10.0, m₂ = −1.0   |   Passo 2: m₁ = −1.0, m₂ = −1.9',
      },
      {
        title: 'Etapa 4: Trajetória final no mapa de contorno',
        explanation:
          'A linha azul mostra o ganho prático: o Momentum reduz as oscilações e acelera na direção útil, caindo de ~10.000 passos para algo entre 3.000 e 5.000 passos no mesmo vale.',
        math: 'Resultado: trajetória suave · ~3× mais rápido que SGD puro',
      },
    ],
  },
  adam: {
    label: 'Adam / AdamW',
    tone: 'bg-[#2F6F4E] text-[#FBF9F5]',
    color: '#2F6F4E',
    stepsLabel: 'Rápido e adaptativo',
    path: 'M 68 128 Q 186 82 434 86',
    stageCopy: [
      {
        title: 'Etapa 1: Dois históricos para cada peso',
        explanation:
          'O Adam junta o melhor de dois mundos: mantém o Momentum (mₜ = média dos gradientes) e o RMSProp (vₜ = média dos gradientes ao quadrado). Assim cada peso ganha seu próprio tamanho de passo adaptativo.',
        math: 'mₜ (direção média)   |   vₜ (força média² para normalizar escalas)',
      },
      {
        title: 'Etapa 2: Normalização pela escala do gradiente',
        explanation:
          'Dividindo o movimento por √vₜ, o peso íngreme w₁ (v₁ grande) recebe um passo bem menor, enquanto o peso suave w₂ (v₂ pequeno) recebe um impulso maior. Ambos chegam ao mínimo em ritmo equilibrado.',
        math: 'Δw₁ ≈ −lr · (+10 / 10) = −1.0 · lr   |   Δw₂ ≈ −lr · (−1 / 1) = +1.0 · lr',
      },
      {
        title: 'Etapa 3: Correção de viés + AdamW',
        explanation:
          'Nos primeiros passos mₜ e vₜ nascem em zero, então o Adam divide por (1 − βᵗ) para corrigir esse arranque tímido. Já o AdamW aplica o weight decay separado da divisão por √vₜ, virando o padrão de GPT, Llama e BERT.',
        math: 'w ← w − lr · (m̂ₜ / (√v̂ₜ + ε)) − lr · λ · w   (AdamW)',
      },
      {
        title: 'Etapa 4: Trajetória final no mapa de contorno',
        explanation:
          'A linha verde vai quase em linha reta até o mínimo. É por unir direção suave (Momentum) com taxa individual por peso (RMSProp) que o AdamW resolve ~80% dos treinos modernos com defaults simples.',
        math: 'Defaults modernos: lr = 1e-4 a 3e-4 · β₁ = 0.9 · β₂ = 0.95/0.999',
      },
    ],
  },
};

export function OptimizersStepWalkthrough() {
  const [opt, setOpt] = useState<OptId>('sgd');
  const [stage, setStage] = useState(0);

  const scenario = SCENARIOS[opt];
  const current = scenario.stageCopy[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Descendo um cânion estreito: comparando otimizadores
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SCENARIOS) as OptId[]).map((id) => (
            <button
              key={id}
              onClick={() => setOpt(id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                opt === id
                  ? SCENARIOS[id].tone
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {SCENARIOS[id].label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage tabs */}
      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Problema', '2. Regra', '3. Conta', '4. Trajetória'].map((lbl, idx) => (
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

      {/* Focused Visual Stage */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 490 165" className="mx-auto w-full max-w-[490px]">
          {/* Contour ellipses */}
          <ellipse cx="434" cy="86" rx="345" ry="56" fill="none" stroke="#E6E2DA" strokeWidth="1.2" />
          <ellipse cx="434" cy="86" rx="230" ry="38" fill="none" stroke="#D3DAE5" strokeWidth="1.2" />
          <ellipse cx="434" cy="86" rx="115" ry="20" fill="none" stroke="#BAC4D4" strokeWidth="1.2" />

          {/* Ghost paths when on final stage */}
          {stage === 3 &&
            (Object.keys(SCENARIOS) as OptId[])
              .filter((id) => id !== opt)
              .map((id) => (
                <path
                  key={id}
                  d={SCENARIOS[id].path}
                  fill="none"
                  stroke={SCENARIOS[id].color}
                  strokeWidth="1.5"
                  opacity="0.22"
                  strokeDasharray={id === 'sgd' ? '4 2' : undefined}
                />
              ))}

          {/* Active optimizer path */}
          <path
            d={scenario.path}
            fill="none"
            stroke={scenario.color}
            strokeWidth="2.8"
            strokeDasharray={opt === 'sgd' ? '5 3' : undefined}
          />

          {/* Axes labels */}
          <text x="16" y="88" className="fill-[#625E57] font-mono text-[9.5px]">w₁</text>
          <text x="245" y="156" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">
            w₂ (direção suave até o mínimo)
          </text>

          {/* Start & Target */}
          <circle cx="68" cy="128" r="6" fill="#1A1918" />
          <text x="68" y="145" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9px] font-semibold">
            Início
          </text>
          <circle cx="434" cy="86" r="7" fill="#2F6F4E" stroke="#FBF9F5" strokeWidth="2" />
          <text x="434" y="106" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">
            Mínimo
          </text>

          {/* Tag */}
          <text x="476" y="20" textAnchor="end" fill={scenario.color} className="font-mono text-[10px] font-semibold">
            {scenario.label}: {scenario.stepsLabel}
          </text>
        </svg>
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
          Etapa {stage + 1} de 4
        </span>
        <button
          onClick={() => setStage((s) => Math.min(3, s + 1))}
          disabled={stage === 3}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] hover:opacity-85 disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
