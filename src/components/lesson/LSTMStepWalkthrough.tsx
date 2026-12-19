import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { lstmStep } from '../../engine/seq';
import { MathLine } from './MathEquation';

export function LSTMStepWalkthrough() {
  const [scenario, setScenario] = useState<'keep' | 'replace'>('keep');
  const [stage, setStage] = useState(0);

  // Cell state C_{t-1} = +0.90 ("sujeito no plural: Os gatos")
  const cPrev = 0.9;
  const f = scenario === 'keep' ? 1.0 : 0.05;
  const i = scenario === 'keep' ? 0.0 : 0.95;
  const cand = scenario === 'keep' ? -0.8 : -0.8; // novo sujeito no singular: "O cachorro"
  const o = 0.9;
  const { cNext, hNext } = lstmStep(cPrev, f, i, cand, o);

  const stages = [
    {
      title: 'Etapa 1: Forget Gate (fₜ) — o que jogar fora da esteira',
      explanation:
        scenario === 'keep'
          ? 'Como nenhum sujeito novo apareceu, o portão Forget devolve f = 1.0 ("mantenha tudo!"). A memória de "sujeito plural" segue intacta na esteira Cₜ.'
          : 'Apareceu um novo sujeito ("O cachorro"). O portão Forget devolve f ≈ 0.05 ("apague o sujeito antigo!") para abrir espaço na esteira.',
      math: `fₜ × Cₜ₋₁  =  ${f.toFixed(2)} × ${cPrev.toFixed(2)}  =  ${(f * cPrev).toFixed(2)}`,
    },
    {
      title: 'Etapa 2: Input Gate (iₜ) — o que gravar de novo',
      explanation:
        scenario === 'keep'
          ? 'Com i = 0.0, nenhuma informação irrelevante entra na memória de longo prazo — blindando o contexto antigo!'
          : 'Com i = 0.95 e candidato C̃ = −0.80 (singular), gravamos o novo sujeito diretamente na esteira Cₜ.',
      math: `iₜ × C̃ₜ  =  ${i.toFixed(2)} × (${cand.toFixed(2)})  =  ${(i * cand).toFixed(2)}`,
    },
    {
      title: 'Etapa 3: Esteira Cₜ atualizada (memória longa)',
      explanation:
        'A grande sacada de Christopher Olah: assim como na ResNet (+ x, Lição 2.7), Cₜ soma em vez de só multiplicar — permitindo carregar lembranças por centenas de palavras.',
      math: `Cₜ = ${(f * cPrev).toFixed(2)} + (${(i * cand).toFixed(2)})  =  ${cNext.toFixed(2)}`,
    },
    {
      title: 'Etapa 4: Output Gate (oₜ) — o que expor agora em hₜ',
      explanation:
        'Por fim, o portão Output filtra tanh(Cₜ) para revelar apenas a parte útil da memória neste instante da frase (ex.: concordância do próximo verbo).',
      math: `hₜ = oₜ · tanh(Cₜ)  =  ${o.toFixed(2)} × tanh(${cNext.toFixed(2)})  =  ${hNext.toFixed(2)}`,
    },
  ];

  const current = stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · Olah</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            A esteira de memória longa Cₜ e os 3 portões
          </h4>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setScenario('keep')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${scenario === 'keep' ? 'bg-[#2F6F4E] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            Manter memória (f = 1)
          </button>
          <button
            onClick={() => setScenario('replace')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${scenario === 'replace' ? 'bg-[#B84A27] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            Trocar sujeito (f = 0)
          </button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Forget', '2. Input', '3. Esteira', '4. Output'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => setStage(idx)}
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

      {/* Focused animated conveyor belt SVG */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 560 155" className="mx-auto w-full max-w-[560px]">
          <line x1="28" y1="48" x2="532" y2="48" stroke="#2F6F4E" strokeWidth="4" />
          <text x="58" y="34" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">
            C(t−1) = {cPrev.toFixed(2)}
          </text>
          <text x="500" y="34" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">
            C(t) = {cNext.toFixed(2)}
          </text>

          {/* Forget gate */}
          <g opacity={stage === 0 || stage === 2 ? 1 : 0.4} style={{ transition: 'opacity 300ms ease' }}>
            <circle cx="170" cy="48" r="14" fill="#FBF9F5" stroke="#B84A27" strokeWidth="2.2" />
            <text x="170" y="53" textAnchor="middle" className="fill-[#B84A27] font-mono text-sm font-bold">×</text>
            <rect x="112" y="88" width="116" height="46" rx="6" fill="rgba(184, 74, 39,0.08)" stroke="#B84A27" strokeWidth="1.6" />
            <text x="170" y="108" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-bold">
              Forget = {f.toFixed(2)}
            </text>
            <text x="170" y="124" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
              {scenario === 'keep' ? 'deixa passar!' : 'apaga antigo!'}
            </text>
            <line x1="170" y1="88" x2="170" y2="62" stroke="#B84A27" strokeWidth="1.8" />
          </g>

          {/* Input gate */}
          <g opacity={stage === 1 || stage === 2 ? 1 : 0.4} style={{ transition: 'opacity 300ms ease' }}>
            <circle cx="295" cy="48" r="14" fill="#FBF9F5" stroke="#1D4ED8" strokeWidth="2.2" />
            <text x="295" y="53" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-sm font-bold">+</text>
            <rect x="237" y="88" width="116" height="46" rx="6" fill="rgba(29, 78, 216,0.08)" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="295" y="108" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">
              Input = {i.toFixed(2)}
            </text>
            <text x="295" y="124" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
              novo = {(i * cand).toFixed(2)}
            </text>
            <line x1="295" y1="88" x2="295" y2="62" stroke="#1D4ED8" strokeWidth="1.8" />
          </g>

          {/* Output gate */}
          <g opacity={stage === 3 ? 1 : 0.4} style={{ transition: 'opacity 300ms ease' }}>
            <circle cx="420" cy="48" r="14" fill="#FBF9F5" stroke="#1A1918" strokeWidth="2.2" />
            <text x="420" y="53" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-bold">tanh</text>
            <rect x="362" y="88" width="116" height="46" rx="6" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="420" y="108" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-bold">
              Output = {o.toFixed(2)}
            </text>
            <text x="420" y="124" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-bold">
              h(t) = {hNext.toFixed(2)}
            </text>
            <line x1="420" y1="88" x2="420" y2="62" stroke="#1A1918" strokeWidth="1.8" />
          </g>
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
