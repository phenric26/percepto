import { useEffect, useMemo, useState } from 'react';
import { DIAGNOSTIC_CASES, computeConfusionMatrix } from '../../engine/metrics';

interface GeneralizationVisualizerProps {
  preset?: Record<string, unknown>;
  onMissionComplete?: (missionId: string) => void;
}

export function GeneralizationVisualizer({
  preset,
  onMissionComplete,
}: GeneralizationVisualizerProps) {
  const [threshold, setThreshold] = useState(
    typeof preset?.threshold === 'number' ? preset.threshold : 0.5
  );

  useEffect(() => {
    if (typeof preset?.threshold === 'number') {
      setThreshold(preset.threshold);
    }
  }, [preset?.threshold]);

  const metrics = useMemo(() => {
    const probs = DIAGNOSTIC_CASES.map((c) => c.prob);
    const labels = DIAGNOSTIC_CASES.map((c) => c.actual);
    return computeConfusionMatrix(probs, labels, threshold);
  }, [threshold]);

  useEffect(() => {
    if (metrics.recall === 1 && metrics.fn === 0) {
      onMissionComplete?.('mission-recall-100');
    }
  }, [metrics.recall, metrics.fn, onMissionComplete]);

  const pct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      {/* Threshold Slider Bar */}
      <div className="space-y-4 border-t border-[#E6E2DA] pt-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#1A1918]">
              Limiar de decisão (Threshold) da Sigmoid
            </h3>
            <p className="mt-0.5 text-xs text-[#625E57]">
              Qualquer paciente com probabilidade ≥ {pct(threshold)} é classificado como Positivo (1).
            </p>
          </div>
          <span className="rounded bg-[#1D4ED8]/10 px-2.5 py-1 font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums">
            corte = {threshold.toFixed(2)} ({pct(threshold)})
          </span>
        </div>

        <input
          type="range"
          min={0.1}
          max={0.9}
          step={0.05}
          value={threshold}
          onChange={(e) => setThreshold(parseFloat(e.target.value))}
          className="w-full"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setThreshold(0.25)}
              className="border-b border-[#E6E2DA] pb-0.5 text-xs font-medium text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              Triagem segura (0.25)
            </button>
            <button
              onClick={() => setThreshold(0.5)}
              className="border-b border-[#E6E2DA] pb-0.5 text-xs font-medium text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              Padrão (0.50)
            </button>
            <button
              onClick={() => setThreshold(0.8)}
              className="border-b border-[#E6E2DA] pb-0.5 text-xs font-medium text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              Alta certeza (0.80)
            </button>
          </div>
          <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
            12 exames simulados (6 reais positivos, 6 reais negativos)
          </span>
        </div>
      </div>

      {/* Main Grid: Confusion Matrix + Metrics */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* 2x2 Confusion Matrix */}
        <div className="space-y-4 border-t border-[#E6E2DA] pt-5">
          <h4 className="mb-3 text-xs font-semibold text-[#1A1918]">Matriz de Confusão</h4>
          <div className="grid grid-cols-[auto_1fr_1fr] gap-2 text-center text-xs">
            <div />
            <div className="pb-1 font-medium text-[#625E57]">Previsto 1</div>
            <div className="pb-1 font-medium text-[#625E57]">Previsto 0</div>

            <div className="flex items-center pr-1 font-medium text-[#625E57]">Real 1</div>
            <div className="rounded-md border border-[#2F6F4E]/30 bg-[#2F6F4E]/10 p-3">
              <div className="font-mono text-2xl font-bold text-[#2F6F4E] tabular-nums">
                {metrics.tp}
              </div>
              <div className="mt-0.5 text-[11px] text-[#625E57]">Verdadeiro pos.</div>
            </div>
            <div className="rounded-md border border-[#B84A27]/30 bg-[#B84A27]/10 p-3">
              <div className="font-mono text-2xl font-bold text-[#B84A27] tabular-nums">
                {metrics.fn}
              </div>
              <div className="mt-0.5 text-[11px] text-[#625E57]">Falso neg. (omissão)</div>
            </div>

            <div className="flex items-center pr-1 font-medium text-[#625E57]">Real 0</div>
            <div className="rounded-md border border-[#B84A27]/25 bg-[#B84A27]/6 p-3">
              <div className="font-mono text-2xl font-bold text-[#B84A27] tabular-nums">
                {metrics.fp}
              </div>
              <div className="mt-0.5 text-[11px] text-[#625E57]">Falso pos. (alarme)</div>
            </div>
            <div className="rounded-md border border-[#1D4ED8]/25 bg-[#1D4ED8]/8 p-3">
              <div className="font-mono text-2xl font-bold text-[#1D4ED8] tabular-nums">
                {metrics.tn}
              </div>
              <div className="mt-0.5 text-[11px] text-[#625E57]">Verdadeiro neg.</div>
            </div>
          </div>
        </div>

        {/* Live Bars: Accuracy, Precision, Recall, F1 */}
        <div className="flex flex-col justify-between space-y-4 border-t border-[#E6E2DA] pt-5">
          <h4 className="mb-3 text-xs font-semibold text-[#1A1918]">Métricas derivadas ao vivo</h4>
          <div className="space-y-4">
            {[
              {
                label: 'Acurácia',
                sub: 'Total de acertos / 12',
                value: metrics.accuracy,
                color: '#1A1918',
              },
              {
                label: 'Precisão',
                sub: 'Dos alarmes positivos, quantos eram reais',
                value: metrics.precision,
                color: '#1D4ED8',
              },
              {
                label: 'Recall (Sensibilidade)',
                sub: 'Dos 6 casos reais positivos, quantos achamos',
                value: metrics.recall,
                color: '#2F6F4E',
              },
              {
                label: 'F1-Score',
                sub: 'Equilíbrio entre Precisão e Recall',
                value: metrics.f1,
                color: '#625E57',
              },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                  <div>
                    <span className="font-semibold text-[#1A1918]">{bar.label}</span>
                    <span className="ml-2 hidden text-[11px] text-[#625E57] sm:inline">
                      {bar.sub}
                    </span>
                  </div>
                  <span className="font-mono font-semibold tabular-nums" style={{ color: bar.color }}>
                    {pct(bar.value)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EBE5DB]">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${Math.round(bar.value * 100)}%`,
                      backgroundColor: bar.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Patient-level decision table sorted by probability */}
      <div className="space-y-4 border-t border-[#E6E2DA] pt-5">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h4 className="text-xs font-semibold text-[#1A1918]">
            Cada caso ordenado pela probabilidade ŷ da Sigmoid
          </h4>
          <span className="text-[11px] text-[#625E57]">
            A linha horizontal marca o corte atual ({threshold.toFixed(2)})
          </span>
        </div>

        <div className="divide-y divide-[#E6E2DA] text-xs">
          {DIAGNOSTIC_CASES.map((c, idx) => {
            const pred = c.prob >= threshold ? 1 : 0;
            const prevAbove = idx > 0 ? DIAGNOSTIC_CASES[idx - 1].prob >= threshold : true;
            const showDivider = idx > 0 && prevAbove && pred === 0;
            const tag =
              pred === 1 && c.actual === 1
                ? { text: 'VP', cls: 'bg-[#2F6F4E]/10 text-[#2F6F4E]' }
                : pred === 1 && c.actual === 0
                  ? { text: 'FP', cls: 'bg-[#B84A27]/10 text-[#B84A27]' }
                  : pred === 0 && c.actual === 1
                    ? { text: 'FN', cls: 'bg-[#B84A27]/15 text-[#B84A27]' }
                    : { text: 'VN', cls: 'bg-[#1D4ED8]/8 text-[#1D4ED8]' };

            return (
              <div key={c.id}>
                {showDivider && (
                  <div className="my-1 flex items-center gap-2 py-1">
                    <span className="h-px flex-1 bg-[#1A1918]" />
                    <span className="font-mono text-[10px] font-semibold text-[#1A1918]">
                      corte = {threshold.toFixed(2)} (acima: 1 · abaixo: 0)
                    </span>
                    <span className="h-px flex-1 bg-[#1A1918]" />
                  </div>
                )}
                <div className="grid grid-cols-[84px_1fr_54px_62px_42px] items-center gap-2 py-2">
                  <span className="font-medium text-[#1A1918]">{c.patient}</span>
                  <span className="truncate text-[#625E57]">{c.signal}</span>
                  <span className="text-right font-mono font-semibold text-[#1A1918] tabular-nums">
                    {pct(c.prob)}
                  </span>
                  <span className="text-right font-mono text-[11px] text-[#625E57]">
                    real: {c.actual}
                  </span>
                  <span className={`rounded px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold ${tag.cls}`}>
                    {tag.text}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
