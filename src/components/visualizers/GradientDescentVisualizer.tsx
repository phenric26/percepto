import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { LossLandscape, gradientDescentStep, lossFn, lossGrad } from '../../engine/math';

interface GradientDescentVisualizerProps {
  preset?: Record<string, unknown>;
  onMissionComplete?: (missionId: string) => void;
}

export function GradientDescentVisualizer({
  preset,
  onMissionComplete,
}: GradientDescentVisualizerProps) {
  const [landscape, setLandscape] = useState<LossLandscape>('convex');
  const [w, setW] = useState(-2.0);
  const [lr, setLr] = useState(0.35);
  const [stepCount, setStepCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [diverged, setDiverged] = useState(false);
  const [history, setHistory] = useState<number[]>([-2.0]);

  useEffect(() => {
    if (!preset) return;
    setIsPlaying(false);
    setDiverged(false);
    const nextLandscape = (preset.landscape as LossLandscape) ?? 'convex';
    const nextW = typeof preset.w === 'number' ? preset.w : -2.0;
    const nextLr = typeof preset.lr === 'number' ? preset.lr : 0.35;
    setLandscape(nextLandscape);
    setW(nextW);
    setLr(nextLr);
    setStepCount(0);
    setHistory([nextW]);
  }, [preset]);

  const doStep = () => {
    setW((curr) => {
      const res = gradientDescentStep(curr, lr, landscape);
      const outOfView = Math.abs(res.nextW) > 3.45 || res.diverged;
      const clamped = Math.max(-3.45, Math.min(3.45, res.nextW));
      setHistory((h) => [...h.slice(-18), clamped]);
      setStepCount((c) => c + 1);
      if (outOfView) {
        setIsPlaying(false);
        setDiverged(true);
      }
      return clamped;
    });
  };

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(doStep, 420);
    return () => window.clearInterval(id);
  }, [isPlaying, lr, landscape]);

  const reset = (newW = landscape === 'nonconvex' ? -2.3 : -2.0) => {
    setIsPlaying(false);
    setDiverged(false);
    setW(newW);
    setStepCount(0);
    setHistory([newW]);
  };

  const width = 540;
  const height = 240;
  const xMin = -3.5;
  const xMax = 3.5;
  const yMin = 0;
  const yMax = 5.5;

  const toX = (val: number) => ((val - xMin) / (xMax - xMin)) * width;
  const toY = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    return height - ((clamped - yMin) / (yMax - yMin)) * height;
  };

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const xv = xMin + (i / 140) * (xMax - xMin);
      const yv = lossFn(xv, landscape);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(xv).toFixed(1)} ${toY(yv).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [landscape]);

  const currentLoss = lossFn(w, landscape);
  const currentGrad = lossGrad(w, landscape);

  useEffect(() => {
    if (landscape === 'convex' && stepCount > 0 && currentLoss < 0.4) {
      onMissionComplete?.('mission-gd-converge');
    }
  }, [landscape, stepCount, currentLoss, onMissionComplete]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      {/* Landscape & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-[#E6E2DA] bg-[#EBE5DB] p-0.5">
            <button
              onClick={() => {
                setLandscape('convex');
                reset(-2.0);
              }}
              className={`rounded px-3 py-1 text-xs font-medium ${
                landscape === 'convex'
                  ? 'bg-[#1A1918] text-[#F3EFE8]'
                  : 'text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              Vale Simples
            </button>
            <button
              onClick={() => {
                setLandscape('nonconvex');
                setLr(0.25);
                reset(-2.3);
              }}
              className={`rounded px-3 py-1 text-xs font-medium ${
                landscape === 'nonconvex'
                  ? 'bg-[#1A1918] text-[#F3EFE8]'
                  : 'text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              Mínimos Locais
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setLr(0.08);
              reset(-2.0);
            }}
            className="bg-[#F3EFE8]/70 px-2.5 py-1 text-[11px] font-medium text-[#625E57] hover:bg-[#EBE5DB]"
          >
            Baixo (Lento)
          </button>
          <button
            onClick={() => {
              setLr(0.35);
              reset(-2.0);
            }}
            className="rounded-md bg-[#2F6F4E]/10 px-2.5 py-1 text-[11px] font-medium text-[#2F6F4E] hover:bg-[#2F6F4E]/15"
          >
            Ideal
          </button>
          <button
            onClick={() => {
              setLandscape('convex');
              setLr(2.38);
              reset(0.7);
            }}
            className="rounded-md bg-[#B84A27]/10 px-2.5 py-1 text-[11px] font-medium text-[#B84A27] hover:bg-[#B84A27]/15"
          >
            Alto (Diverge)
          </button>
        </div>
      </div>

      {/* Curve SVG */}
      <figure className="space-y-4 border-t border-[#E6E2DA] pt-5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full overflow-hidden bg-[#F3EFE8]/70"
        >
          <path d={curvePath} fill="none" stroke="#1A1918" strokeWidth={2.2} />

          {/* Zig-zag bounce trail lines */}
          {history.length > 1 && (
            <polyline
              points={history
                .map((hw) => `${toX(hw).toFixed(1)},${toY(lossFn(hw, landscape)).toFixed(1)}`)
                .join(' ')}
              fill="none"
              stroke="#B84A27"
              strokeWidth={1.4}
              strokeDasharray="3 3"
              opacity={0.65}
            />
          )}

          {history.map((hw, i) => (
            <circle
              key={i}
              cx={toX(hw)}
              cy={toY(lossFn(hw, landscape))}
              r={3}
              fill="#B84A27"
              opacity={0.25 + (i / history.length) * 0.55}
            />
          ))}

          <circle
            cx={toX(w)}
            cy={toY(currentLoss)}
            r={7.5}
            fill="#B84A27"
            stroke="#FBF9F5"
            strokeWidth={2.5}
          />
        </svg>

        {diverged && (
          <div className="mt-3 rounded-md border border-[#B84A27]/30 bg-[#B84A27]/8 px-3 py-2 text-xs font-medium text-[#B84A27]">
            O peso divergiu e atingiu o limite do gráfico! Clique em Resetar ou reduza o Learning Rate (η).
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3.5 py-2 text-xs font-medium text-[#F3EFE8] hover:bg-[#27272A]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pausar' : 'Treinar'}
            </button>
            <button
              onClick={doStep}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E2DA] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1A1918] hover:bg-[#EBE5DB]"
            >
              <StepForward className="h-3.5 w-3.5" />
              Dar 1 Passo
            </button>
            <button
              onClick={() => reset()}
              className="inline-flex items-center gap-1.5 border-l-2 border-[#E6E2DA] py-1 pl-3 text-xs text-[#625E57] hover:bg-[#EBE5DB]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Resetar
            </button>
          </div>

          <div className="min-w-[200px] flex-1">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-[#625E57]">Learning Rate (η)</span>
              <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
                {lr.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.05}
              max={2.6}
              step={0.05}
              value={lr}
              onChange={(e) => setLr(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </figure>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="space-y-2.5 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">Passo</div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-[#1A1918] tabular-nums">
            {stepCount}
          </div>
        </div>
        <div className="space-y-2.5 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Peso (w)
          </div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-[#1D4ED8] tabular-nums">
            {w.toFixed(3)}
          </div>
        </div>
        <div className="space-y-2.5 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Loss
          </div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-[#2F6F4E] tabular-nums">
            {currentLoss.toFixed(3)}
          </div>
        </div>
        <div className="space-y-2.5 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Gradiente
          </div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-[#B84A27] tabular-nums">
            {currentGrad.toFixed(3)}
          </div>
        </div>
      </div>
    </div>
  );
}
