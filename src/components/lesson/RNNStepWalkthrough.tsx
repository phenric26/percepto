import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { MathLine } from './MathEquation';

const WORDS = ['"França"', '"onde"', '"morei"', '"anos"', '"falo → ?"'];
// Illustrative memory strength retained from token 0 ("França") at each step
const SHORT_MEM = [1.0, 0.52, 0.27, 0.14, 0.07];

export function RNNStepWalkthrough() {
  const [stage, setStage] = useState(0); // 0..3
  const [stepIdx, setStepIdx] = useState(0); // 0..4
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= 4) {
          setPlaying(false);
          return 4;
        }
        return prev + 1;
      });
    }, 680);
    return () => window.clearInterval(t);
  }, [playing]);

  const animate = () => {
    setStepIdx(0);
    setPlaying(true);
  };

  const stages = [
    {
      title: 'Etapa 1: O estado oculto hₜ leva um resumo da frase',
      explanation:
        'Em cada palavra nova xₜ, a RNN combina a palavra atual com a memória anterior hₜ₋₁ usando exatamente os mesmos pesos W_h e W_x e aplica tanh (Lição 1.2).',
      math: 'hₜ = tanh(W_h · hₜ₋₁ + W_x · xₜ + b)',
    },
    {
      title: 'Etapa 2: Dependência curta funciona bem',
      explanation:
        'Quando a pista está logo ali atrás ("As nuvens estão no ___" → céu), a memória recente em hₜ ainda está forte e a RNN acerta fácil.',
      math: 'Passo 1 → 2: memória de "nuvens" ainda em ~52%–100%',
    },
    {
      title: 'Etapa 3: Em frases longas, a memória antiga se apaga!',
      explanation:
        'Clique em "Animar sequência": a cada palavra nova, o sinal de "França" é esmagado pela multiplicação por W_h e tanh. Quando chega em "falo ___", sobra só 7%!',
      math: '0.52⁴ ≈ 0.07 (7%)  |  Vanishing gradient no tempo (BPTT)',
    },
    {
      title: 'Etapa 4: Dois limites que motivam LSTM e Transformers',
      explanation:
        'Além de esquecer o passado distante, a RNN é obrigada a ler 1 palavra por vez (h₄ espera h₃, que espera h₂…), impedindo paralelizar na GPU!',
      math: 'Limite 1: memória curta  |  Limite 2: processamento sequencial lento',
    },
  ];

  const current = stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · animado</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Cadeia temporal da RNN: memória de "França" se diluindo
          </h4>
        </div>
        <button
          onClick={animate}
          className="inline-flex items-center gap-1 rounded-md bg-[#1D4ED8] px-3 py-1 text-xs font-medium text-[#FBF9F5] hover:opacity-85"
        >
          <Play className="h-3 w-3 fill-current" />
          Animar sequência
        </button>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Laço', '2. Curta', '3. Longa', '4. Limites'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => {
              setStage(idx);
              if (idx === 1) setStepIdx(1);
              if (idx >= 2) setStepIdx(4);
            }}
            className={`rounded py-1.5 font-mono text-[11px] font-medium ${
              stage === idx ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4">
          <MathLine text={current.math} compact />
        </div>
      </div>

      <div className="overflow-x-auto space-y-3 py-1">
        <div className="mb-2 text-center font-mono text-[10px] font-semibold text-[#625E57]">
          Quanto resta da informação de "França" (t = 0) dentro de hₜ
        </div>
        <div className="grid grid-cols-5 items-end gap-3" style={{ height: 140 }}>
          {WORDS.map((w, i) => {
            const active = i <= stepIdx;
            const mem = SHORT_MEM[i];
            const color = mem > 0.45 ? '#2F6F4E' : mem > 0.2 ? '#1D4ED8' : '#B84A27';
            return (
              <div
                key={w}
                onClick={() => setStepIdx(i)}
                className="flex h-full cursor-pointer flex-col items-center justify-end gap-1.5"
              >
                <span className="font-mono text-[10px] font-bold text-[#1A1918] tabular-nums">
                  {active ? `${Math.round(mem * 100)}%` : '·'}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className="w-11 rounded-t transition-all duration-500"
                    style={{
                      height: `${active ? Math.max(8, mem * 100) : 4}%`,
                      backgroundColor: active ? color : '#E6E2DA',
                    }}
                  />
                </div>
                <span className="text-center font-mono text-[9.5px] font-semibold text-[#625E57]">
                  {w}
                </span>
              </div>
            );
          })}
        </div>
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
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => setStage((s) => Math.min(3, s + 1))}
          disabled={stage === 3}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
