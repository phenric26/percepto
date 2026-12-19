import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { sigmoid } from '../../engine/math';

const CASES = [
  { label: 'Ninguém em casa + Luz acesa (0, 1)', x1: 0, x2: 1, expected: 'Enviar Aviso (Classe 1)' },
  { label: 'Alguém em casa + Luz acesa (1, 1)', x1: 1, x2: 1, expected: 'Tudo Normal (Classe 0)' },
] as const;

export function MLPStepWalkthrough() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [stage, setStage] = useState(0); // 0..4

  const c = CASES[caseIdx];
  const z1 = 2 * c.x1 + 2 * c.x2 - 1;
  const z2 = 2 * c.x1 + 2 * c.x2 - 3;
  const a1 = Math.max(0, z1);
  const a2 = Math.max(0, z2);
  const zOut = 4 * a1 - 12 * a2 - 2;
  const yHat = sigmoid(zOut);
  const isAlert = yHat >= 0.5;

  const stages = [
    {
      title: 'Etapa 1: As entradas chegam na rede',
      explanation: `Primeiro transformamos a situação real da casa em dois números: x₁ = ${c.x1} (${c.x1 === 1 ? 'há alguém em casa' : 'casa vazia'}) e x₂ = ${c.x2} (luz acesa). Ainda não houve nenhuma conta — esses dois valores simplesmente entram na rede.`,
      math: `Entrada: x₁ = ${c.x1},  x₂ = ${c.x2}`,
    },
    {
      title: 'Etapa 2: Soma ponderada na Camada Oculta',
      explanation: `Os 2 inspetores da camada oculta calculam suas notas brutas (z₁ e z₂) multiplicando as entradas pelos pesos (2 e 2) e somando seus biases (−1 e −3). Repare que z₂ pode sair negativo!`,
      math: `z₁ = (2×${c.x1}) + (2×${c.x2}) − 1 = ${z1 > 0 ? `+${z1}` : z1}   |   z₂ = (2×${c.x1}) + (2×${c.x2}) − 3 = ${z2 > 0 ? `+${z2}` : z2}`,
    },
    {
      title: 'Etapa 3: Filtro ReLU (Função de Ativação)',
      explanation:
        z2 < 0
          ? `A ReLU zera qualquer número negativo. Como z₁ = +${z1} é positivo, ele passa intacto (a₁ = ${a1}). Já z₂ = ${z2} é negativo e é bloqueado em 0 (a₂ = 0) — assim o inspetor 2 fica quieto e não atrapalha o próximo neurônio.`
          : `Como ambos os valores são positivos (z₁ = +${z1} e z₂ = +${z2}), a ReLU deixa os dois passarem (a₁ = ${a1} e a₂ = ${a2}). Agora o inspetor 2 está acordado e pronto para aplicar o freio!`,
      math: `a₁ = ReLU(${z1}) = ${a1.toFixed(1)}   |   a₂ = ReLU(${z2}) = ${a2.toFixed(1)}`,
    },
    {
      title: 'Etapa 4: Neurônio Final combina as duas notas',
      explanation: `O Juiz Final recebe a₁ (peso +4) e a₂ (peso freio −12) e soma o bias final (−2). ${
        a2 === 0
          ? 'Como a₂ = 0, o freio (−12 × 0 = 0) não atua e a nota final fica positiva!'
          : 'Como a₂ = 1, o peso freio (−12 × 1 = −12) cancela o +12 de a₁ e derruba a nota final para negativa!'
      }`,
      math: `z_out = (+4 × ${a1.toFixed(1)}) + (−12 × ${a2.toFixed(1)}) − 2 = ${zOut > 0 ? `+${zOut.toFixed(1)}` : zOut.toFixed(1)}`,
    },
    {
      title: 'Etapa 5: Sigmoid transforma em probabilidade (Gráfico)',
      explanation: `Por fim, a função Sigmoid pega z_out = ${zOut.toFixed(1)} e o posiciona na curva em "S" (0% a 100%). O ponto cai em ŷ = ${yHat.toFixed(2)} (${Math.round(yHat * 100)}%). Como o corte é 50% (0.50), a decisão final é ${isAlert ? 'Classe 1 — Enviar Aviso!' : 'Classe 0 — Tudo Normal.'}`,
      math: `ŷ = Sigmoid(${zOut.toFixed(1)}) = ${yHat.toFixed(2)} (${Math.round(yHat * 100)}%)  →  ${isAlert ? 'Classe 1 (Aviso)' : 'Classe 0 (Normal)'}`,
    },
  ];

  const current = stages[stage];

  // Sigmoid mini-curve coordinates for stage 4
  const sigW = 240;
  const sigH = 110;
  const toSigX = (v: number) => ((v + 5) / 10) * sigW;
  const toSigY = (p: number) => sigH - 12 - p * (sigH - 24);
  const sigPath = Array.from({ length: 61 }, (_, i) => {
    const xv = -5 + (i / 60) * 10;
    return `${i === 0 ? 'M' : 'L'} ${toSigX(xv).toFixed(1)} ${toSigY(sigmoid(xv)).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">
            Segundo exemplo passo a passo
          </div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Casa Inteligente: Aviso de Luz e Presença
          </h4>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CASES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCaseIdx(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                caseIdx === idx
                  ? 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {idx === 0 ? 'Caso (0, 1)' : 'Caso (1, 1)'}
            </button>
          ))}
        </div>
      </div>

      {/* Stage Tabs */}
      <div className="mb-4 grid grid-cols-5 gap-1">
        {['1. Entrada', '2. Oculta', '3. ReLU', '4. Final', '5. Sigmoid'].map((lbl, idx) => (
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

      {/* Explanation above diagram */}
      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* Focused Stage SVG */}
      <div className="overflow-x-auto space-y-3 py-1">
        {stage < 4 ? (
          <svg viewBox="0 0 640 165" className="mx-auto w-full max-w-[620px]">
            {/* Connections */}
            <line x1="76" y1="48" x2="180" y2="48" stroke="#1D4ED8" strokeWidth={stage === 1 ? 2.4 : 1.2} opacity={stage >= 1 ? 0.9 : 0.25} />
            <line x1="76" y1="48" x2="180" y2="118" stroke="#1D4ED8" strokeWidth={stage === 1 ? 2.4 : 1.2} opacity={stage >= 1 ? 0.9 : 0.25} />
            <line x1="76" y1="118" x2="180" y2="48" stroke="#1D4ED8" strokeWidth={stage === 1 ? 2.4 : 1.2} opacity={stage >= 1 ? 0.9 : 0.25} />
            <line x1="76" y1="118" x2="180" y2="118" stroke="#1D4ED8" strokeWidth={stage === 1 ? 2.4 : 1.2} opacity={stage >= 1 ? 0.9 : 0.25} />

            <line x1="280" y1="48" x2="328" y2="48" stroke="#1A1918" strokeWidth={stage === 2 ? 2.4 : 1.2} opacity={stage >= 2 ? 1 : 0.25} />
            <line x1="280" y1="118" x2="328" y2="118" stroke="#1A1918" strokeWidth={stage === 2 ? 2.4 : 1.2} opacity={stage >= 2 ? 1 : 0.25} />

            <line x1="418" y1="48" x2="508" y2="83" stroke="#1D4ED8" strokeWidth={stage === 3 ? 2.6 : 1.4} opacity={stage >= 3 ? 1 : 0.25} />
            <line x1="418" y1="118" x2="508" y2="83" stroke="#B84A27" strokeWidth={stage === 3 ? 2.6 : 1.4} opacity={stage >= 3 ? 1 : 0.25} />
            <text x="466" y="54" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-semibold">+4</text>
            <text x="466" y="120" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-semibold">−12</text>

            {/* Stage 0: Inputs */}
            <g opacity={stage === 0 ? 1 : 0.65}>
              <circle cx="52" cy="48" r="24" fill="#F3EFE8" stroke={stage === 0 ? '#1D4ED8' : '#625E57'} strokeWidth={stage === 0 ? 2.4 : 1.4} />
              <text x="52" y="44" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">Casa x₁</text>
              <text x="52" y="58" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">{c.x1}</text>

              <circle cx="52" cy="118" r="24" fill="#F3EFE8" stroke={stage === 0 ? '#1D4ED8' : '#625E57'} strokeWidth={stage === 0 ? 2.4 : 1.4} />
              <text x="52" y="114" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">Luz x₂</text>
              <text x="52" y="128" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">{c.x2}</text>
            </g>

            {/* Stage 1: Hidden Sums */}
            <g opacity={stage >= 1 ? 1 : 0.3}>
              <rect x="180" y="24" width="100" height="48" rx="6" fill="#F3EFE8" stroke={stage === 1 ? '#1D4ED8' : '#C9C3B8'} strokeWidth={stage === 1 ? 2.2 : 1.4} />
              <text x="230" y="43" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">Soma z₁</text>
              <text x="230" y="60" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">{z1 > 0 ? `+${z1}` : z1}</text>

              <rect x="180" y="94" width="100" height="48" rx="6" fill="#F3EFE8" stroke={stage === 1 ? '#1D4ED8' : '#C9C3B8'} strokeWidth={stage === 1 ? 2.2 : 1.4} />
              <text x="230" y="113" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">Soma z₂</text>
              <text x="230" y="130" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">{z2 > 0 ? `+${z2}` : z2}</text>
            </g>

            {/* Stage 2: ReLU */}
            <g opacity={stage >= 2 ? 1 : 0.3}>
              <rect x="328" y="24" width="90" height="48" rx="6" fill="#F3EFE8" stroke={stage === 2 ? '#1D4ED8' : '#C9C3B8'} strokeWidth={stage === 2 ? 2.2 : 1.4} />
              <text x="373" y="43" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">ReLU → a₁</text>
              <text x="373" y="60" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">{a1.toFixed(1)}</text>

              <rect x="328" y="94" width="90" height="48" rx="6" fill="#F3EFE8" stroke={stage === 2 ? '#B84A27' : '#C9C3B8'} strokeWidth={stage === 2 ? 2.2 : 1.4} />
              <text x="373" y="113" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9px] font-semibold">ReLU → a₂</text>
              <text x="373" y="130" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">{a2.toFixed(1)}</text>
            </g>

            {/* Stage 3: Final Neuron */}
            <g opacity={stage >= 3 ? 1 : 0.3}>
              <rect x="508" y="53" width="116" height="60" rx="8" fill="#F3EFE8" stroke={stage === 3 ? '#2F6F4E' : '#C9C3B8'} strokeWidth={stage === 3 ? 2.4 : 1.4} />
              <text x="566" y="75" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">Neurônio Final</text>
              <text x="566" y="96" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">
                z_out = {zOut > 0 ? `+${zOut.toFixed(1)}` : zOut.toFixed(1)}
              </text>
            </g>
          </svg>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
            <svg viewBox={`0 0 ${sigW} ${sigH}`} className="w-60 bg-[#F3EFE8]/70">
              <line x1={0} y1={toSigY(0.5)} x2={sigW} y2={toSigY(0.5)} stroke="#625E57" strokeDasharray="3 3" />
              <text x={8} y={toSigY(0.5) - 4} className="fill-[#625E57] font-mono text-[9px]">corte 50% (0.50)</text>
              <path d={sigPath} fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
              <circle cx={toSigX(zOut)} cy={toSigY(yHat)} r="6" fill={isAlert ? '#1D4ED8' : '#B84A27'} stroke="#FBF9F5" strokeWidth="2" />
            </svg>
            <div className="max-w-xs space-y-1.5 text-xs text-[#625E57]">
              <div className="font-semibold text-[#1A1918]">Como ler o gráfico da Sigmoid</div>
              <p>
                O eixo horizontal mostra <span className="font-mono">z_out = {zOut.toFixed(1)}</span>.
                Subindo até a curva azul, encontramos <span className="font-mono font-semibold">ŷ = {yHat.toFixed(2)}</span> ({Math.round(yHat * 100)}%).
              </p>
              <p className={`font-semibold ${isAlert ? 'text-[#1D4ED8]' : 'text-[#B84A27]'}`}>
                {isAlert
                  ? 'Acima da linha tracejada de 50% → Classe 1 (Enviar Aviso).'
                  : 'Abaixo da linha tracejada de 50% → Classe 0 (Tudo Normal).'}
              </p>
            </div>
          </div>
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
