import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { INITIAL_BACKPROP_STATE, computeBackprop } from '../../engine/math';

export function BackpropStepWalkthrough() {
  const [invertSign, setInvertSign] = useState(false);
  const [stage, setStage] = useState(0); // 0..3

  const base = INITIAL_BACKPROP_STATE;
  const trace = computeBackprop(base);
  const lr = 1.2;

  const nextW2 = invertSign ? base.w2 + lr * trace.dL_dw2 : base.w2 - lr * trace.dL_dw2;
  const nextW1 = invertSign ? base.w1 + lr * trace.dL_dw1 : base.w1 - lr * trace.dL_dw1;
  const afterTrace = computeBackprop({ ...base, w1: nextW1, w2: nextW2 });

  const stages = [
    {
      title: 'Etapa 1: Ida (Forward Pass) — a rede faz uma aposta',
      explanation: `A entrada x = 1.0 atravessa a 1ª camada (massa w₁ = 0.60 → a₁ = ${trace.a1.toFixed(3)}) e a 2ª camada (forno w₂ = −0.80 → ŷ = ${trace.yHat.toFixed(3)}). Guardamos esses valores na memória para usar na volta.`,
      math: `a₁ = ${trace.a1.toFixed(3)}   →   ŷ = ${trace.yHat.toFixed(3)} (alvo era 0.90)`,
    },
    {
      title: 'Etapa 2: Medindo o erro (Loss)',
      explanation: `Comparamos nossa previsão (0.417) com o alvo desejado (0.90) usando o erro quadrático L = ½(ŷ − y)². O erro inicial é alto: Loss = ${trace.loss.toFixed(4)}.`,
      math: `Loss = ½ × (${trace.yHat.toFixed(3)} − 0.90)² = ${trace.loss.toFixed(4)}`,
    },
    {
      title: 'Etapa 3: Volta (Backward Pass) — Regra da Cadeia',
      explanation: `Propagamos o erro de trás para frente: primeiro descobrimos a culpa do forno (∂L/∂w₂ = ${trace.dL_dw2.toFixed(4)}) e depois multiplicamos pelas derivadas locais para achar a culpa da massa (∂L/∂w₁ = ${trace.dL_dw1.toFixed(4)}).`,
      math: `∂L/∂w₂ = ${trace.dL_dw2.toFixed(4)}   |   ∂L/∂w₁ = ${trace.dL_dw1.toFixed(4)}`,
    },
    {
      title: invertSign
        ? 'Etapa 4: Atualização com sinal invertido (+ η·grad)'
        : 'Etapa 4: Atualização correta dos pesos (− η·grad)',
      explanation: invertSign
        ? `Somando o gradiente em vez de subtrair, w₂ vai para ${nextW2.toFixed(3)} e a previsão ŷ cai para ${afterTrace.yHat.toFixed(3)} — a Loss piora de ${trace.loss.toFixed(4)} para ${afterTrace.loss.toFixed(4)}!`
        : `Subtraindo o gradiente, w₂ sobe de −0.80 para ${nextW2.toFixed(3)}, levando ŷ de ${trace.yHat.toFixed(3)} para ${afterTrace.yHat.toFixed(3)} — a Loss cai de ${trace.loss.toFixed(4)} para ${afterTrace.loss.toFixed(4)}!`,
      math: `Loss: ${trace.loss.toFixed(4)} → ${afterTrace.loss.toFixed(4)}   |   ŷ: ${trace.yHat.toFixed(3)} → ${afterTrace.yHat.toFixed(3)}`,
    },
  ];

  const current = stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Confeitaria em 2 Etapas (Massa w₁ e Forno w₂)
          </h4>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setInvertSign(false)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              !invertSign
                ? 'bg-[#1A1918] text-[#FBF9F5]'
                : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            Sinal correto (−)
          </button>
          <button
            onClick={() => setInvertSign(true)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              invertSign
                ? 'bg-[#B84A27] text-[#FBF9F5]'
                : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            Sinal invertido (+)
          </button>
        </div>
      </div>

      {/* Stage Tabs */}
      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Ida', '2. Loss', '3. Volta', '4. Ajuste'].map((lbl, idx) => (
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

      {/* Focused Graph SVG */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 600 165" className="mx-auto w-full max-w-[580px]">
          {/* Forward edges */}
          <line x1="80" y1="68" x2="205" y2="68" stroke="#1D4ED8" strokeWidth={stage === 0 ? 2.5 : 1.5} opacity={stage === 0 || stage === 3 ? 1 : 0.35} />
          <line x1="255" y1="68" x2="380" y2="68" stroke="#1D4ED8" strokeWidth={stage === 0 ? 2.5 : 1.5} opacity={stage === 0 || stage === 3 ? 1 : 0.35} />
          <text x="142" y="56" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-semibold">
            w₁ = {stage === 3 ? nextW1.toFixed(2) : base.w1.toFixed(2)}
          </text>
          <text x="317" y="56" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-semibold">
            w₂ = {stage === 3 ? nextW2.toFixed(2) : base.w2.toFixed(2)}
          </text>

          {/* Backward dashed arrows */}
          {stage >= 2 && (
            <g>
              <path d="M 380 96 Q 317 135 255 96" fill="none" stroke="#B84A27" strokeWidth="2" strokeDasharray="4 3" />
              <text x="317" y="138" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-semibold">
                ∂L/∂w₂ = {trace.dL_dw2.toFixed(3)}
              </text>
              <path d="M 205 96 Q 142 135 80 96" fill="none" stroke="#B84A27" strokeWidth="2" strokeDasharray="4 3" />
              <text x="142" y="138" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-semibold">
                ∂L/∂w₁ = {trace.dL_dw1.toFixed(3)}
              </text>
            </g>
          )}

          {/* Nodes */}
          <circle cx="56" cy="68" r="22" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
          <text x="56" y="72" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">x=1</text>

          <circle cx="230" cy="68" r="24" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
          <text x="230" y="72" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-bold">
            {stage === 3 ? afterTrace.a1.toFixed(2) : trace.a1.toFixed(2)}
          </text>

          <circle cx="404" cy="68" r="24" fill="#F3EFE8" stroke={stage === 3 && !invertSign ? '#2F6F4E' : '#1A1918'} strokeWidth="2" />
          <text x="404" y="72" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">
            {stage === 3 ? afterTrace.yHat.toFixed(2) : trace.yHat.toFixed(2)}
          </text>

          {/* Loss box */}
          <line x1="428" y1="68" x2="478" y2="68" stroke="#B84A27" strokeWidth="1.8" />
          <rect
            x="480"
            y="42"
            width="98"
            height="52"
            rx="6"
            fill={stage === 1 ? 'rgba(184, 74, 39,0.08)' : '#F3EFE8'}
            stroke={stage === 3 && !invertSign ? '#2F6F4E' : '#B84A27'}
            strokeWidth={stage === 1 || stage === 3 ? 2.2 : 1.5}
          />
          <text x="529" y="62" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9px] font-semibold">LOSS</text>
          <text x="529" y="80" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">
            {stage === 3 ? afterTrace.loss.toFixed(4) : trace.loss.toFixed(4)}
          </text>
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
