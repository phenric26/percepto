import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const CASES = [
  { label: 'Confiante e errada (ŷ = 0.05)', yHat: 0.05, y: 1, tone: 'bad' },
  { label: 'Em dúvida (ŷ = 0.50)', yHat: 0.5, y: 1, tone: 'mid' },
  { label: 'Confiante e certa (ŷ = 0.95)', yHat: 0.95, y: 1, tone: 'good' },
] as const;

export function BCEStepWalkthrough() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [stage, setStage] = useState(0); // 0..3

  const c = CASES[caseIdx];
  const eps = 1e-7;
  const p = Math.max(eps, Math.min(1 - eps, c.yHat));
  const bce = -(c.y * Math.log(p) + (1 - c.y) * Math.log(1 - p));
  const mse = 0.5 * Math.pow(c.yHat - c.y, 2);

  const stages = [
    {
      title: 'Etapa 1: O filtro de spam faz uma aposta',
      explanation: `Um e-mail real é spam (alvo y = 1). A saída Sigmoid da rede devolveu a probabilidade ŷ = ${c.yHat.toFixed(2)} (${Math.round(c.yHat * 100)}% de chance de ser spam).`,
      math: `Alvo real: y = 1 (é spam)   |   Previsão da rede: ŷ = ${c.yHat.toFixed(2)} (${Math.round(c.yHat * 100)}%)`,
    },
    {
      title: 'Etapa 2: Como o erro quadrático (MSE) reage',
      explanation: `Usando a fórmula antiga da Lição 1.5, L_MSE = ½(ŷ − y)², o erro fica apenas ${mse.toFixed(3)}. Mesmo quando a rede erra com 95% de certeza (ŷ = 0.05), o MSE devolve um valor pequeno e limitado a 0.50!`,
      math: `MSE = ½ × (${c.yHat.toFixed(2)} − 1)² = ${mse.toFixed(3)}`,
    },
    {
      title: 'Etapa 3: Como a Binary Cross-Entropy (−log ŷ) reage',
      explanation:
        c.yHat === 0.05
          ? `Na BCE, aplicamos o logaritmo negativo: −log(0.05) = ${bce.toFixed(2)}! Como a rede estava super confiante e errou feio, a punição explode (${(bce / mse).toFixed(1)}× maior que o MSE), obrigando o treino a corrigir depressa.`
          : c.yHat === 0.5
            ? `Quando a rede está totalmente em dúvida (ŷ = 0.50), a punição é moderada: −log(0.50) = ${bce.toFixed(2)}.`
            : `Quando a rede acerta com alta confiança (ŷ = 0.95), a curva de −log(ŷ) cai quase para zero: ${bce.toFixed(2)} — quase nenhuma correção é necessária!`,
      math: `BCE = −[1 · log(${c.yHat.toFixed(2)})] = ${bce.toFixed(3)}`,
    },
    {
      title: 'Etapa 4: Comparação na curva −log(ŷ)',
      explanation: `No gráfico abaixo, o ponto ${
        c.tone === 'bad' ? 'vermelho' : c.tone === 'mid' ? 'preto' : 'verde'
      } mostra sua previsão atual sobre a curva da BCE (linha azul) comparada à curva suave do MSE (linha tracejada cinza). É por essa punição forte em erros confiantes que a BCE é o padrão em classificação binária.`,
      math: `BCE = ${bce.toFixed(3)}   vs.   MSE = ${mse.toFixed(3)}   (alvo y = 1)`,
    },
  ];

  const current = stages[stage];

  // Curve coordinates
  const w = 480;
  const h = 155;
  const padL = 42;
  const padR = 20;
  const padT = 16;
  const padB = 26;
  const toX = (prob: number) => padL + prob * (w - padL - padR);
  const toY = (loss: number) => h - padB - (Math.min(3.5, loss) / 3.5) * (h - padT - padB);

  const bcePath = Array.from({ length: 65 }, (_, i) => {
    const pv = 0.03 + (i / 64) * 0.96;
    return `${i === 0 ? 'M' : 'L'} ${toX(pv).toFixed(1)} ${toY(-Math.log(pv)).toFixed(1)}`;
  }).join(' ');

  const msePath = Array.from({ length: 65 }, (_, i) => {
    const pv = 0.03 + (i / 64) * 0.96;
    return `${i === 0 ? 'M' : 'L'} ${toX(pv).toFixed(1)} ${toY(0.5 * Math.pow(pv - 1, 2)).toFixed(1)}`;
  }).join(' ');

  const dotColor = c.tone === 'bad' ? '#B84A27' : c.tone === 'mid' ? '#1A1918' : '#2F6F4E';

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Filtro de Spam: punindo erros confiantes (alvo real y = 1)
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CASES.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setCaseIdx(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                caseIdx === idx
                  ? item.tone === 'bad'
                    ? 'bg-[#B84A27] text-[#FBF9F5]'
                    : item.tone === 'good'
                      ? 'bg-[#2F6F4E] text-[#FBF9F5]'
                      : 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage tabs */}
      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Aposta', '2. MSE', '3. BCE', '4. Curva'].map((lbl, idx) => (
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
        {stage < 3 ? (
          <div className="mx-auto max-w-md space-y-4 py-2">
            <div>
              <div className="mb-1 flex justify-between font-mono text-xs tabular-nums">
                <span className="text-[#625E57]">MSE = ½(ŷ − 1)²</span>
                <strong className="text-[#1A1918]">{mse.toFixed(3)}</strong>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#EBE5DB]">
                <div
                  className="h-full rounded-full bg-[#625E57] transition-all duration-200"
                  style={{ width: `${Math.min(100, (mse / 3.5) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between font-mono text-xs tabular-nums">
                <span className="text-[#1D4ED8]">BCE = −log(ŷ)</span>
                <strong style={{ color: dotColor }}>{bce.toFixed(3)}</strong>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#EBE5DB]">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${Math.min(100, (bce / 3.5) * 100)}%`,
                    backgroundColor: dotColor,
                  }}
                />
              </div>
            </div>
            <p className="text-xs text-[#625E57]">
              Barras na mesma escala (0 a 3.5). Alterne os casos no topo para sentir o salto de
              punição da BCE quando ŷ chega perto de 0.
            </p>
          </div>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto w-full max-w-[480px]">
            {/* Axes */}
            <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1={padL} y1={padT} x2={padL} y2={h - padB} stroke="#C9C3B8" strokeWidth="1.2" />
            <text x={padL - 6} y={toY(3) + 3} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">3.0</text>
            <text x={padL - 6} y={toY(1) + 3} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">1.0</text>
            <text x={padL - 6} y={toY(0) + 3} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">0.0</text>
            <text x={toX(0.05)} y={h - 8} textAnchor="middle" className="fill-[#B84A27] font-mono text-[9px]">0.05</text>
            <text x={toX(0.5)} y={h - 8} textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">0.50</text>
            <text x={toX(0.95)} y={h - 8} textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px]">0.95</text>

            {/* Curves */}
            <path d={msePath} fill="none" stroke="#625E57" strokeWidth="2" strokeDasharray="4 3" />
            <path d={bcePath} fill="none" stroke="#1D4ED8" strokeWidth="2.4" />

            {/* Vertical comparison marker */}
            <line x1={toX(p)} y1={toY(bce)} x2={toX(p)} y2={toY(mse)} stroke={dotColor} strokeDasharray="2 2" strokeWidth="1.5" />
            <circle cx={toX(p)} cy={toY(mse)} r="5" fill="#625E57" stroke="#FBF9F5" strokeWidth="1.5" />
            <circle cx={toX(p)} cy={toY(bce)} r="6.5" fill={dotColor} stroke="#FBF9F5" strokeWidth="2" />

            {/* Legend */}
            <text x={w - padR - 4} y={padT + 10} textAnchor="end" className="fill-[#1D4ED8] font-mono text-[9.5px] font-semibold">
              — BCE (−log ŷ)
            </text>
            <text x={w - padR - 4} y={padT + 24} textAnchor="end" className="fill-[#625E57] font-mono text-[9.5px]">
              -- MSE (½(ŷ−1)²)
            </text>
          </svg>
        )}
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
