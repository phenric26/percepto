import { useState } from 'react';

export function AquariumDemo() {
  const [temp, setTemp] = useState(24);
  const [useRelu, setUseRelu] = useState(true);

  const z1 = temp - 20;
  const z2 = temp - 28;
  const a1 = useRelu ? Math.max(0, z1) : z1;
  const a2 = useRelu ? Math.max(0, z2) : z2;

  // Next neuron combines: +1 * a1 - 3 * a2 - 0.5
  const finalScore = a1 - 3 * a2 - 0.5;
  const isSafe = finalScore >= 0;

  const presets = [15, 24, 32];

  return (
    <div className="my-4 rounded-lg border border-[#E6E2DA] bg-[#F3EFE8] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold text-[#1D4ED8]">
          Simulador do Aquário · 2 Neurônios + Próximo Neurônio
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((t) => (
            <button
              key={t}
              onClick={() => setTemp(t)}
              className={`rounded px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors ${
                temp === t
                  ? 'bg-[#1A1918] font-semibold text-[#F3EFE8]'
                  : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57] hover:bg-[#EBE5DB]'
              }`}
            >
              {t}°C
            </button>
          ))}
          <button
            onClick={() => setUseRelu((v) => !v)}
            className={`ml-1 rounded px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
              useRelu
                ? 'bg-[#2F6F4E] text-[#FBF9F5]'
                : 'border border-[#B84A27]/40 bg-[#B84A27]/10 text-[#B84A27]'
            }`}
          >
            ReLU: {useRelu ? 'LIGADA' : 'DESLIGADA'}
          </button>
        </div>
      </div>

      {/* Temperature slider */}
      <div className="mb-4">
        <div className="mb-1 flex justify-between text-xs">
          <span className="text-[#625E57]">Temperatura da água (faixa real segura: 20°C a 28°C)</span>
          <span className="font-mono font-semibold text-[#1A1918] tabular-nums">{temp}°C</span>
        </div>
        <input
          type="range"
          min={10}
          max={38}
          step={1}
          value={temp}
          onChange={(e) => setTemp(parseInt(e.target.value, 10))}
          className="w-full"
        />
      </div>

      {/* Live Schematic Diagram matching AnatomyDiagram style */}
      <div className="mb-4 overflow-x-auto space-y-2 py-1">
        <svg viewBox="0 0 680 210" className="mx-auto w-full max-w-[660px]">
          <defs>
            <marker id="aq-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
            </marker>
            <marker id="aq-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
            </marker>
            <marker id="aq-terra" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
            </marker>
          </defs>

          {/* Input Temperature Node */}
          <circle cx="44" cy="105" r="28" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.8" />
          <text x="44" y="100" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">TEMP (T)</text>
          <text x="44" y="116" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-bold">{temp}°C</text>

          {/* Input arrows to N1 and N2 */}
          <line x1="70" y1="92" x2="128" y2="56" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#aq-ink)" />
          <line x1="70" y1="118" x2="128" y2="154" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#aq-ink)" />

          {/* Neuron 1 Frame (Top) */}
          <rect x="132" y="14" width="246" height="78" rx="9" fill="#F3EFE8" stroke="#C9C3B8" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="255" y="28" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">NEURÔNIO 1 (MÍNIMO &gt; 20°C)</text>
          <rect x="142" y="36" width="110" height="44" rx="6" fill="#FBF9F5" stroke="#1A1918" strokeWidth="1.4" />
          <text x="197" y="53" textAnchor="middle" className="fill-[#625E57] font-mono text-[8px]">z₁ = T − 20</text>
          <text x="197" y="70" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-semibold">{z1 > 0 ? `+${z1}` : z1}</text>
          <line x1="252" y1="58" x2="274" y2="58" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#aq-ink)" />
          <rect x="278" y="36" width="90" height="44" rx="6" fill="#FBF9F5" stroke={useRelu ? '#1D4ED8' : '#A1A1AA'} strokeWidth="1.6" />
          <text x="323" y="53" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8px] font-semibold">{useRelu ? 'ReLU(z₁)' : 'SEM ReLU'}</text>
          <text x="323" y="70" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-bold">a₁ = {a1 > 0 ? `+${a1}` : a1}</text>

          {/* Neuron 2 Frame (Bottom) */}
          <rect x="132" y="116" width="246" height="78" rx="9" fill="#F3EFE8" stroke="#C9C3B8" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="255" y="130" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8.5px] font-semibold">NEURÔNIO 2 (FREIO &gt; 28°C)</text>
          <rect x="142" y="138" width="110" height="44" rx="6" fill="#FBF9F5" stroke="#1A1918" strokeWidth="1.4" />
          <text x="197" y="155" textAnchor="middle" className="fill-[#625E57] font-mono text-[8px]">z₂ = T − 28</text>
          <text x="197" y="172" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-semibold">{z2 > 0 ? `+${z2}` : z2}</text>
          <line x1="252" y1="160" x2="274" y2="160" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#aq-ink)" />
          <rect x="278" y="138" width="90" height="44" rx="6" fill="#FBF9F5" stroke={useRelu ? '#B84A27' : '#A1A1AA'} strokeWidth="1.6" />
          <text x="323" y="155" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8px] font-semibold">{useRelu ? 'ReLU(z₂)' : 'SEM ReLU'}</text>
          <text x="323" y="172" textAnchor="middle" className="fill-[#B84A27] font-mono text-[11px] font-bold">a₂ = {a2 > 0 ? `+${a2}` : a2}</text>

          {/* Weighted connections to Next Neuron */}
          <line x1="368" y1="58" x2="496" y2="92" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#aq-blue)" />
          <text x="434" y="64" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-semibold">peso w = +1</text>

          <line x1="368" y1="160" x2="496" y2="118" stroke="#B84A27" strokeWidth="1.8" markerEnd="url(#aq-terra)" />
          <text x="434" y="154" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-semibold">peso w = −3</text>

          {/* Next Neuron (Decision) */}
          <rect
            x="500"
            y="62"
            width="162"
            height="86"
            rx="10"
            fill={isSafe ? 'rgba(47, 111, 78,0.08)' : 'rgba(184, 74, 39,0.08)'}
            stroke={isSafe ? '#2F6F4E' : '#B84A27'}
            strokeWidth="2"
          />
          <text x="581" y="83" textAnchor="middle" className="fill-[#1A1918] font-mono text-[8.5px] font-semibold">PRÓXIMO NEURÔNIO</text>
          <text x="581" y="102" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">
            nota = {finalScore.toFixed(1)}
          </text>
          <text
            x="581"
            y="128"
            textAnchor="middle"
            className={`font-mono text-xs font-bold ${isSafe ? 'fill-[#2F6F4E]' : 'fill-[#B84A27]'}`}
          >
            {isSafe ? 'SEGURO (1)' : 'PERIGO (0)'}
          </text>
        </svg>
      </div>

      {/* 3-Card Flow: N1 + N2 -> Next Neuron */}
      <div className="grid gap-3 sm:grid-cols-3">
        {/* N1 */}
        <div className="space-y-2 py-1">
          <div className="font-mono text-[10px] font-semibold text-[#1D4ED8]">
            Neurônio 1 (&gt; 20°C)
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#625E57] tabular-nums">
            z₁ = {temp} − 20 = {z1 > 0 ? `+${z1}` : z1}
          </div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#1A1918] tabular-nums">
            Saída a₁ = {a1 > 0 ? `+${a1}` : a1}
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-[#625E57]">
            {a1 === 0 && useRelu
              ? 'Desligado (0): água ainda fria.'
              : 'Ativo: empurra o próximo neurônio para cima (+1 × a₁).'}
          </p>
        </div>

        {/* N2 */}
        <div className="space-y-2 py-1">
          <div className="font-mono text-[10px] font-semibold text-[#B84A27]">
            Neurônio 2 (Freio &gt; 28°C)
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#625E57] tabular-nums">
            z₂ = {temp} − 28 = {z2 > 0 ? `+${z2}` : z2}
          </div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#1A1918] tabular-nums">
            Saída a₂ = {a2 > 0 ? `+${a2}` : a2}
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-[#625E57]">
            {a2 === 0 && useRelu
              ? 'Quieto em 0: não atrapalha o próximo neurônio!'
              : !useRelu && a2 < 0
                ? 'Sem ReLU, manda valor negativo e engana o próximo neurônio!'
                : 'Ativo: aplica freio forte (−3 × a₂) por calor excessivo.'}
          </p>
        </div>

        {/* Next Neuron */}
        <div
          className={`rounded-md border p-3 ${
            isSafe
              ? 'border-[#2F6F4E]/35 bg-[#2F6F4E]/8'
              : 'border-[#B84A27]/35 bg-[#B84A27]/8'
          }`}
        >
          <div className="font-mono text-[10px] font-semibold text-[#1A1918]">
            Próximo Neurônio (Decisão)
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#625E57] tabular-nums">
            ({a1}) − 3×({a2}) − 0.5 = <strong>{finalScore.toFixed(1)}</strong>
          </div>
          <div
            className={`mt-1 font-mono text-sm font-bold ${
              isSafe ? 'text-[#2F6F4E]' : 'text-[#B84A27]'
            }`}
          >
            {isSafe ? 'SEGURO (1)' : 'PERIGO (0)'}
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-[#625E57]">
            {!useRelu && temp < 20
              ? 'Erro! Sem ReLU, N2 mandou negativo e virou positivo (−3 × negativo), aprovando água gelada!'
              : isSafe
                ? 'Temperatura dentro da faixa ideal.'
                : temp < 20
                  ? 'Água fria demais para o peixe.'
                  : 'Água quente demais — N2 freou a decisão.'}
          </p>
        </div>
      </div>
    </div>
  );
}
