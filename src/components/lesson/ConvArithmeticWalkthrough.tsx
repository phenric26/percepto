import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { convOutputSize } from '../../engine/conv';

export function ConvArithmeticWalkthrough() {
  const inputSize = 7;
  const [kernel, setKernel] = useState(3);
  const [padding, setPadding] = useState(0);
  const [stride, setStride] = useState(1);
  const [dilation, setDilation] = useState(1);
  const [stage, setStage] = useState(0);

  const kEff = kernel + (kernel - 1) * (dilation - 1);
  const outSize = convOutputSize(inputSize, kernel, padding, stride, dilation);
  const paddedSize = inputSize + 2 * padding;

  const stages = [
    {
      title: 'Etapa 1: Valid (P = 0) — causa: sem borda · efeito: mapa encolhe',
      explanation:
        'Com laje 7×7, filtro 3×3 e nenhum zero nas bordas, o filtro só cabe 5 vezes em cada direção (7 − 3 + 1 = 5). Repare que os cubos azuis do filtro encaixam colados uns nos outros e os pixels das pontas são visitados só 1 vez.',
      math: `k' = ${kEff}   |   o = ⌊(${inputSize} + 2×${padding} − ${kEff}) / ${stride}⌋ + 1 = ${outSize}×${outSize}`,
    },
    {
      title: 'Etapa 2: Padding (P = 1) — causa: moldura de zeros · efeito: preserva 7×7',
      explanation:
        'A moldura tracejada de "0" ao redor aumenta a entrada de 7×7 para 9×9 (+2P). Assim o centro do filtro consegue pousar em todos os pixels originais da borda, e a saída verde volta a ter exatamente 7×7 (uso padrão em VGG/ResNet).',
      math: `P = (K − 1) / 2 = 1   |   ⌊(7 + 2×1 − 3) / 1⌋ + 1 = ${outSize}×${outSize}`,
    },
    {
      title: 'Etapa 3: Stride (S = 2) — causa: pulo duplo · efeito: área cai em ~4×',
      explanation:
        'Agora o filtro avança 2 pixels por vez em vez de 1. A divisão por S = 2 corta a laje verde de saída de 7×7 para 4×4 — reduzindo drasticamente memória e custo de GPU nas camadas seguintes.',
      math: `⌊(${inputSize} + ${2 * padding} − ${kEff}) / ${stride}⌋ + 1 = ${outSize}×${outSize}`,
    },
    {
      title: 'Etapa 4: Dilation (D = 2) — causa: cubos afastados · efeito: alcance 5×5 com 9 pesos',
      explanation:
        'Olhe os 9 cubos vermelhos flutuando: existe um buraco de 1 pixel entre cada peso! Sem criar nenhum parâmetro novo, o kernel 3×3 passa a enxergar uma área 5×5 inteira (muito usado em segmentação de imagens e áudio longo).',
      math: `k' = ${kernel} + (${kernel} − 1)×(${dilation} − 1) = ${kEff}   |   Saída: ${outSize}×${outSize}`,
    },
  ];

  const applyPreset = (idx: number) => {
    setStage(idx);
    if (idx === 0) {
      setKernel(3); setPadding(0); setStride(1); setDilation(1);
    } else if (idx === 1) {
      setKernel(3); setPadding(1); setStride(1); setDilation(1);
    } else if (idx === 2) {
      setKernel(3); setPadding(1); setStride(2); setDilation(1);
    } else {
      setKernel(3); setPadding(0); setStride(1); setDilation(2);
    }
  };

  const current = stages[stage];

  // Dynamic isometric cell sizing so padded grids up to 11x11 always fit cleanly
  const cellW = Math.min(20, 198 / paddedSize);
  const cellH = cellW * 0.56;
  const skewX = cellW * 0.42;
  const inOriginX = 128 + (paddedSize * skewX) / 2 - (paddedSize * cellW) / 2 + 12;
  const inOriginY = 104 - (paddedSize * cellH) / 2 + 28;

  const outCellW = outSize > 0 ? Math.min(24, 150 / outSize) : 20;
  const outCellH = outCellW * 0.56;
  const outSkew = outCellW * 0.42;
  const outOriginX = 468 + (outSize * outSkew) / 2 - (outSize * outCellW) / 2;
  const outOriginY = 114 - (outSize * outCellH) / 2 + 22;

  const iso = (ox: number, oy: number, r: number, c: number, cw: number, ch: number, sk: number) => ({
    x: ox + c * cw - r * sk,
    y: oy + r * ch,
  });

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · 3D animado</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Aritmética 3D: Padding, Stride e Dilation ao vivo (7×7)
          </h4>
        </div>
        <div className="font-mono text-xs font-semibold text-[#2F6F4E] tabular-nums">
          7×7 → {outSize > 0 ? `${outSize}×${outSize}` : 'inválido'}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Valid', '2. Padding', '3. Stride', '4. Dilation'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => applyPreset(idx)}
            className={`rounded py-1.5 font-mono text-[11px] font-medium ${
              stage === idx ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 space-y-2 py-1 sm:grid-cols-4">
        {[
          { label: 'Kernel K', val: kernel, opts: [3, 5], set: setKernel },
          { label: 'Padding P', val: padding, opts: [0, 1, 2], set: setPadding },
          { label: 'Stride S', val: stride, opts: [1, 2], set: setStride },
          { label: 'Dilation D', val: dilation, opts: [1, 2], set: setDilation },
        ].map((ctrl) => (
          <div key={ctrl.label}>
            <div className="mb-1.5 font-mono text-[10px] font-semibold text-[#625E57]">{ctrl.label}</div>
            <div className="flex gap-1">
              {ctrl.opts.map((o) => (
                <button
                  key={o}
                  onClick={() => ctrl.set(o)}
                  className={`flex-1 rounded py-1 font-mono text-xs font-semibold ${
                    ctrl.val === o ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57]'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* Isometric 3D Slab Transformation */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 600 220" className="mx-auto w-full max-w-[600px]">
          <text x="150" y="22" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
            Entrada com Padding: {paddedSize}×{paddedSize} (k' efetivo = {kEff}×{kEff})
          </text>
          <text x="468" y="22" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-semibold">
            Laje de Saída: {outSize > 0 ? `${outSize}×${outSize}` : 'inválida'}
          </text>

          {/* Padded 3D input slab */}
          {Array.from({ length: paddedSize * paddedSize }).map((_, i) => {
            const r = Math.floor(i / paddedSize);
            const c = i % paddedSize;
            const isPad =
              r < padding || r >= padding + inputSize || c < padding || c >= padding + inputSize;
            const hit = r < kEff && c < kEff && r % dilation === 0 && c % dilation === 0;
            const p = iso(inOriginX, inOriginY, r, c, cellW, cellH, skewX);
            const poly = `${p.x},${p.y} ${p.x + cellW - 1},${p.y} ${p.x + cellW - 1 - skewX},${p.y + cellH - 1} ${p.x - skewX},${p.y + cellH - 1}`;
            return (
              <polygon
                key={`pad-${i}`}
                points={poly}
                fill={
                  hit
                    ? 'rgba(29, 78, 216,0.34)'
                    : isPad
                      ? '#FBF9F5'
                      : '#E6E2DA'
                }
                stroke={hit ? '#1D4ED8' : isPad ? '#625E57' : '#C9C3B8'}
                strokeDasharray={isPad && !hit ? '2 2' : undefined}
                strokeWidth={hit ? 1.4 : 0.9}
                style={{ transition: 'all 350ms ease' }}
              />
            );
          })}

          {/* Floating 3D Kernel mini-blocks showing Dilation spacing! */}
          {Array.from({ length: kernel * kernel }).map((_, i) => {
            const kr = Math.floor(i / kernel);
            const kc = i % kernel;
            const rr = kr * dilation;
            const cc = kc * dilation;
            if (rr >= paddedSize || cc >= paddedSize) return null;
            const bot = iso(inOriginX, inOriginY, rr, cc, cellW, cellH, skewX);
            const top = { x: bot.x, y: bot.y - 36 };
            const poly = `${top.x},${top.y} ${top.x + cellW - 1},${top.y} ${top.x + cellW - 1 - skewX},${top.y + cellH - 1} ${top.x - skewX},${top.y + cellH - 1}`;
            return (
              <g key={`fk-${i}`} style={{ transition: 'all 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
                <line
                  x1={top.x + cellW / 2 - skewX / 2}
                  y1={top.y + cellH / 2}
                  x2={bot.x + cellW / 2 - skewX / 2}
                  y2={bot.y + cellH / 2}
                  stroke={dilation > 1 ? '#B84A27' : '#1D4ED8'}
                  strokeWidth="0.9"
                  strokeDasharray="2 2"
                  opacity="0.6"
                />
                <polygon
                  points={poly}
                  fill={dilation > 1 ? 'rgba(184, 74, 39,0.84)' : 'rgba(29, 78, 216,0.84)'}
                  stroke="#1A1918"
                  strokeWidth="1"
                />
              </g>
            );
          })}

          {/* Connecting arrow */}
          <line x1="292" y1="126" x2="352" y2="126" stroke="#1A1918" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="322" y="114" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">
            S = {stride}
          </text>

          {/* Output 3D slab */}
          {outSize > 0 ? (
            Array.from({ length: outSize * outSize }).map((_, i) => {
              const r = Math.floor(i / outSize);
              const c = i % outSize;
              const p = iso(outOriginX, outOriginY, r, c, outCellW, outCellH, outSkew);
              const poly = `${p.x},${p.y} ${p.x + outCellW - 1},${p.y} ${p.x + outCellW - 1 - outSkew},${p.y + outCellH - 1} ${p.x - outSkew},${p.y + outCellH - 1}`;
              return (
                <polygon
                  key={`out-${i}`}
                  points={poly}
                  fill={i === 0 ? '#2F6F4E' : 'rgba(47, 111, 78,0.2)'}
                  stroke="#2F6F4E"
                  strokeWidth={i === 0 ? 1.5 : 1}
                  style={{ transition: 'all 400ms ease' }}
                />
              );
            })
          ) : (
            <text x="468" y="130" textAnchor="middle" className="fill-[#B84A27] font-mono text-xs font-bold">
              Kernel maior que entrada!
            </text>
          )}

          <text x="300" y="208" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
            {dilation > 1
              ? `Dilation = ${dilation}: os ${kernel * kernel} cubos vermelhos se afastam para cobrir área ${kEff}×${kEff}`
              : `Cubos flutuantes representam os ${kernel * kernel} pesos ativos do kernel ${kernel}×${kernel}`}
          </text>
        </svg>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => applyPreset(Math.max(0, stage - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => applyPreset(Math.min(3, stage + 1))}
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
