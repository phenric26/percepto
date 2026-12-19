import { useMemo, useState } from 'react';
import {
  computeSamplingDistribution,
  SAMPLING_CANDIDATES,
  SAMPLING_PROMPT,
} from '../../engine/llm';

export function SamplingWalkthrough() {
  const [temperature, setTemperature] = useState(1.0);
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(0.9);

  const dist = useMemo(
    () =>
      computeSamplingDistribution(SAMPLING_CANDIDATES, {
        temperature,
        topK,
        topP,
      }),
    [temperature, topK, topP],
  );

  const survivors = dist.filter((d) => d.keptByTopP).length;

  return (
    <div className="my-6 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
        <div>
          <h4 className="font-display text-lg font-medium text-[#1A1918]">
            Decodificação ao vivo: "{SAMPLING_PROMPT}"
          </h4>
          <p className="mt-0.5 text-xs text-[#625E57]">
            {survivors} de {dist.length} candidatos sobrevivem após Temperatura, Top-k e Top-p.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <button
            onClick={() => {
              setTemperature(0.3);
              setTopK(1);
              setTopP(1.0);
            }}
            className="border-b border-[#E6E2DA] pb-0.5 text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            Greedy (fiel)
          </button>
          <button
            onClick={() => {
              setTemperature(0.8);
              setTopK(5);
              setTopP(0.9);
            }}
            className="border-b border-[#E6E2DA] pb-0.5 text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            Equilibrado
          </button>
          <button
            onClick={() => {
              setTemperature(1.8);
              setTopK(7);
              setTopP(1.0);
            }}
            className="border-b border-[#E6E2DA] pb-0.5 text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            Criativo
          </button>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Temperatura (T)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{temperature.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={2.2}
            step={0.05}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Top-k</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{topK}</span>
          </div>
          <input
            type="range"
            min={1}
            max={SAMPLING_CANDIDATES.length}
            step={1}
            value={topK}
            onChange={(e) => setTopK(parseInt(e.target.value, 10))}
            className="w-full"
          />
        </div>

        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Top-p (nucleus)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{topP.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={1.0}
            step={0.05}
            value={topP}
            onChange={(e) => setTopP(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>
      </div>

      {/* Distribution bars */}
      <div className="space-y-1 border-t border-[#E6E2DA] pt-4">
        <div className="grid grid-cols-[72px_54px_1fr_62px_90px] gap-3 pb-2 font-mono text-[11px] text-[#625E57]">
          <span>Token</span>
          <span className="text-right">Logit</span>
          <span>Probabilidade final</span>
          <span className="text-right">P(final)</span>
          <span className="text-right">Status</span>
        </div>

        <div className="divide-y divide-[#E6E2DA]">
          {dist.map((item) => (
            <div
              key={item.token}
              className={`grid grid-cols-[72px_54px_1fr_62px_90px] items-center gap-3 py-2 text-xs ${
                item.keptByTopP ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <span className="font-mono font-medium text-[#1A1918]">"{item.token}"</span>
              <span className="text-right font-mono text-[11px] text-[#625E57] tabular-nums">
                {item.logit.toFixed(1)}
              </span>
              <div className="h-2.5 w-full overflow-hidden bg-[#F3EFE8]">
                <div
                  className="h-full transition-all duration-200"
                  style={{
                    width: `${Math.max(item.keptByTopP ? 2 : 0, item.finalProb * 100)}%`,
                    backgroundColor: item.keptByTopP ? '#1D4ED8' : '#B84A27',
                  }}
                />
              </div>
              <span className="text-right font-mono text-[11px] font-medium text-[#1A1918] tabular-nums">
                {(item.finalProb * 100).toFixed(1)}%
              </span>
              <span
                className={`text-right font-mono text-[10.5px] ${
                  item.keptByTopP ? 'text-[#1D4ED8]' : 'text-[#B84A27]'
                }`}
              >
                {item.keptByTopP
                  ? 'mantido'
                  : !item.keptByTopK
                    ? 'fora Top-k'
                    : 'fora Top-p'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
