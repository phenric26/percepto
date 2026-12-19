import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import {
  BackpropState,
  INITIAL_BACKPROP_STATE,
  applyBackpropStep,
  computeBackprop,
} from '../../engine/math';

interface BackpropVisualizerProps {
  preset?: Record<string, unknown>;
  onMissionComplete?: (missionId: string) => void;
}

type Phase = 'forward' | 'loss' | 'backward' | 'all';

export function BackpropVisualizer({ preset, onMissionComplete }: BackpropVisualizerProps) {
  const [state, setState] = useState<BackpropState>(INITIAL_BACKPROP_STATE);
  const [phase, setPhase] = useState<Phase>('forward');
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    if (!preset) return;
    if (preset.phase) setPhase(preset.phase as Phase);
  }, [preset]);

  const trace = useMemo(() => computeBackprop(state), [state]);

  useEffect(() => {
    if (epoch > 0 && trace.loss < 0.02) {
      onMissionComplete?.('mission-backprop-loss');
    }
  }, [epoch, trace.loss, onMissionComplete]);

  const handleTrainStep = () => {
    setState((prev) => applyBackpropStep(prev, 1.2));
    setEpoch((e) => e + 1);
  };

  const handleReset = () => {
    setState(INITIAL_BACKPROP_STATE);
    setEpoch(0);
  };

  const showForward = phase === 'forward' || phase === 'loss' || phase === 'all';
  const showLoss = phase === 'loss' || phase === 'backward' || phase === 'all';
  const showBackward = phase === 'backward' || phase === 'all';

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      {/* Phase Tabs & Train Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div className="flex flex-wrap rounded-md border border-[#E6E2DA] bg-[#EBE5DB] p-0.5">
          {(
            [
              ['forward', '1. Forward'],
              ['loss', '2. Loss'],
              ['backward', '3. Backward'],
              ['all', 'Ciclo Completo'],
            ] as [Phase, string][]
          ).map(([p, label]) => (
            <button
              key={p}
              onClick={() => setPhase(p)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                phase === p
                  ? 'bg-[#1A1918] text-[#F3EFE8]'
                  : 'text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTrainStep}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2F6F4E] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:opacity-85"
          >
            <Zap className="h-3.5 w-3.5" />
            Aplicar 1 passo
          </button>
          <button
            onClick={handleReset}
            className="bg-[#F3EFE8]/70 p-1.5 text-[#625E57] hover:bg-[#EBE5DB]"
            title="Resetar pesos"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Computation Graph SVG */}
      <figure className="space-y-4 border-t border-[#E6E2DA] pt-5">
        <div className="mb-3 flex items-baseline justify-between text-xs">
          <span className="font-semibold text-[#1A1918]">Grafo Computacional (Regra da Cadeia)</span>
          <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
            Época <strong className="text-[#1A1918]">{epoch}</strong> · Alvo y ={' '}
            <strong className="text-[#2F6F4E]">{state.yTarget.toFixed(2)}</strong>
          </span>
        </div>

        <svg viewBox="0 0 600 220" className="w-full bg-[#F3EFE8]/70">
          {/* Forward edges (Cobalt) */}
          <g opacity={showForward ? 1 : 0.25}>
            <line x1={80} y1={95} x2={220} y2={95} stroke="#1D4ED8" strokeWidth={2} />
            <line x1={270} y1={95} x2={410} y2={95} stroke="#1D4ED8" strokeWidth={2} />
            <text x={150} y={84} textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px]">
              w₁ = {state.w1.toFixed(2)}
            </text>
            <text x={340} y={84} textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px]">
              w₂ = {state.w2.toFixed(2)}
            </text>
          </g>

          {/* Backward gradient edges (Terracotta) */}
          {showBackward && (
            <g>
              <path
                d="M 410 135 Q 340 175 270 135"
                fill="none"
                stroke="#B84A27"
                strokeWidth={2}
                strokeDasharray="5 3"
              />
              <text x={340} y={178} textAnchor="middle" className="fill-[#B84A27] font-mono text-[11px]">
                ∂L/∂w₂ = {trace.dL_dw2.toFixed(4)}
              </text>

              <path
                d="M 220 135 Q 150 175 80 135"
                fill="none"
                stroke="#B84A27"
                strokeWidth={2}
                strokeDasharray="5 3"
              />
              <text x={150} y={178} textAnchor="middle" className="fill-[#B84A27] font-mono text-[11px]">
                ∂L/∂w₁ = {trace.dL_dw1.toFixed(4)}
              </text>
            </g>
          )}

          {/* Node: Input x */}
          <g>
            <circle cx={55} cy={95} r={26} fill="#FBF9F5" stroke="#1D4ED8" strokeWidth={2} />
            <text x={55} y={91} textAnchor="middle" className="fill-[#625E57] text-[10px]">
              Entrada x
            </text>
            <text x={55} y={106} textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">
              {state.x.toFixed(1)}
            </text>
          </g>

          {/* Node: Hidden a1 */}
          <g>
            <circle cx={245} cy={95} r={28} fill="#FBF9F5" stroke="#4338CA" strokeWidth={2} />
            <text x={245} y={90} textAnchor="middle" className="fill-[#625E57] text-[10px]">
              Oculto a₁
            </text>
            <text x={245} y={106} textAnchor="middle" className="fill-[#4338CA] font-mono text-xs font-semibold">
              {trace.a1.toFixed(3)}
            </text>
          </g>

          {/* Node: Output yHat */}
          <g>
            <circle cx={435} cy={95} r={28} fill="#FBF9F5" stroke="#2F6F4E" strokeWidth={2} />
            <text x={435} y={90} textAnchor="middle" className="fill-[#625E57] text-[10px]">
              Previsão ŷ
            </text>
            <text x={435} y={106} textAnchor="middle" className="fill-[#2F6F4E] font-mono text-xs font-semibold">
              {trace.yHat.toFixed(3)}
            </text>
          </g>

          {/* Loss Box */}
          <g opacity={showLoss ? 1 : 0.25}>
            <line x1={463} y1={95} x2={505} y2={95} stroke="#B84A27" strokeWidth={2} />
            <rect
              x={505}
              y={65}
              width={80}
              height={60}
              rx={6}
              fill="#FBF9F5"
              stroke="#B84A27"
              strokeWidth={2}
            />
            <text x={545} y={88} textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-semibold">
              LOSS (L)
            </text>
            <text x={545} y={108} textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">
              {trace.loss.toFixed(4)}
            </text>
          </g>
        </svg>
      </figure>

      {/* Summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Previsão vs. Alvo
          </div>
          <div className="mt-1 font-mono text-lg font-semibold text-[#2F6F4E] tabular-nums">
            {trace.yHat.toFixed(3)}{' '}
            <span className="text-xs font-normal text-[#625E57]">/ {state.yTarget.toFixed(2)}</span>
          </div>
        </div>
        <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Erro Quadrático (Loss)
          </div>
          <div className="mt-1 font-mono text-lg font-semibold text-[#B84A27] tabular-nums">
            {trace.loss.toFixed(4)}
          </div>
        </div>
        <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Gradientes (w₁, w₂)
          </div>
          <div className="mt-1 font-mono text-sm font-semibold text-[#B84A27] tabular-nums">
            {trace.dL_dw1.toFixed(3)} · {trace.dL_dw2.toFixed(3)}
          </div>
        </div>
      </div>
    </div>
  );
}
