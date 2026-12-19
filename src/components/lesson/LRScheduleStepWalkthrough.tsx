import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type SchedId = 'constant' | 'step' | 'cosine' | 'warmup-cosine';

const SCHEDULES: Record<
  SchedId,
  {
    label: string;
    color: string;
    reference: string;
    fn: (t: number) => number; // t in [0, 1] -> ratio in [0, 1]
    stages: { t: number; title: string; explanation: string; math: string }[];
  }
> = {
  constant: {
    label: 'Constante',
    color: '#625E57',
    reference: 'Baseline simples (ex.: lr = 0.01)',
    fn: () => 0.72,
    stages: [
      {
        t: 0.08,
        title: 'Etapa 1: Arranque sem freio',
        explanation:
          'Com lr fixa desde o passo 0, os primeiros pesos (ainda aleatórios) podem levar pancadas grandes dos primeiros gradientes ruidosos.',
        math: 'Passo 0%–10%: lr(t) = 0.0100 (fixa)',
      },
      {
        t: 0.45,
        title: 'Etapa 2: Velocidade constante no meio',
        explanation:
          'Na metade do treino, um valor médio costuma avançar bem. O dilema é escolher um único número que sirva ao mesmo tempo para atravessar a pista e estacionar na vaga.',
        math: 'Passo 45%: lr(t) = 0.0100 (sempre igual)',
      },
      {
        t: 0.88,
        title: 'Etapa 3: Reta final quicando ao redor do mínimo',
        explanation:
          'Perto do fundo do vale, passos grandes demais impedem o modelo de assentar no ponto mais baixo — ele fica oscilando ao redor do mínimo sem melhorar.',
        math: 'Passo 88%: lr(t) = 0.0100 (grande demais para refinar)',
      },
      {
        t: 0.5,
        title: 'Etapa 4: Curva completa',
        explanation:
          'A linha reta é fácil de configurar quando não sabemos quantas épocas vamos rodar, mas perde precisão fina em quase todos os treinos sérios.',
        math: 'Regra: lr(t) = lr₀  |  simples, porém subótima no início e fim',
      },
    ],
  },
  step: {
    label: 'Step Decay',
    color: '#B84A27',
    reference: 'ResNet-50: lr = 0.1 → ×0.1 nas épocas 30, 60, 90',
    fn: (t) => (t < 0.33 ? 1.0 : t < 0.66 ? 0.35 : 0.1),
    stages: [
      {
        t: 0.15,
        title: 'Etapa 1: Fase de exploração (lr alta)',
        explanation:
          'Nos primeiros 30% do treino, o carro anda rápido (lr = 0.1) para percorrer grandes distâncias na paisagem do erro.',
        math: 'Épocas 0–30: lr = 0.100 (100% da velocidade)',
      },
      {
        t: 0.48,
        title: 'Etapa 2: Primeiro degrau (divide por 10)',
        explanation:
          'Ao chegar na época 30, cortamos a taxa bruscamente em 10×. A Loss costuma despencar rápido imediatamente após cada corte!',
        math: 'Épocas 30–60: lr = 0.1 × 0.1¹ = 0.010',
      },
      {
        t: 0.82,
        title: 'Etapa 3: Ajuste fino (divide por 10 de novo)',
        explanation:
          'Na época 60 outro corte leva lr para 0.001 (e na 90 para 0.0001). O trade-off é ter de adivinhar em quais épocas aplicar cada degrau.',
        math: 'Épocas 60–90: lr = 0.1 × 0.1² = 0.001',
      },
      {
        t: 0.66,
        title: 'Etapa 4: Curva em escada (ResNet-50)',
        explanation:
          'Esse esquema clássico treinou a ResNet-50. Hoje costuma ser trocado por decaimentos suaves (Cosine) porque quedas abruptas podem causar picos temporários na Loss.',
        math: 'lr(t) = lr₀ · γ^⌊época / step_size⌋   (γ = 0.1)',
      },
    ],
  },
  cosine: {
    label: 'Cosine Annealing',
    color: '#2F6F4E',
    reference: 'Padrão seguro quando não se quer tunar degraus',
    fn: (t) => 0.1 + 0.45 * (1 + Math.cos(Math.PI * t)),
    stages: [
      {
        t: 0.08,
        title: 'Etapa 1: Início suave perto de lr_max',
        explanation:
          'A curva do cosseno começa quase plana no topo: dá tempo de aproveitar a velocidade máxima antes de começar a frear.',
        math: 't = 0 → cos(0) = +1 → lr = lr_max',
      },
      {
        t: 0.5,
        title: 'Etapa 2: Frenagem acelerada no meio',
        explanation:
          'Perto da metade do treino a curva desce com mais inclinação, reduzindo o passo conforme a rede entra na região mais estreita do vale.',
        math: 't = T/2 → cos(π/2) = 0 → lr = (lr_max + lr_min) / 2',
      },
      {
        t: 0.92,
        title: 'Etapa 3: Pouso delicado em lr_min',
        explanation:
          'No final, o cosseno volta a ficar quase plano perto de lr_min (tipicamente lr_max / 10). O modelo estaciona suavemente na vaga sem quicar.',
        math: 't = T → cos(π) = −1 → lr = lr_min',
      },
      {
        t: 0.5,
        title: 'Etapa 4: Curva completa',
        explanation:
          'Você não precisa escolher em quais épocas cortar: basta informar o total de passos T e o decaimento se adapta sozinho.',
        math: 'lr(t) = lr_min + 0.5·(lr_max − lr_min)·(1 + cos(π·t/T))',
      },
    ],
  },
  'warmup-cosine': {
    label: 'Warmup + Cosine',
    color: '#1D4ED8',
    reference: 'Llama 3 (peak 3e-4, 2k warmup) · GPT-3 (6e-4)',
    fn: (t) => {
      const w = 0.12;
      if (t < w) return t / w;
      const p = (t - w) / (1 - w);
      return 0.1 + 0.45 * (1 + Math.cos(Math.PI * p));
    },
    stages: [
      {
        t: 0.06,
        title: 'Etapa 1: Warmup (aquecimento linear)',
        explanation:
          'No começo, os pesos são aleatórios e as estatísticas do Adam ainda estão frias. Subimos lr linearmente de 0 até lr_max durante os primeiros 1%–10% dos passos para evitar choques que geram NaN.',
        math: 'Se t < warmup: lr(t) = lr_max · (t / warmup_steps)',
      },
      {
        t: 0.12,
        title: 'Etapa 2: Atinge o pico (lr_max)',
        explanation:
          'Com o otimizador estabilizado (no Llama 3, após 2.000 passos de warmup), o modelo atinge o pico — ex.: 3e-4 no Llama 3 ou 6e-4 no GPT-3 — para aprender rápido.',
        math: 'Llama 3 (405B): lr_max = 3×10⁻⁴   |   GPT-3 (175B): 6×10⁻⁴',
      },
      {
        t: 0.84,
        title: 'Etapa 3: Cosine Decay até lr_min',
        explanation:
          'Passado o warmup, o restante do treino segue exatamente a curva Cosine Annealing até lr_min (ex.: 3e-5 no Llama 3, ou seja, 10% do pico).',
        math: 'Llama 3: 3×10⁻⁴  →  3×10⁻⁵ (10% do pico)',
      },
      {
        t: 0.12,
        title: 'Etapa 4: O padrão ouro moderno',
        explanation:
          'Linear Warmup + Cosine Decay é o cronograma padrão para treinar Transformers, LLMs e modelos de difusão atuais — combina arranque seguro com pouso preciso.',
        math: '1–5% do zero (5–10% em fine-tuning) + Cosine Decay',
      },
    ],
  },
};

export function LRScheduleStepWalkthrough() {
  const [sched, setSched] = useState<SchedId>('warmup-cosine');
  const [stage, setStage] = useState(0);

  const info = SCHEDULES[sched];
  const current = info.stages[stage];

  const w = 480;
  const h = 155;
  const padL = 40;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const toX = (t: number) => padL + t * (w - padL - padR);
  const toY = (v: number) => h - padB - v * (h - padT - padB);

  const pathD = Array.from({ length: 81 }, (_, i) => {
    const t = i / 80;
    return `${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(info.fn(t)).toFixed(1)}`;
  }).join(' ');

  const markerT = current.t;
  const markerVal = info.fn(markerT);

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Estacionando um carro rápido: a velocidade ideal em cada fase
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SCHEDULES) as SchedId[]).map((id) => (
            <button
              key={id}
              onClick={() => setSched(id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                sched === id
                  ? 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {SCHEDULES[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Início', '2. Meio', '3. Fim', '4. Resumo'].map((lbl, idx) => (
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

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={current.math} compact />
        </div>
      </div>

      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto w-full max-w-[480px]">
          <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} stroke="#C9C3B8" strokeWidth="1.2" />
          <line x1={padL} y1={padT} x2={padL} y2={h - padB} stroke="#C9C3B8" strokeWidth="1.2" />
          <text x={padL - 6} y={toY(1) + 3} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">max</text>
          <text x={padL - 6} y={toY(0) + 3} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">0</text>
          <text x={toX(0)} y={h - 9} textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">0%</text>
          <text x={toX(0.5)} y={h - 9} textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">50%</text>
          <text x={toX(1)} y={h - 9} textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">100% passos</text>

          <path d={pathD} fill="none" stroke={info.color} strokeWidth="2.6" />
          <line
            x1={toX(markerT)}
            y1={toY(markerVal)}
            x2={toX(markerT)}
            y2={h - padB}
            stroke={info.color}
            strokeDasharray="3 2"
            strokeWidth="1.2"
          />
          <circle cx={toX(markerT)} cy={toY(markerVal)} r="6" fill={info.color} stroke="#FBF9F5" strokeWidth="2" />

          <text x={w - padR} y={padT + 4} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">
            {info.reference}
          </text>
        </svg>
      </div>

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
