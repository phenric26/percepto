import { useState } from 'react';
import { estimateLoRAParams } from '../../engine/llm';

export function LoRAWalkthrough() {
  const [dModel, setDModel] = useState(4096);
  const [rank, setRank] = useState(8);

  const stats = estimateLoRAParams(dModel, dModel, rank, rank * 2);
  const rVisualWidth = Math.max(8, Math.min(54, Math.round((rank / 64) * 54)));

  return (
    <div className="my-6 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
        <h4 className="font-display text-lg font-medium text-[#1A1918]">
          Fine-Tuning completo vs. LoRA (W + (α/r) · B · A)
        </h4>
        <div className="flex gap-4 font-mono text-xs">
          {[1024, 4096, 8192].map((d) => (
            <button
              key={d}
              onClick={() => setDModel(d)}
              className={`border-b-2 pb-0.5 tabular-nums ${
                dModel === d
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57]'
              }`}
            >
              d = {d}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex justify-between font-mono text-xs">
          <span className="text-[#625E57]">Posto (rank r)</span>
          <span className="font-medium text-[#1D4ED8] tabular-nums">r = {rank}</span>
        </div>
        <input
          type="range"
          min={1}
          max={64}
          step={1}
          value={rank}
          onChange={(e) => setRank(parseInt(e.target.value, 10))}
          className="w-full"
        />
      </div>

      {/* Proportional matrix diagram directly on paper */}
      <div className="overflow-x-auto py-3">
        <svg viewBox="0 0 660 175" className="mx-auto w-full max-w-[720px]">
          {/* Frozen W */}
          <rect x="28" y="28" width="136" height="120" rx="3" fill="#F3EFE8" stroke="#C9C3B8" strokeWidth="1.4" />
          <text x="96" y="78" textAnchor="middle" className="fill-[#625E57] font-mono text-xs font-medium">
            W congelada
          </text>
          <text x="96" y="98" textAnchor="middle" className="fill-[#625E57] font-mono text-[10px] tabular-nums">
            [{dModel} × {dModel}]
          </text>
          <text x="96" y="164" textAnchor="middle" className="fill-[#625E57] font-mono text-[10px]">
            0 gradientes
          </text>

          <text x="202" y="94" textAnchor="middle" className="fill-[#1A1918] font-mono text-xl">
            +
          </text>

          {/* Scale factor */}
          <text x="260" y="92" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-medium tabular-nums">
            α/r = {stats.alphaScale}
          </text>

          {/* Matrix B: d x r */}
          <rect
            x="332"
            y="28"
            width={rVisualWidth}
            height="120"
            rx="2"
            fill="rgba(29, 78, 216, 0.14)"
            stroke="#1D4ED8"
            strokeWidth="1.6"
          />
          <text
            x={332 + rVisualWidth / 2}
            y="92"
            textAnchor="middle"
            className="fill-[#1D4ED8] font-mono text-xs font-semibold"
          >
            B
          </text>
          <text
            x={332 + rVisualWidth / 2}
            y="164"
            textAnchor="middle"
            className="fill-[#1D4ED8] font-mono text-[9.5px] tabular-nums"
          >
            [{dModel}×{rank}]
          </text>

          <text
            x={332 + rVisualWidth + 24}
            y="93"
            textAnchor="middle"
            className="fill-[#1A1918] font-mono text-base"
          >
            ×
          </text>

          {/* Matrix A: r x d */}
          <rect
            x={332 + rVisualWidth + 46}
            y={88 - rVisualWidth / 2}
            width="136"
            height={rVisualWidth}
            rx="2"
            fill="rgba(29, 78, 216, 0.14)"
            stroke="#1D4ED8"
            strokeWidth="1.6"
          />
          <text
            x={332 + rVisualWidth + 114}
            y="92"
            textAnchor="middle"
            className="fill-[#1D4ED8] font-mono text-xs font-semibold"
          >
            A
          </text>
          <text
            x={332 + rVisualWidth + 114}
            y="164"
            textAnchor="middle"
            className="fill-[#1D4ED8] font-mono text-[9.5px] tabular-nums"
          >
            [{rank}×{dModel}]
          </text>
        </svg>
      </div>

      {/* Numeric comparison */}
      <div className="grid gap-6 border-t border-[#E6E2DA] pt-4 sm:grid-cols-3">
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">Full Fine-Tuning (W)</div>
          <div className="mt-0.5 font-mono text-lg font-medium text-[#B84A27] tabular-nums">
            {(stats.fullParams / 1_000_000).toFixed(2)}M params
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">LoRA (B + A)</div>
          <div className="mt-0.5 font-mono text-lg font-medium text-[#1D4ED8] tabular-nums">
            {(stats.loraParams / 1_000).toFixed(0)}k params
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">Fração treinável</div>
          <div className="mt-0.5 font-mono text-lg font-medium text-[#1A1918] tabular-nums">
            {stats.ratioPct.toFixed(2)}% ({stats.reductionFactor.toFixed(0)}× menor)
          </div>
        </div>
      </div>
    </div>
  );
}
