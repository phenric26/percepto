import { useEffect, useMemo, useState } from 'react';
import { ACTIVATIONS, ActivationName } from '../../engine/math';

interface ActivationVisualizerProps {
  preset?: Record<string, unknown>;
}

const NAMES: ActivationName[] = ['linear', 'step', 'sigmoid', 'tanh', 'relu'];

export function ActivationVisualizer({ preset }: ActivationVisualizerProps) {
  const [selected, setSelected] = useState<ActivationName>('relu');
  const [z, setZ] = useState(1.0);

  useEffect(() => {
    if (!preset) return;
    if (preset.activation) setSelected(preset.activation as ActivationName);
    if (typeof preset.z === 'number') setZ(preset.z);
  }, [preset]);

  const meta = ACTIVATIONS[selected];
  const y = meta.fn(z);
  const dy = meta.derivative(z);

  const width = 520;
  const height = 250;
  const xMin = -5;
  const xMax = 5;
  const yMin = -2.2;
  const yMax = 3.2;

  const toX = (val: number) => ((val - xMin) / (xMax - xMin)) * width;
  const toY = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    return height - ((clamped - yMin) / (yMax - yMin)) * height;
  };

  const { fnPath, derivPath } = useMemo(() => {
    const steps = 160;
    const fPts: string[] = [];
    const dPts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const xv = xMin + (i / steps) * (xMax - xMin);
      const yv = meta.fn(xv);
      const dv = meta.derivative(xv);
      fPts.push(`${i === 0 ? 'M' : 'L'} ${toX(xv).toFixed(1)} ${toY(yv).toFixed(1)}`);
      dPts.push(`${i === 0 ? 'M' : 'L'} ${toX(xv).toFixed(1)} ${toY(dv).toFixed(1)}`);
    }
    return { fnPath: fPts.join(' '), derivPath: dPts.join(' ') };
  }, [meta]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      {/* Selector tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#E6E2DA] bg-[#FBF9F5] p-2">
        {NAMES.map((name) => (
          <button
            key={name}
            onClick={() => setSelected(name)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selected === name
                ? 'bg-[#1A1918] text-[#F3EFE8]'
                : 'text-[#625E57] hover:bg-[#EBE5DB] hover:text-[#1A1918]'
            }`}
          >
            {ACTIVATIONS[name].label}
          </button>
        ))}
      </div>

      {/* Curve Figure */}
      <figure className="space-y-4 border-t border-[#E6E2DA] pt-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-[#1A1918]">{meta.label}</div>
            <div className="font-mono text-xs text-[#1D4ED8]">{meta.formula}</div>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-[#1D4ED8]">
              <span className="h-0.5 w-4 bg-[#1D4ED8]" /> f(z)
            </span>
            <span className="flex items-center gap-1.5 text-[#B84A27]">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-[#B84A27]" /> f&apos;(z)
            </span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full overflow-hidden bg-[#F3EFE8]/70"
        >
          <line x1={0} y1={toY(0)} x2={width} y2={toY(0)} stroke="#C9C3B8" strokeWidth={1} />
          <line x1={toX(0)} y1={0} x2={toX(0)} y2={height} stroke="#C9C3B8" strokeWidth={1} />

          <path
            d={derivPath}
            fill="none"
            stroke="#B84A27"
            strokeWidth={1.75}
            strokeDasharray="4 4"
            opacity={0.85}
          />

          <path d={fnPath} fill="none" stroke="#1D4ED8" strokeWidth={2.5} />

          <line
            x1={toX(z)}
            y1={0}
            x2={toX(z)}
            y2={height}
            stroke="#A1A1AA"
            strokeDasharray="2 3"
          />

          <circle cx={toX(z)} cy={toY(y)} r={5.5} fill="#1D4ED8" stroke="#FBF9F5" strokeWidth={2} />
          <circle cx={toX(z)} cy={toY(dy)} r={4.5} fill="#B84A27" stroke="#FBF9F5" strokeWidth={2} />
        </svg>

        <div className="mt-5">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-[#625E57]">Entrada do neurônio (z)</span>
            <span className="font-mono font-semibold text-[#1A1918] tabular-nums">
              z = {z.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={-4.5}
            max={4.5}
            step={0.1}
            value={z}
            onChange={(e) => setZ(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>
      </figure>

      {/* Readout Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Saída f(z)
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#1D4ED8] tabular-nums">
            {y.toFixed(3)}
          </div>
        </div>
        <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Derivada f&apos;(z)
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#B84A27] tabular-nums">
            {dy.toFixed(3)}
          </div>
        </div>
        <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
          <div className="font-mono text-[10px] text-[#625E57]">
            Nota
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#625E57]">{meta.description}</p>
        </div>
      </div>
    </div>
  );
}
