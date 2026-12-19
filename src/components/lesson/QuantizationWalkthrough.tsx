import { useMemo, useState } from 'react';
import { QUANT_SPECS, QuantFormat, quantizeWeights } from '../../engine/llm';

const SAMPLE_WEIGHTS = [-0.84, -0.52, -0.19, 0.04, 0.27, 0.61, 0.93];

export function QuantizationWalkthrough() {
  const [format, setFormat] = useState<QuantFormat>('int4');
  const [modelBillions, setModelBillions] = useState(8);

  const result = useMemo(
    () => quantizeWeights(SAMPLE_WEIGHTS, format, modelBillions),
    [format, modelBillions],
  );

  const fp32GB = modelBillions * 4;

  return (
    <div className="my-6 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6E2DA] pb-3">
        <div className="flex flex-wrap gap-4 font-mono text-xs">
          {QUANT_SPECS.map((spec) => (
            <button
              key={spec.id}
              onClick={() => setFormat(spec.id)}
              className={`border-b-2 pb-1 transition-colors ${
                format === spec.id
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {spec.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          {[8, 14, 70].map((b) => (
            <button
              key={b}
              onClick={() => setModelBillions(b)}
              className={`border-b pb-0.5 tabular-nums ${
                modelBillions === b
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57]'
              }`}
            >
              {b}B
            </button>
          ))}
        </div>
      </div>

      {/* Memory bar vs FP32 */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-[#625E57]">
            Memória dos pesos de um LLM {modelBillions}B em {format.toUpperCase()}
          </span>
          <span className="font-mono font-medium text-[#1A1918] tabular-nums">
            {result.modelMemoryGB.toFixed(1)} GB (vs. {fp32GB.toFixed(0)} GB em FP32)
          </span>
        </div>
        <div className="h-3 w-full bg-[#F3EFE8]">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${Math.max(4, (result.modelMemoryGB / fp32GB) * 100)}%`,
              backgroundColor: format === 'int4' || format === 'int8' ? '#1D4ED8' : '#1A1918',
            }}
          />
        </div>
      </div>

      {/* Weight-by-weight table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-xs tabular-nums">
          <thead>
            <tr className="border-b border-[#E6E2DA] text-left text-[11px] text-[#625E57]">
              <th className="py-2 pr-3 font-normal">Peso original (FP32)</th>
              <th className="py-2 pr-3 font-normal">Código inteiro</th>
              <th className="py-2 pr-3 font-normal">Reconstruído</th>
              <th className="py-2 text-right font-normal">Erro |Δ|</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2DA]">
            {SAMPLE_WEIGHTS.map((w, i) => {
              const rec = result.reconstructed[i];
              const err = Math.abs(w - rec);
              return (
                <tr key={i}>
                  <td className="py-2 pr-3 text-[#1A1918]">{w.toFixed(3)}</td>
                  <td className="py-2 pr-3 text-[#1D4ED8]">
                    {result.quantizedInts.length > 0 ? result.quantizedInts[i] : '—'}
                  </td>
                  <td className="py-2 pr-3 text-[#1A1918]">{rec.toFixed(3)}</td>
                  <td
                    className={`py-2 text-right ${
                      err > 0.04 ? 'text-[#B84A27]' : 'text-[#625E57]'
                    }`}
                  >
                    {err.toFixed(4)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs text-[#625E57] tabular-nums">
        Escala s = {result.scale.toFixed(4)} · Erro médio absoluto (MAE) ={' '}
        <span className={result.mae > 0.02 ? 'text-[#B84A27]' : 'text-[#1A1918]'}>
          {result.mae.toFixed(4)}
        </span>
      </p>
    </div>
  );
}
