import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  applyReLU2d,
  conv2d,
  maxPool2d,
  Matrix2D,
  PRESET_IMAGES_8X8,
  PRESET_KERNELS,
} from '../../engine/conv';

interface CNNPlaygroundVisualizerProps {
  onMissionComplete?: (missionId: string) => void;
}

export function CNNPlaygroundVisualizer({ onMissionComplete }: CNNPlaygroundVisualizerProps) {
  const [image, setImage] = useState<Matrix2D>(() =>
    PRESET_IMAGES_8X8[0].grid.map((row) => [...row]),
  );
  const [kernelId, setKernelId] = useState<string>('edge-vertical');
  const [kernelWeights, setKernelWeights] = useState<Matrix2D>(() =>
    PRESET_KERNELS[0].weights.map((row) => [...row]),
  );
  const [useSecondConv, setUseSecondConv] = useState(false);
  const [kernel2Id, setKernel2Id] = useState<string>('edge-horizontal');
  const [useReLU, setUseReLU] = useState(true);
  const [usePool, setUsePool] = useState(true);
  const [hoverOut, setHoverOut] = useState<{ r: number; c: number } | null>(null);

  const selectKernelPreset = (id: string) => {
    const preset = PRESET_KERNELS.find((k) => k.id === id);
    if (!preset) return;
    setKernelId(id);
    setKernelWeights(preset.weights.map((r) => [...r]));
  };

  const togglePixel = (r: number, c: number) => {
    setImage((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? (v ? 0 : 1) : v)) : row)),
    );
  };

  const updateKernelWeight = (r: number, c: number, raw: string) => {
    const val = Number(raw);
    if (Number.isNaN(val)) return;
    setKernelId('custom');
    setKernelWeights((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row)),
    );
  };

  const rawConv = useMemo(
    () => conv2d(image, kernelWeights, { padding: 0, stride: 1 }),
    [image, kernelWeights],
  );
  const afterRelu = useMemo(() => (useReLU ? applyReLU2d(rawConv) : rawConv), [rawConv, useReLU]);

  const kernel2Weights = useMemo(
    () => (PRESET_KERNELS.find((k) => k.id === kernel2Id) ?? PRESET_KERNELS[1]).weights,
    [kernel2Id],
  );
  const rawConv2 = useMemo(
    () => (useSecondConv ? conv2d(afterRelu, kernel2Weights, { padding: 0, stride: 1 }) : null),
    [useSecondConv, afterRelu, kernel2Weights],
  );
  const afterRelu2 = useMemo(
    () => (rawConv2 ? (useReLU ? applyReLU2d(rawConv2) : rawConv2) : null),
    [rawConv2, useReLU],
  );

  const poolInput = afterRelu2 ?? afterRelu;
  const pooled = useMemo(() => (usePool ? maxPool2d(poolInput, 2, 2) : null), [poolInput, usePool]);

  const maxAbs = useMemo(() => {
    let m = 1;
    for (const row of afterRelu) {
      for (const v of row) {
        if (Math.abs(v) > m) m = Math.abs(v);
      }
    }
    return m;
  }, [afterRelu]);

  const maxAbs2 = useMemo(() => {
    let m = 1;
    if (!afterRelu2) return m;
    for (const row of afterRelu2) {
      for (const v of row) {
        if (Math.abs(v) > m) m = Math.abs(v);
      }
    }
    return m;
  }, [afterRelu2]);

  useEffect(() => {
    if (!onMissionComplete) return;
    if ((kernelId === 'edge-vertical' || kernelId === 'sobel-x') && useReLU && usePool && pooled) {
      const hasEdge = pooled.some((row) => row.some((v) => v >= 2));
      if (hasEdge) onMissionComplete('mission-cnn-edge');
    }
  }, [kernelId, useReLU, usePool, pooled, onMissionComplete]);

  const cellColor = (v: number, scaleMax = maxAbs) => {
    if (v === 0) return '#F3EFE8';
    const ratio = Math.min(1, Math.abs(v) / scaleMax);
    return v > 0
      ? `rgba(29, 78, 216, ${(0.12 + ratio * 0.68).toFixed(2)})`
      : `rgba(184, 74, 39, ${(0.12 + ratio * 0.68).toFixed(2)})`;
  };

  const hoverDetails = useMemo(() => {
    if (!hoverOut) return null;
    const parts: string[] = [];
    let sum = 0;
    for (let kr = 0; kr < 3; kr++) {
      for (let kc = 0; kc < 3; kc++) {
        const px = image[hoverOut.r + kr][hoverOut.c + kc];
        const w = kernelWeights[kr][kc];
        sum += px * w;
        if (px !== 0 || w !== 0) {
          parts.push(`(${px}×${w})`);
        }
      }
    }
    return {
      text: parts.length > 0 ? parts.slice(0, 9).join(' + ') : '0',
      raw: Number(sum.toFixed(2)),
      out: afterRelu[hoverOut.r][hoverOut.c],
    };
  }, [hoverOut, image, kernelWeights, afterRelu]);

  return (
    <div className="space-y-7">
      {/* Top controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E2DA] pb-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {PRESET_IMAGES_8X8.map((p) => (
            <button
              key={p.id}
              onClick={() => setImage(p.grid.map((r) => [...r]))}
              className="border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              {p.name}
            </button>
          ))}
          <button
            onClick={() => setImage(Array.from({ length: 8 }, () => Array(8).fill(0)))}
            className="inline-flex items-center gap-1 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
          >
            <RotateCcw className="h-3 w-3" />
            Limpar
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
          <button
            onClick={() => setUseReLU((v) => !v)}
            className={`border-b-2 pb-0.5 transition-colors ${
              useReLU ? 'border-[#1A1918] font-medium text-[#1A1918]' : 'border-transparent text-[#625E57]'
            }`}
          >
            ReLU: {useReLU ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setUseSecondConv((v) => !v)}
            className={`border-b-2 pb-0.5 transition-colors ${
              useSecondConv ? 'border-[#1D4ED8] font-medium text-[#1D4ED8]' : 'border-transparent text-[#625E57]'
            }`}
          >
            2ª Conv: {useSecondConv ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setUsePool((v) => !v)}
            className={`border-b-2 pb-0.5 transition-colors ${
              usePool ? 'border-[#2F6F4E] font-medium text-[#2F6F4E]' : 'border-transparent text-[#625E57]'
            }`}
          >
            MaxPool 2×2: {usePool ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Kernel 1 presets */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <span className="font-mono text-[#625E57]">Filtro 1</span>
        {PRESET_KERNELS.map((k) => (
          <button
            key={k.id}
            onClick={() => selectKernelPreset(k.id)}
            className={`border-b-2 pb-0.5 transition-colors ${
              kernelId === k.id
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {k.name}
          </button>
        ))}
        {kernelId === 'custom' && (
          <span className="font-mono text-[#1D4ED8]">Personalizado</span>
        )}
      </div>

      {/* Optional Kernel 2 selector */}
      {useSecondConv && (
        <div className="flex flex-wrap items-center gap-4 border-l-2 border-[#1D4ED8]/40 pl-4 text-xs">
          <span className="font-mono text-[#1D4ED8]">Filtro 2 (campo receptivo 5×5)</span>
          {PRESET_KERNELS.map((k) => (
            <button
              key={`k2-${k.id}`}
              onClick={() => setKernel2Id(k.id)}
              className={`border-b-2 pb-0.5 transition-colors ${
                kernel2Id === k.id
                  ? 'border-[#1D4ED8] font-medium text-[#1D4ED8]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {k.name}
            </button>
          ))}
        </div>
      )}

      {/* Main visual pipeline */}
      <div
        className={`grid gap-6 py-2 lg:items-start lg:justify-between ${
          useSecondConv
            ? 'lg:grid-cols-[auto_auto_auto_auto_auto]'
            : 'lg:grid-cols-[auto_auto_auto_auto]'
        }`}
      >
        {/* Input 8x8 */}
        <div className="text-center">
          <div className="mb-2 font-mono text-[10.5px] font-medium text-[#1A1918]">
            1. Entrada 8×8 (clique)
          </div>
          <div className="mx-auto inline-grid grid-cols-8 gap-0.5">
            {image.flatMap((row, r) =>
              row.map((val, c) => {
                const inHover =
                  hoverOut !== null &&
                  r >= hoverOut.r &&
                  r < hoverOut.r + 3 &&
                  c >= hoverOut.c &&
                  c < hoverOut.c + 3;
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => togglePixel(r, c)}
                    aria-label={`Pixel ${r},${c}`}
                    className={`h-7 w-7 border text-[9px] font-mono transition-colors ${
                      inHover ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]' : 'border-[#E6E2DA]'
                    } ${val === 1 ? 'bg-[#1A1918] text-[#FBF9F5]' : 'bg-[#F3EFE8] text-[#625E57]'}`}
                  >
                    {val}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {/* Editable Kernel 3x3 */}
        <div className="text-center">
          <div className="mb-2 font-mono text-[10.5px] font-medium text-[#B84A27]">
            2. Kernel 1 · 3×3
          </div>
          <div className="mx-auto inline-grid grid-cols-3 gap-1">
            {kernelWeights.flatMap((row, r) =>
              row.map((val, c) => (
                <input
                  key={`${r}-${c}`}
                  type="number"
                  step="0.5"
                  value={val}
                  onChange={(e) => updateKernelWeight(r, c, e.target.value)}
                  className="h-9 w-11 border border-[#C9C3B8] bg-[#F3EFE8] text-center font-mono text-xs font-medium text-[#1A1918] tabular-nums focus:border-[#1D4ED8] focus:bg-[#FBF9F5] focus:outline-none"
                />
              )),
            )}
          </div>
          <p className="mx-auto mt-2 max-w-[155px] text-[11px] leading-snug text-[#625E57]">
            {PRESET_KERNELS.find((k) => k.id === kernelId)?.shortDesc ??
              'Altere os 9 pesos para criar seu detector.'}
          </p>
        </div>

        {/* Conv1 + ReLU 6x6 */}
        <div className="text-center">
          <div className="mb-2 font-mono text-[10.5px] font-medium text-[#1D4ED8]">
            3. Mapa 1 · 6×6 {useReLU ? '(ReLU)' : '(bruto)'}
          </div>
          <div
            className="mx-auto inline-grid grid-cols-6 gap-0.5"
            onMouseLeave={() => setHoverOut(null)}
          >
            {afterRelu.flatMap((row, r) =>
              row.map((val, c) => {
                const isHov = hoverOut?.r === r && hoverOut?.c === c;
                const highContrast = Math.abs(val) / maxAbs > 0.55;
                return (
                  <div
                    key={`${r}-${c}`}
                    onMouseEnter={() => setHoverOut({ r, c })}
                    className={`flex h-8 w-8 cursor-crosshair items-center justify-center border font-mono text-[9.5px] font-medium tabular-nums ${
                      isHov ? 'border-[#1A1918] ring-1 ring-[#1A1918]' : 'border-[#E6E2DA]'
                    }`}
                    style={{
                      backgroundColor: cellColor(val, maxAbs),
                      color: highContrast ? '#FBF9F5' : '#1A1918',
                    }}
                  >
                    {Number(val.toFixed(1))}
                  </div>
                );
              }),
            )}
          </div>
          <div className="mt-1.5 text-[10px] text-[#625E57]">Passe o mouse para inspecionar</div>
        </div>

        {/* Optional Conv2 4x4 */}
        {useSecondConv && afterRelu2 && (
          <div className="text-center">
            <div className="mb-2 font-mono text-[10.5px] font-medium text-[#1D4ED8]">
              4. Conv 2 · 4×4
            </div>
            <div className="mx-auto inline-grid grid-cols-4 gap-0.5">
              {afterRelu2.flatMap((row, r) =>
                row.map((val, c) => {
                  const highContrast = Math.abs(val) / maxAbs2 > 0.55;
                  return (
                    <div
                      key={`c2-${r}-${c}`}
                      className="flex h-10 w-10 items-center justify-center border border-[#E6E2DA] font-mono text-[10px] font-medium tabular-nums"
                      style={{
                        backgroundColor: cellColor(val, maxAbs2),
                        color: highContrast ? '#FBF9F5' : '#1A1918',
                      }}
                    >
                      {Number(val.toFixed(1))}
                    </div>
                  );
                }),
              )}
            </div>
            <div className="mt-1.5 text-[10px] text-[#625E57]">Cada célula vê 5×5 pixels</div>
          </div>
        )}

        {/* MaxPool */}
        <div className={`text-center transition-opacity ${usePool ? 'opacity-100' : 'opacity-35'}`}>
          <div className="mb-2 font-mono text-[10.5px] font-medium text-[#2F6F4E]">
            {useSecondConv ? '5.' : '4.'} MaxPool {pooled ? `${pooled.length}×${pooled[0].length}` : 'OFF'}
          </div>
          {pooled ? (
            <div
              className="mx-auto inline-grid gap-1"
              style={{ gridTemplateColumns: `repeat(${pooled[0].length}, minmax(0, 1fr))` }}
            >
              {pooled.flatMap((row, r) =>
                row.map((val, c) => {
                  const scale = useSecondConv ? maxAbs2 : maxAbs;
                  const highContrast = Math.abs(val) / scale > 0.55;
                  return (
                    <div
                      key={`${r}-${c}`}
                      className="flex h-11 w-11 items-center justify-center border border-[#E6E2DA] font-mono text-xs font-semibold tabular-nums"
                      style={{
                        backgroundColor: cellColor(val, scale),
                        color: highContrast ? '#FBF9F5' : '#1A1918',
                      }}
                    >
                      {Number(val.toFixed(1))}
                    </div>
                  );
                }),
              )}
            </div>
          ) : (
            <div className="border-t border-dashed border-[#C9C3B8] px-3 py-6 text-xs text-[#625E57]">
              Desligado
            </div>
          )}
        </div>
      </div>

      {/* Hover calculation readout */}
      <div className="border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs text-[#1A1918] tabular-nums">
        {hoverDetails && hoverOut ? (
          <span>
            <strong>Mapa 1 [{hoverOut.r}, {hoverOut.c}]</strong> = {hoverDetails.text} ={' '}
            <strong className="text-[#1D4ED8]">{hoverDetails.raw}</strong>
            {useReLU && hoverDetails.raw < 0 && (
              <span className="text-[#B84A27]"> → ReLU zera para 0</span>
            )}
          </span>
        ) : (
          <span className="text-[#625E57]">
            Passe o mouse sobre qualquer célula do mapa 6×6 para ver a janela 3×3 e a soma exata.
          </span>
        )}
      </div>

      {useSecondConv && (
        <p className="max-w-[65ch] text-xs leading-[1.68] text-[#625E57]">
          Shape atual:{' '}
          <span className="font-mono text-[#1A1918]">
            [8, 8] → Conv1 [6, 6] → Conv2 [4, 4]{pooled ? ` → MaxPool [${pooled.length}, ${pooled[0].length}]` : ''}
          </span>
          . Dois filtros 3×3 empilhados combinam bordas simples em cantos e traços — exatamente a
          receita da VGG e do CNN Explainer.
        </p>
      )}
    </div>
  );
}
